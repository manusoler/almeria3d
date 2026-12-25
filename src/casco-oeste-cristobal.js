import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, mix, offset, pose, random, smooth } from './math.js'
import { paving, ribbon, surface } from './suelo.js'
import { esparto } from './levante-cite.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

const marmol=0xfffaeb, sombra=0xc9bdab, roca=0xefdec0, bronce=0x4c3b2e, luz=0xffc073
const centro=city=>city.survey?[-410.99,-273.62,-.7325]:[-404.67,-270.31,-.052]
const nivel=city=>city.land.base(...centro(city))+(city.survey?.839:.951)

// El perfil lejano pertenece a la misma malla que la muralla. Las verjas,
// los pliegues menores y las luces sólo se cargan al acercarse a la colina.
export function sagradoCorazon(city,m){
  if(!city.survey && city.map.source!=='local')return
  const [x,z,a]=centro(city)
  city.solid(x,z,6.42,6.42,a,14.4)
  m.at(pose(x,nivel(city)+.795,z,a),()=>{
    basamento(m)
    m.at(pose(0,8.876,0),()=>talla(m))
  })
}

const arco=(i,r=1.421)=>[-r*Math.cos(Math.PI*i/16),3.081+r*Math.sin(Math.PI*i/16)]
const talud=y=>3.21-y*.081
function basamento(m){
  m.box(0,-.415,0,6.51,.85,6.51,roca,M.plaster)
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
    const p=(u,y,v=0)=>[u,y,talud(y)+v]
    for(const s of [-1,1]){
      const l=s*1.421
      m.quad(p(l,0),p(s*talud(0),0),p(s*talud(5.8),5.8),p(l,5.8),roca,M.ashlar,[0,0,.68,2.1],[0,.081,1])
      m.quad(p(l,0),[l,0,1.421],[l,3.081,1.421],p(l,3.081),sombra,M.ashlar,[0,0,.58,1.22],[-s,0,0])
    }
    for(let i=0;i<16;i++){
      const [x,y]=arco(i),[u,h]=arco(i+1)
      m.quad(p(x,y),p(u,h),p(u,5.8),p(x,5.8),roca,M.ashlar,[x*.37,y*.364,u*.37,2.1])
      m.quad(p(x,y),[x,y,1.421],[u,h,1.421],p(u,h),0xd6c6ab,M.ashlar,[i*.12,0,(i+1)*.12,.55])
    }
  })
  m.box(0,5.825,0,5.563,.115,5.563,0xb9986c,M.marble)
  for(const [y,h,r,t,c] of [[5.87,1.658,2.507,2.421,0xf3e3c9],[7.528,1.312,2.338,2.302,0xfdf2dd],[8.839,.045,2.343,2.343,luz]]){
    const borde=(x,h)=>[[-x*.65,h,x],[x*.65,h,x],[x,h,x*.65],[x,h,-x*.65],[x*.65,h,-x],[-x*.65,h,-x],[-x,h,-x*.65],[-x,h,x*.65]]
    const b=borde(r,y),q=borde(t,y+h)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      m.quad(b[i],b[j],q[j],q[i],c,h<.1?M.lamp:M.plaster)
      m.tri(q[i],q[j],[0,y+h,0],c,M.marble,UP)
    }
  }
}

