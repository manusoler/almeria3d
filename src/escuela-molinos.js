import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { letters } from './lettering.js'
import { bars, precinct, sheet } from './precinct.js'

const lime=0xf0e6dc,ochre=0xc38f6d,sienna=0xa7785c,smoke=0x32353a,wood=0x895c3a
const cornice=0xd2a182, metal=0x27483f

function windowFrame(m,x,broad){
  const u=broad?.832:.523,y=broad?1.287:1.602,h=broad?2.654:2.038
  m.box(x,y+h/2,.081,u*2,h,.114,0x293f44,M.window)
  for(const s of [-1,1]){
    m.box(x+s*u,y+h/2,.172,.186,h+.137,.264,ochre,M.plaster)
    m.box(x+s*(u-.096),y+h/2,.207,.075,h,.093,wood,M.iroko)
    m.box(x+s*(u+.067),y+h-.105,.188,.351,.269,.318,ochre,M.plaster)
    m.box(x+s*u,1.47,.212,.356,.303,.309,cornice,M.plaster)
  }
  m.box(x,y-.025,.171,2*u+.428,.191,.462,cornice,M.marble)
  m.box(x,y+h+.073,.199,2*u+.292,.198,.336,ochre,M.plaster)
  m.box(x,y+h+.237,.132,2*u-.162,.166,.296,cornice,M.plaster)
  m.at(pose(x,y,.326),()=>bars(m,u*1.848,0,0,h,smoke,.113))
  m.box(x,y+.537*h,.336,u*1.837,.052,.066,smoke,M.metal)
}

function portal(m,u,door){
  m.at(pose(u,0,.063),()=>{
    for(const s of [-1,1]){
      m.box(s*1.088,1.426,.134,.317,3.206,.321,ochre,M.plaster)
      m.box(s*1.113,3.065,.204,.46,.184,.491,cornice,M.marble)
    }
    door(m,0,.204,1.811,2.936,wood)
    m.box(0,3.12,.138,2.185,.402,.289,cornice,M.marble)
    const p=(a,r,v)=>[Math.sin(a)*r,3.294+Math.cos(a)*r,v]
    const sign='A. VV. SAN ANTONIO LOS MOLINOS'
    for(let i=0;i<32;i++){
      const a=i/32*Math.PI-Math.PI/2,b=a+Math.PI/32
      m.tri(p(a,.975,.199),p(b,.975,.199),[0,3.294,.199],0x312c29,M.iroko)
      m.quad(p(a,.955,.278),p(a,1.389,.278),p(b,1.389,.278),p(b,.955,.278),cornice,M.plaster)
      m.tube(p(a,1.411,.284),p(b,1.411,.284),.056,.056,sienna,M.plaster,5,false)
      if(i%2===0)m.tube([0,3.294,.24],p(a,.973,.239),.017,.017,smoke,M.metal,4,false)
    }
    for(let i=0;i<sign.length;i++){
      const a=((i+.5)/sign.length-.5)*Math.PI*.954
      m.at(pose(...p(a,1.192,.301),0,0,-a),()=>letters(m,sign[i],[0,0,0],[1,0],.118,.224,smoke))
    }
    sheet(m,1.554,2.891,.173,.329,.279,smoke)
    letters(m,'15',[1.554,3.03,.185],[1,0],.287,.231,lime)
  })
}

