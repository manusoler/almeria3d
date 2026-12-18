// The map can be replaced without installing a bundler or the development packages.
export function embedMap(html,gzip) {
  const pattern=/<script id="map-data">globalThis\.ALMERIA_MAP="[A-Za-z0-9+/=]*"<\/script>/
  if(!pattern.test(html))throw new Error('Compila primero el juego con npm run build.')
  return html.replace(pattern,()=>'<script id="map-data">globalThis.ALMERIA_MAP="'+gzip.toString('base64')+'"</script>')
}
