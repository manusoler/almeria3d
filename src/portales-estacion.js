import { maquina } from './alzados-escorpio.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cruzFarmacia } from './tiendas.js'
import { hablame, retornoClinica, vitaldent } from './vitaldent.js'

const piedra=0xcebfb2,cal=0xf5ebdf,gris=0xa9a59e,marco=0x4a4240,vidrio=0x586776
const avenida=9,chaflan=10,lateral=11

// Los portales de la Estación tienen una puerta doble con paños fijos
// laterales y un montante acristalado. El del 2 sirve al entresuelo.
function portal(m,t,w,h,detalle){
  const principal=t.number==='2',color=principal?0xe9ddd1:piedra,ancho=w-.718
  const dintel=h-.329
  paño(m,0,h/2-.224,.019,w,h+.458,color,M.marble)
  paño(m,0,dintel/2,.046,ancho,dintel,0x263336,M.window)
  for(const s of [-1,1]){
    m.box(s*(w-.327)/2,h/2,.133,.328,h+.066,.305,color,M.marble)
    m.box(s*(ancho/2-.046),dintel/2,.113,.083,dintel,.168,gris,M.metal)
    if(detalle)m.box(s*.103,1.173,.137,.034,.624,.143,0xcfb57d,M.chrome)
  }
  m.box(0,h-.136,.141,w,.388,.312,color,M.marble)
  m.box(0,2.218,.108,ancho,.087,.076,gris,M.metal)
  m.box(0,.162,.148,ancho,.107,.232,gris,M.marble)
  for(const s of [-1,0,1])paño(m,s*ancho*.278,dintel/2,.135,.062,dintel,gris,M.metal)
  const u=w/2-.162
  paño(m,u,2.144,.299,.248,.197,marco,M.metal)
  letters(m,t.number,[u,2.148,.316],[1,0],.18,.207,cal)
  if(detalle){
    paño(m,u,1.361,.298,.168,.469,0x6a6561,M.chrome)
    for(let i=0;i<6;i++)paño(m,u,1.23+i*.047,.312,.107,.013,cal)
    if(principal){
      paño(m,-u,1.539,.298,.274,.359,0x22457b,M.metal)
      letters(m,'H',[-u,1.556,.319],[1,0],.229,.238,cal)
    }
  }
  return true
}

function phonika(m,t,w,h,detalle){
  const carbon=0x202126,blanco=0xfffefa,nivel=h-.734
  paño(m,0,h/2-.225,.041,w,h+.45,carbon,M.metal)
  paño(m,0,nivel/2,.082,w-.178,nivel,0xefeee7,M.services,[.117,.753,.736,.994])
  m.box(0,h-.358,.166,w,.729,.349,blanco,M.metal)
  letters(m,'Phonika',[0,h-.351,.359],[1,0],w-.209,.716,carbon)
  for(const x of [-w*.433,w*.039,w*.416])m.box(x,nivel/2,.108,.074,nivel,.108,carbon,M.metal)
  if(detalle){
    paño(m,w*.265,2.046,.164,.541,.205,0x382469)
    letters(m,'finetwork',[w*.265,2.053,.183],[1,0],.485,.098,cal)
    m.box(w*.092,1.127,.182,.047,.605,.08,gris,M.chrome)
    m.box(-w*.208,.541,.119,.413*w,.914,.155,carbon,M.metal)
    m.box(-w*.208,1.016,.136,.421*w,.068,.201,0xfab82c,M.metal)
    for(let i=0;i<4;i++){
      const x=-w*.335+i*.285
      m.box(x,1.166,.177,.125,.211,.034,carbon,M.metal)
      paño(m,x,1.168,.197,.107,.177,i%2?0x587abc:0x5ca7ac,M.light)
    }
    paño(m,-w*.208,1.82,.122,.393*w,.48,carbon,M.metal)
    letters(m,'Servicio técnico',[-w*.208,1.853,.144],[1,0],.348*w,.148,blanco)
    paño(m,-w*.208,1.653,.144,.358*w,.025,0xfab82c)
  }
  return true
}

// Mostrador de comida para llevar junto al portal del 2.
function comidas(m,t,w,h,detalle){
  const rojo=0x9f3130,crema=0xede4d6,alto=h-.693
  paño(m,0,h/2-.229,.039,w,h+.458,rojo,M.metal)
  paño(m,0,alto*.5,.062,w-.209,alto,crema,M.grocers,[.514,.263,.983,.47])
  m.box(0,h-.351,.127,w,.693,.276,crema,M.metal)
  letters(m,t.title,[0,h-.243,.277],[1,0],w-.258,.351,rojo)
  letters(m,'Comida para llevar',[0,h-.495,.277],[1,0],w-.476,.206,marco)
  const x=-.613,d=w-1.42
  m.box(x,.249,.106,d,.633,.128,rojo,M.metal)
  for(const u of [-w*.5+.068,x,x+d*.5,w*.5-.068])m.box(u,alto*.5,.125,.089,alto,.152,crema,M.metal)
  if(detalle){
    m.box(w*.5-1.069,1.116,.199,.051,.502,.087,gris,M.chrome)
    m.box(x,1.081,.088,d-.145,.053,.058,gris,M.chrome)
    m.box(x+.695,1.754,.132,.873,1.134,.043,0x76513b,M.iroko)
    paño(m,x+.695,1.754,.163,.801,1.053,0x273333)
    letters(m,'Menú',[x+.695,2.073,.172],[1,0],.612,.229,crema)
    for(const [j,nombre] of ['Gachas','Guisillo','Pollo asado'].entries())
      letters(m,nombre,[x+.695,1.876-j*.165,.172],[1,0],.687,.131,crema)
  }
  return true
}

