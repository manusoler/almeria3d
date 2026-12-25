import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { compressor, coolingShade, diamondRail, panel } from './viviendas.js'
import { linen } from './brisa.js'

const rails=[0x414442,0x3c3935,0xbfb8ab,0x475550,0x345054,0xc0beb7]
const canvas=[0x407465,0xe9ded2,0xa0593b,0x376661,0xc0ad83,0x8e613b]
const plaster=[0xeee9df,0xe8c5a5,0xe3dccd,0xcac1b2]
const foliage=[0x476431,0x386231,0x5e8035,0x598636,0x50723b]

export function elevationType(b,r,old,newArea){
  const u=r()
  if(old)return u<.77?M.centro:u<.935?M.lime:M.veranda
  const {cx:x,cz:z}=b
  if(x>1517 && x<1944 && z> -425 && z< -363){
    if(x<1606)return M.exposed
    if(z> -396)return u<.57?M.lime:M.veranda
  }
  if(b.era===4 && u<.577)return M.exposed
  if(b.era===3 && u<.567)return u<.359?M.veranda:M.zapillo
  if(b.era===2 && u<.541)return M.lime
  if(newArea)return u<.53?M.vega:u<.68?M.exposed:u<.78?M.veranda:u<.906?M.levante:M.zapillo
  const seaside=z>907 && x>710
  if(seaside)return u<.289?M.veranda:u<.449?M.levante:u<.66?M.vega:u<.753?M.lime:u<.935?M.zapillo:M.exposed
  if(b.height<12.918)return u<.364?M.lime:u<.506?M.levante:u<.715?M.exposed:u<.918?M.zapillo:M.veranda
  return u<.259?M.exposed:u<.456?M.levante:u<.587?M.lime:u<.754?M.veranda:u<.918?M.zapillo:M.vega
}

// Número de huecos por repetición horizontal de la lámina. El muro
// lejano y los voladizos de cerca deben compartir exactamente su paso.
export function elevationModules(mat){
  return mat===M.vega || mat===M.veranda?2:mat===M.lime?3:mat===M.zapillo || mat===M.barrio?5:4
}

export function elevationUV(mat,w,stories,seed){
  const modules=elevationModules(mat)
  if(mat===M.barrio){
    // barrio.webp ocupa toda la capa. Las casas de una planta toman
    // sólo la fila de abajo, incluyendo umbrales y zócalo de azulejos.
    const n=Math.max(1,Math.round(w/2.664))
    const u=n<modules && seed%2?(modules-n)/modules:0
    return [u,stories===1?.466:.003,u+n/modules,.997]
  }
  const floors=mat===M.lime || mat===M.centro?3:4
  const pitch=mat===M.vega?6.6:mat===M.veranda?5.443:mat===M.centro?2.9:mat===M.exposed?3.486:3.325
  const count=Math.max(1,Math.round(w/pitch))
  const u=(seed%modules)/modules,v=((seed>>>1)%floors)/floors
  return [u,v,u+count/modules,v+stories/floors]
}

export function planter(m,x,y,d,w,seed){
  m.box(x,y+.122,d,w,.221,.247,seed%2?0xa35b39:0xd9c8ac,M.plaster)
  m.box(x,y+.222,d,w+.036,.055,.284,0xbb7750,M.plaster)
  const c=seed%3===0?0xc34b6e:seed%2?0xc72d31:0xe8bcd1
  for(let i=0;i<5;i++){
    const u=x+w*(i-2)/5,h=.429+.093*Math.cos(i*2.15+seed)
    const col=foliage[(seed+i)%5]
    m.tri([u-w*.179,y+.142,d],[u+w*.187,y+.171,d+.071],[u+.034,y+h,d+.059],col,M.plain)
    m.tri([u-.083,y+.199,d+.082],[u+.064,y+.143,d],[u-.175,y+h-.058,d-.064],col,M.plain)
    if(i%2===0)panel(m,u-.04,y+h-.092,d+.083,.081,.072,c)
  }
}

function laundry(m,u,y,d,width,r){
  const colors=[0xf7f5e8,0x829eaa,0x71668a,0xd78e88,0xe1dfd3,0x546479,0x485f70]
  panel(m,u,y,d,width,.016,0x6a7074,M.metal)
  const n=Math.max(2,Math.floor(width/.512))
  for(let i=0;i<n;i++){
    const x=u+width*((i+.5)/n-.5),w=.836*width/n,h=.378+.291*r()
    const c=colors[Math.floor(r()*colors.length)]
    linen(m,[x-w*.5,y+.015,d],[x+w*.5,y+.016,d],h,c)
    panel(m,x,y-.02,d+.017,w,.042,tint(c,.835),M.cloth)
    for(const s of [-1,1])panel(m,x+s*w*.343,y-.018,d+.031,.021,.065,0xe2c383)
  }
}

