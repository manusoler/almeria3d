import { M } from './mesh.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { volumen, paño, arco } from './levante-arquitectura.js'
import { aEscala } from './fincas.js'
import { columna, fronton, oculo } from './portadas.js'

const rojo=0xa63739,cal=0xf9e6c6,miel=0xd6ac7d,sillar=0xe6c79f,metal=0x5d5650

function taquilla(m,x,y,w,h,detalle){
  paño(m,x,y+h*.5,.087,w+.282,h+.27,miel,M.marble)
  paño(m,x,y+h*.5,.103,w,h,0x354854,M.glass)
  if(!detalle)return
  for(const u of [-.5,0,.5])m.box(x+w*u,y+h*.5,.14,.059,h,.071,cal,M.metal)
  for(const v of [.02,.254,.78,1])m.box(x,y+h*v,.145,w,.06,.093,cal,M.metal)
  if(h>3)for(const j of [-1,1])m.box(x+.112*j,y+1.193,.207,.034,.46,.075,metal,M.metal)
}

function cartel(m,x,y,titulo,col){
  m.box(x,y,.132,1.389,2.273,.236,metal,M.metal)
  paño(m,x,y,.253,1.314,2.178,0xfff3d9)
  paño(m,x,y,.269,1.208,1.646,col)
  letters(m,titulo,[x,y+.571,.293],[1,0],1.102,.26,cal,null,M.backlit)
  letters(m,'APOLO',[x,y-.934,.274],[1,0],.851,.216,metal)
  // El cartel cambia de motivos a ambos lados de la entrada.
  if(x>0){
    for(let i=0;i<5;i++){
      const u=x-.411+i*.195,v=y-.462+.115*i
      m.tri([u,v,.287],[u+.27,v,.287],[u+.136,v+.421,.287],i%2?cal:miel)
    }
  }else oculo(m,x,y-.118,.29,.327,miel,0xf2bc68,false)
}

function portada(m,detalle){
  paño(m,0,8.558,.025,16.76,3.376,rojo)
  for(const [h,w,d,c] of [[.375,.642,.127,miel],[4.353,.16,.22,cal],[6.68,.37,.242,miel],[6.94,.163,.391,cal],[9.792,.249,.263,miel],[10.106,.394,.43,cal]]){
    m.box(0,h,.067,16.772,w,d,c,M.marble)
  }
  for(const u of [-2.84,0,2.84]){
    taquilla(m,u,-.113,2.183,4.36,detalle)
    oculo(m,u,4.407,.044,1.092,miel,sillar,detalle,true)
    if(detalle){
      arco(m,u,4.407,.113,.973,.064,cal,14)
      m.box(u,5.784,.165,.369,.566,.174,cal,M.marble)
      for(const s of [-1,1])columna(m,u+s*1.294,0,.119,4.326,.115,cal,true)
    }
  }
  for(const u of [-6.28,-2.933,0,2.933,6.28]){
    oculo(m,u,8.411,.05,.614,cal,0xabb9b9,detalle)
    if(detalle){
      m.box(u,9.255,.14,.298,.524,.227,miel,M.marble)
      m.box(u,9.506,.152,.422,.151,.253,cal,M.marble)
    }
  }
  for(const s of [-1,1]){
    for(const u of [4.402,7.867]){
      m.box(u*s,5.042,.118,.527,10.132,.269,sillar,M.ashlar)
      if(detalle)for(const h of [6.361,9.283,10.241]){
        m.box(s*u,h,.142,.887,.27,.374,cal,M.marble)
        m.box(s*u,h-.243,.139,.731,.187,.335,miel,M.marble)
      }
    }
    taquilla(m,s*6.452,2.117,.85,2.232,detalle)
    if(detalle){
      for(const h of [4.6,4.794])m.box(s*6.452,h,.119,1.528,.121,.254,cal,M.marble)
      cartel(m,s*5.25,2.65,s>0?'TEATRO':'CINE',s>0?0x9f3142:0x274953)
    }
  }
  // Cuerpo retranqueado de la caja escénica y ático del acceso.
  m.box(0,12.011,-4.863,8.763,5.17,8.034,sillar,M.plaster)
  m.at(pose(0,0,-.846),()=>{
    paño(m,0,12.516,.02,8.667,4.144,rojo)
    oculo(m,0,12.044,.051,.747,cal,0x819797,detalle)
    for(const s of [-1,1]){
      const x=s*2.661
      for(const u of [1.357,4.053])columna(m,u*s,10.091,.122,3.661,.19,cal,detalle)
      m.box(x,12.031,.126,1.154,1.79,.188,miel,M.marble)
      paño(m,x,12.007,.228,.891,1.546,cal)
      fronton(m,x,12.966,.158,1.406,.374,cal,miel,false)
    }
    m.box(0,13.859,.082,8.899,.205,.41,cal,M.marble)
    letters(m,'TEATRO APOLO',[0,14.297,.036],[1,0],6.97,.672,0xffedb5)
    fronton(m,0,14.721,.087,9.143,2.28,cal,rojo,detalle)
    if(detalle)fronton(m,0,15.119,.158,6.021,1.397,miel,rojo,false)
  })
}

export function apolo(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,sillar,({i,w,wall,base,low})=>{
    if(i===puerta){
      wall(-w/2,w/2,low,b.height,sillar,M.ashlar)
      aEscala(m,0,base,0,s,()=>portada(m,detalle))
      return
    }
    wall()
    if(w<9)return
    const n=Math.floor(w/4.2)
    m.box(0,b.height-.204,.046,w,.25,.23,cal,M.marble)
    paño(m,0,b.height-1.383,.018,w,2.049,rojo)
    for(let k=0;k<n;k++){
      const u=w*((k+.5)/n-.5)
      paño(m,u,b.height-1.32,.031,1.699,1.379,metal,M.window)
      if(detalle){
        m.box(u,b.height-2.067,.096,2.122,.19,.31,cal,M.marble)
        m.box(u,b.height-1.32,.052,.082,1.389,.103,cal,M.marble)
        taquilla(m,u,base+1.89,1.039,2.06,detalle)
      }
    }
  },b.height,0xb19580)
}
