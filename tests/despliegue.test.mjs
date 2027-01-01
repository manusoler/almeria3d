import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtemp, mkdir, writeFile, rm, readdir, readFile, symlink, rename } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { webFiles } from '../tools/servidor.mjs'
import { writeWeb } from '../tools/web.mjs'
import { begin,finish,publish } from '../tools/publicar.mjs'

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
  const env={...process.env,ALMERIA_REPO:pathToFileURL(repo).href,ALMERIA_ESTADO:state,GIT_TERMINAL_PROMPT:'0'}
  const run=(opts=[],ok=true)=>{
    const r=spawnSync('bash',[deploy,...opts,site],{env,encoding:'utf8',timeout:20000})
    assert.equal(r.status===0,ok,r.stdout+r.stderr)
    return r.stdout+r.stderr
  }
  async function version(n){
    await writeFile(join(src,'app.js'),'// versión '+n)
    git('add','.');git('commit','--quiet','-m','Versión '+n)
    // Solo el primer script es lo bastante largo para merecer una copia .gz.
    const files=webFiles('<body><!--game-scripts--></body>','const n='+n+(n===1?';'+'//'.repeat(400):''),
      {cielo:Buffer.from('cielo')},Buffer.from('ciudad'))
    await writeWeb(src,files)
    const sha=publish(src)
    return {sha,index:files.get('index.html').toString()}
  }
  const first=await version(1)
  assert.equal(publish(src),first.sha)
  // Un commit hecho mientras se compila no se publica con la web anterior.
  assert.throws(()=>finish(src),/ha cambiado/)
  begin(src)
  assert.equal(finish(src),first.sha)
  begin(src)
  git('commit','--quiet','--allow-empty','-m','A destiempo')
  assert.throws(()=>finish(src),/ha cambiado/)
  assert.equal(git('branch','--show-current'),'master')
  assert.equal(git('status','--porcelain'),'')
  assert.deepEqual(git('ls-tree','--name-only',first.sha).split('\n'),['SHA256SUMS','index.html','recursos'])
  const index=join(site,'index.html'),assets=join(site,'recursos')
  const read=()=>readFile(index,'utf8')
  await mkdir(site,{recursive:true})
  const url=env.ALMERIA_REPO
  delete env.ALMERIA_REPO
  assert.match(run([],false),/ALMERIA_REPO/)
  assert.deepEqual(await readdir(site),[])
  env.ALMERIA_REPO=url
  await writeFile(index,'Otra web')
  run([],false)
  assert.equal(await read(),'Otra web')
  await rm(index)
  run()
  delete env.ALMERIA_REPO
  assert.equal(await read(),first.index)
  assert.deepEqual((await readdir(site)).sort(),['index.html','recursos'])
  // El servidor crea la copia para gzip_static, sin fecha y con el mismo
  // contenido. Los recursos ya comprimidos y el índice se quedan sin ella.
  const copias=(await readdir(assets)).filter(name=>/\.(?:gz|br)$/.test(name))
  assert.ok(copias.every(name=>/^(?:juego|datos)-[a-f0-9]{14}\.js\.(?:gz|br)$/.test(name)))
  const gz=copias.filter(name=>name.startsWith('juego-') && name.endsWith('.gz'))
  assert.equal(gz.length,1)
  const copia=await readFile(join(assets,gz[0]))
  assert.equal(copia.readUInt32LE(4),0)
  assert.deepEqual(gunzipSync(copia),await readFile(join(assets,gz[0].slice(0,-3))))
  assert.match(run(),/ 0 archivos/)
  assert.deepEqual((await readdir(assets)).filter(name=>/\.(?:gz|br)$/.test(name)),copias)
  assert.deepEqual(await readFile(join(assets,gz[0])),copia)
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
  // Three releases, with an old but intact rollback version. The
  // activation timestamp lives in the private ledger, not the public tree.
  const js=(release)=>join(assets,release.index.match(/juego-[a-z0-9]+\.js/)[0])
  const third=await version(3)
  run()
  const ledger=join(state,(await readdir(state))[0],'creados')
  const age=async()=>writeFile(ledger,(await readFile(ledger,'utf8')).replace(/^\d+ /gm,'1500000000 '))
  const extra=join(assets,'ajeno-1234567890abcd.js')
  await writeFile(extra,'Fichero externo')
  assert.ok((await readFile(js(first),'utf8')).includes('n=1'))
  // Una copia ajena con otro contenido no se toca al retirar el recurso.
  await writeFile(extra+'.gz','Copia externa')
  assert.ok((await readdir(assets)).includes(gz[0]))
  await age()
  assert.match(run(),/Recursos antiguos retirados · 1/)
  await assert.rejects(readFile(js(first)),{code:'ENOENT'})
  await assert.rejects(readFile(js(first)+'.gz'),{code:'ENOENT'})
  assert.equal(await readFile(extra,'utf8'),'Fichero externo')
  assert.equal(await readFile(extra+'.gz','utf8'),'Copia externa')
  assert.equal(await readFile(js(second),'utf8'),'const n=2')
  assert.equal(await readFile(js(third),'utf8'),'const n=3')
  run(['--anterior'])
  assert.equal(await read(),second.index)
  run()
  await version(4)
  // Miss a deployment. The shallow clone must still be able to advance.
  const latest=await version(5)
  run()
  await writeFile(js(second),'cambio local')
  await age()
  run()
  assert.equal(await readFile(js(second),'utf8'),'cambio local')
  assert.equal(await read(),latest.index)
  // Simulate an incomplete release on the server. No local or public Git
  // checkout is rewritten, and the previous index stays visible.
  const broken=join(dir,'error')
  git('clone','-q','-b','web',repo,broken)
  await writeFile(join(broken,'index.html'),'sin verificación')
  git('-C',broken,'-c','user.name=Prueba','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qam','Prueba de fallo')
  git('-C',broken,'push','--quiet','origin','web')
  run([],false)
  assert.equal(await read(),latest.index)
})
