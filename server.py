#!/usr/bin/env python3
"""
간단한 로컬 개발 서버 (CORS 문제 해결)
Python 3가 설치되어 있어야 합니다.

사용법:
    python server.py

또는

    python3 server.py

브라우저에서 http://localhost:8000 접속
"""

import http.server
import socketserver
import os
import sys

PORT = 8000

class CORSRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # CORS 헤더 추가
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def main():
    # 현재 디렉토리로 이동
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    Handler = CORSRequestHandler
    
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print(f"서버가 http://localhost:{PORT} 에서 실행 중입니다.")
            print("종료하려면 Ctrl+C를 누르세요.")
            httpd.serve_forever()
    except OSError as e:
        if e.errno == 98 or e.errno == 48:  # Address already in use
            print(f"포트 {PORT}가 이미 사용 중입니다. 다른 포트를 사용하거나 기존 서버를 종료하세요.")
            sys.exit(1)
        else:
            raise

if __name__ == "__main__":
    main()

