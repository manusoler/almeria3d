import { M } from './mesh.js'
import { letters } from './lettering.js'
import { agave } from './nature.js'
import { arboles, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { bendicho } from './plazas-plan.js'
import { ribbon } from './suelo.js'

const marfil=0xefe9d9,bronce=0x52726a

function pedestal(m){
  m.box(0,.153,0,1.386,.586,.949,marfil,M.marble)
  m.box(0,.934,0,.941,1.385,.75,marfil,M.marble)
  m.box(.592,.53,.152,.656,.741,.674,0xd1c7b5,M.marble)
  m.box(.592,.557,.504,.584,.589,.053,bronce,M.metal)
  for(const [i,t] of ['Almería','a','Celia Viñas'].entries())
    letters(m,t,[0,1.403-i*.135,.383],[1,0],.797,.139,0x405e56)
  // Busto exento en bronce, con hombros, cuello y recogido.
  m.ellipsoid(0,1.682,0,.359,.147,.194,bronce,M.metal,14,7)
  m.post(0,1.715,0,.235,.159,0x405f57,M.metal,12,.091)
  m.ellipsoid(0,1.991,.028,.132,.179,.137,bronce,M.metal,14,10)
  m.ellipsoid(0,2.049,-.017,.151,.146,.152,0x355147,M.metal,14,9)
  m.ellipsoid(0,1.991,-.147,.116,.107,.099,0x355147,M.metal,10,7)
  m.tube([0,2.042,.149],[0,1.972,.177],.015,.026,bronce,M.metal,7)
  for(const s of [-1,1]){
    m.ellipsoid(.124*s,1.982,.007,.026,.043,.027,bronce,M.metal,8,5)
    m.tube([0,1.684,.199],[.191*s,1.807,.041],.028,.051,0x38584e,M.metal,8)
  }
}

function memoria(site,x,z,a){
  const {m,at,rect,h,rng}=site
  const jardin=rueda(x,z,1.184,26,1.066)
  isla(site,jardin,0x988064,.063)
  at(x,z,a,()=>pedestal(m))
  rect(x,z,1.372,.937,2.14,a)
  for(let i=0;i<11;i++){
    const b=i*Math.PI*2/11,u=x+.861*Math.cos(b),v=z+.816*Math.sin(b)
    agave(m,u,h(u,v)+.031,v,.379+rng()*.182,rng,true)
  }
}

function jardines(site,borde){
  const {city,tree}=site
  solado(site,borde,0xe7d2b2,M.paving,.017,2.486)
  if(!city.survey){
    for(const [l,r] of [[-1.742,2.907],[7.09,12.137]]){
      isla(site,[[l,3.015],[r,3.015],[r,6.443],[l,6.512]])
      flores(site,[l+.286,3.472],[r-.273,3.472])
    }
    arboles(site,[[.064,5.318,6.53,'palm'],[10.23,5.403,7.12]])
    memoria(site,4.983,5.346,2.32)
    visita(site,'Casco histórico','Bendicho','Plaza Bendicho · Celia Viñas',[-1.214,1.298],[4.982,5.331],
      -.064,16.42,['Celia Viñas','La Musalla'])
    return
  }
  // Los bordes opuestos marcan el paso oblicuo de la plaza. No cerrar
  // la bifurcación que permite rodear el pedestal hacia la Catedral.
  for(const jardin of [
    [[18.11,27.13],[6.33,13.85],[5.46,12.24],[4.98,9.78],[5.59,8.28],[25.51,8.29],
      [26.24,8.57],[26.99,9.03],[27.48,10.21],[27.18,11.19]],
    [[16.19,30.55],[15.41,31.92],[-6.41,23.79],[-5.19,8.13],[.56,8.34],[.45,9.63],[.52,10.91],[1,12.39],[2.23,14.59]]
  ]){
    isla(site,jardin,0x839452,.052)
    ribbon(site,jardin,.459,0x587132,M.grass,.114,true,.355)
  }
  arboles(site,[[22.12,11.62,8.68],[23.09,16.634,7.67],[5.85,23.97,8.06],[13.29,20.44,7.69],
    [8.71,27.74,7.39],[-2.086,19.82,6.966],[17.114,13.176,8.215,'palm'],[7.263,10.634,7.192,'palm'],
    [-.314,10.051,8.26,'palm'],[1.359,16.648,6.623,'palm']])
  flores(site,[2.233,15.892],[13.422,29.295],0xc7495c)
  flores(site,[7.817,14.33],[17.96,25.578],0xe8c159)
  flores(site,[9.158,9.097],[23.256,9.211],0xfdf5da)
  memoria(site,2.944,10.674,-.693)
  tree(-6.772,22.017,'lamp',4.14)
  tree(10.992,7.634,'lamp',4.1)
  tree(16.457,30.971,'lamp',4.306)
  visita(site,'Casco histórico','Bendicho','Plaza Bendicho · Celia Viñas',[8.043,18.547],[2.944,10.674],
    .045,10.35,['Celia Viñas','La Musalla'])
}

export function plazaBendicho(world){
  return plaza(world,bendicho,jardines,43,207)
}
