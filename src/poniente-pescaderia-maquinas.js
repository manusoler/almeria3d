import { M, UP } from './mesh.js'
import { TAU, clamp, mix } from './math.js'
import { plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { panel } from './viviendas.js'

const bronce=0x323435,fundicion=0x344656,negro=0x25282c,cal=0xf5ebd6

function polea({m,at,rect},x,z){
  at(x,z,-.276,()=>{
    m.box(0,.045,0,1.836,.599,1.637,cal,M.plaster)
    m.box(0,.352,0,1.755,.056,1.538,cal,M.marble)
    for(const y of [.387,.585])m.post(0,y,0,.071,.556,fundicion,M.metal,20)
    m.post(0,.421,0,.193,.496,negro,M.metal,20)
    for(let i=0;i<8;i++){
      const t=TAU*i/8
      m.tube([0,.639,0],[Math.cos(t)*.545,.639,Math.sin(t)*.545],.069,.026,bronce,M.metal,5,false)
    }
    m.post(0,.632,0,.099,.156,0x444646,M.metal,10)
    for(const s of [-1,1])m.box(.276*s,.541,0,.053,.309,1.163,fundicion,M.metal)
    m.box(0,.688,0,.604,.095,1.141,fundicion,M.metal)
    m.post(0,.704,0,.174,.149,bronce,M.metal,10)
  })
  rect(x,z,1.836,1.637,.879,-.276)
}

function torno({m,at,rect},x,z){
  at(x,z,.181,()=>{
    m.box(0,.114,0,2.104,.591,1.439,negro,M.metal)
    m.box(0,.441,0,2.129,.105,1.493,fundicion,M.metal)
    const eje=(u,v,r,c)=>m.tube([u,1.134,0],[v,1.134,0],r,r,c,M.metal,18)
    eje(-.875,.875,.309,negro)
    eje(-1.063,1.063,.087,bronce)
    for(let k=0;k<11;k++){
      const u=(k-5)*.084
      eje(u-.032,u+.032,.338,bronce)
    }
    for(const s of [-1,1]){
      eje(s*.528,s*.609,.584,fundicion)
      eje(s*.579,s*.645,.437,negro)
      const u=s*.876
      m.box(u,.846,0,.123,.79,.43,fundicion,M.metal)
      for(const r of [-1,1]){
        m.tube([u,.49,r*.564],[u,1.154,0],.073,.099,fundicion,M.metal,6,false)
      }
      eje(s*.687,s*.987,.218,bronce)
      eje(s*.979,s*1.013,.146,fundicion)
    }
    panel(m,0,.091,.738,1.153,.219,0x98603f,M.metal)
    letrero(m,'VARADERO',0,.198,.749,.95,.18,cal)
  })
  rect(x,z,2.13,1.493,1.718,.181)
}

// Las tres huellas desembocan en el portón. Los remates laterales
// bajan en rampa para no crear un escalón de medio metro en la acera.
function peldanos({city,m,h,p,y,a}){
  const fondo=7.502,ancho=2.621
  const huella=.441,rampa=1.139,borde=ancho+rampa
  const cota=(u,v,i)=>mix(.139,h(u,v)+.013,1-(1-i/3)*clamp((borde-Math.abs(u))/rampa,0,1))
  const q=(u,v,i)=>[u,cota(u,v,i),v]
  const extremos=[-borde,-ancho,ancho,borde]
  for(let i=0;i<3;i++){
    const z=-fondo-i*huella,b=z-huella
    for(let j=0;j<3;j++){
      const l=extremos[j],r=extremos[j+1]
      m.quad(q(l,z,i),q(r,z,i),q(r,b,i),q(l,b,i),j===1?cal:0xe6cfac,M.marble,undefined,UP)
      if(j>0)m.tri(q(l,b,i),q(l,b,i+1),q(r,b,i),0xc3ac88,M.marble,[0,0,-1])
      if(j<2)m.tri(q(l,b,i+1),q(r,b,i+1),q(r,b,i),0xc3ac88,M.marble,[0,0,-1])
    }
    const v=(z+b)*.5
    city.addStep(...p(0,v),borde*2,huella+.002,a,y,(u,t)=>cota(u,t+v,i))
  }
}

function aparcamiento({patch},x,z,giro,n){
  const paso=2.686,largo=paso*n
  const fila=(u,v,w,d,pintura,mat,h)=>{
    const c=Math.cos(giro),s=Math.sin(giro)
    patch(x+c*u-s*v,z+s*u+c*v,w,d,pintura,mat,h,5,giro)
  }
  for(let i=0;i<=n;i++)fila((i-n*.5)*paso,0,.142,4.704,cal,M.stripe,.066)
  fila(0,2.351,largo+.137,.142,cal,M.stripe,.065)
}

function explanadaReal(site){
  const {tree}=site
  const suelo=[[-21.272,-11.968],[14.932,-11.968],[18.943,-8.517],[18.943,3.257],
    [13.697,8.65],[.583,17.356],[-3.716,20.073],[-9.847,21.857],
    [-14.286,22.047],[-18.988,21.405],[-21.272,17.3]]
  solado(site,suelo,0xdab395,M.paving,.013,2.463)
  ribbon(site,suelo,.193,0xeddfc1,M.ashlar,.026,true)
  for(const [x,z] of [[-14.21,17.07],[-19.4,12.73],[16.874,-2.971]]){
    tree(x,z,'palm',8.996)
  }
  polea(site,-8.062,19.36)
  torno(site,-3.402,15.77)
  // Reservar el desembarco de los peldaños y la entrada del muelle.
  solado(site,[[-21.272,-11.968],[14.932,-11.968],[17.138,-13.366],[17.138,-21.781],
    [14.921,-23.881],[-28.176,-23.881],[-30.049,-21.183],
    [-30.049,14.392],[-21.272,14.392]],0x625e5e,M.plaster,.015)
  aparcamiento(site,-10.233,-14.442,0,4)
  aparcamiento(site,10.378,-14.442,0,4)
  aparcamiento(site,-23.819,1.314,-Math.PI/2,6)
}

export function explanada(world,real){
  plaza(world,{real},site=>{
    explanadaReal(site)
    peldanos(site)
  },31,243)
}
