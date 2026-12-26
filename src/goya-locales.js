import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'
import { terminal } from './tiendas.js'

const marfil=0xfff9ea,metal=0xa9a89f,negro=0x202126,oro=0xe3b664,marmol=0x716855
const lados=[-1,1]

// El dintel es continuo. Los umbrales, en cambio, siguen el pavimento
// incluso a lo largo de los nueve metros del escaparate del banco.
export function rasante(city,t,techo){
  const y=city.land.base(...t.wall),w=t.r-t.l,n=Math.ceil(w/.742),a=Math.atan2(t.dz,t.dx)
  t.dintel=techo-y
  t.rasante=Array.from({length:n+1},(_,i)=>{
    const x=w*(i/n-.5),p=offset(t.wall,x,.079,a)
    return [x,walkLevel(city,...p)-y+.043]
  })
}

export function hueco(m,t,w,h,profundidad,color,mat,uv,revestimiento=marfil){
  const z=-profundidad,p=t.rasante
  paño(m,0,h/2-.245,z,w,h+.49,color,mat,uv)
  for(let i=1;i<p.length;i++){
    const [l,a]=p[i-1],[r,b]=p[i]
    m.quad([l,a,.082],[r,b,.082],[r,b,z],[l,a,z],revestimiento,M.marble)
    m.quad([l,-.46,.082],[r,-.46,.082],[r,b,.082],[l,a,.082],revestimiento,M.marble)
  }
  m.quad([-w/2,h,z],[w/2,h,z],[w/2,h,.081],[-w/2,h,.081],revestimiento,M.plaster)
  for(const s of lados){
    const x=s*w/2
    m.quad([x,-.46,.08],[x,-.46,z],[x,h,z],[x,h,.08],revestimiento,M.marble,undefined,[-s,0,0])
  }
}

function directorio(m,x,y){
  m.box(x,y,.107,.743,2.426,.078,0x35444b,M.metal)
  for(let i=-3;i<=3;i++){
    const v=y+i*.337
    paño(m,x,v,.157,.688,.294,i===1?0x2d6891:0xe3ded3,M.metal)
    if(i===1)continue
    paño(m,x,v+.021,.163,.382,.046,0x516875)
    paño(m,x,v-.051,.163,.223,.026,negro)
  }
}

export function portalPaseo(m,t,w,h,detalle){
  const n=t.number,v=n==='20',claro=n==='22',c=v?marmol:claro?marfil:n==='24'?0xbd9a8b:0x9c978c
  const a=v?.379:0,ancho=w-(v?.937:claro?.867:.463),alto=t.dintel-(claro?1.029:.638)
  hueco(m,t,w,alto,.678,0x343a3d,M.window,undefined,c)
  m.box(0,(t.dintel+alto)/2,-.057,w,t.dintel-alto,.311,c,M.marble)
  for(const s of lados){
    const j=(w-ancho)/2-s*a
    m.box(s*(w-j)/2,alto/2-.209,-.266,j,alto+.418,.736,c,M.marble)
    paño(m,a+s*ancho*.243,alto*.447,-.293,ancho*.473,alto*.83,0x36474a,M.glass)
    m.box(a+s*ancho*.479,alto/2,-.163,.086,alto,.284,negro,M.metal)
    if(detalle)m.box(a+s*.087,1.161,-.172,.035,.68,.069,metal,M.chrome)
  }
  m.box(a,alto/2,-.205,.069,alto,.19,metal,M.metal)
  m.box(a,alto*.832,-.234,ancho,.079,.153,metal,M.metal)
  if(claro)letters(m,'PASEO',[0,alto+.744,.118],[1,0],1.514,.421,negro)
  if(n==='2'){
    m.box(0,alto-.271,-.121,.411,.338,.043,negro,M.metal)
    letters(m,n,[0,alto-.273,-.086],[1,0],.345,.407,marfil)
  }else letters(m,n,[a,alto+.305,.121],[1,0],.786,.445,claro?negro:marfil)
  if(detalle){
    if(v)directorio(m,.427-w/2,1.679)
    const x=claro?-.887:w*.44
    m.box(x,1.354,.138,.152,.433,.048,0x57524d,M.metal)
    for(let i=0;i<5;i++)paño(m,x,1.232+.057*i,.168,.088,.021,marfil)
    m.box(a,alto-.104,-.372,ancho*.546,.063,.078,marfil,M.lamp)
    for(const s of lados){
      m.box(a+s*ancho*.235,.244,-.192,ancho*.465,.353,.059,negro,M.metal)
      paño(m,a+s*ancho*.235,.536,-.171,ancho*.465,.039,metal,M.metal)
      paño(m,a+s*ancho*.235,2.096,-.171,ancho*.465,.042,metal,M.metal)
    }
  }
  return true
}

