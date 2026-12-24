import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createCodeRenderer } from '@shelamkoff/rector-renderer-code'

test('late syntax highlighting preserves the exact source and leaves the retired view unchanged', { timeout: 5000 }, async t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://reader.test/', pretendToBeVisual: true })
  const { document } = window
  const renderer = createCodeRenderer('reader', {})
  const data = { code: 'const label = "<First> & <Last>"', language: 'javascript' }
  const parse = html => {
    const template = document.createElement('template')
    template.innerHTML = html
    return template.content
  }
  const output = renderer.render({ type: renderer.type, id: 'one', data }, parse, { ownerDocument: document })
  t.after(() => { renderer.destroy?.(output); window.close() })
  document.querySelector('main').append(output)
  const code = output.querySelector('code')
  const other = renderer.render({ type: renderer.type, id: 'two', data }, parse, { ownerDocument: document })
  const retired = other.querySelector('code')
  renderer.destroy(other)
  const original = retired.innerHTML
  if (!code.querySelector('span')) {
    await new Promise(resolve => {
      const observer = new window.MutationObserver(() => {
        if (!code.querySelector('span')) return
        observer.disconnect()
        resolve()
      })
      observer.observe(code, { childList: true, subtree: true })
    })
  }
  assert.equal(code.textContent, data.code)
  assert.equal(code.querySelector('first, last'), null)
  assert.equal(retired.innerHTML, original)
})
