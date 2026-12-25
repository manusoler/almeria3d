import { M } from './mesh.js'
import { letters } from './lettering.js'
import { cuarterones, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { buganvilla, naranjo } from './levante-jardin.js'
import { flores, isla, pergola, plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const marfil=0xfff9ec,barro=0xc16e51,amarillo=0xf5c77a,vidrio=0x465b68
const albero=0xeed4a7,hierro=0x2d594d,madera=0x94502c,azul=0x24587d
const origen=[6722,-1382,-.64]

function placa(m,x,y,calle){
  m.box(x,y,.147,1.832,.473,.101,marfil,M.marble)
  paño(m,x,y,.204,1.749,.387,azul,M.porcelain)
  letters(m,calle,[x,y,.216],[1,0],1.687,.223,marfil)
}

function garaje(m,x,y,w,c,detalle){
  m.box(x,y+1.092,.044,w+.264,2.486,.147,marfil,M.plaster)
  paño(m,x,y+1.028,.137,w,2.413,c,M.shutter)
  if(detalle){
    m.box(x,y+2.333,.219,w+.284,.143,.481,marfil,M.ashlar)
    m.box(x+w*.361,y+.924,.179,.146,.069,.083,hierro,M.metal)
    for(let i=-1;i<=1;i++)paño(m,x+i*w*.278,y+1.799,.157,w*.194,.188,vidrio,M.window)
  }
}

function balcon(m,x,y,w,detalle,tono){
  ventana(m,x,y+1.117,.063,w-.444,2.165,marfil,vidrio,detalle,2,true)
  m.box(x,y,.375,w,.168,.806,marfil,M.plaster)
  m.box(x,y+.897,.732,w,.074,.107,tono,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+s*(w/2-.033)
    m.box(u,y+.473,.736,.07,.852,.075,tono,M.metal)
    m.box(u,y+.897,.372,.075,.075,.734,tono,M.metal)
    for(let j=1;j<=4;j++)m.box(u,y+.497,j*.151,.034,.777,.037,tono,M.metal)
  }
  paño(m,x,y+.488,.736,w-.051,.788,tono,M.rail,[0,0,w,.9])
  m.box(x,y+2.41,.108,w+.14,.267,.213,marfil,M.plaster)
}

// Los testeros de la hilera norte hacen diente de sierra con la carretera.
// Cada puerta se abre en el retranqueo y el balcón sale sobre la cochera.
function hilera(m,b,city,detalle){
  const c=[0xffdcc4,0xffdbaf,0xeab392,0xffcfab][b.seed&3]
  const cierre=[0xe9ded2,0x6a4839,hierro,0x684d3f][(b.seed>>>2)&3]
  const esquina=b.points.length===7,principal=esquina?0:6
  return volumen(m,b,city,c,({i,w,low,base,wall})=>{
    wall(-w/2,w/2,low,b.height,c,M.brick)
    if(!esquina && (i===5 || i===9))return
    m.box(0,b.height-.152,.104,w+.172,.256,.351,marfil,M.plaster)
    if(w<1.239)return
    paño(m,0,(low+base+.586)/2,.022,w,base+.586-low,0xd3c2a9,M.ashlar)
    if(i===principal){
      garaje(m,0,base,Math.min(w-.663,2.698),cierre,detalle)
      balcon(m,0,3.126,w-.485,detalle,marfil)
      ventana(m,0,7.452,.072,1.613,1.482,marfil,vidrio,detalle)
      m.box(0,8.386,.203,2.119,.162,.613,barro,M.brick)
      if(detalle && b.seed%3===0)maceta(m,-.686,3.217,.46,.217)
    }else if(i===principal+1){
      cuarterones(m,0,base-.136,.091,1.211,2.412,cierre,detalle)
      for(const y of [4.739,7.526])ventana(m,0,y,.041,1.114,1.419,marfil,vidrio,detalle)
      if(detalle)m.box(.849,base+1.551,.123,.175,.397,.088,marfil,M.metal)
    }else if(esquina && i===3){
      placa(m,-w*.31,2.716,'CALLE GALIO')
      for(const y of [4.734,7.531])for(const x of [-1.953,1.95])
        ventana(m,x,y,.054,1.185,1.494,marfil,vidrio,detalle)
    }
  },b.height,0xd89778)
}

function cortijo(m,b,city,detalle){
  return volumen(m,b,city,marfil,({i,w,low,base,wall})=>{
    wall()
    paño(m,0,(low+base+.677)/2,.023,w,base+.677-low,0xc0ad8e,M.ashlar)
    m.box(0,b.height-.095,.086,w+.163,.207,.279,barro,M.brick)
    const cruce=b.points.length===7
    if(i===(cruce?3:0)){
      const x=cruce?0:-w*.129
      cuarterones(m,x,base-.177,.034,1.374,2.468,madera,detalle)
      m.box(x,base+2.392,.223,1.835,.131,.594,barro,M.brick)
      if(!cruce)garaje(m,w*.302,base,2.966,hierro,detalle)
      for(const s of [-1,1]){
        const u=x+2.543*s
        ventana(m,u,base+1.562,.063,1.488,1.273,marfil,vidrio,detalle)
        if(detalle)reja(m,u,base+1.549,.214,1.622,1.357,hierro)
      }
    }else if(cruce && i===2)placa(m,w*.271,2.315,'LOS CORTIJILLOS')
  },b.height,0xc88d72)
}

function terraza(m,b,city,detalle){
  const c=b.height>5?0xffe6c6:0xf9d9b8
  return volumen(m,b,city,c,({w,low,base,wall,yaw})=>{
    wall(-w/2,w/2,low,b.height,c,M.brick)
    if(w<1.047)return
    m.box(0,b.height-.048,.063,w+.127,.192,.197,marfil,M.plaster)
    if(w<2.253 || Math.abs(yaw-2.502)>.065)return
    if(b.height<5)garaje(m,0,base,Math.min(3.21,w-.347),0xebe3d9,detalle)
    else{
      if(w>3.74){
        cuarterones(m,-w*.242,base-.12,.056,1.259,2.473,madera,detalle)
        ventana(m,w*.244,base+1.604,.065,1.362,1.349,marfil,vidrio,detalle)
        balcon(m,0,3.217,Math.min(w-.349,3.732),detalle,marfil)
      }else for(const y of [1.587,4.611])ventana(m,0,y,.066,1.409,1.434,marfil,vidrio,detalle)
    }
  },b.height,0xd69476)
}

function jardin(site){
  const {m,h,rng,tree}=site
  const suelo=[[-8.093,-3.466],[13.828,-3.466],[13.828,15.711],[-14.913,15.711]]
  solado(site,suelo,0xeacc9c,M.sand,.018,4.981)
  ribbon(site,suelo,.738,0xc17255,M.paving,.044,true)
  const arco=r=>Array.from({length:15},(_,i)=>{
    const a=1.617*i/14
    return [1.223+r*Math.cos(a),6.143+r*Math.sin(a)]
  })
  for(const r of [6.234,8.207])ribbon(site,arco(r),.296,marfil,M.marble,.051)
  const bordes=[
    [[-3.921,-2.678],[4.143,-2.681],[3.139,-.407],[-3.308,-.423]],
    [[9.494,-.497],[11.881,-.785],[11.823,8.076],[10.144,7.139]],
    [[-7.029,14.781],[.913,13.414],[-.127,11.629],[-6.618,12.611]]
  ]
  for(const puntos of bordes)isla(site,puntos,0x82934d,.072)
  for(const [x,z] of [[-2.744,-1.616],[2.512,-1.56],[10.832,.543],[11.133,5.448],[-4.934,13.47]])
    naranjo(site,x,z,1.128)
  flores(site,[9.868,.125],[10.316,6.195])
  flores(site,[-4.438,12.499],[-.381,11.927],0xf1ba44)
  for(const i of [1,5,9,13]){
    const a=i*1.617/14
    tree(...arco(7.23)[i],'bench',.913,a-Math.PI/2)
  }
  pergola(site,-8.816,6.127,Math.PI/2,2,2.966,3.257,hierro)
  for(const z of [4.625,7.63])tree(-9.569,z,'bench',.938,Math.PI/2)
  for(const s of [-1,1]){
    const z=6.127+s*2.965
    buganvilla(m,-7.118,h(-7.118,z),z-.137,s,rng)
  }
  for(const [x,z] of [[-6.998,.38],[7.948,-1.172],[-.248,14.134]])tree(x,z,'lamp',4.442)
  for(const [x,z] of [[-6.241,1.345],[7.408,1.127]])maceta(m,x,h(x,z)+.019,z,.342,amarillo)
}

export function* cortijillos(world){
  const {city}=world
  for(const [x,z] of [[6723.76,-1411.87],[6714.23,-1407.3]]){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=cortijo
  }
  const casas=[[6654.43,-1363.09],[6659.48,-1366.87],[6664.52,-1370.64],[6669.59,-1374.54],
    [6674.78,-1378.15],[6680.06,-1382.12],[6685.01,-1385.73],[6690.19,-1389.74],
    [6695.21,-1393.24],[6699.97,-1396.56]]
  for(const [x,z] of casas){
    const b=parcela(city,x,z,'')
    if(b && (b.points.length===10 || b.points.length===7))b.modelo=hilera
  }
  plaza(world,{real:origen},site=>{
    solado(site,[[-72.667,-22.146],[-11.213,-22.146],[-11.213,-16.327],[-72.667,-16.327]],
      0xdfb790,M.paving,.021)
  },77,296)
  // La manzana de enfrente tiene patios interiores y distintos cuerpos
  // adosados. Conservamos tanto los patios como todas las medianeras.
  for(const b of city.blocks.rect(6735,-1432,6797,-1375)){
    if(b.type!=='terrace' || b.modelo || b.modelled || b.facades || b.passages || b.minHeight)continue
    if(b.cx>=6735 && b.cx<=6797 && b.cz>=-1432 && b.cz<=-1375)b.modelo=terraza
  }
  yield
  const {p}=plaza(world,{real:origen},jardin,25,284)
  const vista={key:'Cortijillos',description:'Los Cortijillos · jardín de Galio',
    aliases:'Galio Aguacate carretera Cortijilos',access:p(4.339,5.762),face:p(-19.279,-19.063),
    pitch:-.077,hour:15.556}
  connectStreet(city,vista,p(-5.641,-3.982),p(-5.511,.674))
  vistaBarrio(city,'La Cañada',vista)
  yield
}
