import { M, tint } from './mesh.js'
import { clamp, pose } from './math.js'
import { letters } from './lettering.js'

const ivory=0xfff9e9,metal=0xa9a9a4,iron=0x32383d
// Sheet, strip and three possible fascia finishes per sort of premises.
const display={
  cafe:[M.grocers,0,0x24574b,0x47372d,0x9e4229],
  pub:[M.grocers,0,0x643a2c,0x212327,0x3c5042],
  food:[M.grocers,1,0x983020,0x1e2926,0xa96a31],
  fresh:[M.grocers,2,0x2d7647,0xa53621,0x4a6a2b],
  grocery:[M.grocers,3,0x18805a,0xd6462a,0x856225],
  pharmacy:[M.services,0,0x007747,0x137654,0x237146],
  studio:[M.services,1,0x343032,0x724659,0x334244],
  bakery:[M.services,2,0x9a4f23,0x652821,0x885426],
  office:[M.services,3,0x385d81,0x1d505c,0x635249],
  bank:[M.services,3,0x005696,0x0b6142,0x971d31],
  clinic:[M.services,3,0x2b7085,0x1d7877,0x3972aa],
  decor:[M.workshops,0,0x725336,0x383c3e,0x80504d],
  repair:[M.workshops,1,0x354b61,0xaf1d1b,0x125981],
  sport:[M.workshops,2,0x213341,0x973b15,0x303134],
  store:[M.workshops,3,0x354147,0x6a3130,0x1e5557],
  optics:[M.showcase,2,0x971f32,0x137467,0x333333],
  lodging:[M.workshops,0,0x3e382f,0x24414b,0x5b4530],
  fashion:[M.showcase,0,0x192326,0x694952,0x2f3431]
}