function talla(m){
  m.ellipsoid(0,-.062,0,.849,.472,.789,marmol,M.marble,14,7)
  const rings=[
    [.218,.72,.487,0,0,.023],[.515,.631,.456,.013,.043,.039],
    [1.617,.593,.46,-.018,.024,.064],[2.415,.601,.481,.021,0,.082],
    [3.371,.568,.424,0,0,.114],[3.589,.617,.476,0,.029,.045],
    [3.935,.666,.409,0,.045,-.061],[4.086,.568,.304,0,.058,-.068],
    [4.191,.206,.204,0,.063,-.112]
  ]
  const at=(j,i)=>{
    const [y,rx,rz,x,z,turn]=rings[j],t=i*TAU/32+turn
    const f=1+.069*Math.sin(i*TAU*9/32)+.054*Math.sin(i*TAU*5/32+j*.29)
    return [x+rx*f*Math.cos(t),y+.028*Math.sin(3*t),z+rz*f*Math.sin(t)]
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<32;i++){
    m.quad(at(j-1,i+1),at(j-1,i),at(j,i),at(j,i+1),marmol,M.marble)
  }
  // Las mangas no son simétricas. El antebrazo derecho se alza hacia
  // la bahía y la mano izquierda se abre hacia abajo.
  for(const s of [-1,1]){
    const h=s<0?3.575:3.168
    m.loft([[h-.531,.063,.133,s*.793,.161],[h-.407,.245,.284,s*.827,.239],
      [h-.088,.261,.326,s*.832,.243],[3.771,.221,.319,s*.602,.096],
      [4.017,.118,.218,s*.493,.043]],marmol,M.marble,10)
    m.tube([s*.832,h-.142,.243],[s*1.085,h,.532],.216,.094,marmol,M.marble,10)
    m.ellipsoid(s*1.162,h+(s<0?.075:-.022),.581,.146,.097,.083,marmol,M.marble,8,4)
  }
  m.loft([[4.018,.33,.278,0,.087],[4.389,.364,.286,0,.081],
    [4.821,.297,.286,-.007,.158],[5.024,.177,.167,-.007,.12],[5.069,0,0,0,.12]],0xe4d9c6,M.marble,12)
  m.ellipsoid(0,4.633,.293,.255,.318,.261,marmol,M.marble,12,8)
}

// El remate octogonal deja vistos los focos rasantes. La rejería se
// retranquea detrás de las dovelas para conservar el grosor de la bóveda.
function rejas(m){
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
    for(let i=0;i<16;i++){
      const p=(j,r)=>{
        const [u,h]=arco(j,r)
        return [u,h,talud(h)+.041]
      }
      m.quad(p(i,1.416),p(i+1,1.416),p(i+1,1.911),p(i,1.911),
        i%2?0xe9d5b6:0xf9e6c6,M.plaster,[0,0,1,1],[0,.081,1])
      const [x,y]=arco(i,1.365),[u,h]=arco(i+1,1.365)
      m.tube([x,y,2.65],[u,h,2.65],.057,.057,bronce,M.metal,6,false)
      m.tri([x,y,2.598],[u,h,2.598],[0,3.081,2.598],0x72594a,M.diamond,[0,0,1])
    }
    const p=(x,y)=>[x,y,2.61]
    m.quad(p(-1.417,0),p(1.417,0),p(1.417,3.081),p(-1.417,3.081),0x6a5246,M.diamond,[0,0,5.47,6])
    for(const s of [-1,1]){
      const u=s*1.378
      m.box(u,1.533,2.65,.095,3.077,.091,bronce,M.metal)
      m.box(u*1.663,.242,3.21,1.759,.487,.061,0xffefd7,M.marble)
      m.box(u*.097,1.21,2.733,.036,.331,.074,0xb98c5c,M.metal)
      m.box(u*1.197,8.925,1.979,.281,.213,.129,bronce,M.metal)
      m.box(u*1.197,8.988,1.929,.242,.112,.19,luz,M.lamp)
    }
    m.box(0,2.225,2.65,.081,4.432,.091,bronce,M.metal)
    for(const y of [.038,2.286,3.081])m.box(0,y,2.667,2.787,.091,.092,bronce,M.metal)
    m.box(0,4.448,2.736,.129,.054,.107,luz,M.lamp)
    m.box(0,5.916,2.639,4.955,.084,.173,bronce,M.metal)
    for(let k=-2;k<=2;k++)m.box(k,5.962,2.622,.927,.045,.099,luz,M.lamp)
    m.box(0,7.559,2.387,2.99,.048,.095,luz,M.lamp)
    m.box(0,8.843,2.321,3.024,.03,.063,0xffe6bf,M.lamp)
  })
}

