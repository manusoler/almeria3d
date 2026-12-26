import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { volumen, paño } from './levante-arquitectura.js'
import { curvaArtero, entradaArtero, plantaArtero } from './curva-artero.js'
import { frenteAlas } from './ventanas-artero.js'
import { banderola, cristalera, ventana } from './ventanas.js'

const marfil=0xf2eee6,rosa=0xd9ae9e,hormigon=0xe0dcd2,acero=0x343b3c,azul=0x3e5962

// Los huecos en vertical recorren varias plantas, incluso en los lienzos
// curvos. Los frentes de los tramos diagonales siguen la planta en abanico.
function montante(m,x,y,h,w,detalle,n=4){
  paño(m,x,(h+y)/2,.049,w+.123,h-y,acero,M.metal)
  for(let j=0;j<n;j++){
    const alto=(h-y)/n,u=y+(j+.5)*alto
    paño(m,x,u,.067,w,alto-.184,j%3?azul:0x68828a,M.window)
    if(detalle)m.box(x,u+.16,.088,w+.012,.071,.074,acero,M.metal)
  }
  if(detalle)for(const d of [-1,1])m.box(x+d*(w*.5+.147),(y+h)/2,.116,.165,h-y,.288,hormigon,M.plaster)
}

function villaespesa(m,b,city,detalle,puerta){
  const h=b.height
  return volumen(m,b,city,marfil,({i,w,wall,base,low})=>{
    const frente=city.survey?i>=18:i===puerta
    const principal=city.survey?i===24:i===puerta
    const curvo=city.survey && i>0 && i<8
    const ancho=w>4.78
    wall(-w/2,w/2,low,h,curvo?0xeed9c6:frente?marfil:0xe9e3da)
    m.box(0,h-.148,.045,w,.328,.277,hormigon,M.plaster)
    if(principal){
      cristalera(m,0,base-.162,Math.min(w-.22,8.925),3.369,acero,azul,detalle)
      const dintel=base+3.358
      m.box(0,dintel,.386,w,.451,1.103,hormigon,M.marble)
      letters(m,'BIBLIOTECA VILLAESPESA',[0,dintel,.958],[1,0],w-.22,.482,acero)
      for(const s of [-1,1])montante(m,s*w*.347,dintel+.174,h-.31,1.12,detalle,3)
      paño(m,0,8.815,.068,2.139,9.483,marfil,M.lime)
      banderola(m,0,9.984,.168,1.962,5.189,0x346458,detalle)
      letters(m,'LIBROS',[0,12.239,.193],[1,0],1.521,.391,marfil)
      return
    }
    if(ancho){
      const n=Math.max(2,Math.round(w/3.957))
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n-w*.5
        montante(m,u,base+.194,h-.55,.982,detalle)
        if(detalle && j>0 && (i+j)%3===1){
          const x=u-w/(2*n),d=w/n-1.731
          if(d>.5){
            m.box(x,h-2.332,.356,d,3.853,.785,rosa,M.plaster)
            ventana(m,x,h-2.281,.76,d*.78,2.616,acero,azul,detalle,1,true)
          }
        }
      }
    }else if(w>1.653){
      if(curvo && i%3!==0){
        paño(m,0,h*.54,.044,w-.182,h*.891,i%2?rosa:0xd9c2b9,M.plaster)
        if(detalle)m.box(-w/2+.24,h*.519,.125,.133,h*.938,.238,marfil,M.plaster)
      }else montante(m,0,base+.298,h-.755,Math.min(1.172,w*.349),detalle)
    }
    if(frente && !curvo && detalle)for(let k=0;k<Math.floor(w*3);k++)
      m.box(-w/2+.172+k/3,1.63,.036,.041,3.236,.106,hormigon,M.plaster)
  },h,0xbfb8ab)
}

function arcosArtero(m,w,h,top,detalle,puerta){
  const n=Math.max(1,Math.floor(w/2.884))
  for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    const a=puerta && k>=1 && k<n-1
    ventana(m,u,h+.456*(top-h),.072,Math.min(w*.544,1.854),Math.min(1.919,(top-h)*.621),
      acero,a?0x86a5a8:0x516776,detalle,2,true)
  }
}

