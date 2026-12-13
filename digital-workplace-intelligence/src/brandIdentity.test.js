import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

test('Joonta brand assets use the approved J geometry and expose the current name', async () => {
  const jSource = readFileSync(join(appRoot, 'assets/brand-source/higgsfield-joonta-j-20261211.svg'), 'utf8')
  const sourcePaths = [...jSource.matchAll(/<path[^>]* d="([^"]+)"/g)].map((match) => match[1]).slice(1)
  assert.equal(sourcePaths.length, 7)
  for (const theme of ['light', 'dark']) {
    const mark = readFileSync(join(appRoot, `public/brand/meethub/mark-${theme}.svg`), 'utf8')
    const wordmark = readFileSync(join(appRoot, `public/brand/meethub/wordmark-${theme}.svg`), 'utf8')
    const lockup = readFileSync(join(appRoot, `public/brand/meethub/lockup-${theme}.svg`), 'utf8')
    assert.match(mark, /Joonta J mark/)
    assert.deepEqual([...mark.matchAll(/<path[^>]* d="([^"]+)"/g)].map((match) => match[1]), sourcePaths)
    assert.doesNotMatch(mark, /fill="#FFFFFF"|fill="rgb\(255,255,255\)"/)
    assert.match(wordmark, /JOONTA/)
    assert.match(wordmark, /viewBox="0 0 720 160"/)
    assert.match(wordmark, /font-weight="650" letter-spacing="-4"/)
    assert.match(wordmark, /font-family="Avenir Next, Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"/)
    const approvedSource = readFileSync(join(appRoot, `assets/brand-source/joonta-wordmark-source/joonta-wordmark-${theme}.svg`), 'utf8')
    assert.equal(wordmark, approvedSource.replace('JOONTA wordmark using the established MeetHub typography', 'JOONTA wordmark using the established typography'))
    assert.match(lockup, /JOONTA/)
    assert.doesNotMatch(`${mark}${wordmark}${lockup}`, /MeetHub/)
  }
  const favicon = readFileSync(join(appRoot, 'public/favicon.svg'), 'utf8')
  assert.match(favicon, /aria-labelledby="title desc"/)
  assert.match(favicon, /<title id="title">Joonta<\/title>/)
  assert.match(favicon, /prefers-color-scheme: dark/)
  assert.match(favicon, /viewBox="620 550 840 950"/)
  assert.match(favicon, /class="surface"/)
  assert.match(favicon, /var\(--favicon-bg\)/)
  assert.deepEqual([...favicon.matchAll(/<path[^>]* d="([^"]+)"/g)].map((match) => match[1]), sourcePaths)
  const document = readFileSync(join(appRoot, 'index.html'), 'utf8')
  assert.match(document, /<title>Joonta \| Your workday\. Connected\.<\/title>/)
  assert.match(document, /Joonta, an AmaduTown product/)
  assert.match(document, /no customer systems are connected/)
  assert.doesNotMatch(document, /MeetHub/)
  assert.equal(existsSync(join(appRoot, 'public/brand/meethub/loading-higgsfield-magi2-20261209.mp4')), false)
  assert.equal(existsSync(join(appRoot, 'public/brand/meethub/loading-joonta-symbol-20261210.mp4')), false)
  const loadingVideo = join(appRoot, 'public/brand/meethub/loading-joonta-reveal-20261211.mp4')
  const metadata = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,nb_frames,duration', '-of', 'json', loadingVideo], { encoding: 'utf8' }))
  assert.equal(metadata.streams[0].codec_name, 'h264')
  assert.equal(metadata.streams[0].width, 1920)
  assert.equal(metadata.streams[0].height, 1080)
  assert.equal(metadata.streams[0].nb_frames, '106')
  assert.equal(metadata.streams[0].duration, '4.240000')

  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { JoontaBrand } = await vite.ssrLoadModule('/src/ui.jsx')
    for (const treatment of ['mark', 'wordmark', 'lockup']) {
      const markup = renderToStaticMarkup(React.createElement(JoontaBrand, { treatment }))
      assert.match(markup, /aria-label="Joonta"/)
      assert.doesNotMatch(markup, /MeetHub|wordmark-higgsfield/)
    }
  } finally {
    await vite.close()
  }
})
