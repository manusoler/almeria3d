import { aticosGoya, edificioGoya, portalGoya, vitrinaGoya } from './edificio-goya.js'
import { prism } from './facade.js'
import { sobreZocalo } from './fincas.js'
import { canaima, joyeriaLeon, kutxabank, portalPaseo, rasante } from './goya-locales.js'
import { contorno, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { casaDruni, druni } from './paseo-22.js'

const hueso=0xefe6d9,bronce=0x473e36,verde=0x42736c,laton=0xd4bb84,rosa=0xc89e90

// Los laterales de la torre de oficinas quedan vistos por encima
// de la casa antigua y de los forjados en obras de San Francisco.
function medianera({m,w,y,top}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe6d7c6,M.plaster,[0,0,w/4,(top-y)/4])
}

function bajos({m,w,y,nivel,filas},color){
  let l=0
  for(const t of filas){
    if(t.l>l)paño(m,(l+t.l-w)/2,(y+nivel)/2,0,t.l-l,nivel-y,color,M.marble)
    l=t.r
  }
  paño(m,l/2,(y+nivel)/2,0,w-l,nivel-y,color,M.marble)
}

// El hueco corrido del 20 se parte en dos al llegar al pliegue verde.
// La primera franja es una rejilla, la última vuelve a ser continua.
function oficinas(datos){
  const {m,w,nivel,top,detalle}=datos
  bajos(datos,hueso)
  const h=(top-nivel)/10,l=.304-w/2,r=-l
  paño(m,0,(nivel+top)/2,0,w,top-nivel,0x94897f,M.marble,[0,0,w/4,7])
  for(const s of [-1,1])m.box(s*(w/2-.155),(nivel+top)/2,.364,.326,top-nivel,.776,hueso,M.marble)
  m.box(0,nivel+.697,.361,w-.601,1.399,.711,hueso,M.marble)
  const inicio=nivel+h+1.462
  // La crujía gira hacia dentro. El lado corto lleva el revestimiento
  // verde y el largo deja ver el retorno oscuro de las ventanas.
  for(let j=0;j<8;j++){
    const y=inicio+j*h
    for(const s of [-1,1])m.at(pose(3.018+s*.464,y,.397,s*.617),()=>{
      paño(m,0,.531,0,1.152,1.077,0x443832,M.window)
      paño(m,0,(h+1.033)/2,.011,1.154,h-1.026,s<0?0x9c897a:verde,M.metal)
      if(detalle)m.box(0,1.038,.017,1.174,.083,.167,bronce,M.metal)
    })
    m.tri([2.064,y+1.039,.719],[3.971,y+1.039,.719],[3.018,y+1.039,.042],0x74675c,M.marble,[0,-1,0])
  }
  for(let j=0;j<10;j++){
    const y=nivel+j*h,d=j===9?1.465:1.04
    const centro=y+1.462+d/2
    const bandas=j===0||j===9?[[l,r,12]]:[[l,2.104,6],[3.937,r,2]]
    for(const [a,b,n] of bandas){
      const x=(a+b)/2,w=b-a
      paño(m,x,centro,.124,w,d+.514,bronce,M.metal)
      paño(m,x,centro,.162,w-.066,d+.112,j?0x596468:0x282826,j?M.window:M.metal)
      if(detalle){
        for(let i=0;i<n;i++){
          const u=a+(i+.5)*w/n
          if(i)paño(m,u-w/(n*2),centro,.205,.083,d+.184,bronce,M.metal)
          if(j && (j*5+i)%7<2){
            const persiana=(j+i)%2?.407:.682
            paño(m,u,centro+(d-persiana)/2,.192,w/n-.083,persiana,0xac9f87,M.shutter,[0,0,w/n,persiana])
          }
        }
        if(!j)for(let k=-4;k<=4;k++)paño(m,0,centro+.114*k,.193,w,.046,0x908679,M.metal)
      }
      m.box(x,centro-d/2-.052,.398,w,.106,.763,0xbaa995,M.marble)
      if(j===9)continue
      const fondo=centro+d/2,alto=h-d
      m.box(x,fondo+alto/2,.351,w,alto,.714,hueso,M.marble)
      if(detalle){
        const n=Math.ceil(w/1.316)
        for(let k=1;k<n;k++)paño(m,a+w*k/n,fondo+alto/2,.715,.013,alto,0xbfb5aa)
        paño(m,x,fondo+alto/2,.719,w,.017,0xccc1b4)
      }
    }
  }
  m.box(0,top-.272,.343,w,.553,.763,hueso,M.marble)
  m.box(0,nivel+.011,.733,w,.148,1.478,hueso,M.plaster)
  if(detalle)for(let j=-2;j<=2;j++)m.box(j*2.236,nivel-.081,.945,.257,.053,.161,hueso,M.light)
}

function balaustres(m,x,y,z,w,alto,detalle){
  paño(m,x,y+alto/2,z,w,alto,laton,M.rail,[0,0,w*1.127,1])
  m.box(x,y+alto,z,w,.071,.087,laton,M.metal)
  paño(m,x,y+.254,z-.024,w,.508,0xc3a77c,M.metal)
  if(detalle){
    const n=Math.ceil(w/.161)
    for(let i=0;i<=n;i++)paño(m,x+w*(i/n-.5),y+alto/2,z+.015,.044,alto,laton,M.metal)
  }
}

