import { M } from './mesh.js'
import { patch } from './surface.js'
import { plate } from './auto-parts.js'
import { letters } from './lettering.js'
import { pose, mix, TAU } from './math.js'

// Mobile emergency unit, high-roof body. Front is local -z like the rest
// of the vehicle fleet. The registration and unit number are fictitious.
const paint=0xf3ee34,light=0xfbfa72,green=0x007249,deep=0x004932
const azure=0x1078b6,blue=0x174394,orange=0xe95722,amber=0xfc9b21,white=0xfafae9
const black=0x1e2021,tyre=0x232527,steel=0xc3c7c7,glass=0x203344,brake=0xcb1923

function wheels(m,s){
  for(const z of [-2.032,1.786]){
    const hub=(x,y=.367,v=z)=>[s*x,y,v]
    const axis=(a,b,r,c,mat,n=18)=>m.tube(hub(a),hub(b),r,r,c,mat,n)
    axis(.752,1.058,.362,tyre,M.rubber)
    axis(1.056,1.063,.282,0x151519,M.rubber)
    axis(1.061,1.086,.225,steel,M.metal)
    axis(1.084,1.102,.184,black,M.rubber)
    axis(1.098,1.125,.105,steel,M.metal,10)
    axis(1.123,1.127,.067,black,M.rubber,9)
    for(let i=0;i<10;i++){
      const sin=Math.sin(i*TAU/10),cos=Math.cos(i*TAU/10)
      m.tube(hub(1.109,.367+.074*sin,z+.074*cos),hub(1.092,.367+.19*sin,z+.19*cos),.016,.031,steel,M.metal,5,false)
    }
    const arch=t=>hub(1.036,.363+.412*Math.sin(t),z+.412*Math.cos(t))
    for(let i=0;i<12;i++)m.tube(arch(i*Math.PI/12),arch((i+1)*Math.PI/12),.043,.044,tyre,M.rubber,5,false)
  }
}
function flash(m,x,y,z,side=false){
  m.box(x,y,z,side?.052:.254,.139,side?.254:.052,black,M.rubber)
  const outward=Math.sign(side?x:z)
  for(const shift of [-.079,0,.079]){
    m.box(x+(side?.028*outward:shift),y,z+(side?shift:.028*outward),side?.048:.071,.096,side?.071:.048,azure,M.window)
  }
}
function flank(m,s,unit){
  // Livery is viewed orthographically from the nearside of the ambulance.
  const text=(word,y,v,w,h,c=blue)=>letters(m,word,[s*1.058,y,v],[0,-s],w,h,c)
  m.box(s*1.022,1.423,1.038,.017,1.899,3.664,paint,M.body)
  for(const [z,len] of [[-1.024,.854],[.991,.976],[2.566,.744]]){
    m.box(1.038*s,.832,z,.017,.32,len,green,M.body)
  }
  m.box(1.037*s,.359,-.121,.018,.108,2.781,green,M.body)
  m.box(1.04*s,1.062,.279,.033,.021,5.1,light,M.metal)
  m.box(1.04*s,1.135,.986,.037,.052,3.956,black,M.rubber)
  for(const z of [-.783,1.844,2.873])m.box(s*1.049,1.412,z,.012,1.915,.016,0x717429,M.metal)
  m.box(1.045*s,1.97,2.038,.019,1.801,.963,green,M.body)
  m.box(1.058*s,1.276,2.042,.029,.074,1.004,deep,M.body)
  const dash=(x,y,u,v,r,c=white)=>m.tube([s*1.068,y,2.036+x],[s*1.068,v,2.036+u],r,r,c,M.plaster,5)
  dash(-.167,1.481,0,1.797,.036)
  dash(.172,1.481,0,1.797,.036)
  dash(-.076,1.463,.103,1.469,.013)
  text('JUNTA DE ANDALUCÍA',1.216,2.028,.938,.102,white)
  m.box(1.045*s,1.789,-.253,.013,.789,.794,white,M.body)
  for(const t of [-1,1])m.box(1.054*s,1.788+t*.211,-.253,.019,.312,.727,t>0?azure:blue,M.body)
  const disk=(r,c,x)=>m.tube([s*x,1.788,-.253],[s*(x+.021),1.788,-.253],r,r,c,M.body,18)
  disk(.239,white,1.062);disk(.182,orange,1.084)
  text('URGENCIAS',1.517,.836,1.306,.265)
  for(let i=0;i<3;i++){
    const t=i*Math.PI/3
    const v=Math.sin(t)*.18,y=Math.cos(t)*.18
    m.tube([s*1.061,1.968+y,1.178+v],[s*1.061,1.968-y,1.178-v],.057,.057,blue,M.body,6)
  }
  m.box(s*1.124,1.963,1.178,.016,.274,.021,white,M.metal)
  text('AMBULANCIA',2.564,-.001,1.628,.247)
  text(unit,1.278,-1.301,.633,.128)
  flash(m,s*1.035,2.511,.886,true)
  flash(m,s*1.035,2.511,2.687,true)
  m.box(s*1.072,1.238,-.59,.082,.075,.235,black,M.rubber)
  m.box(s*1.068,1.207,-.977,.067,.067,.279,black,M.rubber)
  m.box(s*1.051,.611,2.726,.026,.076,.114,amber,M.metal)
  m.box(s*1.059,.604,-1.267,.027,.073,.124,amber,M.metal)
}

