import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
const root = resolve('out')
const port = Number(process.env.PORT || 3000)
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.otf':'font/otf', '.ico':'image/x-icon', '.png':'image/png', '.svg':'image/svg+xml' }
if (!existsSync(resolve(root, 'index.html'))) { console.error('Execute npm run build primeiro.'); process.exit(1) }
createServer((req,res)=>{
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {res.writeHead(405).end(); return}
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    let file = resolve(root, '.' + pathname)
    if (file !== root && !file.startsWith(root + sep)) {res.writeHead(403).end(); return}
    if (existsSync(file) && statSync(file).isDirectory()) file = resolve(file, 'index.html')
    const found = existsSync(file) && statSync(file).isFile()
    if (!found) file = resolve(root, '404.html')
    res.writeHead(found ? 200 : 404, {'Content-Type': types[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options':'nosniff'})
    if(req.method==='HEAD')res.end()
    else createReadStream(file).pipe(res)
  } catch {res.writeHead(400).end('Bad request')}
}).listen(port, '127.0.0.1',()=>console.log('http://localhost:'+port))
