import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, lstatSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

// The release branch has a separate history of static files. Building a
// tree from specific blobs leaves the developer's checkout and index alone.
export function publish(root=fileURLToPath(new URL('../',import.meta.url))){
  const git=(args,input)=>execFileSync('git',args,{cwd:root,input,encoding:'utf8'}).trim()
  if(git(['branch','--show-current'])!=='master' || git(['status','--porcelain']))
    throw new Error('Publica desde master con los cambios guardados en un commit.')
  const source=git(['rev-parse','HEAD'])
  const manifest=readFileSync(join(root,'dist','SHA256SUMS'))
  const files=new Map([['SHA256SUMS',manifest]])
  for(const line of manifest.toString().trimEnd().split('\n')){
    const parts=/^([0-9a-f]{64})  (index\.html|recursos\/[a-z0-9_-]+-([a-f0-9]{14})\.(?:webp|bin|js))$/.exec(line)
    if(!parts || files.has(parts[2]))throw new Error('Manifiesto de publicación incorrecto.')
    const [,sum,name,short]=parts
    const path=join(root,'dist',name)
    if(!lstatSync(path).isFile())throw new Error('Archivo de publicación no válido.')
    const bytes=readFileSync(path)
    if(createHash('sha256').update(bytes).digest('hex')!==sum || short && !sum.startsWith(short))
      throw new Error('Recurso distinto al generado '+name)
    files.set(name,bytes)
  }
  if(!files.has('index.html') || files.size<4)throw new Error('Falta parte de la web.')
  // Use Git's object store directly. Never reset, switch or force a branch.
  const top=[],nested=[]
  for(const [name,bytes] of files){
    const oid=git(['hash-object','-w','--stdin'],bytes)
    const [dir,file]=name.split('/')
    const list=file?nested:top
    list.push('100644 blob '+oid+'\t'+(file||dir)+'\n')
  }
  const folder=git(['mktree'],nested.join(''))
  top.push('040000 tree '+folder+'\trecursos\n')
  const tree=git(['mktree'],top.join(''))
  const remote='refs/heads/web'
  const previous=git(['ls-remote','--heads','origin',remote]).split('\t')[0]
  if(previous){
    git(['fetch','--quiet','--no-tags','origin',remote])
    if(git(['rev-parse','FETCH_HEAD'])!==previous)
      throw new Error('La rama web acaba de cambiar. Vuelve a ejecutar la publicación.')
    if(!git(['ls-tree','--name-only',previous,'SHA256SUMS']))
      throw new Error('La rama web ya contiene otro proyecto.')
  }
  const same=previous && git(['rev-parse',previous+'^{tree}'])===tree
  const sha=same?previous:git(['commit-tree',tree,...(previous?['-p',previous]:[]),
    '-m','Almería web · '+source])
  git(['push','--atomic','origin',source+':refs/heads/master',sha+':'+remote])
  console.log('Código '+source.slice(0,10)+' · Web '+sha.slice(0,10)+(same?' ya disponible':' publicada en Git'))
  return sha
}
// La compilación y las pruebas tardan. Si entretanto se hace otro commit,
// dist/ ya no le corresponde. La marca queda en la carpeta privada de Git.
const marca=git=>git(['rev-parse','--path-format=absolute','--git-path','almeria-publicar'])
export function begin(root=fileURLToPath(new URL('../',import.meta.url))){
  const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
  if(git(['status','--porcelain']))throw new Error('Publica desde master con los cambios guardados en un commit.')
  writeFileSync(marca(git),git(['rev-parse','HEAD']))
}
export function finish(root=fileURLToPath(new URL('../',import.meta.url))){
  const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
  let started=''
  try{started=readFileSync(marca(git),'utf8')}catch{}
  if(started!==git(['rev-parse','HEAD']))
    throw new Error('El código ha cambiado desde que empezó la compilación. Vuelve a ejecutar npm run publicar.')
  const sha=publish(root)
  rmSync(marca(git))
  return sha
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='--inicio')begin()
  else finish()
}
