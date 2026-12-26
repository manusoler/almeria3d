import { circuloArtes } from './arcada-artes.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { retiro } from './porticos-villaespesa.js'
import { terminal } from './tiendas.js'
import { cristalera, ventana } from './ventanas.js'

const rojo=0xdd1c27,marfil=0xfff8ec,gris=0x9b938b,grafito=0x403e40,vidrio=0x455158
const cobre=0x9e5e37,negro=0x28272a

// La banderola circular asoma sobre cada extremo del local.
// El hueco de acceso queda al sur, junto al cajero.
export function bancoArtes(m,t,w,h,detalle){
  const y=t.techo,ancho=w/7
  paño(m,0,y/2-.514,.025,w,y+1.04,marfil,M.marble,[0,0,w/3,y/3])
  for(const s of [-1,1])circuloArtes(m,s*ancho*2.621,y-.519,retiro,'SANTANDER',rojo,detalle)
  m.box(0,y-.706,.095,w,.569,.194,rojo,M.metal)
  for(const s of [-1,0,1]){
    letters(m,'SANTANDER',[s*w/3,y-.706,.208],[1,0],2.96,.499,marfil,null,M.backlit)
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*ancho
    if(i===1){
      cristalera(m,x,.075,ancho-.352,y-1.159,gris,vidrio,detalle)
    }else if(i===0){
      paño(m,x,1.533,.044,ancho-.302,3.126,grafito,M.marble)
      m.box(x,1.49,.114,1.631,2.935,.134,rojo,M.metal)
      terminal(m,x)
    }else{
      ventana(m,x,y*.5-.4,.062,ancho-.187,y-1.255,gris,vidrio,detalle,2)
      paño(m,x,.893,.176,ancho-.324,1.133,rojo,M.cloth)
      if(detalle){
        m.box(x,1.462,.191,ancho-.314,.065,.044,marfil,M.metal)
        letters(m,'SANTANDER',[x,1.064,.197],[1,0],1.661,.32,marfil)
      }
    }
  }
  return true
}

function escudo(m,x,y,z,color){
  let a,b
  for(const [h,r] of [[-.336,.021],[-.278,.121],[-.143,.211],[.248,.211],[.285,.237],[.351,.026]]){
    const c=[x-r,y+h,z],d=[x+r,y+h,z]
    if(a)m.quad(a,b,d,c,color,M.metal)
    a=c
    b=d
  }
  for(let i=0;i<4;i++){
    paño(m,x-.105,y+.062+i*.046,z+.009,.131,.021,negro)
    paño(m,x-.12+.08*i,y-.084,z+.009,.023,.174,negro)
    for(let j=0;j<2;j++)paño(m,x+.065+j*.076,y+.057+i*.057,z+.009,.033,.031,negro)
  }
}

// Plaza Vicario Andrés Pérez Molina. Los dos huecos quedan separados
// por el escudo de cobre, con el mostrador visible tras el de la derecha.
export function alacena(m,t,w,h,detalle){
  const y=Math.min(2.705,h-.685),x=-w*.248
  paño(m,0,h*.5-.192,.027,w,h+.399,marfil,M.marble,[0,0,w/2.5,h/2.5])
  letters(m,'LA ALACENA CASTELLANA',[0,y+.336,.072],[1,0],w*.631,.512,cobre)
  m.box(0,y+.628,.163,w*.791,.046,.263,gris,M.metal)
  m.box(0,y+.597,.241,w*.785,.026,.097,marfil,M.lamp)
  escudo(m,.244,y-.358,.086,cobre)
  paño(m,x,y*.5,.047,2.324,y,grafito,M.metal)
  paño(m,x,y*.5,.078,2.193,y-.146,vidrio,M.glass)
  const u=w*.267
  paño(m,u,y*.5+.231,.055,1.643,y-.521,grafito,M.metal)
  paño(m,u,y*.5+.231,.074,1.533,y-.624,0xf5ebdf,M.grocers,[.241,.529,.713,.728])
  if(detalle){
    escudo(m,x,1.331,.112,rojo)
    m.box(x,y*.5,.121,.026,y,.051,gris,M.chrome)
    m.box(u,.517,.146,1.757,.108,.27,marfil,M.marble)
    for(const s of [-1,1])m.box(x+s*.146,1.117,.179,.033,.437,.069,gris,M.chrome)
    m.post(u-.383,.572,.113,.148,.081,marfil,M.marble,8,.121)
    for(let k=0;k<3;k++)m.post(u-.401+.085*k,.72,.126,k===1?.59:.31,.042,0x53823a,M.grass,6)
  }
  return true
}
