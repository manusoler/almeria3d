import { M, Mesh, tint } from './mesh.js'

const amber=0xe28632,red=0x9d3e1a,dark=0x672b19,ebony=0x211c1c,boxwood=0xf5c777,wire=0xc4b496

// Perfil de media caja desde el tacón del mástil hasta el botón.
// Dos entrantes dejan pasar el arco entre las puntas de los aros.
const outline=[
  [-.177,.002],[-.173,.029],[-.16,.057],[-.142,.073],[-.116,.081],[-.093,.079],
  [-.064,.074],[-.041,.083],[-.045,.074],[-.034,.063],[-.015,.057],[.003,.056],
  [.019,.059],[.032,.067],[.046,.089],[.05,.081],[.072,.095],[.093,.104],
  [.114,.103],[.138,.095],[.16,.077],[.174,.054],[.181,.028],[.183,.002]
]

function body(m,cello){
  const depth=cello?.047:.022
  for(const s of [-1,1]){
    for(let i=1;i<outline.length;i++){
      const [a,l]=outline[i-1],[b,r]=outline[i]
      const shell=(z,w,f,k)=>[s*w*f,k>0?.023+.012*(1-f*f):-depth-.008*(1-f*f),z]
      for(const k of [-1,1]){
        for(const [u,v] of [[0,.5],[.5,.82],[.82,.944],[.944,.962],[.962,1]]){
          const p=[shell(a,l,u,k),shell(b,r,u,k),shell(b,r,v,k),shell(a,l,v,k)]
          if(s*k<0)p.reverse()
          m.quad(...p,u===.944?dark:tint(k>0?amber:red,1-.346*u),M.soundboard,[s*l*u,a,s*r*v,b])
        }
      }
      m.quad([s*l,.023,a],[s*r,.023,b],[s*r,.017,b],[s*l,.017,a],red,M.plain)
      m.quad([s*l*.964,.018,a],[s*l*.964,-depth,a],[s*r*.964,-depth,b],[s*r*.964,.018,b],red,M.plaster)
      m.quad([s*l,-depth,a],[s*r,-depth,b],[s*r,-depth+.004,b],[s*l,-depth+.004,a],dark)
    }
    const hole=(x,z)=>[x*s,.034,z]
    const path=[hole(.028,-.029),hole(.034,-.025),hole(.039,.011),hole(.048,.038),hole(.042,.044)]
    for(let i=1;i<path.length;i++)m.tube(path[i-1],path[i],.0021,.0021,ebony,M.plain,6,false)
    for(const p of [path[0],path.at(-1)])m.post(p[0],p[1]-.0013,p[2],.002,.0049,ebony,M.plain,9)
    m.box(s*.041,.034,.011,.014,.0021,.0024,ebony)
  }
  m.tube([0,.02,-.159],[0,.02,-.329],.019,.011,amber,M.plaster,12)
  m.tube([0,.018,-.317],[0,.013,-.407],.011,.016,red,M.plaster,8)
  m.tube([-.021,.019,-.405],[.021,.019,-.405],.016,.016,amber,M.plaster,13)
  for(const s of [-1,1]){
    m.tube([s*.021,.019,-.405],[s*.022,.019,-.405],.013,.011,red,M.plaster,13)
    m.tube([s*.022,.019,-.405],[s*.023,.019,-.405],.006,.005,amber,M.plaster,11)
  }
  // Diapasón de ébano, puente calado, cordal y cuatro afinadores.
  m.quad([-.013,.036,-.32],[.013,.036,-.32],[.023,.053,-.042],[-.023,.053,-.042],ebony)
  for(const k of [-1,1]){
    m.quad([k*.013,.025,-.32],[k*.013,.036,-.32],[k*.023,.053,-.042],[k*.023,.043,-.042],ebony)
    m.box(k*.014,.041,.009,.009,.017,.007,boxwood)
  }
  m.box(0,.054,.009,.046,.014,.006,boxwood)
  m.tube([0,.039,.083],[0,.031,.18],.018,.006,ebony,M.plain,9)
  if(!cello)m.ellipsoid(-.047,.042,.133,.036,.012,.029,ebony,M.plain,12,6)
  for(let i=0;i<4;i++){
    const u=i-1.5,k=i%2?1:-1,z=-.333-i*.015
    m.tube([0,.017,z],[k*.031,.017,z],.0037,.003,ebony,M.plain,7)
    m.ellipsoid(k*.031,.017,z,.005,.009,.007,ebony,M.plain,7,5)
    const high=[u*.0098,.061,.009]
    for(const end of [[u*.006,.038,-.32],[u*.007,.052,.09]])
      m.tube(high,end,.00087,.00072,wire,M.metal,4,false)
    m.post(u*.007,.044,.091,.012,.0017,wire,M.metal,6)
  }
}

// La nuez está en el origen y la crin corre hacia −X. Al mover la nuez
// en las coordenadas del instrumento, la crin sigue tocando las cuerdas.
function bow(m){
  m.box(0,.006,0,.048,.019,.013,ebony)
  m.box(-.021,.007,0,.007,.018,.014,wire,M.chrome)
  m.tube([.06,.016,0],[.045,.016,0],.0042,.0042,wire,M.metal,7)
  const p=t=>[.045-.739*t,.018-.0066*Math.sin(Math.PI*t),0]
  for(let i=0;i<12;i++)
    m.tube(p(i/12),p((i+1)/12),.0052-.00018*i,.005-.00018*i,i<2?ebony:dark,M.plaster,7,false)
  m.box(-.686,.009,0,.014,.017,.009,dark)
  m.box(-.355,0,0,.661,.0021,.0088,0xffebbd,M.cloth)
}

export function stringMeshes(renderer){
  const part=fn=>{
    const mesh=new Mesh()
    fn(mesh)
    return renderer.upload(mesh)
  }
  return {violin:part(m=>body(m,false)),cello:part(m=>body(m,true)),bow:part(bow),
    pin:part(m=>m.post(0,0,0,1,.0055,wire,M.chrome,7)),
    baton:part(m=>{
      m.tube([0,0,.054],[0,0,-.045],.012,.008,0xc57836,M.plaster,9)
      m.tube([0,0,-.045],[0,0,-.387],.0058,.0029,0xfff9d1,M.plain,8)
    })}
}
