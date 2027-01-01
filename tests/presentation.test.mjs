import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createCodeRenderer } from '@shelamkoff/rector-renderer-code'

test('only the latest copy attempt can show success or failure', async t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://reader.test/' })
  const { document } = window
  const responses = []
  Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: {
    writeText: () => new Promise((resolve, reject) => responses.push({ resolve, reject })),
  } })
  const renderer = createCodeRenderer('reader', { 'renderer.code.copyError': 'Copie impossible' })
  const output = renderer.render({ type: renderer.type, id: 'one', data: {
    code: 'Source', language: 'plaintext',
  } }, text => document.createTextNode(text), { ownerDocument: document })
  document.body.append(output)
  t.after(() => { renderer.destroy(output); window.close() })
  const button = output.querySelector('button')
  const status = output.querySelector('[role=status]')
  const copied = () => button.classList.contains('reader-code__copy--success')
  const settle = () => new Promise(resolve => setImmediate(resolve))

  button.click()
  responses[0].resolve()
  await settle()
  assert.equal(copied(), true)
  button.click()
  button.click()
  responses[2].reject(new Error('Denied'))
  responses[1].resolve()
  await settle()
  assert.equal(copied(), false)
  assert.equal(status.textContent, 'Copie impossible')

  button.click()
  responses[3].resolve()
  await settle()
  assert.equal(copied(), true)
  assert.equal(status.textContent, '')
  delete window.navigator.clipboard
  button.click()
  assert.equal(copied(), false)
  assert.equal(status.textContent, 'Copie impossible')
})

test('moving an entire code block to another document retires its original clipboard access', async t => {
  const { window } = new JSDOM('<iframe></iframe>')
  const { document } = window
  const destination = document.querySelector('iframe').contentDocument
  const writes = []
  Object.defineProperty(window.navigator, 'clipboard', { value: {
    writeText: code => new Promise(resolve => writes.push({ code, resolve })),
  } })
  const renderer = createCodeRenderer('reader', {})
  const output = renderer.render({ data: { code: 'Example', language: 'plaintext' } },
    text => document.createTextNode(text), { ownerDocument: document })
  t.after(() => { renderer.destroy(output); window.close() })
  document.body.append(output)
  const button = output.querySelector('button')
  button.click()
  destination.body.append(output)
  writes[0].resolve()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(button.classList.contains('reader-code__copy--success'), false)
  button.click()
  assert.equal(writes.length, 1)
})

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
  output.addEventListener('click', event => event.preventDefault(), { capture: true, once: true })
  button.click()
  assert.deepEqual(writes, [], 'a cancelled click must not overwrite the clipboard')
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
