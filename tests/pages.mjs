import assert from 'node:assert/strict'
import fs from 'node:fs'
const base = 'https://httpsdebs.github.io/AMILLI/'
const html = fs.readFileSync('dist/index.html', 'utf8')
const files = new Set()
function audit(path, from = base) {
  if (/^(data:|#|mailto:|tel:)/.test(path)) return
  const url = new URL(path, from)
  assert(url.href.startsWith(base), url.href)
  const file =
    'dist/' + decodeURIComponent(url.pathname.slice('/AMILLI/'.length))
  assert(fs.statSync(file).isFile(), file)
  if (files.has(file)) return
  files.add(file)
  if (file.endsWith('.css')) {
    for (const [, ref] of fs
      .readFileSync(file, 'utf8')
      .matchAll(/url\(["']?([^"')]+)["']?\)/g))
      audit(ref, url)
  }
}
for (const [, ref] of html.matchAll(/(?:src|srcset|href)="([^"]+)"/g))
  audit(ref)
for (const id of [
  '1712',
  'velours',
  'brume',
  'bois',
  'soleil',
  'lirio',
  'rosa',
  'mandarina',
  'cedro',
  'retorno',
  'colecao',
  'atelie',
  'inicio',
  'orvalho',
]) {
  for (const variant of ['', '-m']) audit('images/' + id + variant + '.webp')
}
audit('images/macro.webp')
for (const id of ['1712', 'velours', 'brume', 'bois', 'soleil'])
  for (const ml of [30, 50]) {
    audit('images/' + (id === '1712' ? 'retrato' : id) + '-' + ml + '.webp')
    audit('images/case-' + id + '-' + ml + '.webp')
  }
for (const part of ['cap', 'pump', 'body'])
  audit('images/frasco-' + part + '.webp')
for (const id of ['1712', 'velours', 'brume', 'bois', 'soleil'])
  for (const view of ['closed', 'case'])
    audit('images/' + view + '-' + id + '.webp')
for (const id of ['broto-aprovado', 'estojo-paisagem', 'flor', 'fundo'])
  audit('images/' + id + '.webp')
for (const id of [
  'retrato',
  'jardim',
  'sala',
  'lago',
  'cedros',
  'pomar',
  'manha',
  'velas',
  'cinza',
  'lua',
  'poente',
])
  for (const variant of ['', '-m']) audit('images/' + id + variant + '.webp')
const modules = fs.readdirSync('dist/assets').filter((f) => f.endsWith('.js'))
assert(modules.some((f) => f.startsWith('studio-')))
for (const name of modules) {
  const js = fs.readFileSync('dist/assets/' + name, 'utf8')
  for (const [, file] of js.matchAll(/["'](\.\/[^"']+\.js)["']/g))
    audit(file, base + 'assets/' + name)
}
assert(!fs.existsSync('dist/local.html'))
console.log(files.size, 'recursos e caminhos verificados em /AMILLI/')
