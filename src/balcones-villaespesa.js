import { maquina } from './alzados-escorpio.js'
import { paño, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { bars } from './precinct.js'
import { ventana } from './ventanas.js'

const cal=0xfff0df,rosa=0xe6a682,sombra=0xcc8f74,aluminio=0xc6bbae,vidrio=0x46525b,ladrillo=0xb0664a

// Las piezas de barro de los antepechos tienen un hueco triangular.
// De lejos se conserva la franja del mismo ancho y tono.
function celosia(m,x,y,z,w,detalle){
  paño(m,x,y,z,w,.779,detalle?0x633f35:0x99533f)
  if(!detalle)return
  const n=Math.round(w/.303),d=w/n
  for(const s of [-1,0,1]){
    const v=y+s*.249
    paño(m,x,v-.114,z+.012,w,.052,ladrillo)
    for(let i=0;i<n;i++){
      const u=x+(i-n/2)*d
      for(const a of [-1,1]){
        const l=u+d*(a===-1?0:.5),r=l+d/2
        m.quad([l,v+a*.116-.029,z+.014],[r,v-a*.116-.029,z+.014],
          [r,v-a*.116+.029,z+.014],[l,v+a*.116+.029,z+.014],ladrillo,M.plaster)
      }
    }
  }
}

export function hoja(m,x,y,z,w,h,detalle,orden){
  ventana(m,x,y,z,w,h,aluminio,vidrio,detalle,w<2?2:3)
  const alto=(h-.137)*[0,.994,.42,.761,0,.285,0,.93][orden%8]
  if(alto>.1)paño(m,x,y+(h-alto)/2-.056,z+.106,w-.122,alto,cal,M.shutter,[0,0,w,h*.593])
}

export function balconTerracota(m,x,y,w,h,vuelo,detalle,orden){
  const z=vuelo+.114
  m.box(x,y+.094,vuelo/2,w,.214,vuelo+.183,cal,M.marble)
  m.box(x,y+h-.062,vuelo/2,w,.152,vuelo+.137,cal,M.plaster)
  const abierto=orden%5===1
  hoja(m,x,y+(h+1.013)/2,abierto?.041:vuelo-.079,w-.127,h-1.159,detalle,orden)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.046)
    m.box(u,y+h/2,vuelo/2,.095,h,vuelo+.117,abierto?rosa:aluminio,M.plaster)
    if(!abierto)m.box(u,y+(h+1.046)/2,vuelo/2,.098,h-1.213,vuelo-.119,vidrio,M.window)
  }
  celosia(m,x,y+.574,z,w-.051,detalle)
  m.box(x,y+.982,z,w,.074,.114,0xeccab4,M.marble)
  if(detalle && abierto)m.box(x,y+h-.154,z,.976*w,.159,.137,orden%2?0x548573:0xbcae9c,M.cloth)
}

function viviendas(m,w,y,h,i,j,detalle){
  const orden=5*i+j*3
  if(w>16){
    for(const s of [-1,1]){
      const x=s*(w/2-1.863)
      balconTerracota(m,x,y,3.713,h,1.097,detalle,orden+2+s)
      balconTerracota(m,1.734*s,y,3.435,h,.511,detalle,orden+4-s)
      hoja(m,4.782*s,y+h*.583,.047,1.477,1.384,detalle,orden+1+s)
      if(detalle && (orden+s)%3===0)maquina(m,s*4.623,y+.446)
    }
  }else if(w>4.22){
    if(i===3 || i===9){
      if(j%2===0)balconTerracota(m,0,y,w*.698,h,1.005,detalle,orden)
      else ventana(m,0,y+h*.581,.066,w*.634,1.513,aluminio,vidrio,detalle,3)
      return
    }
    for(const s of [-1,1]){
      const x=w*.218*s
      hoja(m,x,y+h*.581,.029,1.428,1.357,detalle,orden+2+s)
      if(detalle && (orden+2+s)%5===0)m.at(pose(x,0,0),()=>bars(m,1.598,.249,y+h*.581-.729,1.446,0x645c54))
    }
    if(detalle && orden%3===1)maquina(m,w*.212,y+.446)
  }
}

export function viviendasVillaespesa(m,b,city,detalle){
  const h=(b.height-b.minHeight-.262)/b.levels
  return volumen(m,b,city,rosa,({wall,i,w,low})=>{
    if(i===3 || i===9)wall(-w/2,w/2,low,b.height,sombra)
    else wall()
    for(let j=0;j<b.levels;j++)viviendas(m,w,low+j*h,h,i,j,detalle)
    m.box(0,b.height-.098,.052,w+.032,.174,.198,0xedc4a4,M.marble)
  },b.height,0xc6805f)
}

export function aticosVillaespesa(m,b,city,detalle){
  const h=(b.height-b.minHeight-.395)/b.levels
  return volumen(m,b,city,rosa,({wall,i,w,low})=>{
    wall()
    m.box(0,b.height-.113,.035,w+.019,.157,.198,cal,M.marble)
    if(w<2.367)return
    const n=Math.max(1,Math.round(w/3.276))
    for(let j=0;j<b.levels;j++)for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5)
      hoja(m,x,low+(j+.53)*h,.05,w/n*.569,1.384,detalle,i*3+j+k)
    }
  },b.height,0xc9977a)
}
