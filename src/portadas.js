import { M, tint } from './mesh.js'
import { flag } from './brisa.js'
import { pose, TAU } from './math.js'
import { arco, paño, cuarterones } from './levante-arquitectura.js'
import { arcadeTop } from './architecture.js'

const cal=0xffe6be, bronce=0x6a563a, pardo=0x937055

export function banderasFachada(m,x,y,z,alto){
  for(const s of [-1,1]){
    m.tube([x+s*.214,y,z],[x+s*.413,y+alto,z+.93],.038,.023,0xc6a980,M.metal,7)
    m.ellipsoid(x+s*.413,y+alto,z+.93,.07,.07,.07,0xddb66b,M.metal,8,4)
    m.at(pose(x+s*.409,y+alto-.185,z+.889,s<0?2.708:.379,.19*s,-.132),()=>{
      const bandas=s<0?[0xc3262d,0xffcb29,0xc3262d]:[0x16814f,0xfff9ea,0x16814f]
      flag(m,0,0,0,1.079,1.178,bandas,{stripe:s<0?.25:1/3})
    })
  }
}

export function farolDePared(m,x,y,hierro,vidrio=0xffe6ae){
  m.box(x,y+.166,.31,.149,.654,.122,hierro,M.metal)
  const p=t=>[x,y+.417+.136*Math.sin(1.7*Math.PI*t),.331+t*.559]
  for(let i=0;i<9;i++)m.tube(p(i/9),p((i+1)/9),.023,.023,hierro,M.metal,5,false)
  m.post(x,y-.303,.89,.471,.136,vidrio,M.lamp,6,.189)
  m.post(x,y+.168,.89,.219,.246,hierro,M.metal,6,.046)
  m.post(x,y-.451,.89,.167,.046,hierro,M.metal,6,.169)
  for(let i=0;i<6;i++){
    const c=Math.cos(TAU*i/6),s=Math.sin(TAU*i/6)
    m.tube([x+c*.136,y-.303,.89+s*.136],[x+c*.193,y+.17,.89+s*.193],.018,.018,hierro,M.metal,4,false)
  }
}

export function oculo(m,x,y,z,r,cerco,fondo,detalle,medio=false){
  const n=detalle?16:8
  const p=(a,d,v)=>[x+Math.cos(a)*d,y+Math.sin(a)*d,z+v]
  const paso=Math.PI/n
  for(let i=0;i<(medio?n:n*2);i++){
    const a=paso*i,b=a+paso
    m.tri(p(a,r,0),p(b,r,0),[x,y,z],fondo,M.plain)
    m.quad(p(b,r,.037),p(a,r,.037),p(a,r*1.29,.109),p(b,r*1.29,.109),cerco,M.marble)
    if(detalle)m.quad(p(b,r*1.29,.109),p(a,r*1.29,.109),p(a,r*1.38,-.015),p(b,r*1.38,-.015),cerco,M.marble)
  }
}

export function fronton(m,x,y,z,w,h,moldura,fondo,detalle){
  const a=[x-w/2,y,z],b=[x+w/2,y,z],c=[x,y+h,z]
  m.tri(a,b,c,fondo,M.plaster)
  m.box(x,y,z,w+.19,.236,.34,moldura,M.marble)
  for(const p of [a,b]){
    m.tube(p,c,.154,.154,moldura,M.marble,6)
    if(detalle)m.tube([p[0],y+.211,z+.079],[x,y+h+.211,z+.079],.054,.054,tint(moldura,.86),M.marble,6)
  }
}

export function cruz(m,x,y,z,h,c=bronce){
  m.box(x,y+.51*h,z,h*.058,h,h*.06,c,M.metal)
  m.box(x,y+h*.702,z,h*.594,h*.063,h*.064,c,M.metal)
  m.post(x,y-.05,z,h*.207,h*.131,pardo,M.stone,8,h*.089)
}

export function columna(m,x,y,z,h,r,c,detalle){
  m.post(x,y+h*.074,z,h*.836,r,c,M.marble,detalle?10:6,r*.843)
  for(const s of [0,1]){
    const a=s?-1:1,v=y+s*h
    m.box(x,v+a*h*.041,z,r*2.78,h*.087,r*2.78,c,M.marble)
    if(detalle){
      m.post(x,v+a*h*.095-r*.164,z,r*.328,r*1.21,tint(c,.87),M.marble,10)
      m.box(x,v+a*h*.019,z,r*3.1,h*.036,r*3.1,c,M.marble)
    }
  }
}

export function acceso(m,x,y,z,r,h,c,detalle,puerta=0x59372a){
  const v=y+h
  cuarterones(m,x,y-.12,z+.024,r*2,h+.132,puerta,detalle)
  oculo(m,x,v,z+.027,r,c,0x382a23,detalle,true)
  for(const s of [-1,1]){
    m.box(x+s*r*1.165,y+h*.5,z+.105,r*.32,h,.235,c,M.ashlar)
    m.box(x+s*r*1.164,v,z+.129,r*.435,.167,.318,c,M.marble)
  }
  if(detalle){
    for(let i=1;i<8;i++){
      const a=i*Math.PI/8
      m.tube([x,v,z+.068],[x+Math.cos(a)*r,v+Math.sin(a)*r,z+.068],.018,.018,bronce,M.metal,5)
    }
    arco(m,x,v,z+.089,.42*r,.054,bronce,12)
  }
}

