#!/usr/bin/env python3
"""Tiny log sink for testing Lounge on the TV: the app and its service POST JSON lines here.
   python3 tools/logserver.py   (listens on :4360, appends to logs/tv.log and prints each line)"""
import http.server, json, os, sys, time

LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'logs', 'tv.log')
os.makedirs(os.path.dirname(LOG), exist_ok=True)


class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode('utf-8', 'replace')
        line = time.strftime('%H:%M:%S') + ' ' + body
        with open(LOG, 'a') as f:
            f.write(line + '\n')
        print(line, flush=True)
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.end_headers()

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(('0.0.0.0', int(sys.argv[1]) if len(sys.argv) > 1 else 4360), H).serve_forever()
