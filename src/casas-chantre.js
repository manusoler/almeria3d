import { letters } from './lettering.js'
import { edificio } from './edificio-calle.js'
import { M } from './mesh.js'
import { aplique } from './murec.js'
import { panel } from './viviendas.js'
import { portalesVilches } from './portales-vilches.js'

const cal=0xfcf8e9,piedra=0xe6d4ae,barro=0xaa654e,gris=0x5e5952,hierro=0x393631
const azul=0x365475,caoba=0x753d2d

// En Chantre se repiten las casas de puerta y ventana. El arco rebajado
// enmarca las rejas del frente mostaza y los dos huecos del mirador rojo.
function arco(m,x,y,w,c){
  const radio=w*.5,h=radio*.284
  for(let i=0;i<8;i++){
    const u=j=>radio*(j/4-1),v=j=>y+h*(1-(u(j)/radio)**2)
    m.tube([x+u(i),v(i),.121],[x+u(i+1),v(i+1),.121],.089,.089,c,M.marble,5,false)
  }
}

// El pequeño supermercado se reconstruye a partir del rótulo antiguo.
function marimar(m,w,y,detalle,placa){
  const azul=0x62768b,vino=0xa02835
  panel(m,0,y-.152,.057,w-.274,3.309-y,0x563732)
  panel(m,-.682,y+.538,.093,1.357,1.689-y,0xb7c9bd,M.grocers)
  panel(m,.657,y-.061,.098,1.112,2.44-y,0x4c4946,M.window)
  m.box(-.682,y+.496,.143,1.452,.094,.292,piedra,M.marble)
  placa(1.47,y+2.123,42)
  m.box(0,3.072,.152,w-.206,.667,.126,cal,M.metal)
  letters(m,'MARIMAR',[0,3.047,.226],[1,0],2.119,.343,vino)
  m.box(.05,4.676,.278,w-.226,2.426,.607,cal,M.plaster)
  panel(m,.05,4.561,.599,w-1.04,1.266,piedra,M.shutter)
  m.box(.05,4.512,.631,w-.856,.104,.312,piedra,M.marble)
  if(detalle){
    panel(m,.05,4.568,.741,w-.872,.535,gris,M.rail,[0,0,2,.61])
    for(const s of [-1,1])m.box(.05+s*1.221,4.022,.605,.281,.281,.107,piedra)
    m.box(w/2-.157,2.735,.594,.085,.598,.879,cal,M.metal)
    for(const s of [-1,1])letters(m,'PAN',[w/2-.157+s*.048,2.735,.594],[0,-s],.731,.239,vino)
  }
  const b=(w-.593)/11
  for(let i=0;i<11;i++){
    const x=(i-5.5)*b,d=i%2?cal:azul
    m.quad([x,2.399,.927],[x+b,2.399,.927],[x+b,2.733,.19],[x,2.733,.19],d)
    m.box(x+b*.5,2.317,.922,b,.193,.036,d)
  }
}

