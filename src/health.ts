import http from 'http';

export function startHealthServer(port = 3000) {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
  });
  server.listen(port, () => console.log(`Health server on :${port}`));
}
