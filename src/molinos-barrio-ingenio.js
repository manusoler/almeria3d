import { M, UP, tint } from './mesh.js'
import { along, offset } from './math.js'
import { letters } from './lettering.js'
import { ingenio } from './molinos-plan.js'
import { pita } from './barrios-norte-torre.js'
import { contorno, frente, libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { arboles, flores, isla, pergola, plaza, rueda, senda, solado, visita } from './plazas.js'
import { cristalera, ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const hueso=0xf8efda,cobre=0xa44934,arena=0xd4ad76,gris=0xa9aea8
const metal=0x46575a,hoja=0x46745a,mar=0x32758a,azul=0x285065

// Los dientes de sierra nacen en los cuatro vértices de la nave. Al
// interpolar por las medianeras, el lucernario conserva el ligero esviaje.
function cubierta(m,b,city,frontal,detalle){
  const lados=contorno(b)
  if(lados.length!==4)return
  const a=i=>lados[(frontal+i)%4]
  const n=Math.max(2,Math.round(frente(lados,frontal).w/12.188))
  const h=city.land.base(b.cx,b.cz)+b.height
  const p=(u,v,t)=>{
    const [x,z]=along(along(a(0),a(1),u/n),along(a(3),a(2),u/n),v)
    return [x,h+t,z]
  }
  for(let i=0;i<n;i++){
    const u=i+.856,alto=1.927
    for(const v of [0,1]){
      m.tri(p(i,v,0),p(i+1,v,0),p(u,v,alto),hueso,M.plaster)
      m.tube(p(i,v,.074),p(u,v,alto+.078),.087,.087,mar,M.metal,5)
    }
    m.quad(p(i,0,.061),p(u,0,alto+.041),p(u,1,alto+.041),p(i,1,.061),gris,M.metal,undefined,UP)
    m.quad(p(u,0,alto),p(i+1,0,.081),p(i+1,1,.081),p(u,1,alto),0x6c8287,M.window)
    if(!detalle)continue
    const piezas=Math.ceil(frente(lados,(frontal+1)%4).w/3.433)
    for(let j=0;j<=piezas;j++){
      const v=j/piezas
      m.tube(p(u,v,alto+.087),p(i+1,v,.094),.076,.071,metal,M.metal,5,false)
    }
  }
}

function persiana(m,x,base,w,h,color,detalle){
  paño(m,x,base+h/2,.067,w,h,metal,M.metal)
  paño(m,x,base+h/2,.094,w-.28,h-.145,gris,M.metal)
  m.box(x,base+h+.058,.18,w+.32,.227,.348,color,M.metal)
  if(!detalle)return
  for(let y=.217;y<h-.107;y+=.268){
    m.box(x,base+y,.113,w-.319,.029,.052,0x748181,M.metal)
  }
  const n=Math.floor(w/1.056)
  for(let i=0;i<n;i++)ventana(m,x+w*((i+.5)/n-.5),base+h-.761,.124,.692,.395,metal,0x466370,true,1)
  for(const s of [-1,1]){
    const u=x+s*(w/2+.198)
    m.box(u,base+.643,.14,.196,1.559,.239,metal,M.rubber)
    for(let i=0;i<3;i++)m.box(u,base+.556+.286*i,.15,.218,.14,.259,0xf5bd3f,M.metal)
  }
}

function marquesina(m,x,y,w,c,texto,detalle){
  m.box(x,y,.294,w+.392,1.18,.717,c,M.metal)
  m.box(x,y-.623,.423,w+.637,.112,1.133,hueso,M.metal)
  letters(m,texto,[x,y,.671],[1,0],w-.489,.844,hueso)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*w*.338,y-.746,.722,w*.216,.095,.188,0xfff0ce,M.light)
}

function nave(frontal,color,rotulo,sierra=false){
  return (m,b,city,detalle)=>{
    const tienda=color===hoja
    if(sierra)cubierta(m,b,city,frontal,detalle)
    const altura=b.height
    return volumen(m,b,city,tienda?0xe4c49e:0xe9e5d7,({i,x,z,w,yaw,base,low,wall})=>{
      wall()
      paño(m,0,(low+base+.784)/2,.023,w,base+.784-low,color)
      m.box(0,altura-.177,.053,w+.061,.298,.234,color,M.metal)
      if(w<6.81)return
      const cara=i===frontal
      const n=Math.max(1,Math.floor(w/(tienda?7.812:8.341))),paso=w/n
      const titulo=Math.floor(n/2)
      for(let j=0;j<n;j++){
        const u=(j+.5-n*.5)*paso
        const piso=base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
        const cartel=cara && j===titulo
        const entrada=cartel || (cara && j%4===0)
        const tono=j%2?color:tint(color,.925)
        const viga=altura-1.602
        const y=Math.min(piso+(tienda?4.862:4.437),altura-2.327)
        if(entrada || (tienda && cara)){
          if(entrada)cristalera(m,u,piso-.181,paso-.963,y-piso-.499,color,0x50696a,detalle)
          else ventana(m,u,piso+1.873,.068,paso-1.163,2.597,metal,0x46656b,detalle,5,true)
          if(cartel)marquesina(m,u,y,paso-.947,color,rotulo,detalle)
          else m.box(u,y-.425,.223,paso-.357,.356,.739,tono,M.metal)
        }else if(cara || w>20 && j%4===1){
          const d=Math.min(5.638,paso-1.452)
          persiana(m,u,piso-.207,d,y-piso+.203,tono,detalle)
          if(detalle && cara)letters(m,String(j+1).padStart(2,'0'),[u+d/2+.488,piso+2.436,.169],[1,0],.657,.501,metal)
        }
        if(viga>y+1.613 || !cartel){
          const alto=Math.min(1.251,Math.max(.53,viga-y-.411))
          ventana(m,u,altura-.631-alto/2,.06,paso-.932,alto,metal,0x617b83,detalle,6,true)
        }
        if(detalle){
          const v=u-paso/2+.187
          m.box(v,(altura+low)*.5,.072,.288,altura-low,.226,hueso,M.plaster)
          m.box(v,piso+.56,.147,.374,1.608,.236,arena,M.ashlar)
          if(!tienda && j%2===0)m.box(v+.217,(altura+low)*.5,.158,.092,altura-low,.113,metal,M.metal)
        }
      }
    },altura,gris)
  }
}

export function beltraneja({city}){
  const real=city.survey
  const lista=real?[[2576.4,-520.3,2,mar,'TALLERES · EL INGENIO',true],
    [2608.6,-583.4,3,cobre,'ALMACÉN'],[2522.15,-545.52,2,hoja,'ALIMENTACIÓN']]:
    [[2549.32,-587.38,3,mar,'TALLERES · EL INGENIO',true],[2565.79,-592.51,3,cobre,'ALMACÉN',true]]
  for(const [x,z,i,c,t,sierra] of lista){
    const b=parcela(city,x,z,'')
    if(!b)continue
    if(c!==hoja)b.height=real?6.848:7.421
    b.modelo=nave(i,c,t,sierra)
    if(c!==mar)continue
    const lado=frente(contorno(b),i)
    const p=(u,v)=>offset([lado.x,lado.z],u,v,lado.yaw)
    vistaBarrio(city,'Los Molinos',{key:'Beltraneja',description:'El Ingenio · Naves y talleres',
      aliases:'La Beltraneja',access:real?p(5.36,11.827):p(.383,11.754),
      face:real?p(2.325,.37):p(5.534,-.318),pitch:real?-.147:-.181,hour:15.763})
  }
}

function paseo(site){
  const {m,city,at,tree,p,a}=site
  // El paso longitudinal del plano local atraviesa la arcada. Los parterres
  // arrancan más allá del andén y de las palmeras de la puerta original.
  for(const s of [-1,1]){
    const largo=city.survey || s<0?19.515:13.12
    senda(site,[[s*2.581,-14.296],[s*largo,-14.296]],2.422,0xe6cfaa,M.tile,.023,0xb38a5d)
    const u=s*8.367,v=-10.454
    isla(site,rueda(u,v,4.228,26,1.781),0x7d994d,.032)
    flores(site,[s*5.243,-10.141],[s*8.647,-9.327],s>0?0xda8669:0xe0b554)
    for(let i=0;i<3;i++){
      const x=u+s*(i-1)*1.412
      at(x,v-.302,0,()=>pita(m,.871+i*.068,537+i))
    }
    arboles(site,[[s*11.228,-10.495,5.251,'cypress'],[s*(largo-1.144),-11.631,6.295,'jacaranda']])
    if(s<0){
      solado(site,[[-19.561,-20.655],[-7.296,-20.655],[-7.296,-15.521],[-19.561,-15.521]],0xdab88e,M.paving,.017)
      pergola(site,-13.351,-18.295,0,3,3.396,3.281,0x526962)
      for(const x of [-16.686,-10.012])tree(x,-18.972,'bench',1,Math.PI)
      for(const x of [-20.796,-5.747])tree(x,-19.271,'tree',6.052)
      for(const x of [-17.32,-10.592])flores(site,[x-1.957,-21.242],[x+1.957,-21.242],0xce6567)
    }else if(libre(city,...p(8.574,-17.902),8.118,3.108,a)){
      isla(site,rueda(8.574,-17.902,4.001,26,1.427),0x608353,.029)
      flores(site,[5.739,-17.823],[10.67,-17.329],0xf3c278)
      arboles(site,[[6.728,-18.44,6.487,'estrecha'],[10.736,-18.282,9.547,'palm']])
    }
  }
}

export function paseoIngenio(world){
  const {city}=world,origen=ingenio
  if(!libre(city,...offset(origen,-12.76,-15.31,origen[2]),18,14.61,origen[2]))return
  const site=plaza(world,{real:origen,local:origen},paseo,33.364,327)
  visita(site,'El Puche','PaseoIngenio','Jardines de la Puerta del Ingenio',
    [-4.194,-13.6],[-.164,-.439],-.105,14.683,'El Ingenio',city.survey?[2625.567,-439.932]:undefined)
}
