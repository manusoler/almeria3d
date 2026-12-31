import { replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { compressor } from './viviendas.js'
import { ventana } from './ventanas.js'

const tierra=0x9d775f,bronce=0x443535,cal=0xead6b9,granate=0x803330
const siena=0x805642,vidrio=0x393e47

// El balcón alterna un tramo de obra con una barandilla de metal.
// Cada segundo piso se cierra con cristaleras.
function mirador({m,w,base,top,detalle,i,b}){
  const n=b.levels||5,h=(top-base)/n,estrecho=w<2.8
  const pilar=w<1.17 || i===14
  paño(m,0,(base+top)/2,.019,w,top-base,pilar?siena:tierra,M.brick,[0,0,w/3,(top-base)/3])
  if(pilar)return
  const tramos=w>5?2:1,d=w/tramos
  for(let k=0;k<tramos;k++){
    const x=(k+.5-tramos/2)*d,terraza=i===15 || i===22 || i===16 && k===0 || b.alaAlazan
    for(let j=0;j<n;j++){
      const y=base+h*j
      if(!terraza){
        ventana(m,x,y+h*.568,.061,d*(estrecho?.579:.531),h*.509,bronce,vidrio,detalle,2)
        if(detalle){
          paño(m,x,y+h*.694,.153,d*.518,h*.214,0xb3a38c,M.shutter)
          if(j===2 && i===16)compressor(m,x-d*.293,y+h*.235,.184)
        }
        continue
      }
      const cerrado=i===16 && (j===0 || j===3)
      ventana(m,x,y+h*.497,.059,d*.914,h*.917,bronce,vidrio,detalle,cerrado?4:2)
      m.box(x,y+.117,.262,d,.246,.623,cal,M.plaster)
      if(cerrado){
        paño(m,x,y+h*.542,.456,d*.92,h*.876,bronce,M.metal)
        ventana(m,x,y+h*.544,.479,d*.831,h*.803,bronce,0x646475,detalle,4,true)
        if(detalle)paño(m,x,y+h*.648,.559,d*.798,h*.516,cal,M.shutter)
      }else{
        m.box(x,y+.323,.492,d,.292,.147,siena,M.brick)
        m.box(x,y+1.151,.506,d,.067,.078,bronce,M.metal)
        if(detalle)paño(m,x,y+.781,.511,d,.647,bronce,M.rejilla,[0,0,d*.539,.324])
      }
    }
  }
  m.box(0,top-.189,.171,w+.047,.384,.394,cal,M.plaster)
}

function vuelta({m,w,y,top,cota,detalle,i}){
  const raso=cota(0),h=top-raso
  paño(m,0,(top+y)/2,.014,w,top-y,tierra,M.brick,[0,0,w/3,(top-y)/3])
  if(i===4){
    // Fondo del paso de coches bajo el vuelo de las viviendas.
    paño(m,0,raso+h*.422,.043,w-.215,h*.947,bronce,M.shutter)
    m.box(0,top-.266,.138,w,.521,.31,siena,M.brick)
    return
  }
  if(i===5 || i===7 || i===9)return
  const ancho=w-.196
  paño(m,0,raso+h*.42,.071,ancho,h*.929,granate,M.metal)
  paño(m,0,raso+h*.424,.092,ancho-.18,h*.837,0x322d37,M.window)
  paño(m,0,top-.256,.13,w,.51,bronce,M.metal)
  if(i===8){
    letters(m,'ALAZÁN',[0,top-.238,.167],[1,0],1.409,.255,cal,null,M.backlit)
    if(detalle){
      m.box(0,raso+h*.437,.145,.096,h*.878,.119,granate,M.metal)
      m.box(.13,raso+1.07,.227,.043,.461,.062,cal,M.chrome)
      m.box(-w*.371,raso+1.367,.138,.214,.357,.113,cal,M.metal)
    }
  }
  if(detalle && i===10)for(const s of [-1,1])
    m.box(w*s*.134,raso+h*.428,.176,.091,h*.926,.151,granate,M.metal)
}

export function alazan(city,finca){
  const b=city.blocks.cell(591,-22).find(t=>t.name==='Edificio Alazán' &&
    Math.hypot(t.cx-591.52,t.cz+23.26)<.12 && !t.modelo && !t.modelled)
  const ala=finca(590.49,-21.37),central=finca(586.725,-15.04)
  const portal=b?.facades?.get(5)?.[0]
  if(portal?.number!=='13' || !ala || !central || contorno(b).length!==6)return
  const paso=b.passages?.[0]
  if(!paso || b.passages.length!==1 || Math.hypot(paso.b[0]-582.25,paso.b[1]+18.69)>.2)return
  // El acceso del 13 sigue en el lateral. Recuperar el quiebro del
  // zócalo bajo las galerías sin invadir el vado que corta la acera.
  const p=contorno(b)
  // El ramal sin salida se mete bajo el vuelo. Al retranquear la
  // persiana queda sitio para el morro incluso al final del eje.
  replantear(city,b,[...p.slice(0,4),[582.149,-21.697],[586.324,-19.527],[583.103,-13.357],
    [584.204,-12.787],[585.135,-14.549],[587.205,-13.436],[588.32,-15.512],p[5]])
  b.clearance=0
  b.passages=null
  b.facades.set(11,b.facades.get(5))
  b.facades.delete(5)
  portal.modelo=portalRambla
  b.levels=1
  b.height=ala.minHeight
  b.plinth=true
  b.frentesCentro=[]
  for(let i=4;i<=10;i++)b.frentesCentro[i]=vuelta
  central.alaAlazan=true
  for(const [t,caras] of [[ala,[14,15,16,17,18,19,20,21,22]],[central,[0,1]]]){
    // Ambos cuerpos arrancan en la cubierta del mismo zócalo.
    t.datum=[b.cx,b.cz]
    t.levels=5
    t.frentesCentro=[]
    for(const i of caras)t.frentesCentro[i]=mirador
  }
  return b
}
