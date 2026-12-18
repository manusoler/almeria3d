import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtemp, mkdir, writeFile, rm, readdir, readFile, symlink, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { webFiles } from '../tools/servidor.mjs'
import { writeWeb } from '../tools/web.mjs'
import { publish } from '../tools/publicar.mjs'

const deploy=fileURLToPath(new URL('../actualizar-almeria.sh',import.meta.url))
const linux=process.platform==='linux' && ['git','flock','bash','tar'].every(cmd=>spawnSync(cmd,['--version']).status===0)

test('Publicación en Git, pull incremental en un subdirectorio, fallo y vuelta atrás', { skip:!linux },async t=>{
  const dir=await mkdtemp(join(tmpdir(),'almeria-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const src=join(dir,'src'),repo=join(dir,'git'),state=join(dir,'privado')
  const site=join(dir,'mi sitio','almeria')
  await mkdir(src)
  const git=(...args)=>execFileSync('git',args,{cwd:src,encoding:'utf8'}).trim()
  git('init','--quiet','--initial-branch=master')
  git('config','user.name','Prueba local')
  git('config','user.email','prueba@example.invalid')
  git('config','commit.gpgsign','false')
  git('init','--quiet','--bare',repo)
  git('remote','add','origin',repo)
  await writeFile(join(src,'.gitignore'),'dist/\n')
  const env={...process.env,ALMERIA_REPO:repo,ALMERIA_ESTADO:state,GIT_TERMINAL_PROMPT:'0'}
  const run=(opts=[],ok=true)=>{
    const r=spawnSync('bash',[deploy,...opts,site],{env,encoding:'utf8',timeout:20000})
    assert.equal(r.status===0,ok,r.stdout+r.stderr)
    return r.stdout+r.stderr
  }
  async function version(n){
    await writeFile(join(src,'app.js'),'// versión '+n)
    git('add','.');git('commit','--quiet','-m','Versión '+n)
    const files=webFiles('<body><!--game-scripts--></body>','const n='+n,
      {cielo:Buffer.from('cielo')},Buffer.from('ciudad'))
    await writeWeb(src,files)
    const sha=publish(src)
    return {sha,index:files.get('index.html').toString()}
  }
  const first=await version(1)
  assert.equal(publish(src),first.sha)
  assert.equal(git('branch','--show-current'),'master')
  assert.equal(git('status','--porcelain'),'')
  assert.deepEqual(git('ls-tree','--name-only',first.sha).split('\n'),['SHA256SUMS','index.html','recursos'])
  const index=join(site,'index.html'),assets=join(site,'recursos')
  const read=()=>readFile(index,'utf8')
  await mkdir(site,{recursive:true})
  await writeFile(index,'Otra web')
  run([],false)
  assert.equal(await read(),'Otra web')
  await rm(index)
  run()
  assert.equal(await read(),first.index)
  assert.deepEqual((await readdir(site)).sort(),['index.html','recursos'])
  assert.match(run(),/ 0 archivos/)
  const before=await readdir(assets)
  const second=await version(2)
  assert.match(run(),/ 2 archivos/)
  assert.equal(await read(),second.index)
  assert.ok(before.every(name=>!name.includes('.html')))
  for(const name of before)assert.ok((await readdir(assets)).includes(name))
  assert.ok(run(['--estado']).includes(second.sha))
  // Losing access to the remote must never interrupt the current game.
  await rename(repo,repo+'-fuera')
  run([],false)
  assert.equal(await read(),second.index)
  run(['--anterior'])
  assert.equal(await read(),first.index)
  await rename(repo+'-fuera',repo)
  run()
  assert.equal(await read(),second.index)
  const file=join(assets,before.find(s=>s.startsWith('cielo-')))
  await writeFile(file,'roto')
  assert.match(run(),/ 1 archivos/)
  assert.equal(await readFile(file,'utf8'),'cielo')
  await rm(file)
  await symlink(index,file)
  run([],false)
  assert.equal(await read(),second.index)
  await rm(file)
  run()
  // Simulate an incomplete release on the server. No local or public Git
  // checkout is rewritten, and the previous index stays visible.
  const broken=join(dir,'error')
  git('clone','-q','-b','web',repo,broken)
  await writeFile(join(broken,'index.html'),'sin verificación')
  git('-C',broken,'-c','user.name=Prueba','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qam','Prueba de fallo')
  git('-C',broken,'push','--quiet','origin','web')
  run([],false)
  assert.equal(await read(),second.index)
})
