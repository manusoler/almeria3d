import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, random, TAU } from './math.js'
import { M, tint } from './mesh.js'

const blanco=0xfef5e0,carbon=0x293133,gris=0xa8b5b6,acero=0xbebdb9
const rojo=0xe55733,rosa=0xf69278,perla=0xdcceba,tinto=0x974652
const lados=[-1,1],crema=0xf0dda8,metalOscuro=0x6e7179

function ojo(m,x,y,z,r){
  m.ellipsoid(x,y,z,r*1.287,r,r*1.253,blanco,M.plaster,6,3)
  m.ellipsoid(x,y+r*.678,z,r*.916,r*.754,r*.94,0x151923,M.glass,6,3)
}

function pez(m,k){
  const roca=k===1,sardina=k===5,salmonete=k===4
  const c=[0,0xe04428,0x7f9199,0,0xc96a6a,0x52768b][k]
  const l=roca?.281:sardina?.218:.317,d=sardina?.047:roca?.132:.1,h=d*.774
  m.ellipsoid(0,0,0,l,h,d,tint(c,1.235),M.metal,9,4)
  m.ellipsoid(-.02,h*.423,-d*.364,l*.81,h*.633,d*.53,c,M.metal,8,4)
  for(const s of lados){
    const extremo=[l*1.223,h*.221,s*d*.752]
    m.tri([l*.628,h*.431,0],extremo,[l*.977,h*.134,0],c)
    m.tri([l*.628,h*.431,0],[l*.977,h*.134,0],extremo,c)
  }
  if(roca){
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.045
      m.tri([x,0,-.076],[x+.038,.011,-.183],[x+.052,.042,-.067],0xd57734)
    }
  }else if(!sardina){
    m.tri([-.064,0,-d*.796],[.134,.006,-d*1.527],[.067,.029,-d*.762],c)
    m.tube([-.167,h*.773,.014],[.167,h*.764,.014],.009,.008,salmonete?0xf9b772:crema,M.metal,4,false)
  }
  m.tri([-l*.51,h,.011],[l*.182,h*.84,d*.625],[-l*.159,h,.058],c)
  ojo(m,-l*.669,h*.726,-d*.111,sardina?.017:.024)
}

function gamba(m){
  // La cola se curva sobre el hielo, con dos antenas en el extremo opuesto.
  const punto=i=>[.115*Math.sin(i*.519)-.032,.024*Math.sin(i*.489),-.099*Math.cos(i*.519)]
  for(let i=0;i<6;i++)m.tube(punto(i),punto(i+1),.049-.005*i,.04-.004*i,i%2?rosa:rojo,M.plaster,6,false)
  m.ellipsoid(-.098,.004,-.098,.093,.051,.056,rojo,M.plaster,7,3)
  for(const s of lados){
    m.tube([-.14,.036,-.1],[.174,.038,-.152+.051*s],.006,.002,rojo,M.plaster,3,false)
    m.tri(punto(6),[-.133,.015,.096+.062*s],[-.108,.005,.086],rosa)
    m.post(-.125,.032,-.096+.021*s,.027,.009,carbon,M.glass,5)
  }
}

function pulpo(m){
  m.ellipsoid(-.076,.052,-.014,.133,.107,.116,tinto,M.plaster,8,5)
  for(let i=0;i<8;i++){
    const p=j=>[.053+.083*j*Math.cos(i*TAU/8+.15*j),.035+.013*Math.sin(i+j),.067*j*Math.sin(i*TAU/8+.15*j)]
    for(let j=0;j<3;j++)m.tube(p(j),p(j+1),.045-.011*j,.034-.011*j,j===1?0xc3787a:tinto,M.plaster,5,false)
  }
  ojo(m,.012,.124,.021,.022)
}

function calamar(m){
  m.ellipsoid(-.052,.011,0,.177,.07,.092,perla,M.plaster,8,4)
  for(const s of lados){
    m.tri([-.069,.029,0],[-.189,.028,s*.135],[-.222,.017,0],rosa)
    for(const i of [1,2])m.tube([.081,.014,0],[.215+.05*i,.01,.039*s*i],.021,.009,blanco,M.plaster,5,false)
  }
  ojo(m,.073,.061,.022,.021)
}

function bandeja(m,t,x,k){
  const rng=random(t.n*127+k*431)
  const tipo=t.i,ancho=tipo===0?.421:tipo===5?.493:.753
  m.box(x,.965,.012,1.694,.126,.865,gris,M.chrome)
  m.box(x,1.031,.012,1.647,.063,.825,0xe0eaef,M.plaster)
  for(let j=0;j<12;j++){
    const u=x+(rng()-.5)*1.517,v=(rng()-.5)*.717
    m.at(pose(u,1.067,v,rng()*Math.PI,0,rng()*.51),()=>m.box(0,0,0,.091,.057,.091,j%2?blanco:gris,M.glass))
  }
  const n=tipo===0?4:tipo===5?3:2
  for(let i=0;i<n;i++){
    const u=x+ancho*(i+.5-n/2)
    for(const s of lados){
      m.at(pose(u,1.105,s*.166,(s<0?Math.PI:0)+rng()*.23+.146),()=>{
        if(tipo===0)gamba(m)
        else if(tipo===3)pulpo(m)
        else if(tipo===6)calamar(m)
        else pez(m,tipo)
      })
    }
  }
}

export function mostrador(m,r,t){
  const {x,z,s,n,nombre}=t
  m.at(pose(x,0,z,s<0?Math.PI:0),()=>{
    m.box(0,.499,-.169,5.673,.987,1.225,acero,M.chrome)
    m.box(0,.133,.447,5.707,.178,.044,carbon,M.metal)
    for(let j=-2;j<3;j++)m.box(1.103*j,.564,.45,1.079,.631,.016,gris,M.metal)
    for(const i of [-1,0,1])bandeja(m,t,i*1.788,i+1)
    for(const a of lados){
      const u=a*2.821
      m.post(u,0,.011,3.713,.122,blanco,M.plaster,8)
      for(const h of [.88,2.532,3.092])m.post(u,h,.011,.158,.132,acero,M.chrome,8)
    }
    m.box(0,2.869,.013,5.57,.574,.142,0xffffee,M.lamp)
    for(const y of [2.59,3.154])m.box(0,y,.024,5.592,.039,.159,gris,M.metal)
    letters(m,String(n),[-2.093,2.868,.095],[1,0],.84,.517,carbon)
    letters(m,'PESCADERÍA',[.338,2.991,.095],[1,0],1.787,.195,0x406352)
    letters(m,nombre,[.339,2.759,.095],[1,0],3.496,.259,carbon)
    // Tablilla del género y la balanza del puesto, fuera del pasillo.
    m.box(.878,1.292,.348,.016,.432,.019,carbon,M.metal)
    paño(m,.878,1.469,.362,.744,.246,0x233d43)
    letters(m,nombre,[.878,1.47,.374],[1,0],.701,.149,blanco)
    m.box(2.237,1.263,-.212,.592,.227,.427,acero,M.metal)
    m.box(2.237,1.422,-.212,.605,.08,.473,blanco)
    m.post(2.487,1.372,-.338,.558,.03,metalOscuro,M.metal,6)
    m.box(2.237,1.961,-.338,.567,.217,.092,carbon)
    letters(m,'0,00',[2.237,1.964,-.283],[1,0],.474,.154,0x96edbc,null,M.backlit)
  })
  r.block(x,z-.148*s,5.94,1.293,2.674)
}