// The railing is a cutout, so the view through to the balcony doors and
// the gaps in the shadows agree. Each return has its own direction of bars.
function balcony(m,u,y,width,depth,paint,bar,seed,r){
  const l=u-width/2,h=u+width/2
  m.box(u,y-.072,depth*.482,width+.105,.141,depth*1.04,paint,M.plaster)
  panel(m,u,y-.042,depth*1.004,width+.11,.059,porcelain,M.marble)
  m.box(u,y+.94,depth,width+.043,.055,.064,bar,M.metal)
  panel(m,u,y+.063,depth,width,.05,bar,M.metal)
  const side=Math.round(width*7)/7
  panel(m,u,y+.092,depth,width,.831,bar,M.rail,[0,0,side,1])
  for(const x of [l,h]){
    panel(m,x,y,depth+.011,.041,.952,bar,M.metal)
    for(const v of [.097,.936]){
      m.quad([x,y+v-.019,0],[x,y+v-.02,depth],[x,y+v+.023,depth],[x,y+v+.023,0],bar,M.metal)
    }
    m.quad([x,y+.102,.004],[x,y+.102,depth],[x,y+.92,depth],[x,y+.92,.004],bar,M.rail,[0,0,depth,1])
  }
  if(seed%8===0)planter(m,u+width*.163,y+.947,depth,Math.min(width*.447,1.197),seed)
  else if(seed%21===0 && depth>.47)laundry(m,u,y+.893,depth+.137,width*.966,r)
}

const porcelain=0xf5efe4
export function residentialDetails(m,b,edge,length,mat,uv,pos,high,bottom,levels,detail,finish){
  if(!detail || length<3.12 || !levels || high-bottom<2.61)return
  const brick=mat===M.exposed,terrace=mat===M.veranda,sliding=mat===M.lime
  if(!brick && !terrace && !sliding && mat!==M.zapillo && mat!==M.levante && mat!==M.vega)return
  const seed=Math.abs(b.seed+43501*edge),r=random(seed)
  const bays=Math.round((uv[2]-uv[0])*elevationModules(mat))
  const w=length/bays,h=(high-bottom)/levels
  if(w<1.78 || h<2.073 || h>5.139)return
  const start=pos(0,bottom,0),end=pos(length,bottom,0)
  const yaw=Math.atan2(end[2]-start[2],end[0]-start[0])
  const color=finish && seed%3?finish.paint:rails[seed%rails.length],paint=plaster[(seed>>>2)%4]
  m.at(pose(...start,yaw),()=>{
    for(let i=0;i<levels;i++){
      const y=i*h
      if(terrace){
        m.box(length*.5,y,.067,length,.163,.188,paint,M.plaster)
        panel(m,length*.5,y+.251,.027,length,.061,0x886839,M.plaster)
      }
      for(let j=0;j<bays;j++){
        const u=(j+.5)*w,k=Math.floor(r()*152347)
        const broad=w*.932
        if(finish?.family==='costa' && !brick && !sliding && (seed+j)%3===0 && i<6){
          const span=Math.min(5.77,broad),d=1.124
          m.box(u,y-.074,d*.5,span+.066,.173,d,porcelain,M.plaster)
          diamondRail(m,u,y+.086,d,span,.941,color)
          for(const s of [-1,1]){
            const x=u+s*span*.5
            m.quad([x,y,.013],[x,y,d],[x,y+.964,d],[x,y+.964,.013],porcelain,M.plaster)
          }
          if(k%3===0)coolingShade(m,u,y+h*.94,.058,span,color,d+.177)
          else if(k%4===0)planter(m,u-w*.179,y+.021,d-.183,w*.23,k)
          continue
        }
        if(terrace){
          if(!i)m.box(u-w*.5,(high-bottom)*.5,.043,.144,high-bottom,.119,paint,M.plaster)
          if(k%7===1)coolingShade(m,u,y+h*.924,.053,broad,canvas[k%6],1.027)
          if(k%8===2)planter(m,u-w*.14,y+.601,.112,w*.198,k)
          continue
        }
        if(sliding){
          const wd=Math.min(3.146,w*.743),d=(seed+j)%3===0?.34:.692
          balcony(m,u,y+h*.075,wd,d,paint,color,k,r)
          if(k%6===0)coolingShade(m,u,y+h*.948,.025,wd+.082,canvas[(k>>4)%6],d+.39)
          if(k%17===2 && w>3.199)compressor(m,u+w*.394,y+h*.621,.041,k)
          continue
        }
        if(brick){
          const span=w*.794
          m.box(u,y+h*.177,.041,span,.056,.182,porcelain,M.marble)
          if((seed+j)%5===0)balcony(m,u,y+.146,span,.408,paint,color,k,r)
          if(k%7===0)coolingShade(m,u,y+h*.848,.052,span,canvas[k%6])
          if(k%9===1)planter(m,u+w*.03,y+h*.191,.12,w*.359,k)
          continue
        }
        if(mat===M.zapillo){
          if(k%14===0 && j>0)compressor(m,u-w*.47,y+.978,.031,k)
          if(k%9===0)coolingShade(m,u,y+h*.829,.023,w*.871,canvas[(k>>3)%6],.79)
        }else if(k%11===1){
          coolingShade(m,u,y+h*.921,.062,w*.869,canvas[k%6],1.19)
        }else if(k%13===4){
          planter(m,u+w*.198,y+h*.273,.144,Math.min(1.047,w*.379),k)
        }
      }
    }
  })
}
