import { defineConfig } from 'vite'
import {
  unlinkSync,
  readdirSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

// Each build starts from the approved temporary set. Originals stay outside the web root.
export default defineConfig(async ({ command } = {}) => {
  const root = resolve('node_modules/.cache/amilli/public')
  mkdirSync(root, { recursive: true })
  cpSync('public', root, { recursive: true })
  // Isolate review renders from the archived campaign while awaiting approval.
  const preview = resolve('docs/heritage/preview')
  if (existsSync(preview))
    cpSync(preview, join(root, 'images'), { recursive: true })
  if (existsSync('docs/flacons')) cpSync('docs/flacons',join(root,'images'),{recursive:true})
  const masters = resolve('masters/profissionais')
  const assets = [
    '1712',
    'velours',
    'brume',
    'bois',
    'soleil',
    'lirio',
    'rosa',
    'mandarina',
    'cedro',
    'inicio',
    'retorno',
    'atelie',
    'colecao',
    'orvalho',
    'frasco-body',
    'frasco-cap',
    'frasco-pump',
    'papel',
    'tecido',
  ]
  const sets = ['body', 'pump', 'cap'].map((id) =>
    existsSync(join(masters, 'frasco-' + id + '.png')),
  )
  const textures = {}
  for (const name of ['papel', 'tecido'])
    if (existsSync(join(root, 'images', name + '.webp')))
      unlinkSync(join(root, 'images', name + '.webp'))
  for (const name of assets) {
    const layer = name.startsWith('frasco-'),
      texture = ['papel', 'tecido'].includes(name)
    const src = join(masters, name + '.png')
    if (!existsSync(src) || (layer && !sets.every(Boolean))) continue
    const ratio = layer
      ? 7 / 11
      : name === 'inicio'
        ? 16 / 9
        : name === 'colecao'
          ? 1.5
          : 1
    const meta = await sharp(src).metadata()
    if (
      Math.abs(meta.width / meta.height - ratio) > 0.002 ||
      (layer && !meta.hasAlpha)
    )
      throw Error('Confira proporção e transparência de ' + src)
    for (const small of layer || texture ? [false] : [false, true]) {
      const id = name + (small ? '-m' : '')
      const file = join(root, 'images', id + '.webp')
      await sharp(src)
        .resize({
          width: layer
            ? 1050
            : small
              ? 800
              : texture
                ? 1024
                : name === 'inicio'
                  ? 2560
                  : 1600,
          withoutEnlargement: true,
        })
        .webp({ quality: small ? 81 : 90 })
        .toFile(file)
      if (texture)
        textures[name] =
          'data:image/webp;base64,' + readFileSync(file).toString('base64')
    }
  }
  return {
    base: command === 'build' ? '/AMILLI/' : '/',
    publicDir: root,
    plugins: [
      {
        name: 'amilli-assets',
        resolveId(id) {
          if (id === 'virtual:amilli') return '\0' + id
        },
        load(id) {
          if (id !== '\0virtual:amilli') return
          const images = {}
          if (process.env.AMILLI_FILE === '1')
            for (const key of readdirSync(join(root, 'images'))
              .filter((f) => f.endsWith('.webp'))
              .map((f) => f.slice(0, -5)))
              images[key] =
                'data:image/webp;base64,' +
                readFileSync(join(root, 'images', key + '.webp')).toString(
                  'base64',
                )
          return (
            'export const lens=' +
            JSON.stringify(images) +
            ', fabrics=' +
            JSON.stringify(textures)
          )
        },
      },
    ],
  }
})
