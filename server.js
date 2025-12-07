/**
 * 간단한 로컬 개발 서버 (CORS 문제 해결)
 * Node.js가 설치되어 있어야 합니다.
 * 
 * 사용법:
 *    1. npm install http-server -g (또는 npx 사용)
 *    2. npx http-server -p 8000 --cors
 * 
 * 또는 이 파일을 실행:
 *    node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;
const MIME_TYPES = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg'
};

const server = http.createServer((req, res) => {
    // CORS 헤더 추가
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // URL 파싱
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }
    
    // audio 경로 처리 (public/audio 폴더 지원)
    if (filePath.startsWith('./audio/')) {
        filePath = './public' + filePath.substring(1);
    }

    // 파일 확장자 확인
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    // 파일 읽기 (여러 경로 시도)
    const tryPaths = [
        filePath,
        './public' + req.url,
        '.' + req.url
    ];
    
    let fileFound = false;
    for (const tryPath of tryPaths) {
        if (fs.existsSync(tryPath)) {
            filePath = tryPath;
            fileFound = true;
            break;
        }
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end(`<h1>404 - 파일을 찾을 수 없습니다</h1><p>시도한 경로: ${filePath}</p><p>URL: ${req.url}</p>`, 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`서버 오류: ${error.code}`, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
    console.log('종료하려면 Ctrl+C를 누르세요.');
});