function nose(m,registration){
  const hood=(u,t)=>{
    const x=u*2-1
    return [x*(.96-.037*t),.912+.273*t-.088*x*x,-3.02+.155*x**4+.648*t]
  }
  const screen=(u,t)=>{
    const x=u*2-1
    return [x*mix(.951,.889,t),1.185+t*1.077-.019*x*x,-2.371+.748*t+.116*x*x]
  }
  patch(m,hood,14,4,paint,M.body,true)
  patch(m,(u,t)=>{
    const a=hood(u,0)
    return [a[0],mix(.283,a[1],t),a[2]+.057*(1-t)]
  },14,4,paint,M.body,true)
  patch(m,screen,16,6,glass,M.window,true)
  patch(m,(u,t)=>{
    const q=screen(u,1)
    return [q[0],q[1]+.513*t,q[2]+.744*t-.077*Math.sin(Math.PI*t)]
  },12,5,paint,M.body,true)
  m.box(0,.39,-2.997,1.914,.191,.167,black,M.rubber)
  m.box(0,.742,-3.051,1.067,.337,.089,black,M.rubber)
  m.box(0,.585,-3.089,.735,.155,.03,paint,M.body)
  for(let j=0;j<3;j++)m.box(0,.681+j*.093,-3.111,1.097,.034,.044,steel,M.metal)
  m.tube([0,.774,-3.098],[0,.774,-3.14],.114,.114,steel,M.metal,12)
  m.tube([0,.774,-3.122],[0,.774,-3.145],.079,.079,black,M.rubber,10)
  plate(m,0,.481,-3.132,-1,registration)
  for(const s of [-1,1]){
    const a=s*1.029
    const pt=(z,y,depth=0)=>[a+depth*s,y,z]
    m.quad(pt(-2.885,.759),pt(-.755,.748),pt(-.755,1.227),pt(-2.296,1.227),paint,M.body)
    m.quad(pt(-2.829,.747),pt(-2.286,1.207),[s*.94,1.14,-2.286],[s*.947,.781,-2.924],paint,M.body)
    m.quad(pt(-2.305,1.186),pt(-.731,1.17),pt(-.737,2.36),pt(-1.655,2.357),black,M.rubber)
    m.quad(pt(-2.23,1.245,.01),pt(-.828,1.245,.01),pt(-.828,2.247,.01),pt(-1.573,2.239,.01),glass,M.window)
    m.quad(pt(-1.672,2.305),pt(-.737,2.293),pt(-.741,2.778),pt(-.982,2.776),paint,M.body)
    for(let j=0;j<8;j++){
      const t=j/8,v=(j+1)/8
      const side=r=>pt(-2.286+.659*r,1.154+1.178*r)
      m.quad(screen(s<0?0:1,t),screen(s<0?0:1,v),side(v),side(t),paint,M.body)
    }
    m.box(.762*s,.821,-2.973,.367,.247,.171,0x354555,M.metal)
    m.box(.766*s,.846,-3.065,.339,.146,.044,white,M.plaster)
    m.box(.921*s,.838,-3.079,.041,.134,.036,orange,M.metal)
    m.box(.72*s,.392,-3.09,.164,.081,.017,white,M.plaster)
    m.tube(pt(-2.051,1.28),pt(-2.03,1.458,.194),.042,.042,black,M.rubber,6)
    m.box(s*1.237,1.518,-2.026,.196,.358,.168,black,M.rubber)
    m.box(s*1.237,1.519,-1.939,.168,.303,.026,steel,M.window)
    m.box(s*1.236,1.49,-2.113,.138,.046,.023,amber,M.metal)
    m.tube([s*.236,1.212,-2.361],[s*.754,1.275,-2.31],.013,.011,black,M.rubber,5)
  }
  m.box(0,2.363,-1.584,1.789,.219,.384,paint,M.body)
  letters(m,'AMBULANCIA',[0,2.361,-1.793],[-1,0],1.713,.221,blue)
}

export function ambulance(m,registration='4716 NCZ',unit='E 24'){
  m.box(0,.561,0,1.887,.547,5.907,paint,M.body)
  m.box(0,1.647,1.036,2.038,1.986,3.847,paint,M.body)
  m.box(0,2.695,1.025,1.913,.249,3.838,paint,M.body)
  for(const s of [-1,1]){
    m.tube([.914*s,2.71,-.868],[.914*s,2.71,2.912],.114,.114,paint,M.body,8)
    m.box(.452*s,2.873,-.414,.742,.143,.359,blue,M.window)
    flash(m,.582*s,2.867,-.594)
    m.box(.762*s,2.353,2.964,.289,.873,.042,green,M.body)
    wheels(m,s)
    flank(m,s,unit)
    m.at(pose(s*.467,.078,2.963),()=>{
      m.box(0,1.331,0,.911,2.317,.029,light,M.body)
      m.box(0,1.702,.023,.852,.851,.016,glass,M.window)
      m.box(0,1.168,.052,.864,.076,.074,black,M.rubber)
      m.box(s*.419,.795,.041,.214,.826,.081,brake,M.metal)
      m.box(s*.419,.916,.086,.213,.169,.026,white,M.plaster)
      for(let j=0;j<3;j++)m.box(0,.388+j*.151,.021,.842,.156,.016,j%2?paint:green,M.body)
    })
    flash(m,s*.746,2.689,2.983)
  }
  m.box(0,.31,3.043,1.931,.186,.247,black,M.rubber)
  m.box(0,1.401,3.02,.824,.049,.041,green,M.body)
  letters(m,'061',[0,1.118,3.091],[1,0],.518,.283,blue)
  letters(m,'AMBULANCIA',[0,2.494,3.028],[1,0],1.712,.213,blue)
  plate(m,0,.834,3.061,1,registration)
  for(let i=-1;i<=1;i++)m.box(i*.329,2.872,1.117,.283,.159,1.007,white,M.metal)
  nose(m,registration)
}
