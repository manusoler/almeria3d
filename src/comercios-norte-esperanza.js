import { M, tint } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { coolingShade, diamondRail, windowFrame } from './viviendas.js'
import { maceta, parcela, paño, volumen } from './levante-arquitectura.js'
import { arboles, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'

const plan={real:[-391,-864,.499],local:[-351,-862,.231]}
const blanco=0xfff3d9,mar=0x235981,teja=0xad5739,ocre=0xc38d5e,verde=0x3c6b5c

// Composición original sobre el testero que cierra el jardín. La franja
// inferior del mar y las azoteas escalonadas se leen también desde la calle.
function mural(m,w,y,h,detalle){
  const r=Math.min(w*.431,4.823),v=h-y-1.228
  const p=(u,a,z)=>[u*r,y+a*v,z]
  paño(m,0,y+v*.5,.087,2*r+.217,v+.217,blanco)
  paño(m,0,y+v*.5,.093,2*r,v,0x297488)
  for(let i=0;i<6;i++)paño(m,0,y+v*(.331+.084*i),.101,2*r,v*.0845,
    tint(0x82c9ca,1.08-.067*i))
  const punto=t=>[r*.388+Math.cos(t)*r*.23,y+.612*v+Math.sin(t)*r*.23,.109]
  for(let i=0;i<22;i++)m.tri(p(.388,.612,.109),punto(i*TAU/22),punto((i+1)*TAU/22),0xffc954)
  m.tri(p(-1,.234,.12),p(.947,.234,.12),p(-1,.713,.12),0xba6238)
  m.tri(p(-.71,.198,.132),p(1,.198,.132),p(1,.437,.132),0x6e9995)
  for(let i=0;i<10;i++){
    const u=i*.193-.864,t=.174+(9-i)*.0245,a=.088+(i*7%5)*.021
    paño(m,u*r,y+v*(t+a/2),.139,r*.208,v*a,i%3?blanco:0xf7cb84)
    if(detalle){
      paño(m,u*r,y+v*(t+a+.007),.151,r*.216,v*.017,teja)
      paño(m,u*r,y+v*(t+.039),.157,r*.057,v*.078,mar)
      paño(m,(u+.061)*r,y+v*(t+.051),.157,r*.033,v*.044,verde)
    }
  }
  paño(m,0,y+v*.214,.162,r*2,.154,0x84b9b6)
  paño(m,0,y+v*.092,.171,r*2,v*.184,mar)
  letters(m,'LA ESPERANZA',[0,y+v*.093,.183],[1,0],r*1.86,Math.min(v*.186,1.326),blanco)
}

function bloque(m,b,city,detalle,calles,pared){
  const h=b.height,pisos=Math.max(2,Math.round(h/3.3)),piso=h/pisos
  const cota=city.land.base(b.cx,b.cz)
  return volumen(m,b,city,0xf2dabe,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    if(!calles.includes(i) && i!==pared)return
    m.box(0,h-.137,.071,w+.116,.184,.198,teja,M.ashlar)
    if(i===pared){
      mural(m,w,base+1.363,h,detalle)
      return
    }
    const n=Math.max(2,Math.round(w/3.452)),ancho=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*ancho,altura=city.land.base(...offset([x,z],u,0,yaw))-cota
      const escalera=j%5===1,frente=escalera?teja:ocre
      paño(m,u,(low+altura+.814)/2,.023,ancho,altura+.814-low,0xc0ad9d,M.ashlar)
      if(escalera){
        paño(m,u,(h+altura)/2,.042,ancho*.82,h-altura,frente)
        m.box(u,altura+2.557,.401,2.104,.169,.902,blanco,M.marble)
        paño(m,u,altura+1.047,.063,1.751,2.703,blanco,M.ashlar)
        paño(m,u,altura+1.058,.083,1.506,2.694,verde,M.metal)
        paño(m,u,altura+1.582,.098,1.342,1.286,0x344351,M.glass)
        m.box(u,altura+1.239,.136,.065,2.338,.093,blanco,M.metal)
      }
      for(let k=escalera?1:0;k<pisos;k++){
        const v=k?piso*k+.834:altura+.969
        const balcon=!escalera && k>0 && j%5===3
        const semilla=j*23+k*11+i*103
        if(escalera){
          const a=v+.512
          paño(m,u,a,.074,1.264,1.709,0x45535b,M.glass)
          if(detalle)for(let t=-3;t<=3;t++)m.box(u+t*.179,a,.157,.068,1.843,.158,blanco,M.marble)
        }else if(!detalle)paño(m,u,v+.673,.067,1.478,1.341,0x526576,M.window)
        else{
          const carpinteria=k%2?verde:mar
          windowFrame(m,u,v-(balcon?.636:0),.058,balcon?1.756:1.415,balcon?2.036:1.353,semilla,true,carpinteria)
          if(balcon){
            m.box(u,v-.747,.448,2.368,.173,1.024,blanco,M.ashlar)
            diamondRail(m,u,v-.684,.943,2.293,.936,verde)
            for(const s of [-1,1])m.box(u+s*1.134,v+.214,.5,.056,.042,.938,verde,M.metal)
            if(semilla%3===0)maceta(m,u-.923,v-.654,.753,.145)
            else if(semilla%3===1)coolingShade(m,u,v+1.776,.191,2.273,teja,.894)
          }
        }
      }
    }
  },h,0xb96c59)
}

