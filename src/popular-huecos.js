import { M, tint, UP } from './mesh.js'
import { cuarterones, recercado } from './popular-marcos.js'
import { panel } from './viviendas.js'

const hueso=0xf4eee1,hierro=0x323d40

// Las repisas apoyadas en el muro no necesitan trasera ni cara inferior.
export function repisa(m,x,y,w,z,c,h=.071){
  const l=x-w*.5,r=x+w*.5
  m.quad([l,y,z],[r,y,z],[r,y,0],[l,y,0],c,M.marble,undefined,UP)
  panel(m,x,y-h,z,w,h,c,M.plaster)
}

function arcoBajo(m,x,y,w,c){
  const l=x-w*.5,r=x+w*.5
  const p=(j,d)=>[x+(w*.5+d)*Math.sin(j*.523599),y+(.326+d)*Math.cos(j*.523599),.08]
  for(let j=-3;j<3;j++){
    m.tri(p(j,0),[x,y-.048,.074],p(j+1,0),0x383a33,M.metal,[0,0,1])
    m.quad(p(j,0),p(j+1,0),p(j+1,.166),p(j,.166),c,M.plaster,undefined,[0,0,1])
  }
  panel(m,x,y-.02,.091,r-l,.063,c,M.plaster)
  panel(m,x,y+.237,.097,.153,.326,tint(c,.87),M.plaster)
}

function dintel(m,x,y,w,h,marco,k,arco){
  if(arco){
    for(const s of [-1,1])panel(m,x+s*(w*.5+.082),y,.08,.166,h,marco,M.plaster)
    arcoBajo(m,x,y+h,w,marco)
  }else{
    panel(m,x,y,.027,w+.247,h+.155,marco,M.plaster)
    repisa(m,x,y+h+.159,w+.336,.128,k%2?marco:hueso,.081)
  }
}

// Portada de una vivienda. Los huecos pertenecen a la fachada, sin
// añadir una entrada jugable donde no hay un interior.
export function puertaPopular(m,x,y,w,h,q){
  const {obrero,regiones,chanca,costa,k,marco,hoja}=q
  const arco=regiones && k%4===0
  if(obrero && k%3!==0){
    const alto=Math.min(2.396,h-.473)
    recercado(m,x,y,w,alto,.153,marco,true)
    cuarterones(m,x,y,w,alto,hoja,true)
    return
  }
  const alto=Math.min(2.391,h-(arco?.689:.374))
  dintel(m,x,y,w,alto,marco,k,arco)
  panel(m,x,y,.041,w,alto,0x35312c,M.metal)
  const hojaH=alto*(arco||chanca?.976:.853)
  if(hojaH<alto-.12){
    panel(m,x,y+hojaH,.048,w-.09,alto-hojaH-.047,0x536064,M.window)
    panel(m,x,y+hojaH,.059,w-.05,alto-hojaH-.041,hierro,M.rail,[0,0,w,1])
  }
  const doble=chanca || regiones || k%4===1
  const material=chanca||regiones||obrero?M.iroko:M.metal
  const ancho=doble?w*.5:w
  for(let j=0;j<(doble?2:1);j++){
    const centro=doble?x+(j-.5)*ancho:x
    panel(m,centro,y,.052,ancho-.041,hojaH,hoja,material)
    if(doble){
      for(let i=0;i<2;i++)panel(m,centro,y+hojaH*(.063+i*.466),.069,ancho-.137,
        hojaH*(i?.402:.367),tint(hoja,i?.722:1.168),material)
    }else{
      panel(m,centro,y+.18,.077,ancho-.215,hojaH-.381,costa?0xe4dfd4:tint(hoja,.741),M.shutter,[0,0,1,1.43])
      panel(m,centro,y+hojaH*.513,.088,ancho-.19,.088,hoja,material)
    }
  }
  panel(m,x+(doble?.074:w*.361),y+.958,.096,.063,.151,0xceaa71,M.metal)
}

