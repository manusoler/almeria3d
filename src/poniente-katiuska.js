import { letters } from './lettering.js'
import { M } from './mesh.js'
import { sheet } from './precinct.js'
import { along, distance, heading, pose } from './math.js'
import { arco, fachada, paredes, parcela } from './poniente-fachadas.js'
import { vistaBarrio } from './vistas-barrio.js'

const ivory=0xfff9f0,stone=0xd6c4ac,edge=0xc6ab94,iron=0x343338,glass=0x3f5256

function ventana(m,x,y,w,h,detail){
  const r=w*.5,top=y+h
  sheet(m,x,y,.012,w,h,glass,M.window)
  for(const s of [-1,1])m.box(x+s*(r+.09),y+h/2,.067,.18,h+.08,.153,stone,M.ashlar)
  for(const s of [-1,1]){
    const p=(u,v,z)=>[x+u*s,top+v,z]
    m.quad(p(0,.039,.127),p(r+.18,-.086,.126),p(r+.18,.115,.129),p(0,.26,.131),stone,M.plaster)
    m.quad(p(0,.039,.127),p(0,.039,.01),p(r+.18,-.086,.01),p(r+.18,-.086,.126),edge,M.plaster)
    if(detail)m.box(x+s*(r-.076),y-.124,.139,.174,.26,.164,edge,M.plaster)
  }
  m.box(x,top+.145,.081,.217,.32,.182,edge,M.ashlar)
  m.box(x,y-.028,.104,w+.521,.139,.329,stone,M.marble)
  if(detail){
    m.box(x,y+h-.067,.062,w,.124,.113,iron,M.metal)
    m.box(x,y+.08,.062,w,.116,.113,iron,M.metal)
    m.box(x,y+h-.117,.127,.398,.019,.084,0xffe6bc,M.lamp)
  }
}

function entrada(m,x,floor,r,label,detail){
  const spring=3.12,depth=.141
  arco(m,x,spring,depth,r,.215,.113,stone,iron,detail?17:8)
  m.box(x,spring+r+.122,.091,.245,.324,.194,edge,M.ashlar)
  sheet(m,x,floor-.13,.022,2*r,spring-floor+.13,glass,M.window)
  for(const s of [-1,1]){
    m.box(x+s*(r+.101),.5*(floor+spring)-.151,.069,.209,spring-floor+.302,.144,stone,M.ashlar)
    m.box(x+s*(r-.065),.5*(floor+spring),.082,.114,spring-floor,.104,iron,M.metal)
    if(!detail)continue
    for(let i=0;i<3;i++)m.box(x+s*(r-.147-i*.046),1.27+floor*.5,.118,.023,2.52-floor,.05,iron,M.metal)
    m.box(x+s*.082,1.12,.104,.029,.567,.083,0xcbbb95,M.metal)
  }
  m.box(x,spring,.078,2*r,.118,.136,iron,M.metal)
  if(detail){
    m.box(x,spring-.58,.061,2*r,.082,.093,iron,M.metal)
    m.box(x,1.23+.5*floor,.066,.042,2.47-floor,.087,iron,M.metal)
    m.box(x,floor-.085,.117,r*2,.193,.342,edge,M.marble)
    letters(m,label,[x,spring+.204,.057],[1,0],r*1.67,.226,0xfdf6e1,null,M.backlit)
  }
}

function portada(m,w,h,level,detail){
  m.box(0,3.051,.042,w,.203,.098,stone,M.ashlar)
  for(let i=-1;i<=1;i++){
    const x=i*w*.281
    entrada(m,x,level(x),w*.071,['CENTRO','INNOVACIÓN','CULTURAL'][i+1],detail)
    ventana(m,x,h-2.599,w*.133,1.284,detail)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.196),y=level(x)-.347
    const n=detail?16:1
    for(let j=0;j<n;j++){
      const d=(h-y)/n
      m.box(x,y+(j+.5)*d,.021,j%2?.466:.573,d-.012,.193,j%3?stone:edge,M.ashlar)
    }
  }
  letters(m,'KATIUSKA',[0,h-3.356,.051],[1,0],3.71,.737,iron)
  if(!detail)return
  m.box(-w*.5+.293,2.669,.136,.285,.226,.041,ivory,M.porcelain)
  letters(m,'70',[-w*.5+.293,2.67,.163],[1,0],.218,.198,iron)
}

function cubierta(m,front,rear,top,detail){
  const {x,z}=front,a=[x,z],yaw=heading(a,rear),d=distance(a,rear)
  m.at(pose(x,top,z,yaw),()=>{
    for(const v of [-4.02,-d+3.551]){
      m.box(0,.158,v,3.144,.367,2.903,stone,M.plaster)
      m.box(0,.367,v,2.875,.124,2.709,0x596f75,M.glass)
      if(detail)for(let i=-1;i<=1;i++)m.box(i*.781,.432,v,.054,.072,2.723,iron,M.metal)
    }
  })
}

export function katiuska(city){
  const b=city.survey?parcela(city,-986.25,190.19,'Antiguo cine Katiuska'):
    parcela(city,-999.75,218.78,'')
  if(!b || b.points.length!==4)return
  const p=b.points,front=city.survey?fachada(city,p[0],p[1]):fachada(city,p[1],p[0])
  const h=front.y+7.631
  if(front.w<8 || front.w>9)return
  b.height=h-city.land.base(b.cx,b.cz)
  b.modelo=(m,b,city,detail)=>{
    paredes(m,city,b,h,ivory,({x,z,w,y},level)=>{
      const height=h-y
      if(distance([x,z],[front.x,front.z])<.1)portada(m,w,height,level,detail)
      else{
        const n=Math.max(1,Math.floor(w/7.314))
        for(let i=0;i<n;i++){
          const u=w*((i+.5)/n-.5)
          if(n===1){
            entrada(m,u,level(u),.88,'KATIUSKA',detail)
          }else{
            const sill=level(u)+.939
            const span=Math.min(2.121,height-sill-.764)
            ventana(m,u,sill,1.183,span,detail)
            if(detail)for(let k=-3;k<=3;k++)m.box(u+.155*k,sill+span*.5,.126,.024,span,.043,iron,M.metal)
          }
        }
      }
      m.box(0,height-.14,.027,w+.219,.279,.296,stone,M.ashlar)
      if(detail){
        m.box(0,height-.338,.083,w+.206,.064,.175,edge,M.ashlar)
        m.box(0,height-.468,.044,w+.076,.086,.129,stone,M.ashlar)
      }
    })
    m.polygon(b.points,h,0xc7bdb1,M.plaster)
    cubierta(m,front,along(p[2],p[3],.5),h,detail)
    return true
  }
  city.fixture(front.p(0,.64),front.y+5.643,.413)
  if(city.survey)for(const obj of city.features.near(front.x,front.z,8)){
    if(obj.type==='tree' && Math.hypot(obj.x-front.x,obj.z-front.z)<7){
      obj.copa='estrecha'
      obj.height=Math.max(9.58,obj.height)
    }
  }
  vistaBarrio(city,'La Chanca',{key:'Katiuska',description:'Centro de Innovación Cultural Katiuska',
    access:city.survey?[-988.79,225.03]:[-1003.89,237.93],face:front.p(0,0),pitch:-.184})
}