function plane(m,x,y,d,w,h,color,mat=M.plain,uv){
  m.quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d],[x-w/2,y+h,d],color,mat,uv)
}
function line(m,word,x,y,z,w,h,color=ivory,kind=M.decal){
  letters(m,word,[x,y,z],[1,0],w,h,color,null,kind)
}
export function cruzFarmacia(m,x,y){
  m.box(x,y,.481,.062,.105,.817,iron,M.metal)
  for(const [w,h] of [[.263,.806],[.801,.261]]){
    m.box(x,y,1.015,.116,h+.063,w+.063,0x143531,M.metal)
    for(const s of [-1,1])m.box(x+s*.071,y,1.015,.014,h,w,0x26ff5a,M.lamp)
  }
}
function awning(m,w,y,color,plain){
  const n=plain?1:Math.floor(w/.32)|1
  const depth=1.469
  for(let i=0;i<n;i++){
    const l=w*(i/n-.5),r=l+w/n,c=i%2?0xefe9d4:color
    m.quad([l,y,depth],[r,y,depth],[r,y+.378,.185],[l,y+.378,.185],c,M.cloth)
    m.quad([l,y+.356,.184],[r,y+.356,.184],[r,y-.018,depth],[l,y-.018,depth],tint(c,.73),M.cloth)
    plane(m,(l+r)/2,y-.151,depth,r-l,.155,c,M.cloth)
  }
  for(const s of [-1,1]){
    const x=(w/2-.078)*s
    m.tube([x,y-.128,.157],[x,y-.041,depth],.026,.026,metal,M.metal,4)
  }
}
export function terminal(m,x){
  m.box(x,1.348,.207,.957,1.762,.237,0x636b70,M.metal)
  m.box(x,1.504,.335,.741,.724,.168,iron,M.metal)
  plane(m,x-.072,1.359,.421,.463,.348,0x78cad3,M.light)
  for(let i=0;i<4;i++)plane(m,x+.231,1.377+.086*i,.424,.078,.047,ivory)
  plane(m,x,.846,.331,.46,.085,0x161715)
  m.box(x,1.138,.444,.716,.111,.274,metal,M.chrome)
  m.box(x,1.198,.455,.293,.059,.203,iron)
  plane(m,x,2.184,.333,.939,.173,0x18446e)
  line(m,'CAJERO',x,2.271,.351,.774,.226)
}
export function portal(m,t,w,h,detail){
  if(t.modelo?.(m,t,w,h,detail))return
  const s=Math.abs(t.seed),paint=[0x554435,0x314544,0x282e35,0x6b4737,0x717777][s%5]
  const stone=s%2?0xd4bea5:0xbcb9b3
  const width=Math.min(w*.92,1.849),y=Math.min(2.46,h-.381)
  plane(m,0,-.449,.04,w,h+.439,stone,M.marble,[0,0,w/1.53,h/1.53])
  plane(m,0,.03,.067,width,y-.03,paint,M.metal)
  if(detail){
    for(let i=-1;i<=1;i+=2){
      const x=i*width/4
      plane(m,x,.42,.071,width/2-.093,y-.56,0x475456,M.window)
      for(const v of [.17,.837,1.944])plane(m,x,v,.085,width/2-.099,.046,metal,M.chrome)
      m.box(i*.088,1.16,.124,.038,.52,.085,metal,M.chrome)
    }
    for(const d of [-1,1])m.box(d*width*.5,y*.495,.081,.078,y,.112,paint,M.metal)
    m.box(0,.086,.102,w,.128,.187,stone,M.marble)
    const x=width/2+(w-width)*.25
    if(w>width+.457){
      plane(m,x,1.074,.095,.191,.485,iron,M.metal)
      for(let j=0;j<5;j++)plane(m,x,1.112+j*.052,.104,.108,.022,ivory)
      plane(m,x,1.407,.106,.08,.063,0x8dbdc7,M.glass)
    }
  }
  const py=(h+y)/2
  m.box(0,py,.09,Math.min(w-.064,.632),.303,.079,0x163b59,M.metal)
  line(m,t.number,0,py,.139,.537,.386)
}
function displayName(m,t,y,h,w,z){
  const text=t.title.toUpperCase().replace(/\s+-\s+.*/,'').replace(/\(.*?\)/g,'').trim()
  const label=text.length>34 && t.title.includes(' - ')?t.title.split(' - ').at(-1):text
  const light= t.kind==='bank'||t.kind==='pharmacy'||t.kind==='food'||t.kind==='grocery'?M.backlit:M.decal
  if(label.length>w*3.86 && label.includes(' ')){
    const splits=Array.from(label.matchAll(/ /g),s=>s.index).sort((a,b)=>Math.abs(a-label.length/2)-Math.abs(b-label.length/2))
    const i=splits[0]
    line(m,label.slice(0,i),0,y+h*.221,z,w,h*.624,ivory,light)
    line(m,label.slice(i+1),0,y-h*.221,z,w,h*.624,ivory,light)
  }else{
    line(m,label,0,y,z,w,Math.min(h*1.193,w*2.35/label.length),ivory,light)
  }
}
export function shop(m,t,w,h,detail){
  if(t.modelo?.(m,t,w,h,detail))return
  const {kind,title}=t
  const seed=Math.abs(t.seed),style=display[kind]
  const color=t.colorRotulo??(/telepizza/i.test(title)?0xd11827:/caixabank/i.test(title)?0x172b33:/hazaña/i.test(title)?0x24574b:style[2+seed%3])
  const row=kind==='fashion'?[0,1,3][(seed>>3)%3]:style[1]
  const trim=seed%2===0?0x353639:seed%3?0xb5b6b1:0xedece4
  const border=.099,banner=clamp(h*.215,.496,.891),high=h-banner
  const s=seed%3===0?-1:1,span=w-border*2
  const main=Math.min(1,span/8.221),start=.5-main*.494
  const uv=[start,row/4+.0043,1-start,row/4+.2456]
  if(seed%7===1 && kind!=='repair') [uv[0],uv[2]]=[uv[2],uv[0]]
  plane(m,0,-.48,.036,w,h+.48,trim,M.plaster,[0,0,.87,h/2])
  plane(m,0,.066,.055,w-.02,high-.066,0xe6e1d6,style[0],uv)
  m.box(0,high+banner*.5,.135,w,banner,.231,color,M.metal)
  displayName(m,t,high+banner*.5,banner,w*.913,.258)
  if(kind==='pharmacy')cruzFarmacia(m,-s*(w*.5-.223),Math.max(2.847,h-.29))
  if(!detail)return
  const n=Math.max(1,Math.round((w-1.159)/1.708)),door=clamp(span*.46,.942,1.227)
  const left=-span*.5,right=span*.5
  const id=span<5?0:seed%(n+1)
  const pane=(span-door)/n,entrance=s*(left+pane*id+door*.5)
  const f=(u,width)=>m.box(u,high*.5,.112,width,high,.138,trim,M.metal)
  f(left-.028,.153)
  f(right+.028,.153)
  for(let i=1;i<=n;i++)f(s*(left+pane*i+(i>id?door:0)),.059)
  for(const k of [-1,1])f(entrance+k*door*.5,.068)
  m.box(0,high-.071,.103,w-.052,.129,.117,trim,M.metal)
  m.box(0,.086,.108,w,.158,.205,trim,M.marble)
  m.box(entrance,.132,.163,door-.05,.129,.066,iron,M.metal)
  m.box(entrance,Math.min(2.168,high-.124),.119,door,.068,.096,trim,M.metal)
  m.box(entrance+s*(door*.5-.132),1.146,.21,.036,.59,.084,metal,M.chrome)
  if(span>4.99){
    const l=entrance-door/2-left,r=right-(entrance+door/2)
    if(kind==='bank')terminal(m,l>r?left+.706:right-.706)
    if(['cafe','food','pub','fresh','bakery'].includes(kind) && high>2.385)
      awning(m,w-.063,high-.147,color,seed%5===3 || /telepizza/i.test(title))
    if(['cafe','food','pub'].includes(kind)){
      const x=l>r?left+.547:right-.547
      m.box(x,1.361,.163,.67,.91,.123,0x8e6443,M.plaster)
      plane(m,x,.947,.232,.619,.824,0x24352f)
      line(m,'MENÚ',x,1.631,.237,.415,.196)
      for(let j=0;j<6;j++){
        plane(m,x-.042,1.065+j*.073,.242,.337-.086*(j%3),.011,ivory)
        plane(m,x+.194,1.065+j*.073,.242,.074,.011,ivory)
      }
    }
    if(['clinic','office','pharmacy','bank'].includes(kind)){
      plane(m,0,.853,.069,span,.196,0xb9c8c2,M.glass)
      for(const v of [.807,1.089])plane(m,0,v,.07,span,.024,ivory)
    }
  }
}

// Anchor the lintel to the storey and each sill to the actual pavement.
// A short strip of wall either side keeps the reveals visible on a slope.
export function drawFronts(m,rows,city,top,level,detail){
  for(const t of rows){
    const [x,z]=t.wall,y=city.land.base(x,z),w=t.r-t.l
    const h=Math.min(top-y-.049,clamp(level-y-.068,2.603,4.173))
    m.at(pose(x,y,z,Math.atan2(t.dz,t.dx)),()=>{
      if(t.kind==='door')portal(m,t,w,h,detail)
      else shop(m,t,w,h,detail)
    })
  }
}
