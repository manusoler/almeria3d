import { M, tint } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { oculo } from './portadas.js'

const cal=0xfff0e2,marco=0xe5d5c5,piedra=0xb9a797,verde=0xe6f1db,ceramica=0xaac0c3
const hierro=0x303038,vidrio=0x455665,azul=0x263552,oro=0xc0914a
const lados=[-1,1]

function verja(m,x,y,z,w,h,detalle){
  paño(m,x,y,z,w,h,0x292a30,M.glass)
  if(!detalle)return
  paño(m,x,y,z+.055,w,h,hierro,M.rail,[0,0,w,1])
  for(const s of [-1,0,1])paño(m,x,y+s*h*.364,z+.083,w,.053,hierro,M.metal)
}

export function colegioLateral(m,{w,base,low},h,detalle,color){
  m.box(0,h-.291,.058,w,.266,.282,cal,M.marble)
  paño(m,0,(low+1.132)/2,.023,w,1.132-low,0xaa9886,M.ashlar)
  if(w<2.8)return
  const n=Math.max(1,Math.floor(w/3.78)),filas=Math.max(1,Math.round((h-base)/3.83))
  const paso=(h-base-.462)/filas
  for(let i=0;i<filas;i++){
    const y=base+i*paso
    if(i)m.box(0,y,.067,w,.145,.263,tint(color,1.06),M.plaster)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      ventana(m,x,y+.55*paso,.043,Math.min(w/n*.636,3.01),Math.min(2.269,paso*.621),
        0x7d6757,vidrio,detalle && w<25,2,true)
    }
  }
}

function calado(m,x,y,w,detalle){
  const central=w>3.1,n=central?5:3,paso=(w-.137)/n,r=paso*.422,z=.534
  m.box(x,y-.04,.236,w+.23,.193,.689,piedra,M.marble)
  m.box(x,y-.153,.224,w+.179,.07,.633,marco,M.marble)
  m.box(x,y+.883,.475,w+.124,.099,.21,cal,M.marble)
  m.box(x,y+.81,.479,w+.042,.057,.159,marco,M.marble)
  for(const s of lados)m.box(x+s*w/2,y+.46,.418,.137,.871,.346,marco,M.marble)
  for(let j=0;j<n;j++){
    const u=x+paso*(j-(n-1)/2)
    if(detalle){
      const p=(a,d,v=z)=>[u+Math.cos(a)*d,y+.436+Math.sin(a)*d,v]
      for(let i=0;i<16;i++){
        const a=i*TAU/16,b=(i+1)*TAU/16
        m.quad(p(a,r),p(b,r),p(b,r-.064),p(a,r-.064),marco,M.marble,undefined,[0,0,1])
        m.quad(p(a,r-.064),p(b,r-.064),p(b,r-.064,.45),p(a,r-.064,.45),piedra,M.marble)
      }
      for(let k=0;k<4;k++){
        const a=(k+.5)*TAU/4
        if(k<2)m.quad(p(a-.109,r-.032),p(a+.109,r-.032),p(a+Math.PI-.109,r-.032),p(a+Math.PI+.109,r-.032),cal,M.marble)
        const b=a+TAU/8
        m.tri(p(b-.26,r-.053),p(b+.26,r-.053),p(b,r*.31),marco,M.marble,[0,0,1])
        if(j && k<2){
          const s=k===0?-1:1,ex=u-.5*paso,ey=y+.436+s*.358
          for(const d of lados)m.quad([ex,ey,z],[ex+d*.046,ey,z],[ex+d*.222,ey-s*.191,z],
            [ex+d*.191,ey-s*.228,z],marco,M.marble,undefined,[0,0,1])
        }
      }
      if(central && j===2)oculo(m,u,y+.436,z+.02,.169,piedra,cal,detalle)
      else m.quad(p(0,.086,.557),p(TAU/4,.086,.557),p(TAU/2,.086,.557),p(-TAU/4,.086,.557),piedra,M.marble)
    }else m.box(u,y+.451,z,.086,.851,.101,marco,M.marble)
    if(central)m.box(u,y-.257,.26,.223,.207,.416,piedra,M.marble)
  }
}