function vitrina(m,x,w,alto,detalle){
  paño(m,x,alto/2,-.646,w,alto,0x4b6061,M.window)
  m.box(x,.076,-.286,w,.371,.623,marmol,M.marble)
  for(const y of [.344,1.247]){
    m.box(x,y,-.273,w,.088,.513,marfil,M.marble)
    m.box(x,y+.051,-.041,w,.037,.023,oro,M.chrome)
    if(!detalle)continue
    const n=Math.max(2,Math.round(w/.451))
    for(let k=0;k<n;k++){
      const u=x+w*((k+.5)/n-.5)
      m.box(u,y+.12,-.229,w/n-.041,.137,.292,marfil,M.marble)
      if((k===1)===(y>1)){
        m.loft([[y+.187,.105,.061,u,-.214],[y+.433,.152,.078,u,-.269],
          [y+.526,.072,.064,u,-.28]],k%2?negro:marfil,M.cloth,7)
        for(const s of lados)m.tube([u+s*.106,y+.454,-.19],[u,y+.289,-.104],.011,.012,oro,M.metal,4,false)
        m.ellipsoid(u,y+.266,-.102,.031,.042,.022,oro,M.chrome,5,3)
      }else{
        m.box(u,y+.293,-.216,.143,.231,.094,k%2?marmol:negro,M.leather)
        m.ellipsoid(u,y+.321,-.155,.076,.076,.026,oro,M.metal,8,4)
        m.ellipsoid(u,y+.321,-.141,.053,.053,.024,marfil,M.chrome,7,3)
      }
    }
  }
  if(detalle){
    m.box(x,alto-.063,-.229,w*.878,.065,.114,marfil,M.lamp)
    for(const s of lados){
      const u=x+s*(w/2-.022)
      m.box(u,alto/2,-.328,.043,alto,.657,marmol,M.marble)
      paño(m,u,alto/2,.017,.041,alto,metal,M.chrome)
    }
  }
}

export function joyeriaLeon(m,t,w,h,detalle){
  const alto=t.dintel-.706
  hueco(m,t,w,alto,2.273,0x44483f,M.marble,undefined,marmol)
  m.box(0,alto+.352,-.143,w,.71,.444,marmol,M.marble)
  for(const [x,a] of [[-2.998,1.086],[-.016,.587],[4.061,.841]])
    m.box(x,alto/2-.186,-.293,a,alto+.372,.744,marmol,M.marble)
  vitrina(m,-4.009,.935,alto,detalle)
  vitrina(m,-1.376,2.16,alto,detalle)
  vitrina(m,3.027,1.241,alto,detalle)
  letters(m,'JOYERÍA',[-.88,alto+.271,.102],[1,0],1.854,.461,marfil,null,M.backlit)
  letters(m,'LEÓN',[1.239,alto+.375,.106],[1,0],2.273,.878,marfil,null,M.backlit)
  // El acceso queda desplazado a la derecha, entre dos vitrinas.
  m.box(1.347,1.461,-2.216,2.885,1.305,.098,0x80776a,M.marble)
  paño(m,1.347,1.49,-2.154,2.778,1.116,0x424440,M.glass)
  letters(m,'LEÓN',[1.346,2.419,-2.215],[1,0],1.373,.519,marfil,null,M.backlit)
  if(detalle){
    for(const s of lados){
      m.box(1.35+s*1.065,alto/2,.016,.045,alto,.073,metal,M.chrome)
      m.box(1.35+s*.576,alto-.048,-.364,.277,.071,.231,marfil,M.lamp)
      m.box(1.35+s*1.087,alto/2,-1.236,.081,alto,2.057,marmol,M.marble)
      m.box(1.35+s*.869,.511,-1.496,.413,1.168,1.287,marmol,M.marble)
      m.box(1.35+s*.869,1.107,-1.496,.446,.044,1.296,marfil,M.light)
    }
    for(let i=0;i<2;i++){
      const y=1.006+i*.521
      m.box(1.347,y,-2.018,2.082,.054,.277,marfil,M.marble)
      for(let j=-3;j<=3;j++)m.box(1.347+j*.276,y+.123,-1.987,.184,.191,.116,
        (i+j)%3?negro:oro,M.leather)
    }
    m.box(2.263,1.146,.053,.039,.693,.062,oro,M.chrome)
    for(const [j,texto] of ['RELOJERÍA','LEÓN'].entries())
      letters(m,texto,[-2.998,2.43-j*.22,.099],[1,0],.879,.204,marfil)
    m.box(-4.406,t.dintel+.642,1.213,.126,.857,1.134,marfil,M.metal)
    for(const s of lados)letters(m,'LEÓN',[-4.406+s*.076,t.dintel+.654,1.213],[0,-s],.855,.326,negro)
  }
  return true
}

