"""One volatile test inbox. Accept only local messages, never relay or log."""

import email
import email.policy
import html
import http.server
import queue
import re
import socketserver
import threading

links = queue.Queue(maxsize=16)


class SMTP(socketserver.StreamRequestHandler):
    def reply(self, text):
        self.wfile.write(text.encode("ascii") + b"\r\n")

    def handle(self):
        self.connection.settimeout(8)
        self.reply("220 vaelik.test ESMTP ready")
        recipient = False
        while line := self.rfile.readline(65536):
            command = line.split(b" ", 1)[0].strip().upper()
            if command == b"QUIT":
                self.reply("221 OK")
                return
            if command in (b"EHLO", b"HELO"):
                self.reply("250-vaelik.test")
                self.reply("250 8BITMIME")
            elif command == b"RCPT":
                recipient = bool(re.fullmatch(
                    rb"rcpt to:\s*<vaelik-[a-z0-9]+@example\.test>", line.strip().lower()
                ))
                self.reply("250 OK" if recipient else "550 example.test only")
            elif command == b"DATA" and recipient:
                self.reply("354 start mail")
                data = bytearray()
                while chunk := self.rfile.readline(65536):
                    if chunk == b".\r\n":
                        break
                    data.extend(chunk)
                    if len(data) > 200000:
                        return
                message = email.message_from_bytes(bytes(data), policy=email.policy.default)
                text = message.get_body(preferencelist=["html", "plain"]).get_content()
                link = re.search(r'href="([^"]+)"', text)
                if link:
                    links.put_nowait(html.unescape(link.group(1)))
                self.reply("250 accepted")
                recipient = False
            elif command == b"DATA":
                self.reply("550 recipient required")
            else:
                self.reply("250 OK")


class Reader(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path != "/next":
            self.send_error(404)
            return
        try:
            link = links.get(timeout=4)
        except queue.Empty:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(link.encode())


if __name__ == "__main__":
    with socketserver.ThreadingTCPServer(("127.0.0.1", 2525), SMTP) as smtp:
        threading.Thread(target=smtp.serve_forever, daemon=True).start()
        http.server.ThreadingHTTPServer(("", 8026), Reader).serve_forever()