// Panel de azulejos sobre el balcón principal. Cielo, nubes y figuras
// enmarcados por dos cenefas y una retícula de juntas.
function azulejos(m,detalle){
  paño(m,0,10.393,.114,2.185,2.652,marco,M.marble)
  paño(m,0,10.393,.143,1.936,2.489,azul)
  paño(m,0,10.393,.159,1.814,2.385,0xedd28d)
  paño(m,0,10.391,.182,1.688,2.269,0x9abcce)
  if(!detalle)return
  for(const s of lados){
    for(let i=0;i<16;i++)paño(m,.88*s,9.298+i*.147,.19,.026,.057,azul)
    m.ellipsoid(s*.385,11.19,.194,.438,.201,.014,cal,M.plain,9,4)
    for(let i=0;i<3;i++)
      m.ellipsoid(s*(.29+i*.163),11.086-.087*i,.197,.228,.129,.017,cal,M.plain,7,3)
    m.box(s*.358,9.256,.246,.129,.072,.126,piedra,M.metal)
  }
  paño(m,0,9.657,.202,1.685,.781,0xe5cf96)
  m.tri([-.832,9.866,.21],[.84,10.04,.21],[-.832,10.371,.21],0x758989)
  for(const [x,y,h,c] of [[-.436,10.741,.348,0x4877a6],[-.3,9.693,.342,0xd4a74b],[.613,9.728,.484,0x487395],
    [.086,9.775,.675,0x41444b],[-.558,9.627,.394,0xdad7cb],[.391,9.625,.394,0xb5734d]]){
    const r=h*.337
    m.quad([x-r,y,.216],[x+r,y,.216],[x+r*.586,y+h,.216],[x-r*.587,y+h,.216],c)
    m.ellipsoid(x,y+h,.225,.068,.084,.013,0xe4b37b,M.plaster,7,4)
    m.tri([x,y+h*.848,.231],[x-r*1.72,y+h*.977,.232],[x,y+h*.603,.231],c)
  }
  m.tri([0,10.38,.242],[-.252,10.563,.242],[0,10.243,.242],0x41444b)
  for(let i=-5;i<=5;i++){
    paño(m,.16*i,10.391,.262,.007,2.269,0xa6a59f)
    paño(m,0,10.391+i*.199,.262,1.684,.007,0xa6a59f)
  }
}

export function lateralSalle(m,l,h,detalle,color){
  if(l.i!==1 || Math.abs(l.w-9.934)>.16)return colegioLateral(m,l,h,detalle,color)
  // Testero junto al portón. El despiece de la esquina continúa el
  // de las pilastras del colegio y los huecos se retiran hacia el patio.
  const {w,low}=l
  paño(m,0,(low+1.05)/2,.026,w,1.05-low,0x597847)
  m.box(0,h-.291,.058,w,.266,.282,cal,M.marble)
  for(let i=0;i<16;i++){
    const ancho=i%2?.59:.398
    m.box((ancho-w)*.5,.248+i*.735,.082,ancho,.726,.168,marco,M.marble)
  }
  for(const x of [1.046,3.719]){
    for(const y of [2.4,6.83])ventana(m,x,y,.048,1.304,2.117,marco,vidrio,detalle,2,true)
    if(detalle)verja(m,x,2.405,.206,1.168,1.919,true)
  }
  if(detalle){
    m.post(-.414,low,.114,h-low-.354,.066,0x817d6a,M.metal,7)
    for(let i=1;i<6;i++)m.post(-.414,i*1.94,.114,.048,.083,hierro,M.metal,7)
  }
}

