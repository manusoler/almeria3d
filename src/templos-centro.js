import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { volumen, paño, cuarterones, reja } from './levante-arquitectura.js'
import { aEscala } from './fincas.js'
import { acceso, campanario, columna, cruz, fronton, oculo, tejado } from './portadas.js'

const crema=0xf5dfbd,paja=0xe1bb90,sombra=0xa98868,rosa=0xd8af8b,arena=0xdeb281,tierra=0xc89971

function vano(m,x,y,w,h,detalle){
  paño(m,x,y,.067,w+.397,h+.416,crema,M.ashlar)
  paño(m,x,y,.082,w+.128,h+.173,sombra,M.marble)
  paño(m,x,y,.108,w,h,0x413935)
  if(detalle){
    m.box(x,y-h*.5-.056,.125,w+.391,.158,.311,paja,M.marble)
    reja(m,x,y,.123,w,h)
  }
}

function hornacina(m,x,y,z,detalle){
  m.box(x,y,z,2.833,3.54,.328,crema,M.ashlar)
  paño(m,x,y,z+.188,2.265,3.073,0x9c7450,M.ashlar)
  for(const s of [-1,1])columna(m,x+s*1.223,y-1.6,z+.261,3.316,.11,paja,detalle)
  // Figura en bajorrelieve sobre un pequeño pedestal.
  m.post(x,y-1.434,z+.369,.334,.606,crema,M.marble,8)
  m.post(x,y-1.106,z+.32,1.203,.538,paja,M.marble,8,.255)
  m.ellipsoid(x,y+.21,z+.351,.4,.553,.231,crema,M.marble,8,4)
  m.ellipsoid(x,y+.989,z+.327,.245,.321,.205,paja,M.marble,8,4)
  if(detalle){
    m.tube([x-.651,y+.61,z+.392],[x+.619,y-.12,z+.42],.105,.142,crema,M.marble,8)
    m.box(x,y+1.764,z+.148,3.307,.223,.638,paja,M.marble)
    m.box(x,y-1.776,z+.145,3.34,.232,.683,paja,M.marble)
  }
}

function cornisa(m,w,h,c,detalle){
  m.box(0,h-.379,.063,w,.653,.306,c,M.ashlar)
  m.box(0,h-.042,.068,w+.162,.221,.507,crema,M.marble)
  if(detalle){
    for(const v of [-1.093,-.766])m.box(0,h+v,.07,w,.143,.279,tint(c,.835),M.marble)
    const n=Math.floor(w/.452)
    for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),h-.246,.24,.199,.139,.114,paja,M.ashlar)
  }
}

function retablo(m,y,detalle){
  acceso(m,0,y,.09,1.684,3.929,paja,detalle)
  for(const s of [-1,1]){
    m.box(s*3.189,y+3.377,.119,.872,6.937,.331,paja,M.ashlar)
    columna(m,s*2.824,y,.372,6.565,.274,crema,detalle)
    if(detalle){
      m.post(s*2.863,y+6.701,.292,.821,.278,crema,M.marble,7,.166)
      m.ellipsoid(s*2.863,y+7.631,.291,.226,.319,.226,sombra,M.marble,7,5)
    }
  }
  m.box(0,y+6.238,.201,7.806,.282,.795,tierra,M.marble)
  m.box(0,y+6.543,.186,8.084,.34,.943,crema,M.marble)
  hornacina(m,0,y+8.441,.201,detalle)
}