function esfera(m,y,z,r,detalle){
  oculo(m,0,y,z,r,bronce,0xf6e8ce,detalle)
  if(detalle){
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      m.at(pose(Math.sin(a)*r*.77,y+Math.cos(a)*r*.77,z+.034,0,0,-a),()=>{
        m.box(0,0,0,.043,.182,.047,bronce)
      })
    }
  }
}

// Cuerpo hueco. Los arcos dejan ver la campana y el cielo entre los pilares.
export function campanario(m,x,y,z,w,c,detalle,forma){
  const r=w*.5,h=w*(forma==='gemela'?1.119:.947),oct=forma!=='cuadro',a=oct?8:4
  const ancho=oct?w*.414:w
  const vano=oct?ancho*.35:ancho*.217
  const base=y+w*.356,techo=base+h
  m.box(x,y+w*.16,z,w,w*.381,w,c,M.ashlar)
  for(const v of [y+.09,base])m.box(x,v,z,w+.35,.24,w+.35,cal,M.marble)
  for(let i=0;i<a;i++){
    const yaw=TAU*i/a
    m.at(pose(x-Math.sin(yaw)*r,base,z+Math.cos(yaw)*r,yaw),()=>{
      if(i%2 && oct){
        paño(m,0,h*.5,0,ancho+.022,h,c,M.ashlar)
        if(detalle){
          paño(m,0,h*.5,.014,ancho*.753,h*.812,tint(c,.808),M.ashlar)
          paño(m,0,h*.5,.026,ancho*.648,h*.773,c,M.ashlar)
        }
      }
      else{
        for(const s of [-1,1])m.box(s*(ancho/2+vano)/2,h/2,-.174,ancho/2-vano,h,.35,c,M.ashlar)
        arcadeTop(m,0,h*.611,0,vano,h,.35,.129,c,cal,detalle?12:6)
        if(detalle){
          for(const s of [-1,1])columna(m,s*(vano+.15),.17,.052,h-.41,.118,cal,false)
          m.box(0,.248,0,ancho,.2,.434,pardo,M.marble)
        }
      }
      if(forma==='reloj' && i%2===0)esfera(m,-w*.16,.056,w*.107,detalle)
    })
  }
  m.box(x,base+.568*h,z,w*.63,.21,.23,bronce)
  if(detalle){
    const d=w*.167
    m.post(x,base+h*.311,z,d*1.43,d,0x746041,M.metal,12,d*.489)
    m.post(x,base+h*.31,z,d*.21,d*1.218,bronce,M.metal,12,d)
    m.ellipsoid(x,base+h*.307,z,d*.247,d*.33,d*.247,pardo,M.metal,6,4)
  }
  if(oct){
    m.post(x,techo-.123,z,.372,r*1.172,cal,M.marble,8)
    m.ellipsoid(x,techo+.19,z,r*1.041,r*.739,r*1.041,0xbe7651,M.tile,detalle?16:8,6)
    for(let j=0;j<8;j++){
      const u=x+Math.sin(j*TAU/8)*r,v=z+Math.cos(j*TAU/8)*r
      m.post(u,techo+.14,v,.626,.178,cal,M.marble,5,.052)
    }
    cruz(m,x,techo+r*.719,z,1.58)
  }else{
    m.box(x,techo,z,w+.33,.347,w+.33,cal,M.marble)
    m.post(x,techo+.144,z,w*.165,r*1.051,0x985732,M.tile,8,.35)
    cruz(m,x,techo+w*.178,z,1.44)
  }
}

// Faldones a cuatro aguas con remates cerámicos y surcos en la dirección
// de la pendiente. El eje largo es el Z local de la nave.
export function tejado(m,x,y,z,w,d,h,detalle,col=0xbc6949){
  const l=Math.max(0,(d-w)*.5)
  const p=[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]]
  const a=[x,y+h,z+l],b=[x,y+h,z-l]
  for(let i=0;i<4;i++){
    const q=p[(i+1)%4],c=i===0||i===3?a:b,u=i<2?a:b
    if(i%2 && l>0)m.quad(p[i],q,c,u,col,M.tile,[0,0,d*.46,w*.25])
    else m.tri(p[i],q,c,col,M.tile)
    m.tube(p[i],u,.113,.113,0xe39569,M.plaster,6)
    if(detalle && i%2 && l>0){
      const n=Math.ceil(l*6)
      for(let k=0;k<n;k++){
        const v=z+l*(2*k/n-1)
        m.tube([q[0],y+.019,v],[x,y+h,v],.056,.058,tint(col,1.224),M.plaster,5,false)
      }
    }
  }
  if(l>0)m.tube(a,b,.137,.137,0xe79a71,M.plaster,7)
}
