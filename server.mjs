import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = fileURLToPath(new URL('.', import.meta.url));
const port = Number.parseInt(process.env.PORT ?? '4173', 10);
const host = process.env.HOST ?? '127.0.0.1';

const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
]);

function getSafeFilePath(requestUrl) {
  const url = new URL(requestUrl, `http://${host}:${port}`);
  const decodedPathname = decodeURIComponent(url.pathname);
  const pathname = decodedPathname === '/' ? '/index.html' : decodedPathname;
  const requestedPath = resolve(rootDirectory, `.${normalize(pathname)}`);
  const rootWithSeparator = rootDirectory.endsWith(sep) ? rootDirectory : `${rootDirectory}${sep}`;

  if (requestedPath !== rootDirectory && !requestedPath.startsWith(rootWithSeparator)) {
    return null;
  }

  return requestedPath;
}

async function sendFile(response, filePath) {
  try {
    const fileStat = await stat(filePath);

    if (!fileStat.isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'content-length': fileStat.size,
      'content-type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream',
    });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}

const server = createServer(async (request, response) => {
  if (!request.url || !['GET', 'HEAD'].includes(request.method ?? '')) {
    response.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Method not allowed');
    return;
  }

  const filePath = getSafeFilePath(request.url);

  if (!filePath) {
    response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Forbidden');
    return;
  }

  await sendFile(response, filePath);
});

server.listen(port, host, () => {
  console.log(`Neon Quest Arcade running at http://${host}:${port}`);
});