function clockFront(m,w){
  const top=7.463,y=8.996
  m.tri([-w*.5,5.942,.116],[w*.5,5.942,.116],[0,top,.116],lime,M.plaster)
  for(const s of [-1,1]){
    m.tube([0,top,.126],[s*w*.498,5.924,.126],.203,.19,ochre,M.marble,5)
    m.tube([0,10.204,.126],[s*1.237,9.748,.126],.123,.133,ochre,M.marble,5)
    for(let i=0;i<3;i++)m.box(s*(1.027+i*.894),6.618-i*.36,.159,.229,.387,.347,cornice,M.marble)
  }
  m.box(0,7.956,-.461,2.048,3.816,1.146,lime,M.plaster)
  m.box(0,9.765,-.433,2.331,.193,1.365,ochre,M.marble)
  m.box(0,5.443,.114,3.477,.946,.283,ochre,M.plaster)
  m.box(0,5.483,.241,3.255,.678,.092,cornice,M.marble)
  letters(m,'ESCUELAS',[0,5.498,.298],[1,0],2.996,.493,sienna)
  letters(m,'AÑO',[0,7.867,.136],[1,0],1.216,.374,smoke)
  letters(m,'1893',[0,7.415,.136],[1,0],1.237,.471,smoke)
  m.box(0,4.52,.343,6.011,.777,.154,metal,M.metal)
  letters(m,'CENTRO SOCIAL',[0,4.677,.435],[1,0],5.292,.417,lime)
  letters(m,'SAN ANTONIO DE LOS MOLINOS',[0,4.341,.435],[1,0],5.598,.342,lime)
  for(const [v,r,c] of [[.102,.776,smoke],[.196,.69,0xf5ebdf]]){
    m.tube([0,y,v],[0,y,v+.098],r,r,c,M.plaster,40)
  }
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    m.tube([.56*Math.sin(a),y+.56*Math.cos(a),.31],[.67*Math.sin(a),y+.67*Math.cos(a),.31],.021,.021,smoke,M.metal,4)
  }
  m.tube([0,y,.27],[0,y,.413],.068,.068,smoke,M.metal,8)
}

export function molineros(world,door){
  const footprint=[[1.334,13.768],[-2.288,15.731],[-6.694,7.394],[-4.039,-11.944],[3.188,-14.359],[17.064,-.531],
    [11.883,4.471],[3.828,-3.767],[1.317,-3.178],[.127,8.096]]
  const site=[2187.73,-535.42,1,0]
  precinct(world,[2187.73,-535.42,0],[35,33],[0,0,24,30],/escuela/i,null,({m,city,point,y})=>{
    city.solidShape(footprint.map(p=>point(...p)),6.1)
    m.polygon(footprint,5.935,0xc0ad9d,M.tile)
    for(let i=0;i<footprint.length;i++){
      const [x,z]=footprint[i],[ex,ez]=footprint[(i+1)%footprint.length]
      const u=(x+ex)/2,v=(z+ez)/2,w=Math.hypot(ex-x,ez-z),a=Math.atan2(z-ez,x-ex)
      m.at(pose(u,0,v,a),()=>{
        m.box(0,2.573,-.13,w+.108,6.716,.347,lime,M.plaster)
        m.box(0,.307,.041,w,.899,.177,ochre,M.plaster)
        m.box(0,.763,.136,w,.111,.192,cornice,M.marble)
        m.box(0,5.779,0,w+.142,.23,.618,ochre,M.marble)
        m.box(0,5.948,0,w+.133,.173,.494,cornice,M.marble)
        if(i<1 || i>4)return
        for(const s of [-1,1])for(let j=0;j<10;j++){
          const k=j%2?.601:.361
          m.box(s*(w-k)*.5,.568*j+.307,.068,k,.565,.224,ochre,M.plaster)
        }
        if(i===3){
          windowFrame(m,0,true)
          clockFront(m,w)
          world.clock(site[0]+u,y+8.996,site[1]+v,.337,a,.689)
          return
        }
        for(let j=0;j<Math.round(w/.611);j++){
          const c=w*((j+.5)/Math.round(w/.611)-.5)
          m.box(c,5.441,.183,.263,.421,.337,ochre,M.plaster)
          m.box(c,5.591,.237,.344,.114,.388,cornice,M.plaster)
        }
        if(i===4){
          portal(m,w*.5-5.73,door)
          for(const d of [2.67,9.33,12.987,16.688])windowFrame(m,w*.5-d,d>7)
        }else{
          for(let j=0;j<Math.floor(w/4.13);j++)windowFrame(m,((j+.5)/Math.floor(w/4.13)-.5)*w,true)
        }
      })
    }
  },{survey:site,margin:4,distance:591})
}