export function laSalle(m,w,detalle){
  const n=w>30?11:5,d=w/n
  paño(m,0,2.213,.031,w,5.441,ceramica,M.diamond,[0,0,w*3.12,17])
  paño(m,0,.074,.046,w,1.119,0xb2aba9,M.marble,[0,0,w/2,.67])
  paño(m,0,8.562,.028,w,7.368,verde)
  for(const [y,h,r] of [[.644,.087,.245],[4.863,.206,.206],[11.897,.226,.398],[12.184,.198,.619]])
    m.box(0,y,.059,w+.11,h,r,marco,M.marble)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*d,central=!x
    const a=central?1.621:1.482
    ventana(m,x,6.826,.086,a,2.776,0x66544c,vidrio,detalle,2,true)
    for(const s of lados){
      m.box(x+s*(a*.5+.115),6.842,.135,.171,3.041,.18,marco,M.marble)
      if(detalle)m.box(x+s*(a*.5+.115),8.163,.169,.265,.182,.258,piedra,M.marble)
    }
    m.box(x,8.299,.145,a+.477,.156,.23,marco,M.marble)
    m.box(x,8.265,.193,.224,.332,.242,cal,M.marble)
    calado(m,x,5.337,central?3.9:2.33,detalle)
    if(detalle){
      for(const s of lados){
        const p=x+s*(a*.5+.114)
        m.box(p,8.338,.186,.412,.153,.187,marco,M.marble)
        m.tri([x,11.803,.128],[x,11.584,.128],[x+s*.298,11.69,.128],marco,M.marble,[0,0,1])
      }
      oculo(m,x,11.694,.138,.074,marco,piedra,false)
    }
    if(central)continue
    oculo(m,x,10.364,.086,.549,marco,vidrio,detalle)
    m.box(x,10.357,.161,1.124,.069,.077,hierro,M.metal)
    m.box(x,8.994,.053,d+.03,.128,.173,marco,M.marble)
    const ancho=1.46
    paño(m,x,2.349,.068,1.81,2.512,marco)
    verja(m,x,2.329,.117,ancho,2.351,detalle)
    oculo(m,x,3.581,.09,.714,marco,cal,detalle,true)
    m.box(x,1.084,.156,1.973,.141,.403,cal,M.marble)
    for(const s of lados){
      m.box(x+s*.823,3.607,.13,.359,.127,.319,marco,M.marble)
      if(detalle)m.box(x+s*.617,.886,.085,.202,.324,.265,piedra)
    }
  }
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*(w-.32)/n
    if(Math.abs(x)<d*.61)continue
    for(const y of [.681,4.955]){
      m.box(x,y+1.959,.091,.198,3.984,.232,marco,M.marble)
      m.box(x,y+3.897,.141,.474,.136,.257,marco,M.marble)
      if(detalle)for(const s of lados)oculo(m,x+s*.132,y+3.764,.144,.082,marco,piedra,false)
    }
  }
  for(const s of lados){
    m.box(s*1.318,6.956,.131,.194,3.217,.19,marco,M.marble)
    if(detalle)for(const d of lados)oculo(m,s*1.318+d*.141,8.509,.196,.084,marco,piedra,false)
  }
  m.box(0,8.751,.127,3.449,.246,.497,piedra,M.marble)
  m.box(0,8.887,.177,3.565,.083,.446,marco,M.marble)
  if(detalle)for(let i=-4;i<=4;i++)m.box(i*.351,4.876,.252,.148,.22,.33,marco,M.marble)
  azulejos(m,detalle)
  // Portada de piedra en relieve y placa de letras azules con sombra ocre.
  paño(m,0,1.694,.109,2.885,3.773,0x63544a)
  paño(m,0,1.647,.151,2.481,3.669,0x25231f,M.glass)
  if(detalle){
    for(let i=-2;i<=2;i++)m.box(i*.486,1.572,.219,.073,3.238,.092,hierro,M.metal)
    for(const y of [.473,2.655,2.926])m.box(0,y,.214,2.48,.087,.083,hierro,M.metal)
    m.box(0,.01,.218,2.731,.177,.577,piedra,M.marble)
  }
  for(const s of lados){
    const x=1.589*s
    m.box(x,2.29,.168,.417,5.049,.463,marco,M.marble)
    for(const y of [.312,3.612,4.492,4.844])m.box(x,y,.191,.615,.186,.552,cal,M.marble)
    if(detalle)for(const [y,h] of [[1.94,2.683],[4.071,.529]]){
      paño(m,x,y,.414,.335,h,piedra)
      paño(m,x,y,.427,.235,h-.109,cal)
    }
  }
  m.box(0,4.029,.184,2.843,.876,.367,marco,M.marble)
  paño(m,0,4.026,.383,2.733,.735,azul)
  paño(m,0,4.026,.389,2.679,.679,0xfffcf2,M.marble)
  if(detalle){
    for(let i=-4;i<=4;i++)paño(m,.268*i,4.026,.396,.008,.68,0xd2c7b7)
    paño(m,0,4.026,.396,2.679,.009,0xd2c7b7)
    m.box(0,3.517,.227,2.648,.098,.28,marco,M.marble)
  }
  letters(m,'LA SALLE',[.034,3.995,.405],[1,0],2.492,.671,oro)
  letters(m,'LA SALLE',[0,4.031,.422],[1,0],2.492,.671,azul)
}

