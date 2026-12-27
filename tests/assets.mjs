import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import configure from '../vite.config.js'
const cwd = process.cwd()
const temp = await mkdtemp(join(tmpdir(), 'amilli-assets-'))
try {
  process.chdir(temp)
  const dir = 'masters/profissionais/'
  await mkdir(dir, { recursive: true })
  await mkdir('public/images', { recursive: true })
  const base = await readFile(join(cwd, 'public/images/1712.webp'))
  await writeFile('public/images/1712.webp', base)
  const file = dir + '1712.png'
  await sharp(base).png().toFile(file)
  const { publicDir } = await configure()
  const asset = join(publicDir, 'images/1712.webp')
  assert.notDeepEqual(await readFile(asset), base)
  assert.equal(
    (await sharp(join(publicDir, 'images/1712-m.webp')).metadata()).width,
    506,
  )
  await rm(file)
  await configure()
  assert.deepEqual(await readFile(asset), base)
  await sharp(base).resize(320, 180).png().toFile(file)
  await assert.rejects(configure(), /proporção/)
  console.log('Troca, redução sem ampliação, restauração e proporção OK')
} finally {
  process.chdir(cwd)
  await rm(temp, { recursive: true, force: true })
}