function farmacia(m,t,w,h,detalle){
  const y=h-.666,verde=0x109c71
  paño(m,0,h/2-.262,.033,w,h+.524,marco,M.marble)
  m.box(0,h-.334,.106,w,.675,.267,0x615e5d,M.metal)
  letters(m,'Farmacia',[w*.197,h-.302,.261],[1,0],3.64,.657,cal,null,M.backlit)
  paño(m,w*.197,h-.522,.262,3.349,.027,cal,M.metal)
  cruzFarmacia(m,w*.5-.313,h-.306)
  const d=(w-.662)/2
  for(const s of [-1,1]){
    const x=(d+.46)*s/2
    const recorte=s<0?[.009,.014,.512,.227]:[.176,.006,.966,.241]
    paño(m,x,(y+.162)/2,.057,d-.094,y-.162,0xeee9dd,M.services,recorte)
    for(const k of [-1,1])m.box(x+k*d*.499,y*.5,.087,.093,y,.145,gris,M.metal)
    m.box(x,.111,.113,d,.239,.233,gris,M.marble)
    if(s<0){
      paño(m,x-d*.337,y*.5,.168,d*.314,y,gris,M.shutter,[0,0,d*.314,y])
      paño(m,x+d*.141,.456,.144,d*.637,.567,0x47835e,M.metal)
    }else{
      m.box(x,2.273,.139,d*.285,.169,.149,marco,M.metal)
      m.box(x,2.131,.172,.143,.086,.073,0x232e2e,M.metal)
    }
    if(!detalle)continue
    for(const k of [-1,0,1])paño(m,x+k*d/4,y/2,.122,.069,y,gris,M.metal)
    paño(m,x,1.156,.136,d,.159,0xe9ecde,M.glass)
    paño(m,x,1.012,.151,d,.057,verde,M.metal)
    for(let i=0;i<3;i++){
      const u=x+d*(i-1)/3
      paño(m,u,1.16,.154,.152,.036,verde)
      paño(m,u,1.16,.155,.037,.148,verde)
    }
    if(s<0){
      for(let j=0;j<2;j++){
        const cota=1.382+j*.401
        paño(m,x+d*.139,cota,.099,d*.579,.054,cal,M.metal)
        for(let i=0;i<14;i++){
          const u=x+d*(.139+(i-6.5)*.041),a=.174+.031*((2*i+j)%5)
          paño(m,u,cota+a*.5+.025,.095,.134,a,cal,M.marble)
          paño(m,u,cota+a*.5+.017,.104,.131,a*.31,[verde,0x8097b9,0xc28b74][(j+Math.floor(i/4))%3])
        }
      }
    }else for(const k of [-1,1])m.box(x+k*d*.124,1.188,.141,.064,2.125,.079,gris,M.metal)
  }
  m.box(0,y*.5,.153,.379,y+.093,.441,piedra,M.marble)
  return true
}

// Permanece la inscripción de la antigua sede sobre el toldo del café.
function portocarrero(m,t,w,h,detalle){
  const tabla=0x49332b,oro=0xe6c699,lona=0x9d694d,alto=h-.539
  paño(m,0,h/2-.254,.033,w,h+.508,tabla,M.iroko)
  m.box(0,h-.26,.124,w,.51,.288,0x362b26,M.iroko)
  letters(m,'Automóvil Club Almería',[0,h-.269,.289],[1,0],w-.427,.338,oro)
  for(let i=-1;i<=1;i++){
    const x=i*w*.316,d=w*.261
    paño(m,x,alto/2-.148,.047,d+.205,alto+.295,0xc39872,M.brick,[0,0,.91,.89])
    paño(m,x,alto/2,.069,d,alto,tabla,M.iroko)
    const u=.331+i*.273
    paño(m,x,alto*.591,.104,d-.186,alto*.626,0xb5a090,M.grocers,[u,.026,u+.243,.182])
    if(detalle){
      for(const s of [-1,1])paño(m,x+s*(d-.145)*.163,alto*.59,.121,.043,alto*.633,tabla)
      paño(m,x,alto*.721,.127,d-.175,.056,tabla)
      if(!i)m.box(x+.518,1.131,.179,.046,.314,.117,oro,M.chrome)
    }
  }
  const izq=-w*.5+.17,der=-izq
  m.quad([izq,alto,.248],[izq,alto-.24,1.216],[der,alto-.24,1.216],[der,alto,.248],lona,M.cloth)
  paño(m,0,alto-.346,1.216,w-.334,.233,lona,M.cloth)
  letters(m,'Portocarrero',[0,alto-.343,1.227],[1,0],2.273,.231,cal)
  if(detalle){
    m.box(izq,alto+.224,.679,.069,.061,1.186,tabla,M.metal)
    m.tube([izq-.078,alto-.215,1.085],[izq+.078,alto-.215,1.085],.392,.392,0x251d1c,M.metal,16)
    for(const s of [-1,1])letters(m,'Guinness',[izq+s*.091,alto-.225,1.085],[0,-s],.631,.139,oro)
  }
  return true
}

