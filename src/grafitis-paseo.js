import { M } from './mesh.js'

// Dibujar con la misma brocha en los dos cierres. Cada fila contiene
// el avance de una letra y los puntos de sus trazos de abajo arriba.
// El palo de la primera letra de Eli queda expresamente a la derecha.
const letras={
  E:[9,[7,10,1,9.7,.6,.4,7.3,.8],[1,5,5.9,5.2]],
  l:[4.1,[.9,10.3,1.3,1.1,2.4,.4]],
  o:[7.9,[3,7.5,1.3,6.6,.6,3.8,1.3,1.6,3.4,.6,5.2,1.4,6.3,4.4,5.4,6.8,3,7.5]],
  y:[8.4,[.6,7.3,1.8,3.1,3.6,.9,5.3,1.9,6.8,7.4,5.7,1.7,4.4,-2.3,2.6,-3.6,.6,-3.1]],
  '=':[10,[1,5.9,7.6,6.3],[1.3,2.5,7.4,2.9]],
  c:[7.4,[5.8,6.3,4.2,7.3,2.3,7,.8,4.6,.7,2.6,1.8,1.1,4.1,.4,5.5,1.2]],
  a:[8,[6.1,6.1,4.1,7.3,2.1,6.8,.7,4.5,.9,1.7,1.9,.7,3.8,.9,5.9,3.8],[6.2,7.4,5.9,2.5,6.7,.7]],
  m:[11.4,[.7,7,.9,.6,1.2,5.2,3.3,7.2,5,6.6,5.3,1,5.8,5.5,7.5,7.3,9.2,6.6,9.8,.5]],
  p:[8.2,[.7,7.5,1.1,-3.6],[1.1,5.2,2.7,7.2,5,7,6.3,5.5,6,2.4,4.2,1,1.8,1.2]],
  e:[7.7,[1,3.4,6,4.6,5.7,6.4,4.3,7.5,2.1,7,.7,4.3,1,1.5,3.2,.3,5.8,1.4]],
  n:[8,[.6,7.2,1.1,.9,1.3,5,3.5,7.4,5.2,6.9,6.2,4.2,6.3,.7]],
  Ǝ:[12.9,[1.6,9.1,6,10,9,9.8,11,8.3,9.7,1.5,2.2,.2,.6,.8],[10.4,5.6,4.3,4.7]],
  i:[4.7,[1.4,6.1,2,.6],[1.2,10,1.3,9.8]],
  P:[8.6,[1,.2,.7,10,5.7,9.7,7.1,8.2,6.6,5.9,4.5,4.8,1.2,4.3]],
  R:[9.6,[1,.2,.7,10.3,5.5,9.7,7.1,8.2,6.5,6.1,4.7,4.8,1,4.4,4.2,3.6,8.2,.2]],
  C:[9.6,[7.8,8.5,6.1,9.9,3.5,9.5,1.4,7.3,.5,4.7,1.4,1.7,3.2,.3,5.8,.8,8.1,2.7]],
  I:[4,[1.4,10.2,1.8,.6]],
  O:[10.3,[4.7,9.8,2.3,8.6,.9,6,.7,3.2,2.1,.8,4.7,.4,7.2,2.1,8.8,5.4,8.7,8,7.2,9.7,4.7,9.8]],
  S:[9.3,[7.8,9.4,5.7,10,2.4,9.3,.9,7.3,1.7,5.8,6.5,4.5,7.6,3,6.7,1.1,4,.3,.7,1.4]],
  A:[9.3,[.5,.4,2.7,6.3,3.6,10.9,7.9,.3],[1.3,4.6,7.1,3.5]]
}
letras.ó=[...letras.o,[3.2,9.6,5.1,12.1]]

const azul=0x1d5283,carbon=0x22212b
function trazo(m,camino,z,r,c){
  const n=[0,0,1]
  function pincel(radio,tono,fondo){
    let anterior
    for(let i=0;i<camino.length;i++){
      const [x,y]=camino[i],ancho=radio*(1+.085*Math.sin(2.61*i+x*4))
      if(i){
        const [u,v]=camino[i-1]
        const d=Math.hypot(x-u,y-v),a=(y-v)/d,b=(u-x)/d
        m.quad([u+a*anterior,v+b*anterior,fondo],[x+a*ancho,y+b*ancho,fondo],
          [x-a*ancho,y-b*ancho,fondo],[u-a*anterior,v-b*anterior,fondo],tono,M.plaster,undefined,n)
      }
      const q=ancho*.798
      m.quad([x-q,y-q,fondo],[x+q,y-q,fondo],[x+q,y+q,fondo],[x-q,y+q,fondo],tono,M.plaster,undefined,n)
      anterior=ancho
    }
  }
  pincel(r*1.29,c===azul?0x71899b:0x747470,z)
  pincel(r,c,z+.003)
}

function firma(m,texto,x,y,ancho,c,pendiente){
  const escala=ancho/[...texto].reduce((a,ch)=>a+letras[ch][0],0)
  let u=x-ancho*.5
  for(const [i,ch] of [...texto].entries()){
    const [avance,...lineas]=letras[ch],altura=escala*(1+.083*Math.sin(2.03*i))
    for(const l of lineas){
      const ps=[]
      for(let j=0;j<l.length;j+=2){
        const a=u+(l[j]+l[j+1]*.03)*escala
        ps.push([a,y+pendiente*(a-x)+altura*(l[j+1]+.361*Math.sin(2.776*i))])
      }
      trazo(m,ps,.063,escala*(ch==='i'?.984:.727),ch==='i'?carbon:c)
    }
    u+=avance*escala
  }
}

// Los dos homenajes se sitúan en la parte libre de una misma obra.
// Quedan a la izquierda de la placa amarilla, entre los avisos.
export function homenaje(m,suelo,paseo){
  if(paseo){
    firma(m,'Eloy=campeón',-2.147,suelo+1.062,3.692,azul,.047)
  }else{
    firma(m,'Ǝli',-2.083,suelo+1.449,1.087,azul,-.023)
    firma(m,'PRECIOSA',-2.041,suelo+.794,3.118,carbon,.041)
  }
}
