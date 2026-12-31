import { letters } from './lettering.js'
import { M } from './mesh.js'
import { compressor, panel } from './viviendas.js'

const cal=0xfcf6eb,yeso=0xeedbc1,basalto=0x8c8179,caoba=0x834c31
const plata=0x9ca6a6,hierro=0x423e3e,laton=0xd2a25f,cobalto=0x325986

// La moldura de la puerta, el guardapolvo y el zócalo recorren las dos
// mitades de los huecos más altos. Las rejas no sobresalen en la acera.
function verja({m,nivel,detalle},u,an,alto,color,puerta){
  const y=nivel(u)+(puerta?-.084:.631)
  panel(m,u,y-.071,.036,an+.24,alto+.182,color,M.marble)
  panel(m,u,y,.055,an,alto,puerta?caoba:0x5d6668,puerta?M.iroko:M.window)
  if(!detalle)return
  if(puerta){
    for(const s of [-1,1]){
      const x=u+s*an*.235
      panel(m,x,y+.25,.071,an*.363,alto*.812,0x522f26,M.iroko)
      panel(m,x,y+.32,.081,an*.308,alto*.312,caoba,M.iroko)
      panel(m,x,y+alto*.47,.081,an*.313,alto*.391,0x464444,M.window)
      for(let j=0;j<3;j++)m.box(x+an*(j-1)*.085,y+alto*.669,.104,.018,alto*.413,.024,hierro,M.metal)
      m.box(u+s*.091,y+1.257,.116,.037,.348,.052,laton,M.metal)
    }
  }else{
    const n=Math.ceil(an/.119)
    for(let i=0;i<=n;i++)m.box(u+an*(i/n-.5),y+alto*.5,.111,.023,alto,.026,hierro,M.metal)
    for(const k of [.054,.138,.827,.943])panel(m,u,y+k*alto,.126,an+.156,.031,hierro,M.metal)
    m.box(u,y,.089,an+.265,.104,.152,color,M.marble)
  }
  m.box(u,y+alto+.127,.096,an+.369,.099,.168,color,M.marble)
}

export function puertaBaja(n,signo,frente=0,placaGris=false){
  return a=>{
    const {w,m,h,bajo,placa,nivel}=a
    const u=w*signo*.232,c=placaGris?0xb7aca2:yeso
    bajo(.77,basalto)
    verja(a,u,w*.342,2.77,c,true)
    verja(a,-u,w*.284,2.084,c,false)
    placa(u-signo*w*.201,nivel(u)+2.35,n)
    for(const s of [-1,1])panel(m,s*(w/2-.078),0,.027,.154,h-.188,c)
    m.box(0,h-.189,.076,w,.124,.189,c,M.plaster)
    m.box(0,h-.059,.104,w,.063,.217,cal,M.marble)
    if(frente)m.box(0,h+.164,-.074,w,.364,.151,frente,M.rail)
  }
}

export function rejasSur(a){
  const {m,w,h,bajo,placa,nivel}=a
  bajo(.932,0xb7aaa0,M.marble)
  verja(a,-1.147,1.016,2.687,yeso,true)
  placa(-.418,nivel(-.418)+1.998,14)
  for(const u of [-2.476,1.489])verja(a,u,u<0?.85:1.946,1.734,yeso,false)
  m.box(0,h,.046,w,.145,.153,cal,M.marble)
  m.box(0,h+.231,0,w,.417,.093,hierro,M.rail)
}

export function garaje({m,w,h,cierre,placa,nivel}){
  cierre(.079,w-.637,2.854,0x88847b)
  placa(w*.413,nivel(w*.413)+3.058,10)
  m.box(0,h-.065,.062,w,.133,.122,yeso,M.marble)
}

export function voladizo(a){
  const {m,w,h,balcon,placa,ventana}=a
  verja(a,.773,1.361,2.725,yeso,true)
  verja(a,-.822,.984,1.988,yeso,false)
  placa(-.119,2.251,12)
  ventana(-.07,3.319,1.485,2.276,0)
  balcon(0,3.242,w-.127,.582,hierro,0xf0d4ac)
  m.box(0,h,.092,w,.158,.264,cal,M.marble)
}

export function blanca(a){
  const {m,w,h,bajo,ventana,balcon,cristal,placa,detalle}=a
  bajo(1.045,0xdbcbba,M.marble)
  if(w>6){
    verja(a,-2.085,1.174,2.666,cal,true)
    verja(a,.035,1.083,1.895,cal,false)
    verja(a,2.19,1.161,1.895,cal,false)
    placa(-1.252,2.153,23)
    for(const x of [-2.085,0,2.085])ventana(x,3.844,1.133,1.587,x>0?1:0)
    if(detalle)m.box(0,3.321,.205,w,.179,.46,cal,M.plaster)
  }else{
    verja(a,1.065,1.327,2.823,cal,true)
    verja(a,-1.078,1.2,2.211,cal,false)
    placa(0,2.234,25)
    cristal(0,3.316,1.871,2.445,2,yeso)
    balcon(0,3.214,2.386,.648,hierro,cal)
    if(detalle)m.box(0,5.722,.4,2.321,.193,.784,0xa49469,M.cloth)
  }
  m.box(0,h-.08,.058,w,.102,.164,yeso,M.plaster)
}

export function calvario(a){
  const {m,i,w,h,detalle,puerta,ventana,calle,cierre}=a
  const primera=i===2
  if(primera){
    cierre(-1.622,2.583)
    verja(a,1.536,1.873,1.816,cal,false)
    calle(-2.358,3.129,'C. E. BERRUEZO')
  }else{
    puerta(-3.43,26)
    puerta(0,24)
    verja(a,2.691,1.659,1.917,cal,false)
    calle(w*.5-1.11,3.131,'C. CALVARIO')
  }
  const n=primera?3:4
  for(let k=0;k<n;k++)ventana(w*((k+.5)/n-.5),3.832,1.182,1.368,k)
  if(detalle){
    m.box(0,3.419,.189,w,.187,.435,basalto,M.marble)
    m.box(0,h,.12,w,.164,.272,cal,M.marble)
  }
}

