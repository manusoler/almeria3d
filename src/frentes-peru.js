import { escaparates } from './escaparates-centro.js'
import { cartel, numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff9e9,aluminio=0xdddbd7,vidrio=0x465059,acero=0x494442
const rojo=0xb12e37,teja=0xbb704f,rosa=0xd49d77,miel=0xecbf8c,berenjena=0x7f325c

function cafeteria(m,t,w,h,detalle){
  const a=h-.712
  paño(m,0,h*.5-.173,.027,w,h+.439,acero,M.metal)
  vitrina(m,-w*.186,.239,w*.596,a-.31,detalle,cal,M.grocers,0,.228)
  vitrina(m,w*.307,0,w*.333,a,detalle,cal,M.grocers,0,.667,true)
  m.box(0,h-.352,.099,w,.623,.198,0x366454,M.metal)
  letters(m,'CAFÉ PATRI II',[w*.278,h-.352,.221],[1,0],w*.401,.383,cal,null,M.backlit)
  const n=11,d=w/n
  for(let i=0;i<n;i++){
    const u=d*i-w/2,v=u+d,c=i%2?cal:0x366454
    m.quad([u,a,.155],[u,a-.326,.967],[v,a-.326,.967],[v,a,.155],c,M.cloth)
    paño(m,(u+v)*.5,a-.397,.967,d,.144,c)
  }
  if(detalle){
    paño(m,-w*.336,.988,.193,.631,1.323,0xba8d56)
    paño(m,-w*.336,.988,.205,.56,1.242,0x29443c)
    letters(m,'CAFÉ',[-w*.336,1.349,.216],[1,0],.467,.176,cal)
    for(let i=0;i<5;i++)paño(m,-w*.336,1.106-i*.138,.219,.432,.019,cal)
  }
  return true
}

function autoescuela(m,t,w,h,detalle){
  const a=h-.815
  paño(m,0,h*.5-.236,.032,w,h+.47,rojo,M.metal)
  vitrina(m,-w*.251,0,w*.248,a,detalle,acero,M.services,3,.342,true)
  vitrina(m,w*.187,.34,w*.388,a-.357,detalle,acero,M.services,3,.054)
  paño(m,w*.187,1.319,.192,w*.345,.186,cal)
  cartel(m,'AUTOESCUELA EL 04',0,h-.407,.236,w,.759,rojo)
  if(detalle){
    paño(m,w*.187,1.769,.202,.456,.552,0x39734b)
    letters(m,'L',[w*.187,1.769,.216],[1,0],.324,.448,cal)
    numero(m,-w*.053,1.986,'60')
  }
  return true
}

function tejidos(m,t,w,h,detalle){
  const a=h-.524
  paño(m,0,h*.5-.205,.034,w,h+.418,berenjena,M.plaster)
  vitrina(m,-w*.189,.355,w*.565,a-.356,detalle,cal,M.showcase,3,.083)
  vitrina(m,w*.284,0,w*.304,a,detalle,cal,M.showcase,3,.651,true)
  cartel(m,'MONTESINOS',0,h-.261,.191,w,.491,berenjena)
  if(detalle){
    const l=w*.508/8
    for(let i=0;i<8;i++){
      const u=-w*.448+l*(i+.5),c=[aluminio,rojo,0x84a8ae,0xe9cba1][i%4]
      paño(m,u,.797,.087,l-.031,.665+i%3*.141,c,M.cloth)
      paño(m,u,.735,.098,l-.038,.14,cal)
    }
  }
  return true
}

function pisos({m,b,i,w,y,nivel,top,cota,filas,semilla,plantas,detalle}){
  const norte=b.cx<1341,rojo=b.cx<1360 && !norte
  const n=norte?7:6,d=w/n,h=(top-nivel-.328)/(plantas-1)
  paño(m,0,(y+top)/2,0,w,top-y,norte?rosa:teja,M.brick,[0,0,w/3,(top-y)/3])
  if(norte && i===4){
    // El lado opuesto al café tiene el portal entre dos huecos con rejas.
    paño(m,0,(y+nivel)/2,.023,w,nivel-y,miel,M.marble,[0,0,w/3,1])
    for(const k of [-1,0,1]){
      const x=k*6.765,alto=k?1.321:2.924
      ventana(m,x,cota(x)+(k?1.819:1.393),.047,k?4.966:2.549,alto,acero,vidrio,detalle,4)
      paño(m,x,cota(x)+(k?1.819:1.393),.17,k?4.976:2.557,alto,acero,M.rail,[0,0,k?5:3,2])
    }
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel+.031,.144,w,.203,.354,cal,M.marble)
  m.box(0,top-.187,.129,w,.307,.328,cal,M.marble)
  for(let j=0;j<plantas-1;j++){
    const u=nivel+j*h
    if(!norte)paño(m,0,u+.202,.013,w,.328,cal)
    for(let k=0;k<n;k++){
      const x=(k+.5)*d-w/2
      const galeria=norte?k===3:rojo?k===1||k===4:k===2
      if(galeria){
        const a=d*.949
        ventana(m,x,u+h*.541,.046,a,h*.83,cal,vidrio,false)
        m.box(x,u+.188,.441,d,.172,.907,cal,M.marble)
        paño(m,x,u+.632,.847,a,.783,norte?miel:acero,norte?M.brick:M.rail)
        if(detalle){
          m.box(x,u+1.025,.853,d,.065,.074,cal,M.metal)
          if(norte || j%3!==1){
            paño(m,x,u+h*.612,.839,a,h*.551,vidrio,M.window)
            for(let s=-1;s<=1;s++)paño(m,x+d*.304*s,u+h*.609,.868,.079,h*.612,cal)
          }
        }
      }else{
        const an=d*.546,v=u+h*.525
        ventana(m,x,v,.039,an,1.39,cal,vidrio,false)
        if((j+2*k)%4)paño(m,x,v+.208,.086,an-.173,.898,aluminio,M.shutter)
        if(detalle)paño(m,x,v-.71,.106,an+.111,.088,cal)
      }
    }
  }
}

// Conservar las tres fichas y sus posiciones de guardado, así como la
// lavandería y el hospital veterinario en los otros lados de la manzana.
export function frentesPeru(city){
  const finca=fincasCentro(city)
  function local(x,z,i,title,number,kind,modelo,nombres){
    // El portal de servicio del último bloque queda en otra cara.
    // Allí basta con el escaparate, conservando el paso y su zócalo.
    const b=finca(x,z) || city.blocks.cell(x,z).find(t=>t.passages && !t.modelo && !t.modelled &&
      Math.hypot(t.cx-x,t.cz-z)<.15)
    const t=b?.facades?.get(i)?.find(t=>t.title===title)
    if(!t || t.modelo)return
    Object.assign(t,{number,kind,modelo,nombres})
    if(b.passages)return t
    ;(b.frentesCentro??=[])[i]=pisos
    if(title==='Patri II' && !b.facades.has(4))b.frentesCentro[4]=pisos
    return t
  }
  const patri=local(1340.66,-408.36,0,'Patri II','83','cafe',cafeteria,['Café Patri 2','Cafetería Patri II','Carrera del Perú 84'])
  const auto=local(1349.435,-341.095,7,'El 04','60','office',autoescuela,['Autoescuela El 04'])
  const tienda=local(1398.51,-336.355,4,'Montesinos','66','fashion',tejidos,['Montesinos Confecciones'])
  return {patri,auto,tienda}
}