export function canaima(m,t,w,h,detalle){
  const alto=t.dintel-.724
  hueco(m,t,w,alto,.841,0x4e5652,M.window,undefined,negro)
  m.box(0,alto+.362,-.041,w,.728,.199,negro,M.metal)
  vitrina(m,.394,w-.936,alto,detalle)
  m.box(-.516,alto/2,.013,.067,alto,.113,oro,M.metal)
  letters(m,'CANAIMA',[0,alto+.354,.086],[1,0],w-.325,.536,marfil)
  return true
}

export function kutxabank(m,t,w,h,detalle){
  const alto=t.dintel-.91
  hueco(m,t,w,alto,.773,0xe3ede9,M.services,[.006,.754,.991,.992],metal)
  m.box(0,alto+.447,-.061,w,.934,.389,negro,M.metal)
  letters(m,t.title,[.469,alto+.472,.154],[1,0],4.228,.71,marfil,null,M.backlit)
  const x=w*(1/14-.5)
  m.box(x,alto/2-.187,-.441,w/7,alto+.374,.555,0xa9a099,M.metal)
  m.at(pose(x,t.rasante[1][1],-.362),()=>terminal(m,0))
  for(let i=1;i<=7;i++){
    const u=w*(i/7-.5)
    m.box(u,alto/2-.21,.011,.078,alto+.42,.114,negro,M.metal)
    if(i===1)continue
    const a=alto-.118,b=t.rasante[Math.round((i-.5)/7*(t.rasante.length-1))][1]
    const puerta=i===4 || i===5
    if(puerta)paño(m,u-w/14,(a+2.538)/2,-.054,w/7-.082,a-2.538,0x47575b,M.window)
    else paño(m,u-w/14,(a+b)/2,-.054,w/7-.082,a-b,0x47575b,M.window)
    paño(m,u-w/14,1.193,-.032,w/7-.081,.235,0xb7c4c0,M.glass)
    if(detalle)for(const y of [.978,1.408])paño(m,u-w/14,y,-.012,w/7-.083,.021,marfil)
  }
  if(detalle){
    for(const s of lados)m.box(w/14+s*.149,1.317,.125,.043,.807,.099,metal,M.chrome)
    m.box(w/14,2.564,-.009,2*w/7,.093,.092,negro,M.metal)
    m.box(-.561,alto-.057,-.327,2.632,.041,.093,marfil,M.lamp)
    paño(m,w*.284,1.957,-.024,.629,.806,0xf2eee6)
    paño(m,w*.284,2.192,.001,.629,.325,negro)
    letters(m,'K',[w*.284,2.189,.028],[1,0],.394,.379,marfil)
    for(let i=0;i<4;i++)paño(m,w*.284,1.961-i*.082,.026,.419-i*.033,.024,negro)
    m.box(w/2-.056,alto+.172,.466,.153,.669,.914,negro,M.metal)
    for(const s of lados)letters(m,'K',[w/2-.056+s*.09,alto+.18,.456],[0,-s],.476,.685,marfil)
  }
  return true
}