function pinta(n,centro,marco){
  return ({m,w,h,i,detalle,cristal,nivel,placa,puerta,cierre,ventana,calle,bajo})=>{
    const col=n===40?0x2d2627:n===58?0x746454:0x9e9183
    bajo(.538,col)
    const cornisa=n===44?cal:marco
    m.box(0,h-.178,.045,w,.174,.293,cornisa,M.marble)
    if(detalle)m.box(0,h-.326,.053,w,.071,.223,marco,M.marble)
    if(n===42)return marimar(m,w,nivel(centro),detalle,placa)
    if((n===58 && i!==0)||(n===0 && i!==1)){
      for(const x of [-w*.24,w*.24])ventana(x,nivel(x)+.715,1.012,1.96,1)
      return
    }
    const remate=(x,y,b,alto)=>{
      const dintel=n===39||n===44
      if(dintel && detalle)arco(m,x,y+alto,b+.217,marco)
      else m.box(x,y+alto+.054,.073,b+.223,.16,.205,marco,M.marble)
      if(detalle)for(const s of [-1,1])
        m.box(x+s*(b/2+.065),y+alto*.5,.073,.118,alto+.082,.149,marco,M.marble)
    }
    const reja=(x,b=1.032,c=hierro)=>{
      const y=nivel(x)+.619,alto=2.013
      remate(x,y,b,alto)
      cristal(x,y,b,alto,2,marco)
      m.box(x,y-.063,.156,b+.19,.137,.31,marco,M.marble)
      panel(m,x,y,.177,b+.031,alto,c,M.rail,[0,0,b,2.1])
      if(detalle)for(const s of [-1,1])m.box(x+s*b/2,y+alto/2,.132,.052,alto,.155,c,M.metal)
    }
    if(n===48){
      cierre(0,w-.828,2.467,gris)
      placa(w/2-.157,2.064,48)
    }else{
      const y=nivel(centro)
      const ancho=n===58||n===0?1.374:1.034
      puerta(centro,null,ancho,n===40||n===31?caoba:n===37?azul:cal)
      remate(centro,y,ancho,2.739)
      if(n)placa(centro+ancho*.5+.284,y+2.123,n)
      if(n===58||n===39||n===0){
        for(const x of [-w*.324,w*.324])reja(x,1.294,n===58?hierro:cal)
      }else if(n===40||n===37){
        reja(-w*.043,1.136)
        reja(w*.304,1.029)
      }else if(w>2.8)reja(centro<0?w*.229:-w*.218,Math.min(1.179,w*.309),n===52?cal:hierro)
    }
    if(n===44){
      // La planta superior vuela sobre la puerta y la ventana.
      m.box(0,4.59,.281,w-.121,2.799,.617,0xab4438,M.plaster)
      panel(m,0,3.966,.613,w-.825,1.64,cal)
      panel(m,0,4.116,.633,w-1.078,1.298,0x413b32,M.window)
      panel(m,0,4.478,.649,w-1.077,.932,piedra,M.shutter)
      m.box(0,3.979,.682,w-.54,.103,.371,cal,M.marble)
    }else if(h>5.85){
      for(const x of [-w*.244,w*.244])ventana(x,3.885,1.128,1.436,2,cal)
    }
    if(n===40 && detalle){
      for(let j=0;j<2;j++){
        const s=j===0?1:-1
        panel(m,s*w*.129,3.753,.024,w*.251,.811,0x50736a,M.rail,[0,0,5,1.2])
      }
      m.box(0,4.587,.017,w*.532,.079,.12,hierro,M.metal)
    }
    if(n===58||n===0)calle((n===58?-1:1)*(w*.5-.821),3.12,'CHANTRE')
    if(n===31||n===58||n===40||n===48||n===37)aplique(m,n===48?0:-w*.324,3.376)
  }
}

export function* casasChantre(city,locales){
  const {finca,puerta}=portalesVilches(city,locales,'Calle Chantre')
  function casa(x,z,n,i,h,c,u=0,marco=cal){
    const pares=n>=40
    const caras=n===58?[0,6]:n===0?[1,2]:[i]
    const b=edificio(finca(x,z),h,c,caras,pinta(n,u,marco),pares?[i,.227]:null)
    if(!b)return
    b.levels=h>5.85?2:1
    if(n)puerta(n,b,i,u)
    if(n===42 && locales[n])Object.assign(locales[n],{kind:'food',title:'Supermercado Marimar',nombres:['Supermercado Marimar','Calle Chantre 42']})
  }
  casa(-686.075,41.67,58,0,4.21,0xeacf93,0,piedra)
  casa(-680.47,42.305,56,0,3.675,0xbd845a,.754)
  casa(-676.88,42.62,54,0,4.163,cal,-.856,piedra)
  casa(-673.57,42.9,52,0,4.053,0xe8c5a5,-.621)
  casa(-670.18,43.89,50,0,3.986,0xe5cc8d,-.765,piedra)
  casa(-666.55,45.925,48,0,3.938,0xb64d47,0,barro)
  yield
  casa(-662.88,44.805,46,0,3.95,cal,.854,piedra)
  casa(-658.935,45.28,44,0,6.015,0xae4439,.815)
  casa(-656.025,45.49,42,0,6.095,cal,.657)
  casa(-651.45,46.765,40,0,3.971,0xdebea0,-2.16,piedra)
  casa(-684.85,60.62,0,1,4.428,0xeee4cc,0,piedra)
  yield
  casa(-677.455,60.525,39,2,4.292,0xe9b84f)
  casa(-671.03,60.25,37,4,3.994,0x988271,-1.92,piedra)
  casa(-665.675,64.515,35,0,4.218,0xcf755a,.765)
  casa(-661.83,65.37,33,2,6.767,0xe7d2b1,-.815,piedra)
  casa(-658.075,65.35,31,2,4.21,0xf0e3c9,.838)
  casa(-654.39,65.29,29,2,4.073,0xc98e72,-.832)
  casa(-650.845,61.2,27,2,3.935,0xe9d5bd,.688,piedra)
}