export function calvarioSur({m,i,w,h,detalle,ventana,puerta,calle,cristal,cierre,balcon}){
  const n=Math.max(2,Math.floor(w/2.624))
  for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    if(i===1 && k===n-1)puerta(u,18)
    else if(i===1 && k===0)cierre(u,w/n-.558,2.462,0x695a4c)
    else cristal(u,.832,1.422,1.598,2,basalto)
    ventana(u,3.745,1.39,1.541,k)
  }
  if(i===1)calle(w*.5-.98,3.316,'E. BERRUEZO')
  if(detalle){
    m.box(0,h,.12,w,.128,.291,0xf4dfd6,M.plaster)
    balcon(w*.207,3.367,2.433,.448,caoba,0xd7b08b)
  }
}

export function crema({m,i,w,h,detalle,ventana,cierre,calle,cristal,puerta}){
  const n=Math.max(2,Math.round(w/2.986))
  for(let k=0;k<n;k++){
    const u=((k+.5)/n-.5)*w
    if(i===1 && !k)puerta(u,16,1.373)
    else if(!k || k===n-1)cierre(u,w/n-.331,2.684,0x92877a)
    else cristal(u,.882,1.457,1.516,2,cobalto)
    for(let l=0;l<2;l++)ventana(u,3.932+l*2.941,1.337,1.462,l+k)
  }
  if(i===1)calle(w*.5-.88,3.042,'E. BERRUEZO')
  if(detalle)for(const y of [3.321,6.343,h-.155])m.box(0,y,.087,w,.162,.213,cal,M.plaster)
}

export function balcones({m,i,w,h,puerta,ventana,calle,cierre,detalle,cristal,balcon}){
  const n=i===2?3:2
  for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    if(i===1 && !k)puerta(u,2)
    else cierre(u,w/n-.36,2.77)
    if(i!==2 || k!==n-1)for(let j=0;j<4;j++)ventana(u,3.737+j*2.844,1.18,1.44,k+j)
  }
  if(i===2){
    calle(-w/2+.984,3.239,'STA. MATILDE')
    for(let l=0;l<4;l++){
      const y=3.517+l*2.844
      cristal(w/2-1.42,y,1.713,2.117)
      balcon(w/2-1.423,y,2.658,.561,hierro)
    }
  }
  if(detalle)m.box(0,h,.073,w,.113,.185,cal,M.plaster)
}

export function esquinaGris(a){
  const {m,i,w,h,detalle,ventana,puerta,calle}=a
  const n=i===3?3:2
  for(let k=0;k<n;k++){
    const x=(k+.5)*w/n-w/2
    if(i===0 && k===0)puerta(x,null)
    else verja(a,x,1.276,1.766,cal,false)
    ventana(x,3.962,1.343,1.376,k)
  }
  if(detalle){
    for(const s of [-1,1])panel(m,s*(w/2-.138),0,.06,.27,h,cal,M.plaster)
    m.box(0,h,.056,w,.144,.172,cal,M.plaster)
    m.box(0,3.412,.076,w,.163,.186,cal,M.plaster)
  }
  if(i===3)calle(w*.5-1.005,3.058,'E. BERRUEZO')
}

export function esquinaTaller({m,i,w,h,detalle,ventana,cristal,puerta,balcon,calle,bajo,cierre}){
  const taller=i===0
  bajo(1.346,cobalto,M.plaster)
  if(taller){
    const y=2.942
    cristal(-4.171,-.06,2.152,2.672,2,cal)
    cristal(-.317,.749,4.103,1.828,2,cobalto)
    cierre(3.964,2.696,2.675,0x737d80)
    panel(m,-1.621,y-.023,.065,8.255,.766,0xad3339)
    letters(m,'SOUZA MOTOS',[-1.624,y+.376,.082],[1,0],7.71,.499,cal,null,M.backlit)
    if(detalle){
      m.box(-4.142,2.777,.252,2.476,.151,.593,cobalto,M.cloth)
      for(let j=0;j<12;j++)m.box(-5.264+.203*j,2.686,.5,.186,.112,.061,cobalto,M.cloth)
      for(let k=0;k<2;k++){
        // Las dos llantas se ven tras la luna del taller.
        const x=-1.178+1.384*k
        for(const [z,r,c] of [[.125,.524,hierro],[.135,.391,plata],[.145,.307,0x48585c],[.151,.095,laton]])
          m.tube([x,1.38,z-.017],[x,1.38,z],r,r,c,M.metal,14)
      }
    }
    calle(-w/2+.727,3.015,'ARQUEROS')
  }else{
    puerta(-1.872,27)
    cierre(.648,2.048,2.592,cobalto)
    ventana(2.824,.971,1.18,1.348,0,cal)
    calle(w/2-.855,3.053,'E. BERRUEZO')
  }
  const n=taller?4:3
  for(let l=0;l<2;l++)for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5),y=4.02+l*3.056
    if(!k || k===n-1){
      cristal(x,y,1.564,2.342)
      balcon(x,y,1.912,.377,hierro)
    }else ventana(x,y+.463,1.572,1.623,k+l)
    if(detalle && !l && k===n-1)compressor(m,x-1.142,y+1.647,.072)
  }
  if(detalle){
    m.box(0,h-.176,.136,w,.188,.299,yeso,M.marble)
    m.box(0,h+.279,.036,w,.635,.066,hierro,M.rail)
  }
}
