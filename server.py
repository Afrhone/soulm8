#!/usr/bin/env python3
from __future__ import annotations
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'credentialless')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def main():
    p = argparse.ArgumentParser(description='Serve Shader 3D→59D FLOWMUX bundle')
    p.add_argument('--host', default='127.0.0.1')
    p.add_argument('--port', type=int, default=8059)
    args = p.parse_args()
    root = Path(__file__).resolve().parent
    import os
    os.chdir(root)
    httpd = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f'Serving Shader 3D→59D FLOWMUX at http://{args.host}:{args.port}')
    httpd.serve_forever()

if __name__ == '__main__':
    main()
