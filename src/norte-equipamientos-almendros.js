import { M } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { casasSantaFe } from './barrios-norte-almendros.js'
import { cancha } from './molinos-barrio-chocillas.js'
import { arboles, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { vistaBarrio } from './vistas-barrio.js'

const marfil=0xfff1d8,azul=0x1e5266,oliva=0x528564

// Composición propia para el muro que corre junto a la pista.
function pintura(m,x,y){
  paño(m,x,y,.048,17.245,2.351,azul)
  paño(m,x,y,.056,16.98,2.147,0x356f7e)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const u=x+s*(5.086+i*.566)
      m.tri([u-.611,y-1.071,.074],[u+.621,y-1.071,.074],[u+.051,y-.351+(i%3)*.286,.074],
        i%2?0x85b29b:oliva)
    }
    for(let j=0;j<2;j++){
      const r=j?.329:.597
      const p=(a,k,h)=>[x+(6.617+j*1.114)*s+Math.cos(a)*k*r,y+.331+j*.304+Math.sin(a)*k*r,h]
      for(let i=0;i<5;i++){
        const a=i*TAU/5
        m.quad(p(a,0,.088),p(a-.665,.675,.088),p(a,1,.088),p(a+.665,.675,.088),i%2?0xf9d1c5:marfil)
        m.tri(p(a,0,.094),p(a,.267,.094),p(a+TAU/5,.267,.094),0xf3bd48)
      }
    }
  }
  letters(m,'LOS ALMENDROS',[x,y+.228,.085],[1,0],9.748,.936,marfil)
  letters(m,'FUTBOL SALA',[x,y-.598,.086],[1,0],6.314,.404,0xffcf6b)
}

function muro(m,b,city,detalle){
  return volumen(m,b,city,0xeccba4,({i,w,wall,low})=>{
    wall()
    if(w<21)return
    const h=b.height
    m.box(0,h,.024,w,.147,.206,marfil,M.ashlar)
    paño(m,0,low/2,.029,w,-low,azul)
    if(i===0)pintura(m,-20.218,h-1.351)
    if(detalle){
      for(let j=-9;j<=9;j++){
        const x=j*4.111
        if(i===0 && x>-29.441 && x<-10.773)continue
        m.box(x,(low+h)/2,.049,.156,h-low,.186,marfil,M.plaster)
      }
    }
  })
}

function pista(site){
  const {m,h,on,city,x,z,a,rect,tree,at}=site
  const largo=39.148,ancho=20.247
  cancha(site,largo,ancho,false,0xb86552,0xc58276)
  city.courts.push({kind:'school',x,z,yaw:a,s:1,w:largo/2-1.333,d:ancho/2-.512})
  if(!city.survey){
    at(0,-14.034,0,()=>{
      m.box(0,1.195,-.113,18.773,3.713,.231,0xeccba4,M.plaster)
      m.box(0,3.066,-.117,18.986,.109,.415,marfil,M.ashlar)
      pintura(m,0,1.684)
    })
    rect(0,-14.207,18.849,.278,3.183)
  }
  // Protección tras cada portería con huecos amplios en las cuatro
  // esquinas. Los largueros siguen los cambios de pendiente del solar.
  for(const s of [-1,1]){
    const u=s*20.382
    for(let j=-3;j<=3;j++)m.post(u,h(u,2.114*j)-.145,2.114*j,3.956,.056,azul,M.metal,7)
    for(let j=-3;j<3;j++){
      const v=j*2.114
      for(let i=0;i<=11;i++){
        const y=.119+i*.337,r=i===11?.033:.014
        m.tube(on(u,v,y),on(u,v+2.114,y),r,r,azul,M.metal,4,false)
      }
      for(let i=1;i<7;i++){
        const w=v+i*.302
        m.post(u,h(u,w)+.124,w,3.711,.013,azul,M.metal,4)
      }
      rect(u,v+1.057,.115,2.114,3.849)
    }
    tree(s*9.237,13.964,'lamp',6.282)
    tree(s*6.034,13.784,'bench',1)
  }
  arboles(site,[[-15.839,14.555,6.639,'estrecha'],[14.272,14.527,8.094,'palm']])
}

function plazuela(site){
  const {city,tree}=site
  solado(site,[[-10.126,-8.156],[-3.717,-8.156],[-2.413,-6.831],[-2.778,2.384],
    [-3.631,3.315],[-10.125,3.315]],0xe4c89e)
  isla(site,rueda(-4.419,-5.911,1.317,19,1.651))
  flores(site,[-5.143,-4.995],[-3.813,-4.86],0xe48b6a)
  arboles(site,[[-4.53,-6.118,6.93,'palm']])
  if(!city.survey)arboles(site,[[-1.475,-2.951,6.132]])
  tree(-4.191,-2.532,'bench',1,-Math.PI/2)
  tree(-3.381,1.772,'lamp',4.673)
  tree(-4.245,-.881,'bin',1)
}

export function* almendros(world){
  const {city}=world,real=city.survey
  const canchaP=real?[1240.47,-2481.69,.681]:[1272.5,-2426.16,-.053]
  if(libre(city,canchaP[0],canchaP[1],41.414,21.132,canchaP[2])){
    const b=real && parcela(city,1267.67,-2479.42,'')
    if(b)b.modelo=muro
    const plan={real:canchaP,local:canchaP}
    const {p}=plaza(world,plan,pista,28.2,277)
    yield
    plaza(world,plan,s=>senda(s,real?[[-18.213,17.119],[34.835,17.113],[66.038,17.209]]:
      [[-12.607,12.747],[-16.178,37.892],[-19.487,64.924],[-14.418,77.78]],
    2.498,0xe8cda4,M.paving,.018),real?70:82,258)
    // Los adosados al sur aíslan la banda de la calle más cercana.
    // Se entra por la explanada situada al final de la plaza de Santa Fe.
    vistaBarrio(city,'Piedras Redondas',{key:'PistaAlmendros',description:'Los Almendros · Pista de fútbol sala',
      access:real?p(-2.476,17.114):p(-12.617,12.732),face:p(1.112,-6.445),pitch:-.026,hour:12.392,
      streetGate:real?p(73.426,17.268):undefined,carAccess:real?p(73.931,25.837):[1258.849,-2341.803]})
  }
  yield
  const origen=real?[1265.26,-2403.78,.681]:[1255.574,-2403.38,-.053]
  const eje=offset(origen,-5.856,-2.331,origen[2])
  if(!libre(city,...eje,3.682,7.913,origen[2]))return
  casasSantaFe(city)
  const site=plaza(world,{real:origen,local:origen},plazuela,11.86,203)
  visita(site,'Piedras Redondas','SantaFe','Plaza de Santa Fe',
    [-4.753,2.657],[-9.486,-2.611],-.074,9.731,'Los Almendros',
    real?[1250.318,-2406.754]:[1259.399,-2341.831])
}
