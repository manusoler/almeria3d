import { maquina } from './alzados-escorpio.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { ventana } from './ventanas.js'

const trigo=0xd6bb8f,negro=0x221f23,cal=0xfffaeb,oro=0xe6b857,laton=0x966948
const flores=[0xc52746,0xca556a,0x973d82,0xce2c39,0xde8bd0],lados=[-1,1]
const alto=3.339
// Ejes desde el vértice de Minero. El frente de García Alix es algo
// oblicuo y el hueco central de la otra cara deja entrar a la sala.
export const ancho=6.294,fondo=8.037,entrada=3.084,paso=1.734

const minero=[[.324,1.728],[entrada-paso/2,entrada+paso/2],[4.404,ancho-.437]]
const alix=[[.386,3.745],[4.326,fondo-.33]]

// La transparencia se dibuja después del fondo, también al mirar
// desde las sillas. Sólo el hueco central de Minero se deja abierto.
export function cristalesCyrano(world,[x,z],y,giro,lado){
  const m=new Mesh(20)
  for(const [a,vanos,u] of [[giro,minero,0],[lado,alix,-fondo]]){
    m.at(pose(x,y,z,a),()=>{
      for(const hueco of vanos){
        if(hueco===minero[1])continue
        const [l,r]=hueco
        paño(m,u+(l+r)/2,1.604,.003,r-l,2.733,0x829193,M.autoGlass)
      }
    })
  }
  world.attachLandmark(x,z,m,9.043,126,0,false,true)
}

function jardineras(m,x,w,detalle,k){
  m.box(x,4.069,.128,w,.248,.251,laton,M.iroko)
  const n=Math.max(3,Math.round(w/.288))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const col=flores[(i+2*k)%flores.length]
    m.ellipsoid(u,4.228,.191,.221,.142,.156,0x455b2f,M.grass,5,3)
    if(detalle){
      const h=.158+.07*((i+k)%5)
      m.ellipsoid(u,4.336-h/2,.287,.113,h*.61,.081,i%4?col:0x556b30,M.grass,5,3)
      m.ellipsoid(u+.079,4.312,.219,.095,.086,.117,col,M.plaster,5,3)
    }
  }
}

function taza(m,x,y,z,r){
  m.tube([x,y,z],[x,y,z+.009],r,r,cal,M.metal,9)
  m.tube([x+.34*r,y+1.24*r,z],[x+.61*r,y+2.01*r,z],.011,.008,cal,M.metal,4)
}

function bandera(m,detalle){
  const u=.214,y=3.943,z=.647
  m.box(u,y,.157,.052,.548,.046,negro,M.metal)
  for(const s of lados)m.box(u,y+s*.223,.339,.052,.042,.426,negro,M.metal)
  m.tube([u-.061,y,z],[u+.061,y,z],.407,.407,negro,M.metal,detalle?24:12)
  for(const s of lados)m.at(pose(u+s*.063,y,z,-s*Math.PI/2),()=>{
    m.tube([0,0,0],[0,0,.009],.391,.391,cal,M.metal,23)
    m.tube([0,0,.012],[0,0,.023],.371,.371,0x27232c,M.metal,23)
    taza(m,0,.109,.032,.069)
    letters(m,'CYRANO',[0,-.074,.042],[1,0],.581,.132,cal)
  })
}

function marquesina(m,w,detalle){
  const l=.044,r=w-.093,d=1.054
  m.quad([l,3.223,d],[r,3.223,d],[r,3.593,0],[l,3.593,0],negro,M.cloth)
  m.quad([l,3.571,0],[r,3.571,0],[r,3.199,d],[l,3.199,d],0x383536,M.cloth)
  m.box(w/2,3.093,d,w-.101,.283,.037,negro,M.cloth)
  for(const s of [-1,0,1]){
    const x=w*(.5+s*.334)
    letters(m,s?'TURIA':'CYRANO',[x,3.046,d+.031],[1,0],s?.658:.875,s?.147:.175,cal)
    if(s)m.box(x,3.167,d+.029,.091,.092,.012,oro,M.metal)
    else taza(m,x,3.157,d+.028,.047)
  }
  if(detalle)for(const x of [.253,w*.513,w-.262]){
    m.tube([x,3.58,.043],[x,3.201,d],.037,.033,negro,M.metal,5)
    m.tube([x,2.533,.061],[x,3.387,.624],.022,.031,negro,M.metal,5)
    m.box(x,2.534,.078,.099,.156,.168,negro,M.metal)
  }
}