// Tres pilastras rosadas, dos balconeras estrechas y una terraza
// corrida que dobla en oblicuo hacia el Edificio Goya.
function terrazas(datos){
  const {m,nivel,top,w,detalle}=datos
  bajos(datos,rosa)
  const h=(top-nivel)/9
  paño(m,0,(nivel+top)/2,0,w,top-nivel,0xc4a58c,M.marble)
  for(const [x,a] of [[-.092,1.147],[2.86,1.162],[5.995,.423]]){
    m.box(x,(nivel+top)/2,.638,a,top-nivel,1.341,rosa,M.marble)
    if(detalle)for(let j=1;j<36;j++)paño(m,x,nivel+j*h/4,1.318,a,.016,0x98786f)
  }
  for(let j=0;j<9;j++){
    const y=nivel+j*h
    for(const [k,x,a] of [[0,-3.433,5.483],[1,1.374,1.842],[2,4.627,2.29]]){
      const z=k?.967:.573,c=y+1.37
      if(k)m.box(x,y-.092,.625,a,.204,1.267,0xbe9a7f,M.marble)
      else prism(m,[[-6.19,.027],[-6.19,.536],[-5.445,1.281],[-.654,1.281],[-.654,.027]],
        y-.194,y+.013,0xbe9a7f,M.marble,0x9f816a,true)
      paño(m,x,c,z,a,2.685,0x443832,M.metal)
      paño(m,x,c,z+.026,a-.184,2.526,0x667277,M.window)
      const cierre=[1.077,2.455,.384,1.693][(j+2*k)%4]
      paño(m,x,y+2.598-cierre/2,z+.064,a-.091,cierre,0xd4c9b0,M.shutter,[0,0,a,cierre])
      if(detalle)paño(m,x,c,z+.083,.066,2.618,bronce,M.metal)
      const alto=j===0?2.54:1.169
      if(k)balaustres(m,x,y,1.251,a,alto,detalle)
      else{
        balaustres(m,-3.053,y,1.278,4.79,alto,detalle)
        m.at(pose(-5.818,y,.904,.777),()=>balaustres(m,0,0,0,1.058,alto,detalle))
      }
    }
  }
  m.box(0,top-.462,.627,w,.937,1.316,hueso,M.marble)
}

const paseo='Paseo de Almería'

export function paseoGoya(city){
  const finca=fincasCentro(city)
  const a=finca(13.61,17.3),b=finca(11.65,29.73),c=finca(9.28,44.36),g=finca(17.78,50.45)
  const filas=[a,b,c,g].map((t,i)=>t?.facades?.get(i===3?2:0))
  const nombres=['Springfiel woman','Joyería Leon','Druni','CajaSur']
  if(!filas.every((f,i)=>f?.length===1 && f[0].title===nombres[i]))return
  const casa=sobreZocalo(city,b).find(t=>contorno(t).length===10),atico=sobreZocalo(city,g)[0]
  if(!casa || !atico || contorno(g).length!==5)return

  // En el extracto las tres fichas están una finca al sur. Reutilizar
  // cada objeto y su índice al devolverlo a su escaparate del Paseo.
  const [[portal],[leon],[perfumeria],[banco]]=filas
  colocar(portal,a,0,.092,2.886)
  Object.assign(portal,{kind:'door',title:'',number:'20',modelo:portalPaseo,aliases:'Antiguo Springfield'})
  colocar(leon,a,0,2.886,11.835)
  Object.assign(leon,{title:'Joyería León',number:'20',modelo:joyeriaLeon})
  colocar(perfumeria,b,0,.105,9.583)
  Object.assign(perfumeria,{kind:'store',number:'22',modelo:druni,aliases:'Perfumería'})
  colocar(banco,c,0,3.187,12.326)
  Object.assign(banco,{title:'Kutxabank',number:'24',modelo:kutxabank,nombres:['CajaSur']})
  a.facades.set(0,[portal,leon])
  b.facades.set(0,[perfumeria])
  c.facades.set(0,[banco])
  g.facades.delete(2)
  alta(city,b,0,9.583,11.749,'door','','22',portalPaseo,paseo)
  alta(city,c,0,.119,3.187,'door','','24',portalPaseo,paseo)
  alta(city,g,2,vitrinaGoya,7.672,'store','Joyería Canaima','26',canaima,paseo)
  const acceso=alta(city,g,0,.113,portalGoya,'door','','2',portalPaseo,'Calle Ricardos')
  acceso.aliases='Edificio Goya · Paseo de Almería 26'
  a.frentesCentro=[oficinas,medianera,,medianera]
  b.frentesCentro=[datos=>bajos(datos,hueso)]
  casa.modelo=casaDruni
  c.frentesCentro=[terrazas,medianera]
  g.modelo=edificioGoya
  atico.modelo=(m,b,city,detalle)=>aticosGoya(m,b,city,detalle,g)
  for(const [f,h] of [[a,4.132],[b,b.height],[c,4.571],[g,3.488]]){
    const y=city.land.base(f.cx,f.cz)+h
    f.dintelesCentro=[y]
    for(const ts of f.facades.values())for(const t of ts)rasante(city,t,y)
  }
}