function entresuelo({m,w,nivel,top,detalle},inicio,fin,n){
  const y=(nivel+top)*.5+.207,d=(fin-inicio)/n,h=top-nivel-1.11
  for(let j=0;j<n;j++){
    const x=inicio-w/2+(j+.5)*d
    paño(m,x,y,.041,d-.425,h+.084,marco,M.metal)
    paño(m,x,y,.064,d-.533,h,vidrio,M.window)
    if(!detalle)continue
    for(const k of [-1,0,1])paño(m,x+k*(d-.501)/4,y,.101,.063,h,gris,M.metal)
    if(j%3!==0)paño(m,x,y+h*.147,.133,d-.52,h*.734,cal,M.shutter)
    else m.box(x,y+h/2+.143,.162,d-.265,.132,.344,gris,M.metal)
  }
}

function bajos(datos){
  const {m,i,w,nivel,top,y,cota,detalle}=datos
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble)
  if(i===chaflan)hablame(datos)
  else if(i===avenida){
    entresuelo(datos,0,w-7.733,5)
    hablame(datos,7.733,true)
  }else{
    hablame(datos,3.493)
    entresuelo(datos,3.493,w,6)
    if(detalle)maquina(m,7.079-w*.5,nivel+.318)
    const d=datos.filas[0].l,x=(d-w)*.5
    retornoClinica(m,x,cota(x),d,nivel,detalle)
    // El vado ocupa el extremo sur de esta pared. La pendiente se
    // absorbe en los zócalos de los dos paños a ambos lados.
    for(const [a,b] of [[16.46,21.851],[22.182,w-.163]]){
      const u=(a+b-w)*.5,base=cota(u)-.117
      paño(m,u,(base+nivel)*.5,.047,b-a,nivel-base,marco,M.metal)
      paño(m,u,(base+nivel)*.5-.148,.077,b-a-.16,nivel-base-.547,gris,M.shutter,[0,0,b-a,3.6])
    }
  }
  m.box(0,top-.068,.154,w+.143,.142,.365,gris,M.marble)
}

export function portalesEstacion(city,b,farm,chester,alacena){
  const calle='Avenida de la Estación',rambla='Avenida Federico García Lorca'
  const {w,yaw}=frente(contorno(b),chaflan)
  colocar(farm,b,avenida,5.148,19.614)
  Object.assign(farm,{number:'4',modelo:farmacia,aliases:'Farmacia Estefanía García Miranda'})
  colocar(alacena,b,avenida,23.267,27.602)
  alacena.modelo=comidas
  b.facades.set(avenida,[farm,alacena])
  colocar(chester,b,chaflan,3.527,w)
  Object.assign(chester,{title:'Vitaldent',aliases:'Chester Café Clínica Dental Vitaldent Almería Paseo',
    kind:'clinic',modelo:vitaldent})
  b.facades.set(chaflan,[chester])
  alta(city,b,avenida,1.534,4.889,'door','','4',portal,calle)
  const dos=alta(city,b,avenida,19.778,23.161,'door','','2',portal,calle)
  dos.aliases='Centro Interdisciplinar Háblame'
  // Desde el ensanche se leen los dos rótulos del chaflán a la vez.
  // En la avenida, mantener la cámara por delante de los coches y del ficus.
  const giro=frente(contorno(b),avenida).yaw
  for(const [t,a,u,d,k,pitch] of [[chester,yaw,1.58,5.937,-1.092,-.088],
    [dos,giro,2.733,2.112,0,-.116],[farm,giro,2.158,1.974,1.415,-.071]]){
    const access=offset(t.wall,u,d,a)
    const coche=city.net.nearest(...access,{drive:true,radius:18,filter:e=>e.road.name===calle})
    if(coche)t.arrival={access,face:offset(t.wall,k,.147,a),carAccess:[coche.x,coche.z],pitch}
  }
  alta(city,b,chaflan,.039,3.513,'store','Phonika','2',phonika,calle)
  const cafe=alta(city,b,lateral,7.651,13.139,'cafe','Cafetería Portocarrero','42',portocarrero,rambla)
  cafe.aliases='Automóvil Club Almería'
  alta(city,b,lateral,13.274,16.341,'door','','42',portal,rambla)
  b.frentesCentro=[]
  b.dintelesCentro=[]
  for(const i of [avenida,chaflan,lateral]){
    b.frentesCentro[i]=bajos
    b.dintelesCentro[i]=city.land.base(b.cx,b.cz)+b.height-2.256
  }
}