function cristal(m,l,r,puerta,detalle){
  const x=(l+r)/2,w=r-l
  for(const u of [l,r])m.box(u,1.462,.003,.085,3.17,.179,negro,M.metal)
  m.box(x,3.039,.014,w,.151,.208,negro,M.metal)
  if(!puerta){
    m.box(x,-.107,0,w,.637,.281,trigo,M.plaster)
    m.box(x,.217,.022,w,.097,.219,negro,M.metal)
    for(const s of lados){
      m.box(x+s*(w/2-.063),1.616,.029,.028,2.739,.027,0x829193,M.glass)
      if(detalle)m.box(x+s*(w/2-.097),1.616,.042,.019,2.679,.022,0xd1d3c7,M.chrome)
    }
  }else{
    m.box(x,2.721,.028,w,.091,.174,negro,M.metal)
    m.box(x,2.888,.005,w,.272,.091,0x544e44,M.window)
    for(const s of lados){
      const u=x+s*(w/2+.109)
      m.box(u,1.379,.095,.173,2.727,.084,negro,M.metal)
      m.box(u,1.237,.157,.031,.749,.041,0xcac1ab,M.chrome)
    }
  }
}

export function caraCyrano(m,lateral,h,detalle){
  const w=lateral?fondo:ancho
  const vanos=lateral?alix:minero
  let u=0
  for(const [l,r] of [...vanos,[w,w]]){
    m.box((u+l)/2,1.38,0,l-u,3.987,.309,trigo,M.plaster)
    if(l!==r)cristal(m,l,r,!lateral && l===entrada-paso/2,detalle)
    u=r
  }
  m.box(w/2,3.235,0,w,.378,.362,trigo,M.plaster)
  m.box(w/2,(h+alto)/2,-.028,w,h-alto,.227,trigo,M.plaster)
  const n=lateral?2:3,d=w/n
  for(let i=0;i<n;i++){
    const x=d*(i+.5)
    ventana(m,x,h-1.427,.109,d-.622,2.212,cal,0xb7b2ac,detalle,lateral?4:3)
    paño(m,x,h-2.214,.146,d-.715,.587,0xddd8cc,M.metal)
    if(detalle)paño(m,x,h-1.828,.214,d-.705,.092,cal,M.metal)
    jardineras(m,x,d-.538,detalle,i)
  }
  if(!lateral)bandera(m,detalle)
  else{
    placaCalle(m,w-.617,3.906,'GARCÍA ALIX')
    if(detalle)maquina(m,w/2,h-1.044)
  }
  m.at(pose(0,0,.158),()=>marquesina(m,w,detalle))
  m.box(w/2,h-.088,.079,w,.177,.494,0x847465,M.marble)
}

export function pizarra(m){
  for(const s of lados)m.at(pose(0,.562,s*.176,s<0?Math.PI:0,-.343),()=>{
    m.box(0,0,0,.639,.815,.044,0x303235,M.plaster)
    for(const t of lados){
      m.box(t*.321,-.109,0,.048,1.032,.067,laton,M.iroko)
      m.box(0,t*.397,0,.663,.041,.065,laton,M.iroko)
    }
    for(const [y,c,txt] of [[.171,cal,'CAFÉ'],[-.034,oro,'Y'],[-.211,cal,'TARTAS']])
      letters(m,txt,[0,y,.034],[1,0],.528,.142,c)
  })
}
