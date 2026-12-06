import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript'};
const port = Number(process.argv[2] || 8000);
createServer(async (req,res)=>{
  try {
    const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const path = resolve(root, name === '/' ? 'index.html' : '.' + name);
    const type = types[extname(path)];
    if (!path.startsWith(resolve(root)+sep) || !type) {
      res.writeHead(404).end();return;
    }
    const bytes = await readFile(path);
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(bytes);
  } catch { res.writeHead(404).end(); }
}).listen(port,'127.0.0.1',()=>console.log('Eco Quest at http://127.0.0.1:'+port));
