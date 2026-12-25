import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

// The app imports JSON without an import attribute, which the Next.js build allows but Node rejects.
export async function load(url, context, nextLoad) {
  if (url.endsWith('.json')) {
    return nextLoad(url, { ...context, importAttributes: { ...context.importAttributes, type: 'json' } })
  }
  return nextLoad(url, context)
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    let rel = specifier.slice(2)
    if (!rel.endsWith('.js') && !rel.endsWith('.mjs') && !rel.endsWith('.json')) {
      rel = `${rel}.js`
    }
    const target = pathToFileURL(path.join(root, rel)).href
    return nextResolve(target, context)
  }
  return nextResolve(specifier, context)
}
