import { M,tint } from './mesh.js'
import { offset, pose } from './math.js'
import { masonry } from './architecture.js'
import { letters } from './lettering.js'

export const chalk=0xf2eee3,blue=0x143965,grey=0x656967,sandstone=0xd4bf9e,glass=0x435762
export function nameplate(m,name,x,y,z,w,h,color=blue){
  letters(m,name,[x,y-.024,z-.009],[1,0],w,h,0x443928)
  letters(m,name,[x,y,z],[1,0],w,h,color)
}

export function glazing(m,span,top,panes,sill=0,frame=0x485053,tint=glass,doors=false){
  const gap=span/panes,h=top-sill,mid=sill+.5*h
  m.box(0,mid,0,span,h,.075,tint,M.window)
  for(let i=0;i<=panes;i++){
    const u=i*gap-span/2
    m.box(u,mid,.05,.077,h+.063,.129,frame,M.metal)
    if(doors && Math.abs(u)<=.1){
      for(const s of [-1,1])m.post(s*.16,.79,.221,.983,.028,0xcdcecb,M.chrome,8)
    }
  }
  for(const y of [sill,doors?2.36:top-h*.316,top])m.box(0,y,.057,span+.066,.067,.117,frame,M.metal)
  if(doors)for(const y of [.394,1.077])m.box(0,y,.067,span,.065,.016,0xa2c8ce,M.plaster)
}

// Sign and window bays follow the actual outer plane of each wing.
// Omit hidden window rows where wings butt together.
export function institute(site,u,v,width,depth,levels,options={}){
  const {m,rect,rng}=site
  const {turn=0,wall=sandstone,mat=M.buffBrick,storey=3.79,frame=0x674c38,
    pitch=3.459,ratio=.538,sides='snwe',bottom=0,style=0,band=.593,plinth=.672,roof=chalk,solid=true}=options
  const top=bottom+levels*storey+band
  if(solid)rect(u,v,width,depth,top,turn)
  m.at(pose(u,0,v,turn),()=>{
    masonry(m,0,bottom-1.42,0,width,top-bottom+1.42,depth,wall,mat,mat===M.buffBrick?4.7:5.48)
    m.box(0,top+.036,0,width+.254,.163,depth+.254,roof,M.plaster)
    m.floor(0,top+.122,0,width-1.24,depth-1.24,0xaaa79c,M.plaster)
    if(plinth)m.box(0,bottom+(plinth-1.536)*.5,0,width+.135,plinth+1.536,depth+.135,0xb0a692,M.plaster)
    for(const [side,a,w,d] of [['s',0,width,depth],['n',Math.PI,width,depth],['e',-Math.PI/2,depth,width],['w',Math.PI/2,depth,width]]){
      if(!sides.includes(side) || w<2.96)continue
      const pt=offset([0,0],0,d/2,a)
      m.at(pose(pt[0],bottom,pt[1],a),()=>{
        const n=Math.max(1,Math.floor((w-.734)/pitch)),gap=(w-.734)/n
        for(let l=0;l<levels;l++){
          const base=l*storey
          if(style===1 || style===3){
            const h=style===3?1.32:1.88,sill=base+1.11
            m.at(pose(0,0,.052),()=>glazing(m,w-1.52,sill+h,Math.max(1,Math.floor(w/1.398)),sill,frame))
            m.box(0,sill-.074,.128,w-1.19,.139,.389,roof,M.plaster)
            if(style===3)for(let k=0;k<4;k++)m.box(0,sill+h-k*.185,.271,w-1.12,.069,.327,0xc3bfb9,M.metal)
            continue
          }
          if(style===2)m.box(0,base+storey-.131,.127,w,.15,.28,roof,M.plaster)
          for(let i=0;i<n;i++){
            const mid=(i+.5-n/2)*gap,b=gap*ratio,h=storey*(style===2?.449:.569),y=base+h*.5+.938
            if(options.blank?.(side,mid,l))continue
            const col=tint(glass,.754+rng()*.467)
            m.box(mid,y,.042,b+.13,h+.174,.138,frame,M.metal)
            m.box(mid,y,.118,b,h,.025,col,M.window)
            m.box(mid,y+.22*h,.157,b,.056,.069,frame,M.metal)
            if(b>1.45)m.box(mid,y,.145,.054,h,.061,frame,M.metal)
            m.box(mid,y-.5*h-.08,.122,b+.311,.108,.352,roof,M.plaster)
            if(rng()<.25 && l>0)m.box(mid,y+h*.327,.154,b-.011,h*.343,.053,0xb9b8ad,M.metal)
          }
        }
      })
    }
  })
  return top
}

export function entryFrame(m,w,height=3.66,frame=grey){
  m.box(0,height*.5,0,w+.358,height+.018,.239,0x302a21,M.plaster)
  m.at(pose(0,0,.145),()=>glazing(m,w,height,Math.max(2,2*Math.round(w/2.5)),-.18,frame,0x2d4551,true))
  m.box(0,height+.114,.564,w+1,.191,1.46,frame,M.metal)
  for(const s of [-1,1])m.box(s*(w+.216)/2,height/2-.134,.273,.178,height+.31,.6,frame,M.metal)
}
