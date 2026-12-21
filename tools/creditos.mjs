import { readFile } from 'node:fs/promises'

// Use the same notices in development, on the VPS and in portable copies.
export async function gamePage(){
  const [html,notice,license,mediaPipe]=await Promise.all(
    ['index.html','NOTICE','LICENSE','docs/licencia-mediapipe.txt'].map(path=>
      readFile(new URL('../'+path,import.meta.url),'utf8')))
  // MediaPipe includes Apache 2.0 followed by additional notices.
  const terms=mediaPipe.startsWith(license)?mediaPipe:license+'\n'+mediaPipe
  const text=(notice+'\n'+terms).replaceAll('&','&amp;').replaceAll('<','&lt;')
  if(!html.includes('<!--legal-text-->'))throw Error('Falta el espacio para las licencias en los créditos.')
  return html.replace('<!--legal-text-->',()=>text)
}
