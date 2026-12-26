import { vano } from './compania-maria.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const caliza=0xebd2ae,arena=0xceb08a,ocre=0xe6a069,metal=0x393435

// Alineación antigua frente al centro de salud. La imposta separa las
// dos hileras de arcos y continúa por debajo del dentellón de la cubierta.
export function arcadaColegio(m,{w,low,wall},b,alero,cota,puerta,detalle){
  const baja=!b.minHeight
  wall(-w/2,w/2,low,alero,0xffeee0,M.ashlar)
  if(baja){
    const y=cota(-w/2)+.415
    paño(m,0,(y+low)/2,.013,w,y-low,arena,M.ashlar,[0,0,w/3,(y-low)/3])
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.216)
    m.box(x,(low+alero)/2,.037,.433,alero-low,.18,arena,M.marble)
    if(detalle)for(let y=alero-.71;y>low;y-=.92)m.box(x,y,.082,.574,.389,.132,caliza,M.ashlar)
  }
  const paso=(w-1.153)/8
  for(let i=0;i<8;i++){
    const x=(i-3.5)*paso
    if(puerta && Math.abs(x-puerta.x)<1.9)continue
    const base=baja?cota(x)+.766:low+.456
    vano(m,x,base,alero-.983,.044,.443,detalle)
    if(detalle && !baja)m.box(x,base-.137,.079,1.066,.135,.162,arena,M.marble)
  }
  m.box(0,alero-.238,.052,w,.131,.246,arena,M.marble)
  m.box(0,alero-.071,.093,w,.166,.337,caliza,M.marble)
  if(detalle){
    const n=baja?68:96
    for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),alero-.317,.117,w*.48/n,.177,.149,caliza,M.marble)
  }
}

// La Casa de la Orden tiene antepechos altos, una banda continua de
// ventanas en cada piso y rejas oscuras en la hilera de planta baja.
export function casaOrden(m,{w,low,wall},b,alero,cota,puerta,detalle){
  const baja=!b.minHeight,h=baja?0:(alero-low)/b.levels
  wall(-w/2,w/2,low,alero,baja?ocre:0xe9b38e)
  if(baja){
    const y=cota(-w/2)+.63
    paño(m,0,(low+y)/2,.014,w,y-low,0xd79361,M.plaster,[0,0,w/3,(y-low)/3])
    m.box(0,y,.034,w,.044,.078,0xe6aa75,M.plaster)
  }
  for(let j=0;j<b.levels;j++){
    const techo=alero-j*h
    const n=baja?17:Math.round(w/1.968),paso=(w-1.47)/n
    const alto=baja?1.128:1.482
    const y=techo-.53-alto/2
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*paso
      if(puerta && Math.abs(x-puerta.x)<2.06)continue
      const ancho=baja?1.02:paso*.843
      ventana(m,x,y,.04,ancho,alto,baja?metal:0x9e7c63,0x443f3d,detalle,2)
      if(!detalle)continue
      if(baja)reja(m,x,y,.149,ancho+.046,alto+.073,metal)
      else if((i+2*j)%5){
        const largo=alto*(.162+((i*3+j)%5)*.177)
        paño(m,x,techo-.516-largo/2,.132,ancho-.059,largo,0xe4ccab,M.shutter)
      }
    }
    const l=baja?w:w-1.367
    for(const a of [techo-.459,techo-.574-alto])m.box(0,a,.064,l,.118,.217,baja?0xeeb27a:arena,M.marble)
  }
  if(baja){
    if(detalle)for(const x of [-w*.447,w*.369])m.post(x,cota(x)-.038,.106,alero-cota(x),.045,0xbd7f59,M.metal,6)
  }else m.box(0,alero-.136,.156,w,.278,.556,caliza,M.marble)
}
