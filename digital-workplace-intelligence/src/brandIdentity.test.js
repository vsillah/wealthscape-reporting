import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

test('Joonta brand assets keep the inherited mark and expose the current name', async () => {
  for (const theme of ['light', 'dark']) {
    const mark = readFileSync(join(appRoot, `public/brand/meethub/mark-${theme}.svg`), 'utf8')
    const wordmark = readFileSync(join(appRoot, `public/brand/meethub/wordmark-${theme}.svg`), 'utf8')
    const lockup = readFileSync(join(appRoot, `public/brand/meethub/lockup-${theme}.svg`), 'utf8')
    assert.match(mark, /Joonta mark/)
    assert.match(wordmark, /JOONTA/)
    assert.match(lockup, /JOONTA/)
    assert.doesNotMatch(`${mark}${wordmark}${lockup}`, /MeetHub/)
  }
  assert.match(readFileSync(join(appRoot, 'public/favicon.svg'), 'utf8'), /Joonta/)
  assert.equal(existsSync(join(appRoot, 'public/brand/meethub/loading-higgsfield-magi2-20261209.mp4')), false)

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
