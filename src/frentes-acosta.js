import { maceta, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const cal=0xfcf7ed,marfil=0xefdcc3,basalto=0x484145,madera=0x834c36,laton=0xd4b268

function rejas(a,u,y,an,alto,color=cal,postigo=false){
  const {m,cristal,detalle}=a
  cristal(u,y,an,alto,2,color)
  if(postigo)panel(m,u,y+.115,.111,an-.137,alto-.214,0xcac1b2,M.shutter)
  if(detalle){
    m.box(u,y-.037,.126,an+.23,.101,.253,marfil,M.marble)
    reja(m,u,y+alto/2,.171,an+.027,alto+.014,basalto)
  }
}

function hoja(a,num,x,an=1.32,h=2.652){
  const {m,nivel,placa,detalle}=a,y=nivel(x)
  panel(m,x,y-.122,.052,an+.246,h+.396,marfil,M.marble)
  panel(m,x,y-.092,.078,an,h+.18,madera,M.iroko,[0,0,1.14,2.127])
  if(!detalle)return
  const w=(an-.324)/2
  for(const s of [-1,1]){
    for(const t of [.281,.72]){
      const u=x+s*(an-.082)*.25
      panel(m,u,y+h*(t-.183),.089,w,h*.369,0x603e33)
      panel(m,u,y+h*(t-.173),.101,w-.107,h*.343,0xa66546,M.iroko)
    }
    m.box(x+s*.081,y+1.184,.134,.036,.231,.067,laton,M.metal)
  }
  placa(x+an*.5+.249,y+2.357,num)
}

function cornisa({m,w,h,detalle},c=marfil){
  m.box(0,h-.454,.103,w,.132,.247,c,M.marble)
  if(!detalle)return
  m.box(0,h-.591,.062,w,.07,.155,c,M.plaster)
  m.box(0,h,.071,w,.093,.198,c,M.marble)
}

export function callejon(n){
  return a=>{
    const {m,w,h,detalle,i,bajo,ventana,cristal,cierre,placa,calle,puerta,nivel}=a
    if(n===69){
      cierre(0,w-.558,2.91,0x20433e)
      placa(w/2-.217,2.613,n)
      cristal(0,4.761,1.49,.861)
      m.box(0,h-.715,.052,w,.151,.117,marfil)
      cornisa(a)
    }else if(n===67){
      bajo(1.073,0xbd9070,M.granito)
      puerta(1.196,n,.899,0x643b30)
      for(const x of [-1.322,-.297])rejas(a,x,1.011,.741,1.188,madera)
      if(detalle)m.post(-1.819,-.297,.113,h+.297,.057,0xaaa19b,M.metal,6)
    }else if(n===65){
      bajo(1.147,0x74433e)
      for(const s of [-1,1]){
        rejas(a,s*1.406,.493,.811,1.445,madera)
        m.box(s*1.08,2.672,.092,1.811,1.119,.141,marfil,M.marble)
      }
      hoja(a,n,-.073,1.034)
      const ancho=w-.222
      cristal(0,2.355,ancho,1.44,6)
      rejas(a,0,4.47,1.426,1.68,madera,true)
      m.box(0,3.911,.196,w,.164,.424,cal)
      if(detalle)reja(m,0,3.057,.168,ancho,1.504)
    }else if(n===3 && i===2){
      bajo(1.226,0x9b7c65)
      for(let j=0;j<3;j++)ventana(4.795-j*3.23,3.554,1.471,1.433,j)
      calle(w/2-1.228,2.858,'SILENCIO')
      cornisa(a)
    }else if(n===3){
      puerta(.866,3,1.081)
      ventana(-.793,3.717,1.64,1.322,1)
      calle(-.669,2.962,'ZAGAL')
    }else if(i===1){
      cierre(-w/2+1.641,2.661,2.848,0x554643)
      for(let j=0;j<4;j++)ventana((j-1.5)*w/4,3.461,1.536,1.529,j)
      cornisa(a)
      if(detalle)for(let j=0;j<3;j++)m.box(1.487+j*.476,nivel(0)+1.373,.093,.414,.731,.043,cal,M.metal)
    }else{
      cierre(0,w-.937,2.786,cal)
      ventana(.033,3.431,w-.873,1.368,2)
      cornisa(a)
    }
  }
}

// El acceso al 6 está en Acosta. A Silencio da el muro de la esquina.
function esquina(a){
  const {m,w,h,i,detalle,calle,bajo}=a
  bajo(.817,0xbc9979,M.marble)
  if(i===0){
    hoja(a,6,.862,1.028,2.829)
    rejas(a,-1.03,.86,1.214,2.024,madera)
    for(const x of [-1.037,.863])m.box(x,3.224,.1,1.794,.113,.237,marfil)
  }else if(detalle){
    calle(-w/2+1.29,2.764,'SILENCIO')
    for(let i=0;i<2;i++){
      const y=h-.865+.066*i
      m.tube([-w/2,y,.126],[w/2,y-.456,.126],.024,.024,basalto,M.metal,5,false)
    }
  }
  cornisa(a,0xe3c69d)
}

function geranios(a){
  const {m,bajo,balcon,cristal,detalle}=a
  bajo(.964,0x985e47)
  hoja(a,14,-.968,1.152)
  rejas(a,1.097,1.001,1.34,1.972,madera)
  cristal(.115,3.445,2.322,2.23,2,madera)
  balcon(.115,3.489,3.076,.897,0x253736)
  if(detalle){
    for(let k=0;k<6;k++){
      const x=-1.118+k*.485,y=4.318+.044*Math.cos(k)
      m.box(x,y-.05,.879,.462,.071,.382,basalto,M.metal)
      maceta(m,x,y,.964,.179,k%2?0xc62831:0xe32a61)
    }
    for(const t of [-1,1]){
      const x=.115+t*1.329
      maceta(m,x,3.484,.411,.208,0xedbaa4)
      m.box(x,4.598,.171,.567,2.186,.071,madera,M.iroko)
    }
    m.box(.115,5.808,.102,2.799,.151,.216,marfil)
  }
  cornisa(a,cal)
}

function corredor(a){
  const {m,w,i,calle,detalle,bajo,placa}=a
  bajo(.822,0xbfa491)
  if(i===2){
    hoja(a,20,.415,1.321,2.911)
    calle(-.632,3.456,'ACOSTA')
  }else{
    rejas(a,4.319,.931,1.405,2.042,madera)
    placa(5.551,2.769,20)
    if(detalle){
      m.box(5.772,1.833,.104,.141,3.691,.186,marfil)
      m.box(2.783,1.76,.054,.142,3.557,.111,marfil)
      m.tube([-w/2,2.796,.047],[.5,2.336,.052],.017,.017,basalto,M.metal,4,false)
      m.tube([.5,2.336,.052],[2.756,2.833,.052],.017,.017,basalto,M.metal,4,false)
    }
  }
  cornisa(a,0xc49b62)
}

function bajosPuerta(a,n){
  const {m,w,h,detalle}=a
  if(n===22){
    hoja(a,n,-.553,1.223)
    rejas(a,.843,.947,.976,1.713,cal)
  }else{
    hoja(a,n,-.61,1.187,2.536)
    rejas(a,1.026,1.015,1.079,1.548,cal,true)
  }
  cornisa(a)
  if(!detalle)return
  for(const s of [-1,1])m.box(s*(w/2-.121),1.652,.037,.194,3.496,.152,0xe7d7c0,M.plaster)
  if(n===24){
    m.box(0,h+.279,.039,w,.579,.184,marfil,M.rail)
    m.box(.77,h+.647,-.249,1.277,.656,.366,cal,M.metal)
    m.post(-w/2+.088,-.138,.118,h+.046,.058,basalto,M.metal,5)
  }else{
    for(let i=0;i<4;i++)m.box((i-1.5)*.732,3.134,.063,.076,.411,.13,marfil,M.marble)
    m.box(0,3.344,.063,w-.185,.076,.142,marfil,M.marble)
  }
}

function garajes(a){
  const {m,w,i,h,bajo,detalle,calle,ventana,cierre,puerta,placa}=a
  if(i===0){
    calle(w/2-1.071,2.892,'ACOSTA')
    ventana(.56,3.86,1.686,1.283,2)
    return
  }
  bajo(.821,0x897667)
  puerta(1.656,26,1.274,basalto)
  for(const u of [-7.244,-3.502,.368,4.056,7.595])ventana(u,4.177,2.83,1.264,1)
  for(const x of [-7.151,-2.047,5.839]){
    cierre(x,3.203,2.447,x>0?0x704739:0xbba79b)
    panel(m,x,2.876,.032,4.044,.722,0x63554a)
    if(detalle){
      for(let j=0;j<=12;j++)m.box(x+(j-6)*.331,3.242,.119,.078,.75,.115,cal,M.plaster)
      for(let j=0;j<3;j++)m.box(x,2.912+j*.331,.12,4.155,.075,.121,cal,M.plaster)
    }
  }
  cornisa(a,cal)
}

function mirador(a){
  const {m,i,w,h,balcon,puerta,ventana,detalle,calle,bajo}=a
  if(i===0){
    for(let k=0;k<2;k++)ventana(-.977+k*1.944,3.991,1.162,1.644,2)
    calle(w/2-1.137,2.882,'ACOSTA')
    return
  }
  bajo(3.477,0xcebba7,M.marble)
  puerta(-.032,18,1.451,0x79594b)
  for(let k=0;k<3;k++){
    const u=(k-1)*3.912
    if(k!==1)rejas(a,u,1.06,1.489,1.703)
    for(let j=0;j<2;j++){
      const y=3.767+j*3.063
      ventana(u,y,1.572,1.795,k+j,marfil)
      balcon(u,y-.016,1.843,.416,basalto)
      if(detalle)for(const d of [-1,1])m.box(u+d*.887,y+.903,.08,.23,2.06,.143,marfil,M.plaster)
    }
  }
  cornisa(a)
}

export function acosta(n){
  return a=>{
    const {w,bajo,ventana,balcon,puerta,cierre,cristal}=a
    switch(n){
      case 6:return esquina(a)
      case 8:
        bajo(3.098,0xa59989)
        cierre(-.841,2.567,2.389,0x503932)
        puerta(1.49,8,1.074,madera)
        for(const s of [-1,1]){
          rejas(a,s*1.212,3.609,1.445,1.691,marfil,true)
        }
        break
      case 10:
        bajo(3.087,0xc9a892,M.brick)
        puerta(-1.32,n,1.283,madera)
        rejas(a,1.116,1.032,1.544,1.619,madera)
        cristal(0,3.458,w-.963,1.988,4,0xa54936)
        balcon(0,3.373,w+.009,.519,cal,0xc34f40)
        break
      case 12:
        bajo(2.848,0xddc5ad)
        cierre(-1.196,2.551,2.598,0x7d8482)
        rejas(a,.899,1.153,.669,1.397)
        puerta(1.918,n,.891,basalto)
        for(const s of [-1,1])rejas(a,s*1.363,3.516,1.413,1.699,madera,true)
        break
      case 14:return geranios(a)
      case 16:
        bajo(.984,0x8e6e5c)
        hoja(a,n,-.535,.923)
        rejas(a,.593,1.218,.782,1.414,basalto)
        ventana(-.096,3.465,1.127,1.869,2)
        balcon(-.101,3.41,1.646,.334)
        break
      case 18:return mirador(a)
      case 20:return corredor(a)
      case 22:case 24:return bajosPuerta(a,n)
      case 26:return garajes(a)
    }
    cornisa(a,n===10?cal:marfil)
  }
}