// Portada principal a la plaza, torre del reloj a la izquierda y segundo
// acceso en el largo muro de Alcalde Muñoz.
export function sebastian(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,crema,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,i===puerta?0xf0d4ae:paja,i===puerta?M.plaster:M.ashlar)
    if(w<5)return
    if(i===puerta){
      aEscala(m,0,b.height,0,s,()=>{
        tejado(m,0,-.013,city.survey?-19:-10.69,18.79,city.survey?36.7:20.9,3.265,detalle)
        campanario(m,-7.21,0,-3.83,6.261,rosa,detalle,'reloj')
        cornisa(m,21.88,0,paja,detalle)
        m.box(0,.274,.087,8.143,.733,.569,paja,M.ashlar)
        cruz(m,0,.628,.11,1.937)
        for(const u of [-10.306,-4.633,4.633,10.306]){
          m.box(u,-8.007,.06,1.082,15.797,.27,rosa,M.ashlar)
          for(const y of [-15.317,-1.62,-1.3])m.box(u,y,.123,1.461,.207,.406,crema,M.marble)
        }
        for(const u of [-7.415,7.415]){
          for(const y of [-11.733,-5.535])vano(m,u,y,1.395,2.38,detalle)
          if(detalle)for(const y of [-13.212,-3.867])m.box(u,y,.052,3.775,.143,.241,rosa,M.marble)
        }
        oculo(m,0,-5.021,.067,2.072,rosa,0x523e36,detalle,true)
        m.box(0,-5.032,.172,5.992,.266,.391,crema,M.marble)
      })
      aEscala(m,0,base,0,s,()=>retablo(m,0,detalle))
    }else{
      cornisa(m,w,b.height,rosa,false)
      const n=Math.floor(w/7)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        if(w>14)oculo(m,x,b.height-3.372,.062,.741,crema,0x634736,false)
        if(j>0)m.box(x-w*.5/n,b.height*.5,.076,.624,b.height,.24,rosa,M.ashlar)
      }
      if(city.survey && i===1){
        acceso(m,-5.336,base,.061,1.312,3.32,crema,detalle)
        fronton(m,-5.336,base+5.516,.121,5.092,1.32,crema,paja,detalle)
        for(const d of [-1,1])columna(m,-5.336+2.113*d,base,.22,5.431,.223,crema,detalle)
      }
    }
  })
}

export function sanPedro(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,rosa,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,rosa,M.ashlar)
    if(w<2.8)return
    cornisa(m,w,b.height,rosa,false)
    if(i!==puerta){
      if(w>6)for(let k=0,n=Math.ceil(w/6);k<n;k++){
        const u=w*((k+.5)/n-.5)
        paño(m,u,b.height-3.795,.083,1.362,2.661,0x705349,M.window)
        if(detalle)m.box(u,b.height-5.137,.129,1.94,.189,.281,paja,M.marble)
      }
      if(city.survey && i===2){
        acceso(m,0,base,.083,1.544,3.673,crema,detalle)
        fronton(m,0,base+6.247,.139,5.12,1.256,crema,rosa,detalle)
      }
      return
    }
    aEscala(m,0,b.height,0,s,()=>{
      const u=city.survey?8.151:4.554,ancho=city.survey?4.961:3.708
      for(const d of [-1,1])campanario(m,u*d,0,-5.041,ancho,rosa,detalle,'gemela')
      if(city.survey){
        tejado(m,0,-.009,-17.01,12.433,33.781,2.909,detalle,0xbf7957)
        m.post(0,-.04,-31.711,3.712,6.383,paja,M.ashlar,12)
        m.ellipsoid(0,3.614,-31.711,6.523,5.588,6.523,0x997d67,M.tile,16,8)
        m.post(0,8.811,-31.711,1.821,1.04,crema,M.marble,8)
        cruz(m,0,10.456,-31.711,1.521)
      }
      m.box(0,-1.36,-.036,13.366,1.474,.81,paja,M.ashlar)
      fronton(m,0,-.416,.51,13.678,3.59,crema,rosa,detalle)
      oculo(m,0,.839,.547,.826,paja,0x432d24,detalle)
      cornisa(m,13.347,-.464,paja,detalle)
      cruz(m,0,3.145,.427,1.421)
      for(const x of [-5.773,-3.937,3.937,5.773])columna(m,x,-13.603,.213,11.735,.434,crema,detalle)
    })
    aEscala(m,0,base,0,s,()=>{
      acceso(m,0,-.156,.027,1.874,4.524,paja,detalle)
      m.box(0,7.126,.21,6.161,.481,.712,crema,M.marble)
      fronton(m,0,7.395,.299,5.864,1.306,paja,rosa,detalle)
      vano(m,0,10.428,2.236,2.12,detalle)
      for(const d of [-1,1]){
        columna(m,d*2.659,0,.34,7.151,.21,paja,detalle)
        for(const x of [3.937,5.773])m.box(x*d,1.051,.193,1.49,2.549,.819,paja,M.ashlar)
      }
    })
  })
}