export function cochera(m,x,y,w,h,{k,hoja,marco,vega}){
  const alto=Math.min(vega?2.667:2.41,h-.311)
  const chapa=k%3?hoja:0xc2bdb2
  dintel(m,x,y,w,alto,marco,k,false)
  const barrote=k%3===0,entrada=k%5===3
  panel(m,x,y-.117,.038,w,alto+.117,0x383f40,M.metal)
  if(barrote){
    // Dos hojas batientes con nervios y un respiradero en la cabeza.
    for(const s of [-1,1]){
      const u=x+w*.25*s
      panel(m,u,y-.083,.048,w*.5-.046,alto-.222,chapa,M.metal)
      panel(m,u,y+.066,.067,w*.5-.261,alto-.618,tint(chapa,.82),M.siding,[0,0,w*.5,alto*4])
      panel(m,u,y+1.013,.079,w*.5-.135,.068,chapa,M.metal)
    }
    panel(m,x,y+alto-.296,.064,w-.107,.274,hoja,M.rail,[0,0,w,1])
  }else{
    panel(m,x,y-.078,.056,w-.072,alto+.034,chapa,M.shutter,[0,0,w,alto*.732])
    panel(m,x,y+.062,.068,w-.069,.082,tint(chapa,.671),M.metal)
    const n=Math.max(3,Math.floor(w/.662))
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      panel(m,u,y+alto-.486,.077,w/n*.736,.241,hierro,M.metal)
      panel(m,u,y+alto-.452,.086,w/n*.638,.169,0x59707a,M.window)
    }
  }
  if(entrada && alto>2.34){
    const u=x-w*.5+.692
    panel(m,u,y,.09,.925,2.035,hierro,M.metal)
    panel(m,u,y+.049,.101,.852,1.924,chapa,M.shutter,[0,0,.853,1.8])
    panel(m,u+.334,y+.901,.11,.087,.134,hueso,M.metal)
  }
}

function jardinera(m,x,y,w,k){
  const d=.158,n=Math.floor(w/.186)
  panel(m,x,y,d,w,.148,k%2?0xa64c2e:0xd9bc98,M.plaster)
  panel(m,x,y+.137,d+.012,w+.056,.041,0xc17a54,M.plaster)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),h=y+.366+.069*Math.sin(i*3.48+k)
    m.tri([u-.159,y+.124,.092],[u+.157,y+.131,.162],[u-.023,h,.122],
      i%2?0x496b2e:0x728441,M.plain)
    if(i%2===0)panel(m,u-.018,h-.074,.154,.083,.061,k%3?0xcb3540:0xea99a8)
  }
}

export function ventanaPopular(m,x,y,ancho,h,q,k,baja,balcon){
  const {obrero,regiones,chanca,costa,marco,hoja}=q
  const alto=Math.min(balcon?2.25:baja?1.595:1.477,h*(balcon?.753:.523))
  const w=Math.min(ancho*(balcon?.776:.659),balcon?1.747:obrero?1.236:1.481)
  const pie=balcon?y+.176:y+Math.min(.938,h*.297)
  const reja=baja || (balcon && k%3===0)
  if(obrero && baja && q.k%3!==0)recercado(m,x,pie,w,alto,.153,marco,true)
  else panel(m,x,pie-.059,.018,w+.18,alto+.183,marco,M.plaster)
  if(obrero && k%4!==2 || regiones && k%4===1){
    // Un paño del atlas, recortado al hueco, conserva las irregularidades
    // de la forja sin repetir la misma puerta en toda la manzana.
    const u=.246+.2*(k%3)
    panel(m,x,pie,.041,w,alto,0xfffcf4,M.barrio,[u,.574,u+.114,.828])
  }else{
    const color=chanca || regiones?hoja:costa?0xf8f8f2:0xb1b1a8
    panel(m,x,pie,.041,w,alto,0x3e555f,M.window)
    panel(m,x,pie,.052,.044,alto,color,M.metal)
    const cortina=[.097,.235,.528,.906,.049,.153,.672][k%7]*alto
    panel(m,x,pie+alto-cortina,.063,w-.017,cortina,regiones?hoja:0xe5ddd0,M.shutter,[0,0,w,cortina])
    if(k%3===0 || regiones)panel(m,x,pie+alto-cortina-.029,.073,w,.039,color,M.metal)
    if(!baja && !balcon && (chanca || costa || regiones) && k%3!==0)
      for(const s of [-1,1])panel(m,x+s*w*.578,pie,.083,w*.195,alto,hoja,M.shutter,[0,0,.35,alto])
    if(reja)panel(m,x,pie,.093,w,alto,chanca&&k%3?hueso:hierro,M.rail,[0,0,w,1])
  }
  if(reja){
    panel(m,x,pie+alto*.34,.102,w+.074,.031,0x403f38,M.metal)
    if(k%2 && (regiones || chanca || obrero)){
      const medio=pie+alto*.516,ancho=w*.236
      for(const s of [-1,1]){
        const a=x+s*ancho
        m.quad([a,medio,.112],[x,medio+alto*.193,.112],[x,medio+alto*.235,.112],
          [a,medio+.042,.112],hierro,M.metal)
        m.quad([a,medio,.112],[x,medio-alto*.193,.112],[x,medio-alto*.235,.112],
          [a,medio-.042,.112],hierro,M.metal)
      }
    }
  }
  if(balcon)return
  repisa(m,x,pie,w+.236,.138,hueso)
  if(k%6===1 && ancho>1.653)jardinera(m,x,pie,Math.min(.964,w*.734),k)
}
