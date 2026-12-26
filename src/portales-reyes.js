import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { trajesComillas } from './rueda-lopez.js'

const cal=0xfff3d9,arena=0xe6bf94,piedra=0xc6b29f,gris=0xa79c8c,teja=0xbc7954
const marfil=0xefe9dc,bronce=0x53463c,verde=0x405549,cristal=0x42545f,acero=0x4a4b4c
const lados=[-1,1]

// A partir del cajero los portales se miden desde el chaflán a lo largo
// de la pared. El último local ocupa el fondo de la manzana.
const tramos=[10.98,29.354,37.73,45.403,54.302,63.2]

function zaguan(m,t,w,h,detalle){
  const color=t.number==='35'?verde:bronce,d=w-.417
  paño(m,0,h/2-.224,.019,w,h+.451,cal,M.marble)
  paño(m,0,h/2,.048,d+.17,h-.123,acero,M.metal)
  paño(m,0,h/2,.066,d,h-.22,color,M.iroko)
  const alto=h-3.013
  paño(m,0,2.77+alto/2,.088,d-.192,alto,cristal,M.window)
  if(detalle){
    paño(m,0,2.77+alto/2,.119,d-.134,alto,color,M.rail,[0,0,d,1])
    for(const s of lados){
      const x=s*d*.254
      for(const [y,a] of [[.592,.554],[1.776,1.437]]){
        paño(m,x,y,.079,d*.5-.168,a,0x272927)
        paño(m,x,y,.103,d*.5-.244,a-.085,color,M.iroko)
      }
      m.box(s*.095,1.176,.161,.052,.313,.105,0xc49052,M.chrome)
      m.box(s*(w-.164)/2,h/2,.079,.159,h,.163,marfil,M.marble)
    }
    m.box(w*.421,1.41,.138,.141,.32,.079,acero,M.chrome)
    m.box(0,.122,.125,d+.164,.131,.272,gris,M.marble)
  }
  paño(m,0,2.682,.198,.428,.216,0x354968,M.marble)
  letters(m,t.number,[0,2.684,.218],[1,0],.348,.199,cal)
  m.box(0,h-.065,.094,w+.174,.137,.304,cal,M.marble)
  return true
}

function local(m,l,r,y,h,j,detalle){
  const x=(l+r)/2,w=r-l-.285
  if(w<.51)return
  const persiana=j===2,marco=j===1?verde:j===4?acero:bronce
  paño(m,x,y+h/2-.215,.031,w,h+.435,marco,M.metal)
  const hojas=Math.max(2,Math.round(w/1.351)),d=(w-.118)/hojas
  if(persiana){
    paño(m,x,y+h/2,.057,w-.179,h-.109,0xb8b4ab,M.shutter,[0,0,w,h])
    m.box(x,y+.164,.078,w-.111,.186,.121,acero,M.metal)
    if(detalle)for(const s of lados)paño(m,x+s*w*.339,y+.432,.102,.165,.053,bronce)
  }else{
    for(let i=0;i<hojas;i++){
      const u=x+(i+.5-hojas*.5)*d
      paño(m,u,y+h/2,.057,d-.067,h-.121,cristal,M.window)
      if(!detalle)continue
      if(j===1 || j===3)paño(m,u,y+1.106,.084,d-.075,1.732,0xa7b0aa,M.glass)
      if(i===1)m.box(u+.283,y+1.214,.126,.041,.787,.131,marfil,M.chrome)
    }
    paño(m,x,y+h-.63,.112,w,.079,marco,M.metal)
    m.box(x,y+.113,.098,w,.14,.196,gris,M.marble)
  }
  m.box(x,y+h+.147,.078,w+.123,.294,.209,marco,M.metal)
}