// La portada de las Tiendas se lee en escorzo. Cada nivel del retablo
// sobresale un poco más que el anterior y la torre gira hacia Hernán Cortés.
function tiendas(m,detalle){
  m.box(0,5.291,.075,8.314,10.761,.218,tierra,M.ashlar)
  cuarterones(m,0,-.117,.197,3.421,5.281,0x56332a,detalle)
  for(const d of [-1,1]){
    m.box(d*1.939,2.669,.283,.381,5.592,.264,paja,M.ashlar)
    for(const x of [2.529,3.588]){
      columna(m,x*d,.156,.352,6.031,.252,paja,detalle)
      columna(m,x*d,6.68,.321,3.643,.216,paja,detalle)
      if(detalle)m.post(x*d,10.61,.344,.619,.228,crema,M.marble,8,.066)
    }
  }
  for(const v of [5.348,6.251,6.59,10.516])m.box(0,v,.286,v<6?4.472:8.766,.245,.643,paja,M.marble)
  m.box(0,8.558,.243,4.163,3.372,.202,sombra,M.ashlar)
  hornacina(m,0,8.538,.373,detalle)
  fronton(m,0,10.834,.28,5.463,1.76,crema,tierra,detalle)
}

function torreSantiago(m,x,y,z,w,detalle){
  m.box(x,y+5.161,z,w,10.489,w,arena,M.ashlar)
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2
    m.at(pose(x,y,z,a),()=>m.at(pose(0,0,w/2),()=>{
      vano(m,0,2.119,.913,1.422,detalle)
      oculo(m,0,7.752,.059,.663,paja,0x3c3934,detalle)
      cornisa(m,w,4.836,arena,false)
      cornisa(m,w,10.32,arena,false)
    }))
  }
  campanario(m,x,y+10.244,z,w,arena,detalle,'cuadro')
}

export function santiago(m,b,city,detalle,puerta){
  const s=city.survey?1:b.height/14.24
  return volumen(m,b,city,arena,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,arena,M.ashlar)
    if(w>2.66){
      m.box(0,b.height-.233,.019,w,.37,.377,paja,M.marble)
      paño(m,0,(low+1.317)*.5,.028,w,1.317-low,tierra,M.ashlar)
    }
    if(i===puerta){
      aEscala(m,0,base,0,s,()=>tiendas(m,detalle))
      if(city.survey){
        for(const x of [-14.04,-8.858,8.514,13.708])oculo(m,x,9.428,.053,.445,paja,0x624533,detalle)
        m.at(pose(0,b.height,-8.76,Math.PI*.5),()=>tejado(m,0,0,0,17.119,30.77,4.735,detalle))
      }else{
        aEscala(m,0,b.height,0,s,()=>{
          tejado(m,0,0,-5.725,12.987,11.426,3.249,detalle)
          torreSantiago(m,3.51,0,-6.855,4.991,detalle)
        })
      }
    }
    if(city.survey && i===2){
      cornisa(m,w,9.468,paja,false)
      acceso(m,0,base,.021,1.566,4.185,tierra,detalle)
      torreSantiago(m,0,b.height,-2.945,5.8,detalle)
    }
    if(city.survey && i===4)acceso(m,0,base,.034,1.28,3.882,paja,detalle)
    if(city.survey && i===15)cornisa(m,w,b.height,paja,detalle)
  })
}
