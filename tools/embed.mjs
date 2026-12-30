import { replaceMap } from '../src/pack.js'

// The map can be replaced without installing a bundler or the development packages.
export function embedMap(html,gzip) {
  const updated=replaceMap(html,gzip.toString('base64'))
  if(!updated)throw new Error('Compila primero el juego con npm run build.')
  return updated
}