// La acera pierde casi dos metros. Cada local tiene su propio umbral,
// con un dintel común sólo dentro de su finca.
export function bajosImpares({m,w,cota,filas,top,y,detalle}){
  const colores=[piedra,arena,marfil,marfil,gris,teja]
  for(let i=0;i<tramos.length;i++){
    const a=tramos[i],b=tramos[i+1]??w,x=(a+b-w)*.5
    const l=a-w/2,r=b-w/2,d=b-a,antigua=i===1 || i===3
    const nivel=cota(l)+4.108
    paño(m,x,(y+top)/2,.007,d,top-y,colores[i],antigua?M.plaster:i===5?M.brick:M.marble,[0,0,d/3,(top-y)/3])
    const t=filas?.find(t=>t.l>=a && t.r<=b)
    const entrada=t?[[l,t.l-w/2],[t.r-w/2,r]]:[[l,r]]
    for(const [ini,fin] of entrada){
      const n=i===0 && fin-ini>8?2:1,paso=(fin-ini)/n
      for(let j=0;j<n;j++){
        const u=ini+paso*j,z=cota(u+paso/2)
        local(m,u,u+paso,z,nivel-z-.418,i,detalle)
      }
    }
    m.box(x,nivel+.057,.086,d,.183,.291,antigua?cal:colores[i],M.marble)
    if(antigua){
      for(const s of lados)m.box(x+s*(d-.254)/2,(y+top)/2,.082,.254,top-y,.202,cal,M.plaster)
      if(detalle)for(let k=1;nivel+.308*k<top-.055;k++)
        paño(m,x,nivel+.308*k,.026,d-.521,.02,gris)
    }else{
      const z=top-nivel-.456
      paño(m,x,nivel+.178+z/2,.032,d-.462,z,bronce,M.metal)
      const n=Math.max(2,Math.round(d/1.311)),hueco=(d-.52)/n
      for(let j=0;j<n;j++)paño(m,x+(j+.5-n/2)*hueco,nivel+.178+z/2,.049,hueco-.068,z-.115,
        j%3===0?0x686b66:cristal,j%3===0?M.briseSoleil:M.window)
    }
    m.box(x,top-.109,.091,d,.221,.313,antigua?cal:marfil,M.marble)
  }
}

// Un mismo bajo da a las dos calles. Mantener el número de cada
// entrada y cuatro vitrinas sin atribuirles un negocio anterior.
function dosCalles(m,t,w,h,detalle){
  const d=w/2-1.397,vidrio=h-.739
  paño(m,0,h*.5-.193,.02,w,h+.405,acero,M.metal)
  for(const s of lados){
    const x=s*(1.245+d*.5)
    paño(m,x,vidrio*.5,.054,d,vidrio-.167,cristal,M.window)
    paño(m,s*.552,vidrio*.5,.061,1.003,vidrio-.164,0x596568,M.glass)
    if(detalle){
      paño(m,x,vidrio*.5,.083,.061,vidrio-.132,acero,M.metal)
      m.box(s*.129,1.274,.135,.038,1.203,.107,marfil,M.chrome)
      m.box(x,.146,.114,d+.074,.174,.262,gris,M.marble)
      m.box(x,vidrio-.113,.134,d,.031,.129,marfil,M.metal)
    }
  }
  m.box(0,h-.388,.103,w,.738,.226,bronce,M.metal)
  letters(m,t.number,[0,h-.391,.239],[1,0],.531,.33,marfil)
  m.box(0,.134,.126,2.273,.143,.299,gris,M.marble)
  return true
}

export function portalesImpares(city,b){
  for(const [numero,centro,ancho] of [['33',13.69,2.77],['35',31.7,1.968],['37',39.69,2.192],['39',47.93,2.284]]){
    const modelo=numero==='35' || numero==='39'?zaguan:portalRambla
    alta(city,b,5,centro-ancho*.5,centro+ancho*.5,'door','',numero,modelo)
  }
  const fin=frente(contorno(b),5).w
  alta(city,b,5,tramos[5]+.254,fin-.236,'door','','43',dosCalles)
  const [ropa,seis,taller]=b.facades.get(0)||[]
  if(ropa?.title!=='Cañizares hombre' || seis?.number!=='6' || taller?.title!=='atelier' || taller.r<21)return
  colocar(ropa,b,0,10.386,17.432)
  Object.assign(ropa,{aliases:ropa.title,title:'Javier Cañizares · Suits & Sport',number:'6',modelo:trajesComillas})
  colocar(seis,b,0,17.551,19.796).modelo=portalRambla
  colocar(taller,b,0,19.928,taller.r)
  alta(city,b,0,.221,10.199,'door','','8',dosCalles,'Calle Marqués de Comillas')
}
