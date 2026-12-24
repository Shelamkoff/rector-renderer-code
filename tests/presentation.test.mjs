import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createCodeRenderer } from '@shelamkoff/rector-renderer-code'

test('copy uses the literal source once and pending clipboard work cannot revive a retired control', async t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://example.test/', pretendToBeVisual: true })
  const { document } = window
  t.after(() => window.close())
  const renderer = createCodeRenderer('reader', { 'renderer.code.copy': 'Копировать' })
  const render = data => renderer.render({ type: renderer.type, id: 'one', data },
    text => document.createTextNode(text), { ownerDocument: document })
  const writes = []
  let finish
  Object.defineProperty(window.navigator, 'clipboard', { value: {
    writeText(text) {
      writes.push(text)
      return new Promise(resolve => { finish = resolve })
    },
  } })
  const code = 'const tag = "<b>"\n  term && other'
  const output = render({ code, language: 'plaintext', fontSize: 16 })
  document.body.append(output)
  const button = output.querySelector('button')
  assert.equal(button.title, 'Копировать')
  assert.equal(output.querySelector('code').textContent, code)
  button.click()
  assert.deepEqual(writes, [code])
  renderer.destroy(output)
  finish()
  await new Promise(resolve => setImmediate(resolve))
  button.click()
  assert.deepEqual(writes, [code])
  assert.equal(button.title, 'Копировать')
  assert.equal(button.classList.contains('reader-code__copy--success'), false)
})