function plazaCampoamor(site){
  const {city,tree}=site
  if(city.survey){
    solado(site,[[-25.93,-11.996],[13.967,-11.996],[13.967,12.436],[9.004,10.837],[-25.93,-3.416]],0xe5cdb5)
    isla(site,[[-22.381,-9.613],[-6.174,-9.613],[-10.078,-.087],[-22.381,-4.954]])
    isla(site,[[-4.585,-8.781],[5.393,-8.781],[7.013,-7.039],[3.075,1.314],[-7.728,.107]],0x818e4a)
    isla(site,[[4.57,3.947],[8.726,-5.336],[11.764,-5.336],[11.764,8.231]],0x8c9759)
    flores(site,[-8.964,-8.684],[-12.31,-.917],0xe9a148)
    flores(site,[5.891,3.223],[9.1,-4.041])
    arboles(site,[[-18.491,-7.261,6.929],[-14.024,-8.015,7.621,'estrecha'],[-2.413,-5.688,7.164,'jacaranda'],
      [2.414,-6.271,7.638,'palm'],[-4.094,-1.827,5.937],[10.578,2.19,7.914,'estrecha']])
    tree(-4.883,1.665,'bench',.947,3.232)
    tree(4.127,-9.857,'bench',.947,0)
    ribbon(site,[[13.4,-9.603],[6.882,-9.603],[1.317,2.444],[-5.641,2.607]],.193,teja,M.tile,.028)
    return
  }
  solado(site,[[-17.816,-18.095],[-13.854,-18.095],[-4.568,1.49],[-17.816,1.49]],0xd7b798,M.paving,-.056)
  isla(site,[[-16.681,-15.327],[-14.731,-15.327],[-9.187,-4.183],[-16.681,-4.183]],0x849e52,.012)
  flores(site,[-13.81,-11.765],[-10.318,-5.07])
  arboles(site,[[-15.541,-11.886,6.518,'estrecha'],[-14.079,-6.178,6.214,'palm']])
  tree(-14.351,-3.373,'bench',.946,Math.PI)
  ribbon(site,rueda(-8.138,-1.711,1.725),.22,teja,M.tile,-.036,true)
}

export function* laEsperanza(world){
  const {city}=world
  const pisos=city.survey?[[-400.71,-853.66,[0,1,2]],[-387.2,-884.2,[0,1,2]],[-415.91,-888.23,[2,3,4],0]]:
    [[-363.4,-852.97,[1,3],2],[-382.93,-875.46,[3]],[-366.53,-836.21,[1,3]]]
  for(const [x,z,calles,pared] of pisos){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=(m,b,city,detalle)=>bloque(m,b,city,detalle,calles,pared)
  }
  yield
  const site=plaza(world,plan,plazaCampoamor,city.survey?31:26)
  visita(site,'El Quemadero','LaEsperanza','La Esperanza · Clara Campoamor',
    city.survey?[-12.851,1.528]:[-10.871,-11.646],city.survey?[-25.144,-5.151]:[-9.87,3.37],
    city.survey?-.174:-.13,11.481,'plaza 8 de marzo jardín casas barrio de la esperanza')
}
