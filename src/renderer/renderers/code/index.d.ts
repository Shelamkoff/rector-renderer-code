/**
 * Code block renderer with syntax highlighting
 * Uses highlight.js for syntax highlighting with auto-detection
 * @see https://highlightjs.org/
 * @param {string} classPrefix
 * @param {Record<string, import('@shelamkoff/rector-model/shared/localeTypes.js').LocaleValue>} locale
 * @returns {import('@shelamkoff/rector-model/renderer/runtimeTypes.js').BlockRendererDefinition<import('@shelamkoff/rector-model/shared/blockDataTypes.js').CodeBlock>}
 */
export function createCodeRenderer(classPrefix: string, locale: Record<string, import("@shelamkoff/rector-model/shared/localeTypes.js").LocaleValue>): import("@shelamkoff/rector-model/renderer/runtimeTypes.js").BlockRendererDefinition<import("@shelamkoff/rector-model/shared/blockDataTypes.js").CodeBlock>;
