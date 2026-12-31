import { escaparates } from './escaparates-centro.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { galeriaClara, piedra } from './miradores-rambla.js'
import { ventana } from './ventanas.js'

const cal=0xfff0d7,arena=0xefdabb,madera=0x744b37,marco=0xc39c7c,hierro=0x403939

function tiendas(o){
  const {m,w,nivel,cota,filas,semilla,detalle}=o
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
}

function moldura(m,x,y,w,c,detalle){
  m.box(x,y,.063,w+.421,.176,.175,c,M.marble)
  if(!detalle)return
  m.box(x,y+.122,.115,w+.579,.097,.238,cal,M.marble)
  for(const s of [-1,1]){
    const u=x+s*(w*.5+.086)
    m.box(u,y-.116,.104,.255,.311,.221,c,M.marble)
    m.box(u,y-.269,.106,.183,.068,.206,cal,M.marble)
  }
  m.box(x,y+.139,.112,.419,.298,.256,c,M.marble)
  m.ellipsoid(x,y+.152,.237,.136,.113,.046,cal,M.marble,8,4)
}

function impares(n,tono,portal,numeroCasa){
  return o=>{
    const {m,w,nivel,detalle,cota}=o
    muro(o,tono,arena)
    const x=portal*(w*.5-.678),y=cota(x)
    porton(m,x,y,.932,nivel-y-.554,detalle,tono===cal?0xeee4d6:madera)
    if(detalle)numero(m,x+portal*.496,y+2.139,String(numeroCasa))
    balcones(o,n,1,{ancho:1.352,corrido:n>1,tallado:true,marco:arena,persiana:tono===cal?0xd4cdc1:hierro})
  }
}

export const casaBar=impares(2,cal,-1,67)
export const casaRoja=impares(1,0xb32c48,1,75)

export function azotea(o){
  const {m,w,cota,top,detalle,filas}=o
  muro(o,0xf5eddf,arena,0xcdad90)
  const x=filas?w*.5:-w*.5
  const u=x*.533,y=cota(u)
  if(filas){
    porton(m,u,y,1.523,top-y-.701,detalle,hierro,true)
  }else{
    porton(m,u,y,1.534,top-y-.65,detalle,hierro)
    moldura(m,u,top-.691,1.534,arena,detalle)
    const z=cota(-u)
    porton(m,-u,z+.511,1.218,top-z-1.189,detalle,hierro,true)
    moldura(m,-u,top-.694,1.218,arena,detalle)
  }
  if(detalle){
    m.box(0,top+.482,.026,w,.042,.063,hierro,M.metal)
    for(let i=0;i<18;i++)m.box((w-.064)*(i/17-.5),top+.235,.026,.03,.508,.033,hierro,M.metal)
  }
}

export function porton72(m,t,w,h,detalle){
  porton(m,0,0,w,h-.62,detalle,0x43433b)
  moldura(m,0,h-.473,w,marco,detalle)
  return true
}

export function rejas(o){
  const {m,w,top,detalle,cota}=o
  muro(o,0xdec4a5,0xd3b89b)
  for(const s of [-1,1]){
    const x=w*.326*s,y=cota(x)
    porton(m,x,y+.51,1.57,top-y-1.139,detalle,madera,true)
    moldura(m,x,top-.543,1.57,marco,detalle)
  }
  if(!detalle)return
  for(let i=0;i<28;i++)m.box((i-13.5)*w/28,top-.359,.16,.124,.159,.08,arena,M.marble)
  for(let z=top-.88;z>cota(0);z-=.349)paño(m,0,z,.025,w,.021,marco,M.marble)
  numero(m,1.147,cota(0)+1.971,'72')
}

// Los dos cuerpos de balcón de madera arrancan en la primera planta.
// El bajo comercial se dibuja sobre la otra parte de la misma parcela.
export function galeriaBazar(o){
  const {m,w,top,nivel,detalle}=o
  const h=(top-nivel)/3
  muro(o,0xddb4a1,arena)
  for(const k of [-1,1]){
    for(let j=0;j<3;j++){
      const y=nivel+(j+.53)*h
      ventana(m,k*w*.39,y,.061,w*.118,h*.657,madera,0x465765,detalle)
      const x=w*k*.14
      m.box(x,y,.253,w*.277,h,.53,madera,M.iroko)
      ventana(m,x,y+.158,.532,w*.23,h*.662,0x86563d,0x465360,detalle,4,true)
      if(detalle){
        m.box(x,y-h*.41,.386,w*.28,.104,.39,0xb17b53,M.iroko)
        for(let l=-1;l<2;l++)paño(m,x+l*w*.071,y-h*.34,.538,w*.057,h*.089,0xb78462,M.iroko)
      }
    }
  }
}

export function locales85(o){
  muro(o,arena,cal)
  tiendas(o)
}

export function bajoBazar(o){
  muro(o,0xe5bba8,cal)
  const {m,w,nivel,cota,detalle}=o
  const x=-w*.442,y=cota(x)
  porton(m,x,y,1.316,nivel-y-.451,detalle,madera,true)
}

export function fachadaPalma(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,cal,0xe1caaa,0xae6d55)
  for(const i of [-1,0,1]){
    const x=i*w*.317,y=cota(x)
    const a=i?.517:0
    porton(m,x,y+a,1.269,nivel-y-.268-a,detalle,madera,!!i)
    if(detalle){
      m.box(x,nivel-.158,.093,1.665,.182,.194,arena,M.marble)
      if(i)paño(m,x,y+(nivel-y)*.57,.156,1.204,nivel-y-.653,hierro,M.rail,[0,0,2,2])
    }
  }
  balcones(o,2,1,{marco:arena,ancho:1.291,tallado:true,curvo:true,salida:.582})
}

export function mirador(o){
  const {m,w,nivel,detalle}=o
  muro(o,0xe4ddca,cal)
  tiendas(o)
  galeriaClara({...o,plantas:3})
  if(detalle)for(const s of [-1,1])m.box(s*(w/2-.22),nivel+.061,.178,.435,.387,.469,cal,M.marble)
}

export function fincaRosa(o){
  muro(o,0xe4b697,arena)
  tiendas(o)
  balcones(o,5,3,{ancho:1.327,corrido:1,marco:arena,bronce:true})
}

export function edificioHuerfanas(o){
  const {plantas}=o
  muro(o,0xbc7055,cal)
  tiendas(o)
  piedra({...o,plantas:plantas-1})
}

export function balcones66(o){
  const {m,w,cota,nivel,detalle}=o
  muro(o,cal,arena,0xc0a590)
  for(const x of [-w*.355,-w*.132,w*.337]){
    const y=cota(x)+.428
    porton(m,x,y,1.562,nivel-y-.231,detalle,madera,true)
  }
  balcones(o,5,2,{ancho:1.407,marco:arena,curvo:true,tallado:true})
}
