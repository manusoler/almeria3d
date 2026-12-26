import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { fondoConPuerta } from './gran-avenida.js'
import { letters } from './lettering.js'
import { contorno, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'

const cal=0xffefda,granito=0xac7761,ladrillo=0xefbc99,laton=0xd2a357
const rejeria=0x342f2c,verde=0x196248,vino=0x742f2a,azul=0x1d3861

function bodega(m,t,w,h,detalle){
  const n=3,paso=w/n,a=paso-.377,dintel=h-.769
  paño(m,0,h*.5-.251,.037,w,h+.512,0xe2c696,M.marble,[0,0,w/2.1,h/3.2])
  for(let i=0;i<n;i++){
    const u=(i-1)*paso
    paño(m,u,dintel/2,.103,a,dintel,vino,M.iroko)
    paño(m,u,dintel/2+.033,.116,a-.155,dintel-.219,0xf7debe,M.grocers,
      [.063+i*.22,.005,.433+i*.236,.246])
    m.box(u,h-.363,.267,paso-.022,.692,.427,azul,M.metal)
    for(const z of [h-.673,h-.058])m.box(u,z,.496,paso-.051,.035,.038,laton,M.metal)
    letters(m,['BODEGA','REYES CATÓLICOS','BODEGA'][i],[u,h-.349,.516],[1,0],a-.096,i===1?.426:.342,cal,null,M.backlit)
    if(i===1){
      for(const s of [-1,1]){
        m.box(s*.063,dintel*.5,.165,.062,dintel,.126,vino,M.iroko)
        if(detalle)m.box(s*.191,1.103,.188,.041,.568,.091,laton,M.chrome)
      }
    }else{
      m.box(u,.415,.143,a,.793,.172,0xeeddb1,M.marble)
      if(detalle){
        for(let k=0;k<14;k++)for(let j=0;j<2;j++){
          const x=u+(k-6.5)*a/14,y=.334+j*.235
          m.quad([x-.094,y,.246],[x,y-.095,.246],[x+.094,y,.246],[x,y+.095,.246],
            (k+j)%2?azul:0x398278,M.marble)
        }
        m.box(u,.848,.198,a,.119,.243,vino,M.iroko)
      }
    }
    for(const s of [-1,1]){
      const x=u+s*(paso/2-.121)
      m.box(x,dintel/2,.111,.227,dintel,.202,0x546354,M.marble)
      if(detalle)m.tube([x,dintel-.744,.144],[x,dintel-.061,.526],.031,.031,rejeria,M.metal,6,false)
    }
  }
  return true
}

function portal28(m,t,w,h,detalle){
  const ancho=w-.963
  paño(m,0,h*.5-.203,.05,w,h+.427,granito,M.marble,[0,0,w/2.1,h/3])
  paño(m,0,1.182,.079,ancho,2.369,0x211f20,M.metal)
  paño(m,0,(h+2.821)*.5,.075,ancho,h-2.821,0x4c4943,M.window)
  letters(m,'28',[0,2.598,.095],[1,0],.436,.327,laton)
  if(detalle){
    reja(m,0,1.421,.136,ancho-.084,1.751,0x514743)
    for(const s of [-1,0,1]){
      m.box(s*ancho*.25,1.179,.125,.079,2.322,.11,rejeria,M.metal)
      m.box(s*ancho*.25,(h+2.821)*.5,.114,.059,h-2.824,.107,0xb7af97,M.metal)
    }
    for(const s of [-1,1])m.box(s*ancho*.25,.308,.112,ancho*.47,.468,.084,0x332e2b,M.metal)
    const x=-w*.5+.246
    m.box(x,1.431,.164,.349,1.157,.102,azul,M.metal)
    for(let i=0;i<8;i++)paño(m,x+.038,.946+i*.135,.231,.249,.114,0xe1e0cf)
  }
  return true
}

function estudio(m,w,h,detalle){
  const paso=w/3
  for(let j=0;j<3;j++){
    const x=paso*(j-1)
    paño(m,x,h*.5-.212,.045,paso-.012,h+.432,0x8e967c,M.marble)
    paño(m,x,(h-.917)/2,.094,paso-.247,h-.814,0xecdfcd,M.shutter,[0,0,1,1.65])
    m.box(x,1.154,.123,paso-.212,.112,.05,0x62856d,M.metal)
    if(detalle)m.box(x,.146,.121,paso-.218,.12,.064,0x617466,M.metal)
  }
  m.box(0,h-.391,.254,w-.082,.791,.418,verde,M.metal)
  m.box(0,h-.02,.369,w-.066,.133,.287,cal,M.metal)
  letters(m,'FOTO ESTUDIO',[0,h-.399,.49],[1,0],w-.322,.549,cal)
}

// A la vuelta de la esquina de TucTuc, el bajo del número 24 ocupa
// los dos frentes. El rótulo va sobre la propia piedra pulida.
function peluqueria(m,t,w,h,detalle){
  const y=4.021,oro=0x8c5a21
  paño(m,0,y*.5-.19,.041,w,y+.394,0xf2e5d6,M.marble,[0,0,w/3.6,1.52])
  const n=3,d=w/n
  for(let i=0;i<n;i++){
    const u=d*(i-1),ancho=i===1?1.713:d-.763
    paño(m,u,1.202,.087,ancho,2.426,0x4c4946,M.metal)
    paño(m,u,1.198,.099,ancho-.094,2.309,0x4e5e5e,M.window)
    if(detalle){
      for(const s of [-1,1])m.box(u+s*ancho*.5,1.247,.138,.059,2.434,.161,0xb7afa4,M.metal)
      m.box(u,.073,.139,ancho,.12,.258,0x776b58,M.marble)
      if(i===1)m.box(u+.592,1.276,.248,.041,.884,.118,oro,M.chrome)
    }
  }
  letters(m,'A&J',[0,3.368,.116],[1,0],2.467,1.17,oro)
  letters(m,'PELUQUERÍA Y TALLER DE POSTICERÍA',[0,2.827,.114],[1,0],w-.834,.288,oro)
  for(const s of [-1,1])m.box(s*(w/2-.157),1.904,.112,.257,4.37,.237,0xbfa182,M.marble)
  return true
}

function vuelta({m,w,y,nivel,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xeccba3)
  const z=cota(0),b=z+4.021
  m.at(pose(0,z,0),()=>peluqueria(m,null,w,b-z,detalle))
  if(detalle)placaCalle(m,-w/2+.92,b-.363,'MÉNDEZ NÚÑEZ')
  balcones(m,-w/2,w/2,3,Math.max(nivel,b),top,detalle)
}

function bingo(m,t,w,h,detalle){
  const ancho=3.45,pizarra=0x252321,oro=0xffbc53
  paño(m,0,h*.5-.23,.036,w,h+.487,0x342d25,M.iroko)
  for(const s of [-1,1]){
    const x=(w+ancho)/4*s,l=(w-ancho)/2
    if(detalle)for(let k=0;k<41;k++)m.box(x+(k-20)*l/41,h*.5,.087,.055,h,.091,pizarra,M.metal)
    m.box(x,h*.541,.161,2.113,1.329,.219,0x171719,M.metal)
    paño(m,x,h*.541,.286,1.92,1.139,0x223135,M.window)
    letters(m,'BINGO',[x,h*.547,.304],[1,0],1.787,.443,oro,null,M.backlit)
  }
  m.box(0,h-.377,.298,w,.697,.623,0xede0c9,M.marble)
  m.box(0,h-.997,.166,w,.552,.232,pizarra,M.metal)
  m.box(0,h-1.265,.275,w,.037,.039,oro,M.lamp)
  letters(m,t.title,[0,h-.994,.312],[1,0],w-.446,.608,oro,null,M.backlit)
  const alto=h-1.281
  for(const s of [-1,1]){
    const u=ancho*.25*s
    paño(m,u,alto*.5,.13,ancho*.5-.056,alto,0x26373e,M.window)
    m.box(u,alto*.48,.187,ancho*.5,.135,.039,oro,M.metal)
    if(detalle)m.box(.136*s,1.089,.201,.049,.678,.183,laton,M.metal)
  }
  return true
}

function oficinas({m,detalle},a,b,y,top,n){
  const plantas=(top-y)/n,w=b-a,ancho=w/7,x=(a+b)*.5
  paño(m,x,(y+top)/2,.014,w,top-y,ladrillo,M.brick,[0,0,w/3.36,(top-y)/3.36])
  for(let j=0;j<n;j++){
    const pie=y+plantas*j
    m.box(x,pie,.076,w,.213,.326,cal,M.marble)
    for(let i=0;i<7;i++){
      const u=a+ancho*(i+.5),d=ancho*(i===0 || i===5?.669:.793)
      const h=plantas*.59,z=pie+plantas*.315
      paño(m,u,z+h*.5,.034,d+.148,h+.128,cal)
      paño(m,u,z+h*.5,.049,d,h,0x535e63,M.window)
      const fraccion=(i*3+j*5+2)%8/7
      if(fraccion)paño(m,u,z+h*(1-fraccion/2),.093,d,h*fraccion,0xf6e8d1,M.shutter,[0,0,d*.55,h*fraccion])
      if(!detalle)continue
      m.box(u,z+h*.5,.078,.064,h,.065,0xe1d7bc,M.metal)
      m.box(u,z-.063,.074,d+.216,.104,.261,cal,M.marble)
      if((j*4+i)%3===1){
        const p=u-d*.387
        m.box(p,z+.031,.284,.818,.615,.499,0xe4ded3,M.metal)
        m.tube([p-.055,z+.031,.522],[p-.055,z+.031,.552],.239,.239,0x6f685c,M.metal,10)
        for(let l=-3;l<=3;l++)paño(m,p-.055,z+.031+.061*l,.563,.405,.016,0xbfb8ab,M.metal)
      }
    }
  }
  m.box(x,top-.084,.144,w,.213,.396,cal,M.marble)
}

function balcones(m,u,v,n,nivel,top,detalle){
  const h=(top-nivel)/2
  for(let i=0;i<2;i++){
    const z=nivel+i*h
    m.box((u+v)/2,z,.138,v-u,.231,.419,cal,M.marble)
    for(let j=0;j<n;j++){
      const x=u+(v-u)*(j+.5)/n
      balconera(m,x,z+.126,1.371,h*.717,cal,detalle,(i+j)%5!==0)
      vuelo(m,x,z+.126,1.968,.49,cal,detalle)
    }
  }
  m.box((u+v)/2,top-.112,.156,v-u,.239,.543,cal,M.marble)
}

function bajos(datos){
  const {m,w,y,nivel,top,filas,cota,detalle,semilla}=datos
  const l=-w/2,a=l+7.631,b=l+38.731,esquina=l+52.786
  fondoConPuerta(datos,0xe7d0ac)
  // La persiana del estudio permanece cerrada. Se conserva en el
  // alzado sin ofrecer una ficha comercial que no se ha podido confirmar.
  const hueco={l:29.442,r:38.573}
  const x=l+(hueco.l+hueco.r)/2,z=cota(x)
  m.at(pose(x,z,0),()=>estudio(m,hueco.r-hueco.l,nivel-z-.054,detalle))
  escaparates(m,w,cota,nivel,[...filas,hueco].sort((a,b)=>a.l-b.l),semilla,detalle)
  oficinas(datos,a,b,nivel,top,2)
  balcones(m,l,a,2,nivel,top,detalle)
  balcones(m,b,esquina,4,nivel,top,detalle)
  const alto=cota(w/2)+4.021
  balcones(m,esquina,w/2,4,alto,top,detalle)
  if(detalle)placaCalle(m,w/2-.932,alto-.366,'REYES CATÓLICOS')
  m.box((a+b)/2,nivel-.047,.279,b-a,.223,.638,cal,M.marble)
}

function superiores(datos){
  oficinas(datos,-datos.w/2,datos.w/2,datos.base,datos.top,datos.plantas)
}

export function padreSantaella(city,finca){
  const b=finca(102.36,189.89),alto=finca(100.32,193.18)
  const local=b?.facades?.get(4)?.find(t=>t.title==='La Tahona')
  if(local && alto && contorno(alto).length>20){
    Object.assign(local,{aliases:local.title,title:'Bodega Reyes Católicos',number:'28',kind:'cafe',modelo:bodega})
    alta(city,b,4,25.223,29.348,'door','','28',portal28)
    alta(city,b,4,52.786,64.969,'studio','A&J Centro Capilar','24',peluqueria)
    ;(b.frentesCentro??=[])[4]=bajos
    b.frentesCentro[5]=vuelta
    ;(alto.frentesCentro??=[])[20]=superiores
  }
  const sala=finca(139.15,214.96)
  if(sala && contorno(sala).length>4)alta(city,sala,2,2.973,19.496,'store','Bingo Reyes Católicos','27',bingo)
}