function relieves(m){
  const surco=0x9e8d78
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(i*.054+.177),h=4.78-.04*i
      m.tube([x,h,.314],[x+s*.062,4.28,.306-i*.095],.055,.084,sombra,M.marble,7)
      m.tube([x+s*.06,4.312,.306-i*.095],[x+s*.114,4.067,.345-i*.083],.084,.033,sombra,M.marble,7)
    }
    m.tube([s*.027,4.702,.535],[s*.153,4.69,.485],.022,.031,sombra,M.marble,7)
    m.ellipsoid(s*.087,4.652,.534,.044,.014,.017,surco,M.marble,6,4)
    m.tube([s*.013,4.537,.55],[s*.123,4.469,.491],.024,.041,sombra,M.marble,7)
    m.tube([s*.197,4.593,.408],[s*.063,4.311,.412],.052,.074,sombra,M.marble,7)
    m.ellipsoid(s*.064,4.393,.414,.104,.158,.095,sombra,M.marble,7,5)
    m.tube([s*.198,4.079,.369],[0,3.991,.498],.046,.044,sombra,M.marble,6)
    m.tube([s*.29,4.016,.356],[s*.063,3.528,.539],.051,.023,0xfffef3,M.marble,6)
    m.ellipsoid(s*.046,3.797,.497,.067,.067,.053,sombra,M.marble,8,4)
    const h=s<0?3.575:3.168
    m.tube([s*1.076,h,.619],[s*1.042,h+.162,.685],.046,.026,marmol,M.marble,6)
    for(let i=0;i<4;i++){
      const x=1.347+i*.014,y=h+(s<0?.249-i*.052:-.066-i*.034)
      m.tube([s*1.211,h+.079-i*.037,.557+i*.024],[s*x,y,.555+i*.052],.037,.023,marmol,M.marble,6)
      const u=s*(.677+i*.083)
      m.tube([u,h+.084,.46],[u,h-.419,.382],.03,.057,0xeee7d7,M.marble,6)
    }
    m.ellipsoid(s*.206,.396,.384,.134,.097,.168,marmol,M.marble,8,4)
    for(let i=0;i<5;i++)m.ellipsoid(s*(.139+i*.042),.381,.516-i*.013,.023,.04,.067,marmol,M.marble,6,4)
  }
  m.tube([0,4.735,.511],[0,4.56,.566],.019,.043,marmol,M.marble,7)
  m.tube([-.064,4.473,.512],[.062,4.473,.512],.016,.016,surco,M.marble,6)
  m.tube([0,3.777,.498],[0,3.671,.488],.092,.014,sombra,M.marble,8)
  m.tube([0,3.843,.51],[0,3.936,.51],.017,.017,sombra,M.marble,6)
  m.tube([-.043,3.901,.51],[.043,3.901,.51],.014,.014,sombra,M.marble,6)
  for(let i=0;i<16;i++){
    const p=i=>[.587*Math.cos(TAU*i/16),3.448-.047*Math.sin(TAU*i/16),.457*Math.sin(TAU*i/16)+.037]
    m.tube(p(i),p(i+1),.048,.048,0xe6d9bb,M.marble,6,false)
  }
  m.tube([-.301,3.415,.45],[-.394,2.521,.392],.056,.059,0xe4d8c0,M.marble,7)
  for(let i=0;i<7;i++)m.box(-.386+i*.011,2.536+i*.12,.441,.122,.027,.053,sombra,M.marble)
}

function peldaño({city,m,p,a,y},u,v,h,w,d){
  city.addStep(...p(u,v),w,d+.016,a,y+h)
  m.box(u,h-.575,v,w,1.126,d+.006,0xd4b185,M.plaster,false)
  m.floor(u,h,v,w,d+.008,0xf5dfbe,M.tile,[0,0,w*.36,d*.36])
  m.box(u,h-.018,v+d*.5,w,.056,.071,0xffefd7,M.marble)
}

function pretil({m,city,a,p},u,v,w,turn=0){
  city.solid(...p(u,v),w,.287,a+turn,Math.max(1.013,1.013+nivel(city)-city.land.base(...p(u,v))))
  m.at(pose(u,0,v,turn),()=>{
    m.box(0,.213,0,w,.464,.353,roca,M.stone)
    m.box(0,.449,0,w+.011,.066,.404,marmol,M.marble)
    const n=Math.ceil(w/2)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      m.box(x,.727,0,.033,.566,.047,bronce,M.metal)
      m.box(x,.959,0,.086,.055,.092,luz,M.lamp)
    }
    m.box(0,1.006,0,w+.022,.054,.072,bronce,M.metal)
    m.box(0,.721,0,w,.026,.026,bronce,M.metal)
  })
}

