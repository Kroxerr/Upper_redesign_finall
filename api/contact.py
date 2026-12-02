# Contact form -> e-mail.
#
# The website sends the form here as JSON (POST /api/contact).
# This script checks it, filters out spam, and e-mails it to the client.
#
# Passwords and addresses are NOT in this file. They're read from
# "environment variables" (settings stored on the server, e.g. in Vercel):
#   SMTP_USER      the account that sends (e.g. the test Gmail address)
#   SMTP_PASSWORD  its App password (16 letters)
#   MAIL_TO        where the messages arrive (the client's e-mail)
#   SMTP_HOST      optional, default smtp.gmail.com
#   SMTP_PORT      optional, default 465

import json
import os
import re
import smtplib
import ssl
from datetime import datetime
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

# ---------- Settings ----------
MAX_BODY_BYTES = 20_000      # bigger requests are refused
MAX_MESSAGE_LENGTH = 5_000   # characters in the message
MIN_FILL_SECONDS = 3         # a human needs at least this long to fill the form
MAX_LINKS = 3                # more links than this = spam

# Same rule as the form on the website: something @ something . 2+ letters, no spaces.
EMAIL_PATTERN = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')
LINK_PATTERN = re.compile(r'https?://|www\.', re.IGNORECASE)


def check_form(data):
    """Returns (status, error). status: 'send', 'spam' or 'invalid'."""
    email = str(data.get('email', '')).strip()
    message = str(data.get('message', '')).strip()

    # Real people make mistakes -> tell them what's wrong.
    if not EMAIL_PATTERN.match(email) or len(email) > 254:
        return 'invalid', 'Neplatný e-mail.'
    if data.get('consent') is not True:
        return 'invalid', 'Chybí souhlas se zpracováním e-mailu.'
    if len(message) > MAX_MESSAGE_LENGTH:
        return 'invalid', 'Zpráva je příliš dlouhá.'

    # Spam checks. Bots get a fake "OK" so they don't learn what gave them away.
    if str(data.get('website', '')).strip():           # hidden field only bots fill in
        return 'spam', ''
    try:
        seconds = float(data.get('elapsed', 0)) / 1000  # the page sends milliseconds
    except (TypeError, ValueError):
        seconds = 0
    if seconds < MIN_FILL_SECONDS:                      # filled in too fast
        return 'spam', ''
    if len(LINK_PATTERN.findall(message)) > MAX_LINKS:  # full of links
        return 'spam', ''

    return 'send', ''


def send_email(visitor_email, message):
    user = os.environ['SMTP_USER'].strip()
    password = os.environ['SMTP_PASSWORD'].replace(' ', '')  # Google shows it with spaces
    host = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
    port = int(os.environ.get('SMTP_PORT', '465'))

    now = datetime.now(ZoneInfo('Europe/Prague')).strftime('%d. %m. %Y %H:%M')

    mail = EmailMessage()
    mail['Subject'] = 'Nová zpráva z webu UPPER'
    mail['From'] = f'Web UPPER <{user}>'
    mail['To'] = os.environ['MAIL_TO']
    mail['Reply-To'] = visitor_email  # "Reply" goes straight to the visitor
    mail.set_content(
        f'Od: {visitor_email}\n'
        f'Odesláno: {now}\n\n'
        f'{message or "(bez zprávy)"}\n'
    )

    # Try the chosen port first; if the connection fails, try the other common one.
    ports = [port] + [p for p in (465, 587) if p != port]
    for attempt, current_port in enumerate(ports):
        try:
            deliver(mail, host, current_port, user, password)
            return
        except smtplib.SMTPAuthenticationError:
            raise  # wrong login: another port won't help
        except (smtplib.SMTPException, OSError) as problem:
            print(f'Port {current_port} failed: {type(problem).__name__}: {problem}')
            if attempt == len(ports) - 1:
                raise


def deliver(mail, host, port, user, password):
    context = ssl.create_default_context()
    step = 'connect'
    try:
        if port == 465:  # encrypted from the start
            server = smtplib.SMTP_SSL(host, port, context=context, timeout=10)
        else:            # e.g. 587: plain start, then switch to encrypted
            server = smtplib.SMTP(host, port, timeout=10)
            step = 'starttls'
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
        with server:
            # Diagnostics (no password here): who answered and which login methods it offers.
            try:
                server.ehlo_or_helo_if_needed()
                print(f'Port {port} server: {server.ehlo_resp[:60]!r} | auth: {server.esmtp_features.get("auth", "")}')
                print(f'Login as: {user[:3]}…@{user.split("@")[-1]} ({len(user)} chars), password length: {len(password)}')
            except Exception as problem:
                print(f'Diagnostics failed: {type(problem).__name__}: {problem}')
            step = 'login'
            server.login(user, password)
            step = 'send'
            server.send_message(mail)
    except Exception as problem:
        # Adds the step to the error, e.g. "[login] ...", so the logs show where it broke.
        problem.args = (f'[{step}] ' + ' '.join(map(str, problem.args)),)
        raise


class handler(BaseHTTPRequestHandler):
    # Vercel calls do_POST when the form is sent.

    def do_POST(self):
        # Only accept requests coming from our own website.
        origin = self.headers.get('Origin')
        if origin and urlparse(origin).netloc != self.headers.get('Host'):
            return self.reply(403, {'ok': False, 'error': 'Nepovolený původ.'})

        length = int(self.headers.get('Content-Length') or 0)
        if length > MAX_BODY_BYTES:
            return self.reply(413, {'ok': False, 'error': 'Příliš velký požadavek.'})

        try:
            data = json.loads(self.rfile.read(length) or b'{}')
            if not isinstance(data, dict):
                raise ValueError
        except ValueError:
            return self.reply(400, {'ok': False, 'error': 'Neplatná data.'})

        status, error = check_form(data)
        if status == 'invalid':
            return self.reply(400, {'ok': False, 'error': error})
        if status == 'spam':
            return self.reply(200, {'ok': True})

        try:
            send_email(str(data['email']).strip(), str(data.get('message', '')).strip())
        except Exception as problem:
            # Written to the Vercel logs (only you see them), not to the visitor.
            print(f'Sending failed: {type(problem).__name__}: {problem}')
            return self.reply(500, {'ok': False, 'error': 'Odeslání se nezdařilo.'})

        return self.reply(200, {'ok': True})

    def do_GET(self):
        self.reply(405, {'ok': False, 'error': 'Použijte POST.'})

    def reply(self, code, body):
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(json.dumps(body, ensure_ascii=False).encode('utf-8'))