function altasArtero(m,b,city,detalle){
  return volumen(m,b,city,marfil,({i,w,wall,low})=>{
    const h=b.height,mitad=(h+low)*.5
    wall()
    if(w>2.32){
      const especial=frenteAlas(m,b,i,w,low,detalle)
      if(!especial)for(const y of [low,mitad])arcosArtero(m,w,y,y+mitad-low,detalle,i===1)
      m.box(0,h-.232,.064,w,.239,.233,hormigon,M.plaster)
      if(detalle && !especial)m.box(0,mitad-.028,.017,w,.098,.091,tint(hormigon,.903),M.marble)
    }
  },b.height,0xc1bbb1)
}

function escalera(m,x,y,w,detalle){
  const gris=0xd6d2c8
  cristalera(m,x,y-.122,w,2.659,acero,azul,detalle)
  for(const s of [-1,1]){
    const u=x+w*.223*s
    m.post(u,y-.317,.337,3.225,.123,marfil,M.plaster,8)
    if(detalle){
      m.box(u,y+2.449,.231,1.216,.066,.401,0xffe6bc,M.lamp)
      paño(m,u,y+1.57,.196,.609,.941,0xebd2a4)
    }
  }
  m.box(x,y+2.884,.373,w+.93,.448,1.099,gris,M.plaster)
  letters(m,'BIBLIOTECA MUNICIPAL',[x,y+2.911,.936],[1,0],w+.232,.598,acero)
  m.box(x+w*.542,y+1.721,.088,.794,1.861,.135,0x345069,M.metal)
  letters(m,'JM',[x+w*.542,y+2.042,.171],[1,0],.711,.616,marfil)
  letters(m,'ARTERO',[x+w*.542,y+1.42,.171],[1,0],.603,.151,marfil)
}

function artero(m,b,city,detalle,puerta){
  if(b.artero)return plantaArtero(m,b,city,detalle)
  const h=city.survey?b.height:4.053
  return volumen(m,b,city,marfil,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,low+.56,.013,w,1.12,hormigon,M.ashlar)
    const top=b.height
    if(!city.survey){
      for(const y of [h,h+3.715])arcosArtero(m,w,y,y+3.578,detalle,i===puerta)
      m.box(0,top-.187,.07,w,.388,.253,hormigon,M.plaster)
    }
    if(i===puerta){
      const x=city.survey?entradaArtero:0,d=city.survey?11.237:7.825
      // En la rambla el pavimento se inclina respecto a la cubierta.
      const y=base+(city.survey?.145:0)
      escalera(m,x,y,d,detalle)
      const n=city.survey?6:1
      for(let j=0;j<n;j++){
        const u=(city.survey?4.927:5.922)+j*2.638
        if(u+.997>w*.5)continue
        ventana(m,u,2.218,.069,1.735,1.902,acero,azul,detalle,2,true)
        if(!city.survey)ventana(m,-u,2.218,.069,1.735,1.902,acero,azul,detalle,2,true)
      }
    }else if(w>4.173)arcosArtero(m,w,base,h,detalle,false)
    if(w>4.171)m.box(0,h-.083,.055,w,.232,.207,hormigon,M.plaster)
  },b.height,0xc3b9ab)
}

export function bibliotecas(city){
  edificio(city,{barrio:'Oliveros',key:'Villaespesa',nombre:'Biblioteca Francisco Villaespesa',
    aliases:['Biblioteca Pública Provincial','Hermanos Machado'],
    real:[298.18,454.04,18,[14.47,18,-.226,17.42]],local:[298.61,460.6,3,[4.27,18.43,-.217]],
    alto:15.472,dibuja:villaespesa,hora:15.334})
  const b=edificio(city,{barrio:'Altamira',key:'Artero',nombre:'Biblioteca Municipal José María Artero',
    aliases:['Biblioteca Central','Cuartel de la Policía Local'],
    real:[447.83,-198.19,18,[-3.61,12.15,-.224,-3.18]],local:[431.93,-199.19,3,[-6.88,15.72,-.173]],
    alto:city.survey?null:11.74,dibuja:artero,plantas:altasArtero,hora:14.564})
  if(city.survey)curvaArtero(city,b)
}