function atrio(s,ancho){
  const {m,a,p,y,city}=s
  const w=2*ancho
  m.box(0,-2.564,0,w,5.117,w,roca,M.stone,false)
  m.floor(0,0,0,w,w,0xefdabb,M.tile,[0,0,w/3,w/3])
  city.addStep(...p(0,0),w,w,a,y)
  for(const sign of [-1,1]){
    m.floor((ancho-.64)*sign,.017,0,.162,w,marmol,M.marble)
    m.floor(0,.017,(ancho-.64)*sign,w-1.42,.162,marmol,M.marble)
    pretil(s,sign*(ancho-.168),0,w,Math.PI/2)
    pretil(s,sign*(ancho*.5+1.695),-ancho+.169,ancho-3.82)
  }
  for(let j=0;j<4;j++){
    const turn=Math.PI*j/2
    const cara={...s,p:(u,v)=>offset(p(0,0),u,v,a+turn),a:a+turn}
    m.at(pose(0,0,0,turn),()=>{
      for(const sign of [-1,1]){
        const u=sign*2.529
        city.solid(...cara.p(u,3.83),1.515,1.301,cara.a,.89)
        m.box(u,.414,3.83,1.547,.858,1.326,roca,M.stone)
        m.box(u,.864,3.83,1.571,.079,1.352,marmol,M.marble)
        m.box(u,.92,3.83,1.338,.054,1.17,0xf4ca9f,M.sand)
        esparto(m,u,.941,3.76,.73,s.rng)
      }
      for(let i=0;i<5;i++)peldaño(cara,0,4.404-i*.266,(i+1)*.159,3.514,.266)
    })
  }
  // Salida posterior hacia las torres. Su rasante se funde con la ladera
  // a ambos lados del umbral sin modificar el relieve del camino.
  const largo=city.survey?6.833:2.144
  const ladera=(u,v)=>mix(0,city.land.base(...p(u,v))-y+.064,smooth(0,largo,-v-ancho))
  const path=[[-3.72,-ancho+.002],[-3.72,-ancho-largo],[3.72,-ancho-largo],[3.72,-ancho+.002]]
  const rampa={...s,h:ladera,on:(u,v)=>[u,ladera(u,v),v]}
  paving(rampa,path,0xe8cda7,M.tile,0,3,[],.794)
  surface(rampa,path,0)
}

function rellano(s,inicio,nivel,ancho){
  const {m,p,city,y}=s
  const h=(u,v)=>{
    const base=city.land.base(...p(u,v))-y
    return base+mix(nivel-base,.046,smooth(0,city.survey?4.827:2.403,v-inicio))
  }
  const plaza={...s,h,on:(u,v,t)=>[u,h(u,v)+t,v]}
  const perfil=city.survey?[[10.61,inicio],[10.61,33.02],[10.39,34.61],[9.83,35.9],[8.49,37.28],[7.38,37.87],[5.48,38.19],[3.811,38.19]]
    :[[ancho,inicio],[ancho,12.41],[2.748,13.236]]
  const path=[...perfil,...perfil.slice().reverse().map(([u,v])=>[-u,v])]
  paving(plaza,path,0xe0c6a9,M.tile,0,3,[],1.16)
  surface(plaza,path,0)
  for(let i=0;i<=1;i++){
    const borde=perfil.map(([u,v])=>[u-.17-i*.287,v-.162*i])
    for(const sign of [-1,1])ribbon(plaza,borde.map(([u,v])=>[sign*u,v]),i?.064:.189,i?0xad7751:0xffe6c6,M.marble,i?.03:-.16,false,i?0:.191)
  }
  if(city.survey)for(const sign of [-1,1]){
    for(let i=1;i<perfil.length-1;i++){
      const u=sign*perfil[i][0],v=perfil[i][1]
      m.post(u,h(u,v),v,.083,.176,0x917354,M.metal,8)
      m.post(u,h(u,v)+.082,v,.027,.154,luz,M.lamp,8)
    }
  }
}

