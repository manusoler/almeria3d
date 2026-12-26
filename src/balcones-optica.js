import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { forjaLirola } from './miradores-diputacion.js'

export const terracota=0xc58a7d,arenisca=0xe6c1a8
const ocre=0xbd8f6e,piedra=0xe6c6a5,cal=0xf7eedf,metal=0x323137
const lados=[-1,1]

function mascaron(m,x,y){
  m.ellipsoid(x,y,.237,.248,.278,.113,ocre,M.marble,8,5)
  m.ellipsoid(x,y-.038,.324,.136,.198,.136,piedra,M.marble,9,6)
  m.ellipsoid(x,y-.022,.447,.033,.066,.047,arenisca,M.marble,6,4)
  m.ellipsoid(x,y-.115,.437,.056,.018,.017,ocre,M.marble,5,3)
  for(const s of lados){
    m.ellipsoid(x+s*.067,y+.008,.435,.048,.019,.016,ocre,M.marble,5,3)
    for(let i=0;i<5;i++){
      const a=i*.557
      m.ellipsoid(x+s*(.071+.108*Math.sin(a)),y+.176*Math.cos(a)-.009,.343,.066,.094,.069,arenisca,M.marble,6,3)
    }
    m.tube([x+s*.186,y-.089,.29],[x+s*.244,y-.226,.323],.056,.08,arenisca,M.marble,5)
  }
  const p=j=>[x-.307*Math.cos(j*Math.PI/12),y+.042+.317*Math.sin(j*Math.PI/12),.256]
  for(let i=0;i<12;i++)m.tube(p(i),p(i+1),.061,.061,piedra,M.marble,5,false)
}

function dintel(m,x,y,detalle){
  for(const s of lados){
    m.at(pose(x+s*.664,y-.019,.203,0,0,-s*.105),()=>{
      m.box(0,0,0,.796,.122,.266,piedra,M.marble)
      if(!detalle)return
      m.ellipsoid(s*.363,-.068,.017,.087,.089,.159,arenisca,M.marble,7,5)
      const p=i=>{
        const t=i*Math.PI/5,d=.143-.009*i
        return [s*(.093+d*Math.cos(t)),d*Math.sin(t)-.139,.034]
      }
      for(let j=0;j<12;j++)m.tube(p(j),p(j+1),.023,.022,arenisca,M.marble,4,false)
    })
  }
  if(detalle)mascaron(m,x,y)
}

function vuelo(m,x,y,w,central,detalle){
  const fondo=central?.957:.561
  m.box(x,y-.083,fondo/2,w-.121,.254,fondo+.041,arenisca,M.marble)
  m.box(x,y+.031,fondo/2,w,.086,fondo+.133,piedra,M.marble)
  m.box(x,y-.241,fondo/2,w-.25,.122,fondo-.132,ocre,M.marble)
  if(central){
    for(const i of [-1,0,1]){
      const u=x+i*.827
      m.box(u,y-.361,.383,.339,.173,.743,piedra,M.marble)
      m.box(u,y-.563,.238,.272,.282,.471,arenisca,M.marble)
      if(detalle){
        m.ellipsoid(u,y-.496,.479,.143,.143,.162,arenisca,M.marble,8,4)
        m.ellipsoid(u,y-.69,.263,.102,.136,.137,ocre,M.marble,7,4)
      }
    }
  }
  forjaLirola(m,x,y+.627,fondo,w-.053,.794,detalle)
  for(const a of [.103,1.121])m.box(x,y+a,fondo,w-.011,.044,.058,metal,M.metal)
  if(!detalle)return
  for(const s of lados)m.at(pose(x+s*(w*.5-.022),y+.609,fondo*.5,Math.PI/2),()=>{
    forjaLirola(m,0,0,0,fondo,.998,true)
  })
  for(let k=0;k<8;k++)paño(m,x+(k-3.5)*w/7.17,y+.608,fondo,.029,1.014,metal,M.metal)
  if(!central)m.box(x,y+.175,.313,.729,.203,.326,0x535052,M.metal)
}

// Cinco balconeras, una sola más volada sobre tres ménsulas, y los
// pequeños bustos rodeados por una moldura semicircular.
export function balconesOptica({m,w,y,top,detalle}){
  const h=top-y,d=(w-.65)/5
  paño(m,0,(y+top)/2,0,w,h,terracota,M.buffBrick,[0,0,w/3.2,h/3.2])
  for(const s of lados)m.box(s*(w-.384)/2,y+h/2,.085,.38,h,.249,arenisca,M.marble)
  m.box(0,y-.238,.149,w,.337,.349,arenisca,M.marble)
  m.box(0,y-.388,.116,w,.073,.337,piedra,M.marble)
  for(let i=-2;i<=2;i++){
    const x=i*d,alto=3.012
    paño(m,x,y+alto/2,.028,1.911,alto,arenisca,M.marble)
    paño(m,x,y+alto/2,.044,1.583,alto,cal,M.metal)
    for(const s of lados){
      m.box(x+s*.856,y+alto/2,.109,.183,alto,.222,piedra,M.marble)
      m.box(x+s*.968,y+alto/2,.089,.049,alto,.167,ocre,M.marble)
      paño(m,x+s*.368,y+1.569,.086,.636,2.658,0x8b9596,M.window)
      if(detalle)for(const j of [1,2,3])paño(m,x+s*.368,y+.225+.668*j,.121,.661,.049,cal,M.metal)
    }
    for(const [a,b,c] of [[0,2.109,.115],[.117,2.241,.147],[.263,2.331,.092]])
      m.box(x,y+alto+a,.139,b,c,.282,a===.117?arenisca:piedra,M.marble)
    dintel(m,x,y+alto+.477,detalle)
    vuelo(m,x,y,d-.165,i===0,detalle)
  }
  m.box(0,top-.404,.125,w,.396,.317,arenisca,M.marble)
  if(detalle)for(let i=-8;i<=8;i++){
    m.box(i*w/18,top-.416,.282,.163,.316,.257,ocre,M.marble)
    m.ellipsoid(i*w/18,top-.493,.313,.083,.167,.112,piedra,M.marble,5,4)
  }
  for(const [a,b,c] of [[-.681,.082,.291],[-.231,.173,.439],[-.064,.133,.557]])
    m.box(0,top+a,c*.5,w,b,c,piedra,M.marble)
}
