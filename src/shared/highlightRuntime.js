import { createHighlightRuntime } from '@shelamkoff/rector-model/shared/highlightRuntime.js'

/** @typedef {import('@shelamkoff/rector-model/shared/highlightRuntime.js').HighlightRuntime} HighlightRuntime */
export const HIGHLIGHT_RUNTIME_VERSION = '11.11.1'
export const { getHighlightRuntime, setHighlightRuntime, loadHighlightRuntime, highlightCode } =
  createHighlightRuntime(() => import('highlight.js'))
