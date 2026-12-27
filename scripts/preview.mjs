import { build } from 'vite'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { resolve, extname, sep } from 'node:path'
const root = resolve(
  process.argv.includes('--offline') ? 'dist-offline' : 'dist-private',
)
if (process.argv.includes('--offline')) {
  process.env.AMILLI_FILE = '1'
  await build({
    base: './',
    build: {
      outDir: 'dist-offline',
      assetsInlineLimit: 200000,
      rollupOptions: { output: { inlineDynamicImports: true } },
    },
  })
  const html = read('dist-offline/index.html', 'utf8')
  const js = 'dist-offline/' + html.match(/<script[^>]+src="([^"]+)"/)[1]
  write(js, read(js, 'utf8').replaceAll('import.meta.url', 'document.baseURI'))
  let offline = html
    .replace(/<script type="module" crossorigin/g, '<script defer')
    .replaceAll(' crossorigin', '')
  if (!offline.includes('<script defer')) throw Error('Entrada offline ausente')
  const asset = (file) =>
    'data:' +
    (file.endsWith('svg') ? 'image/svg+xml' : 'image/webp') +
    ';base64,' +
    read(file).toString('base64')
  const css = read(
    'dist-offline/' + html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"/)[1],
    'utf8',
  ).replace(
    /url\(\.\.\/([^)]+)\)/g,
    (_, file) => 'url(' + asset('dist-offline/' + file) + ')',
  )
  const code = read(js, 'utf8').replace(/<\/script/gi, '<\\/script')
  offline = offline
    .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
    .replace(/<script defer[^>]*><\/script>/, '')
    .replace(
      /"\.\/([^"]+\.(?:svg|webp))"/g,
      (_, file) => '"' + asset('dist-offline/' + file) + '"',
    )
    .replace(
      '</body>',
      () => '<script type="module">' + code + '</script></body>',
    )
  if (
    !offline.includes('<style>') ||
    !offline.includes('<script type="module">')
  )
    throw Error('HTML incompleto')
  write('dist-offline/local.html', offline)
  console.log('file://' + root + '/local.html')
  process.exit(0)
}
await build({ base: './', build: { outDir: 'dist-private' } })
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}
const server = createServer((req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    const type = types[extname(file)]
    if (!file.startsWith(root + sep) || !type) throw Error()
    const bytes = read(file)
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    res.end(bytes)
  } catch {
    res.writeHead(404)
    res.end()
  }
})
server.on('error', (err) => {
  console.error('Prévia HTTP indisponível', err.code)
  process.exitCode = 1
})
server.listen(5173, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:5173'
  console.log(url)
  const child = spawn('tailscale', ['serve', '--https=8443', url], {
    stdio: 'inherit',
  })
  child.on('error', console.error)
  process.on('SIGTERM', () => {
    child.kill()
    server.close()
  })
})