function bancales(s,inicio,fin,h,ancho){
  const {city,m,p,a,rng,y}=s
  const n=city.survey?4:1
  const largo=city.survey?fin-inicio:2.132,d=largo/n,w=city.survey?5.949:1.937
  for(const sign of [-1,1]){
    const x=sign*(ancho+w*.5)
    for(let i=0;i<n;i++){
      const rise=h*(i*d/(fin-inicio)),v=inicio+(i+.5)*d,prof=city.survey?4.644:2.132
      const top=rise+.156
      city.solid(...p(x,v),w,d,a,1.138)
      m.box(x,top-prof*.5,v,w,prof,d-.018,0xf2dfc0,M.stone,false)
      m.floor(x,top+.011,v,w-.41,d-.448,0xb99872,M.dirt,[0,0,1.7,1])
      for(let j=0;j<(city.survey?8:3);j++){
        const u=x+(rng()-.5)*(w-.761),z=v+(rng()-.5)*(d-.726)
        esparto(m,u,top+.022,z,.375+rng()*.647,rng)
        if(j%2)m.ellipsoid(u+.117,top+.018,z,.287,.154,.203,tint(0xe4ccab,.66+rng()*.389),M.rock,6,3)
      }
      m.box(x,top+.033,v+d*.5-.133,w,.099,.277,roca,M.plaster)
      for(const u of [x+(w-.259)*.5,x-(w-.259)*.5]){
        m.box(u,top+.035,v,.263,.093,d,roca,M.plaster)
        m.box(u,top-.806,v+d*.5,.144,.146,.119,bronce,M.metal)
        m.box(u,top-.768,v+d*.5+.036,.117,.086,.126,luz,M.lamp)
      }
      if(city.survey)city.fixture(p(x-sign*2.515,v+d*.5+.173),y+top-.614,.324)
    }
    if(!city.survey){
      const x=sign*(ancho+.157)
      for(let i=0;i<4;i++){
        const z=inicio+largo+(i+.5)*.49
        const rise=h*(z-inicio)/(fin-inicio)
        m.box(x,rise-.158,z,.278,1.371,.49,roca,M.stone)
        m.box(x,rise+.512,z,.316,.072,.497,marmol,M.marble)
        city.solid(...p(x,z),.261,.457,a,.522)
      }
    }
    pretil(s,sign*(ancho+inicio)*.5,inicio-.169,inicio-ancho-.376)
  }
}

function escalinata(s){
  const {city,m,p,a,y}=s
  const real=city.survey
  const inicio=real?9.749:6.162,fin=real?25.886:10.278,desnivel=real?-5.729:-1.028
  const n=real?34:7,d=(fin-inicio)/n,ancho=real?4.661:3.214
  atrio(s,inicio)
  for(let i=0;i<n;i++)peldaño(s,0,inicio+(i+.5)*d,desnivel*i/n,ancho*2,d)
  rellano(s,fin-.009,desnivel,ancho)
  bancales(s,inicio,fin,desnivel,ancho)
  // El eje de la escalinata queda a la derecha del recorrido peatonal.
  const rail=0
  city.solid(...p(rail,(inicio+fin)*.5),.327,fin-inicio,a,1)
  for(const off of [-.157,.157]){
    const u=rail+off
    m.tube([u,1.01,inicio],[u,desnivel+1.01,fin],.032,.032,bronce,M.metal,8)
    const n=real?11:3
    for(let k=0;k<=n;k++){
      const v=mix(inicio,fin,k/n),h=desnivel*k/n
      m.box(u,h+.53,v,.038,1.037,.045,bronce,M.metal)
      if(off>0){
        m.box(rail,h+.657,v,.336,.035,.038,bronce,M.metal)
        m.box(rail,h+.636,v,.216,.017,.024,luz,M.lamp)
      }
    }
  }
  city.fixture(p(rail,fin),y+desnivel+.27,.482)
  city.fixture(p(0,3.277),y+4.801,.616)
  city.fixture(p(0,1.867),y+10.669,.562)
}

export function cerro(world){
  const {city}=world,m=new LandmarkMesh()
  const [x,z,a]=centro(city),p=(u,v)=>offset([x,z],u,v,a),y=nivel(city)
  m.at(pose(x,y,z,a),()=>{
    m.at(pose(0,.795,0),()=>{
      rejas(m)
      m.at(pose(0,8.876,0),()=>relieves(m))
    })
    escalinata({city,m,p,a,y,rng:random(389)})
  })
  world.attachLandmark(x,z,m,58,516,.81)
  vistaBarrio(city,'La Hoya',{key:'SanCristobal',description:'Cerro de San Cristóbal · Sagrado Corazón',
    access:city.survey?p(-1.831,28.724):p(-.331,16.3),face:p(0,0),pitch:city.survey?-.247:-.268,hour:15.416})
  const mirador={key:'MiradorCerro',description:'Desde San Cristóbal · vistas a la bahía',
    access:city.survey?p(1.541,8.739):p(1.121,5.827),face:[-236,157],pitch:.217,hour:16.98}
  if(!city.survey)connectStreet(city,mirador,p(1.412,14.58),p(1.412,10.36))
  vistaBarrio(city,'La Hoya',mirador)
}