function sello(m,detalle){
  const y=3.651
  if(detalle)for(let i=0;i<36;i++){
    const a=TAU*i/36
    const p=(a,r,z)=>[r*Math.sin(a),y+r*Math.cos(a),z]
    const alto=.308-.044*(i%3)
    m.quad(p(a-.079,.146,.182),p(a+.079,.146,.182),p(a+.068,alto,.197),
      p(a-.071,alto,.251),i%2?0xa29381:0x665d54,M.metal)
  }
  oculo(m,0,y,.139,.149,0x817363,0x514b44,detalle)
  letters(m,'IHS',[0,y,.264],[1,0],.389,.283,0xe2ddd1)
}

function accesoStella(m,detalle){
  // Carpintería en dos planos. Reja de la hoja izquierda, puerta de
  // cristal y ventanillo sobre la hoja derecha.
  paño(m,0,1.14,.086,2.669,2.92,0xb39c89)
  paño(m,0,1.127,.106,2.577,2.86,hierro)
  paño(m,0,1.177,.122,2.431,2.503,0x59818c,M.window)
  if(!detalle)return
  paño(m,.348,1.008,.135,.861,2.052,0x324855,M.window)
  for(const x of [-.833,.833])paño(m,x,1.213,.162,.043,2.401,0x566565,M.metal)
  for(const x of [-1.208,-.641,-.027,.861,1.211])m.box(x,1.223,.166,.057,2.517,.104,hierro,M.metal)
  paño(m,0,2.034,.201,2.429,.054,hierro,M.metal)
  for(let i=0;i<10;i++)paño(m,-1.132+i*.11,1.112,.21,.019,2.313-i%2*.14,hierro,M.metal)
  for(const y of [.42,.507,1.27,1.354,2.049,2.152])
    paño(m,-.618,y,.222,1.197,.024,hierro,M.metal)
  m.box(.689,1.115,.234,.039,.461,.075,0xb2aca3,M.chrome)
  m.box(0,.012,.118,2.736,.286,.462,0xa59486,M.marble)
  m.box(1.524,2.371,.103,.213,.174,.059,0x333632,M.metal)
  letters(m,'22',[1.524,2.37,.146],[1,0],.195,.172,cal)
  m.box(1.651,2.023,.103,.389,.232,.069,0xbba073,M.metal)
  letters(m,'CENTRO',[1.65,2.058,.151],[1,0],.273,.069,hierro)
  letters(m,'BILINGÜE',[1.65,1.988,.151],[1,0],.35,.067,hierro)
  m.box(-1.731,2.069,.106,.424,.282,.076,cal,M.marble)
  m.tri([-1.943,1.928,.15],[-1.943,2.028,.15],[-1.684,1.928,.15],azul)
  m.tri([-1.813,1.928,.153],[-1.519,1.928,.153],[-1.519,2.033,.153],0x773d43)
  letters(m,'STELLA MARIS',[-1.728,2.12,.154],[1,0],.37,.076,azul)
}

