import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfff9ea,teja=0xad503e,negro=0x251e22,gris=0x594d4b,marfil=0xeed6aa
const laton=0xd19751,guinda=0x911d36,vidrio=0x354149

function cartel(m,x,y){
  paño(m,x,y,.126,.408,.562,laton)
  paño(m,x,y,.133,.322,.465,negro)
  letters(m,'MENÚ',[x,y+.12,.14],[1,0],.283,.096,marfil)
  for(let i=0;i<5;i++)paño(m,x,y+.017-i*.039,.139,i%2?.185:.23,.011,marfil)
}

function marco(m,x,y,w,h){
  paño(m,x,y,.042,w+.377,h+.338,teja)
  paño(m,x,y,.077,w+.063,h+.071,negro,M.metal)
  paño(m,x,y,.098,w,h,vidrio,M.window)
  m.box(x,y+h/2+.189,.065,w+.421,.093,.141,teja,M.plaster)
  m.box(x,y-h/2-.055,.081,w+.216,.106,.166,teja,M.plaster)
}

function monograma(m,x){
  letters(m,'EL MESÓN',[x,1.949,.044],[1,0],.988,.255,negro)
  letters(m,'B',[x-.059,1.462,.063],[1,0],.311,.439,guinda)
  letters(m,'J',[x+.078,1.287,.073],[1,0],.314,.427,negro)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=x+s*(.071+.108*i)
      m.tube([u,2.214-i*.034,.044],[u+.157*s,2.173-i*.021,.044],.013,.009,negro,M.metal,4)
    }
    m.ellipsoid(x+s*.311,2.166,.047,.049,.043,.012,negro,M.metal,6,3)
  }
  m.at(pose(x,2.217,.049,0,0,.785),()=>m.box(0,0,0,.096,.096,.022,negro,M.metal))
}

function esquina(m,pareja,h,detalle){
  const u=pareja?1:-1
  if(detalle)for(let k=0;k<8;k++){
    const d=k%2?.186:.312
    m.box(u*d/2,h*(k+.5)/8,.031,d,h/8-.015,.067,teja,M.plaster)
  }
}

// Origen en el vértice de las dos calles. La ventana con carta está
// a la derecha del acceso y el rótulo antiguo queda entre los vanos.
export function brasero(m,w,h,detalle,lateral=false){
  const signo=lateral?1:-1
  paño(m,signo*w/2,h/2-.184,.014,w,h+.362,cal)
  paño(m,signo*w/2,.247,.023,w,.812,teja)
  m.box(signo*w/2,.673,.045,w,.067,.077,teja,M.plaster)
  esquina(m,lateral,h,detalle)
  if(lateral){
    marco(m,1.614,1.795,1.532,1.322)
    if(detalle)reja(m,1.614,1.791,.137,1.51,1.343,negro)
    return
  }
  marco(m,-5.557,1.846,1.268,1.314)
  marco(m,-7.484,1.875,.628,1.018)
  marco(m,-2.047,1.801,2.218,1.376)
  paño(m,-2.606,1.17,.063,1.472,2.736,teja)
  paño(m,-2.534,1.261,.119,1.214,2.489,negro)
  paño(m,-2.556,1.246,.129,1.049,2.412,0x243138,M.glass)
  m.box(-2.089,2.711,.077,2.757,.358,.176,teja,M.plaster)
  letters(m,'El Brasero de Juan',[-2.089,2.716,.173],[1,0],2.549,.234,negro)
  if(!detalle){
    letters(m,'EL MESÓN',[-4.091,1.946,.042],[1,0],.968,.252,negro)
    return
  }
  cartel(m,-5.557,1.842)
  cartel(m,-1.416,1.847)
  monograma(m,-4.133)
  for(const s of [-1,1]){
    m.box(-2.534+s*.598,1.243,.151,.046,2.497,.087,negro,M.metal)
    m.box(-2.154+s*.035,1.211,.219,.031,.475,.137,gris,M.metal)
    m.box(-3.056+s*.097,1.221,.199,.029,2.397,.058,gris,M.metal)
  }
  reja(m,-2.939,1.237,.164,.415,2.416,negro)
  reja(m,-7.484,1.876,.129,.633,1.034,negro)
  m.box(-3.571,h/2,.084,.056,h,.072,cal,M.plaster)
  for(const u of [-5.857,-2.289]){
    m.at(pose(u,h-.127,.185,-.034,-.634),()=>{
      m.box(0,0,0,.237,.139,.168,gris,M.metal)
      m.box(0,0,.09,.207,.092,.03,cal,M.lamp)
    })
  }
}

// El escaparate blanco y negro de Medrano tiene dos franjas de fotos
// a los lados del cristal y un poste de barbería junto a la puerta.
function retrato(m,x,y,v){
  paño(m,x,y,.093,.586,.635,v?negro:cal)
  const c=v?cal:negro
  m.ellipsoid(x,y+.012,.105,.127,.159,.018,c,M.plaster,7,4)
  m.ellipsoid(x-.029,y+.122,.109,.183,.127,.022,c,M.plaster,7,4)
  m.ellipsoid(x,y-.209,.105,.217,.092,.023,c,M.plaster,7,4)
}

export function medrano(m,x,h,detalle){
  paño(m,x,h/2-.047,.013,4.433,h+.222,cal)
  paño(m,x,.344,.024,4.433,.853,negro)
  paño(m,x,1.268,.038,2.526,2.554,negro,M.iroko)
  paño(m,x-.018,1.353,.081,2.351,2.19,0x374951,M.window)
  letters(m,'MEDRANO',[x,2.858,.082],[1,0],1.853,.302,negro)
  letters(m,'PELUQUEROS',[x,2.611,.082],[1,0],1.417,.159,negro)
  if(!detalle)return
  for(const s of [-1,1]){
    m.box(x+s*1.217,1.339,.119,.052,2.418,.093,gris,M.metal)
    for(let i=0;i<3;i++)retrato(m,x+1.754*s,1.132+i*.681,s<0?i===1:i!==1)
  }
  m.box(x+.304,1.265,.135,.062,2.444,.116,negro,M.metal)
  m.box(x+.457,1.151,.214,.052,.431,.142,marfil,M.chrome)
  const u=x-1.337
  for(let i=0;i<8;i++)m.post(u,1.609+i*.082,.28,.084,.074,[guinda,cal,0x355486,cal][i%4],M.metal,7)
  for(const y of [1.587,2.284])m.box(u,y,.195,.184,.078,.38,gris,M.chrome)
}
