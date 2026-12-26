import { compresor } from './alzados-picos.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { postal } from './postales.js'
import { ventana } from './ventanas.js'

const cal=0xfcf6ec,bronce=0x5c5148,gris=0xa9a599,piedra=0xe6d6c1,hierro=0x423e3a

function reja(m,x,y,w,h,detalle){
  paño(m,x,y,.041,w+.132,h+.132,bronce)
  paño(m,x,y,.061,w,h,0x444444,M.window)
  paño(m,x,y,.091,w,h,0x302d28,M.rail,[0,0,w*1.436,h*.786])
  if(!detalle)return
  for(const s of [-1,1])paño(m,x,y+h*.337*s,.109,w,.048,bronce,M.metal)
  m.box(x,y-h/2,.095,w+.192,.086,.213,piedra,M.marble)
}

function persiana(m,x,y,w,h,pintura,detalle){
  paño(m,x,y+h/2,.037,w,h+.152,hierro,M.metal)
  paño(m,x,y+h/2,.051,w-.153,h-.042,pintura,M.shutter,[0,0,w,h])
  m.box(x,y+h,.121,w+.113,.159,.229,pintura,M.metal)
  if(detalle){
    m.box(x,y+.182,.109,w-.159,.095,.123,gris,M.metal)
    for(const s of [-1,1])m.box(x+s*w*.268,y+.619,.093,.233,.051,.056,hierro,M.metal)
  }
}

function oficinas({m,w,i,cota,top,detalle}){
  const l=-w/2
  const y=cota(l),z=cota(-l)
  m.quad([l,y-.184,.018],[-l,z-.184,.018],[-l,z+.414,.018],[l,y+.414,.018],0xe2d6c6,M.marble,[0,0,w/2.046,.274])
  if(i===0){
    // Rejas altas, huecos de sótano y portón de tijera del 4 de Artés.
    reja(m,l+2.848,top-1.159,4.212,1.303,detalle)
    for(const u of [6.93,9.521])reja(m,l+u,top-1.66,1.256,1.128,detalle)
    reja(m,l+16.589,top-2.14,1.763,2.351,detalle)
    reja(m,l+20.638,top-.973,3.319,1.22,detalle)
    for(const u of [16.573,20.411])reja(m,l+u,cota(l+u)+.411,2.186,.525,detalle)
    placaCalle(m,l+.912,top-2.468,'JOSÉ ARTÉS DE ARCOS')
    if(detalle){
      compresor(m,l+5.43,top-1.044)
      compresor(m,l+20.16,top-1.579)
      m.box(l+16.612,top-.689,.127,2.193,.467,.167,0xc3bbae,M.metal)
      m.box(l+8.574,top-1.392,.125,.272,.332,.223,gris,M.metal)
      m.box(l+21.19,top-2.714,.054,.612,.653,.103,0xd4cab4,M.metal)
      for(const s of [-1,1])paño(m,l+21.19+s*.144,top-2.661,.122,.181,.227,gris,M.shutter)
      m.box(l+11.896,top-2.716,.125,.332,.328,.091,bronce,M.metal)
    }
  }else{
    const n=9,d=w/n
    for(let k=0;k<n;k++){
      const x=l+d*(k+.5),y=cota(x)
      if(i===6?k===1 || k===6:k===3){
        persiana(m,x,y,d-.733,Math.min(3.393,top-y-.513),0xcac5be,detalle)
        continue
      }
      const ancho=d*(k%3===2?.699:.506),alto=k%4===0?1.245:1.829
      reja(m,x,top-.833-alto*.5,ancho,alto,detalle)
      if(k%3!==2)reja(m,x,y+.612,ancho,.492,detalle)
      if(!detalle)continue
      if(k%3===1)compresor(m,x-ancho*.5-.24,top-1.263)
      if(k%2===0)m.box(x+d*.412,(y+top)/2,.057,.091,top-y,.083,gris,M.metal)
    }
    placaCalle(m,w/2-.936,top-2.318,i===7?'ING. LÓPEZ RODRÍGUEZ':'GENERAL MOSCARDÓ')
  }
  if(detalle)for(const d of [.362,.441])paño(m,0,top-d,.109,w,.037,hierro,M.rubber)
}

function carrera({m,w,y,cota,top,detalle}){
  const l=-w*.5
  const zona=(a,b,color)=>paño(m,l+(a+b)*.5,(top+y)/2,.013,b-a,top-y,color,M.marble,[0,0,(b-a)/2.413,(top-y)/2.197])
  zona(44,59.42,0xe0cdbb)
  zona(65.207,w,0xe8dac7)
  const cierre=(a,b,color)=>{
    const x=l+(a+b)/2
    persiana(m,x,cota(x),b-a,Math.min(2.842,top-cota(x)-.384),color,detalle)
  }
  cierre(9.212,12.76,0xbfb8ab)
  cierre(14.283,17.892,0xe5e3d7)
  cierre(31.834,34.924,0xbab9af)
  cierre(39.961,43.621,0xf5f2e7)
  cierre(54.654,58.512,0xbdb7a8)
  cierre(68.173,73.094,0x59483c)
  placaCalle(m,l+13.489,top-1.36,'DE LOS PICOS','CARRERA')
  // Los huecos sin identificación conservan carpinterías, cierres y
  // escaparates. La vitrina del estudio gira hacia la Carrera.
  for(const [a,b,mat,fila,color] of [[.135,4.81,M.workshops,0,0x863239],[5.01,8.886,M.workshops,3,gris],
    [18.169,24.075,M.services,3,0x406374],[24.432,31.277,M.workshops,0,bronce],
    [35.34,39.682,M.services,3,gris],[59.638,67.912,M.grocers,0,0x674537]]){
    const x=l+(a+b)*.5,z=cota(x),h=top-z-.703,d=b-a
    paño(m,x,z+h*.5,.052,d,h+.062,color,M.metal)
    paño(m,x,z+h*.5,.072,d-.241,h-.28,0xd5cfbf,mat,[.108,fila*.25+.007,.886,fila*.25+.243])
    m.box(x,z+h+.137,.137,d,.357,.321,color,M.metal)
    if(!detalle)continue
    for(let k=1;k<4;k++)m.box(x+d*(k*.25-.5),z+h*.5,.104,.057,h,.108,color,M.metal)
    if(a<1){
      for(let j=0;j<4;j++){
        const u=x+d*(j/4-.375)
        m.box(u,z+1.329,.167,.967,.643,.088,cal,M.iroko)
        postal(m,j+3,u,z+1.329,.224,.848)
      }
    }else{
      const u=x+d*.126
      ventana(m,u,z+1.27,.101,d*.243,2.242,color,0x40525b,detalle)
      m.box(u+.346,z+1.236,.194,.044,.473,.048,cal,M.chrome)
    }
  }
  if(detalle){
    m.box(l+70.61,top-.527,.198,5.035,.388,.664,0x423437,M.metal)
    for(const x of [l+14.207,l+27.416,l+66.125])compresor(m,x,top-.453)
  }
}

export function bajosPicos(datos){
  const {m,w,y,top,i}=datos
  paño(m,0,(top+y)/2,0,w,top-y,i===3?piedra:cal)
  if(i===3)carrera(datos)
  else if(i===6 || i===7 || i===0)oficinas(datos)
  m.box(0,top-.071,.142,w,.169,.337,i===3?piedra:cal,M.marble)
}