function aulasStella(m,w,detalle,cota,n,entrada=false){
  const d=w/n,arena=0xe6d4c2,gris=0xa59486,cable=0x706159
  paño(m,0,4.63,.022,w,11.629,0xe6cdbe)
  for(const y of [4.71,7.469,10.264])m.box(0,y,.05,w,.116,.173,arena,M.marble)
  for(const y of [1.357,2.581,3.651])paño(m,0,y,.049,w,.023,0xc0a895)
  if(detalle){
    for(let i=0;i<4;i++){
      const y=4.582-i*.043
      m.tube([-w/2,y,.119],[w/2,y-.044,.119],.014,.014,cable,M.metal,4)
    }
  }
  if(entrada && detalle){
    for(let i=-2;i<=2;i++)paño(m,i*1.286,2.44,.061,.019,4.568,0xc0a895)
    for(const s of lados)m.box(2.484+s*.023,3.589,.095,.019,1.913,.042,cable,M.metal)
    m.box(2.639,3.453,.133,.178,.27,.198,0x783c50,M.metal)
    letters(m,'FUEGO',[2.639,3.509,.238],[1,0],.164,.061,cal)
    const p=t=>[1.54+.528*t,4.464-.451*t*(1-t),.12]
    for(let i=0;i<6;i++)m.tube(p(i/6),p((i+1)/6),.013,.013,cable,M.metal,4,false)
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*d,ancho=d*(n===3?.573:.778)
    for(const y of [6.104,8.86]){
      ventana(m,x,y,.053,ancho,1.942,0xf5ebdf,0x738a98,detalle,n===3?2:3)
      if(detalle){
        paño(m,x,y,.178,ancho,1.868,0xcac9c4,M.rail,[0,0,ancho*3,1])
        if((i+(y>7?1:0))%4===0)paño(m,x,y+.642,.187,ancho-.024,.597,0xccbdb0,M.shutter,[0,0,2,9])
      }
    }
    if(entrada && !x)continue
    const h=cota(x)+.722
    paño(m,x,h/2-.581,.072,d,h+1.163,gris,M.ashlar,[0,0,d*.66,.876])
    m.box(x,h,.076,d,.087,.159,arena,M.marble)
    verja(m,x,(h+2.661)/2,.081,ancho,2.515-h,detalle)
    if(detalle){
      if(Math.abs(x)>1.25*d)paño(m,x-Math.sign(x)*d*.5,2.52,.076,.024,4.345,0xc0a895)
      for(const j of [-1,0,1])paño(m,x+ancho*j*.246,(h+2.652)/2,.189,.046,2.515-h,hierro,M.metal)
    }
  }
}

export function anexoStella(m,w,detalle,cota){
  aulasStella(m,w,detalle,cota,Math.round(w/3.67))
  for(const s of [-1,1]){
    const x=s*(w/2-.133)
    m.box(x,4.637,-.125,.73,11.538,.721,marco,M.plaster)
    if(detalle)m.tube([x,-.229,.321],[x,10.369,.321],.072,.081,0x907966,M.metal,6)
  }
}

// Tres huecos por planta en las torres que enmarcan el frente de la
// Rambla. La última fila termina en arcos bajo el vuelo del tejado.
export function torreStella(m,w,detalle,cota){
  aulasStella(m,w,detalle,cota,3)
  const arena=0xebd2be
  paño(m,0,11.92,.025,w,3.019,arena)
  for(const j of [-1,0,1]){
    const x=w*j/3
    ventana(m,x,11.541,.061,1.467,1.364,marco,vidrio,detalle,2)
    oculo(m,x,12.137,.135,.591,marco,vidrio,detalle,true)
    if(detalle)for(const a of [-1,0,1]){
      const t=a*.878
      m.tube([x,12.137,.147],[x+.591*Math.sin(t),12.137+.591*Math.cos(t),.147],.028,.028,marco,M.metal,4)
    }
  }
  for(const s of lados){
    m.box(s*w/2,4.763,-.415,1.074,11.486,1.171,arena,M.plaster)
    m.box(s*w/2,10.447,-.415,1.183,.216,1.318,marco,M.marble)
  }
  m.box(0,13.119,.053,w+.127,.192,.337,marco,M.marble)
}

export function jesuitinas(m,w,detalle,cota){
  aulasStella(m,w,detalle,cota,w>25?11:5,true)
  accesoStella(m,detalle)
  sello(m,detalle)
  for(const [texto,y,ancho] of [['COLEGIO STELLA MARIS',3.13,3.179],['HIJAS DE JESÚS',2.803,2.31]]){
    if(detalle)letters(m,texto,[.018,y-.033,.097],[1,0],ancho,.316,0x9f8275)
    letters(m,texto,[0,y,.161],[1,0],ancho,.316,0x51463c)
  }
}
