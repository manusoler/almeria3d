import { letters } from './lettering.js'
import { M } from './mesh.js'

// Los rótulos conservan los nombres del plano. El tono sólo se repite
// entre sucursales de una misma cadena, también en bajos residenciales.
const blanco=0xfffdf4, aluminio=0xc6cbca, oscuro=0x253139
const cadenas=[
  [/^mercadona$/i,'Mercadona',0xf3f2eb,0x087343,0x8abc43],
  [/^aldi$/i,'ALDI',0x163680,blanco,0xdc372d],
  [/^lidl$/i,'Lidl',0x0d4892,0xffdb29,0xe83930],
  [/^(?:mini |maxi |la plaza de )?dia(?: market)?$/i,'',0xe3292e,blanco,0xffd741],
  [/^consum$/i,'Consum',0xf16927,blanco,0x46aa80],
  [/^carrefour express$/i,'Carrefour Express',0x1d7f44,blanco,0xd73039],
  [/^eroski city$/i,'Eroski City',0xe02737,blanco,0x1d4568],
  [/^brico dep[oô]t$/i,'Brico Depôt',0xb83127,blanco,0x322d2c],
  [/^conforama$/i,'Conforama',0xc83233,blanco,0xf1a438],
  [/^decathlon$/i,'Decathlon',0x006cac,blanco,0x024471],
  [/^tedi$/i,'TEDi',0x194479,0xffc526,0xeda328],
  [/^jysk$/i,'JYSK',0x17467a,blanco,0x91afc8],
  [/^tiendanimal$/i,'Tiendanimal',0x398436,blanco,0x81b848],
  [/^pinturas andaluc[ií]a$/i,'Pinturas Andalucía',0xf4f0e2,0x185b75,0x419f83],
  [/^base$/i,'Base',0x1e292f,0x9aca40,0x48a238],
  [/^norauto$/i,'Norauto',0x183e74,blanco,0xeecf21],
  [/^aurgi$/i,'Aurgi',0x42823f,blanco,0x71ac42],
  [/^mgi almer[ií]a$/i,'MGI',0xe9332f,blanco,0xfda236],
  [/^gmcash$/i,'GMcash',0x074571,blanco,0xc71e28],
  [/^kia automóviles robe/i,'KIA',0x22292c,blanco,0xce3032],
  [/^syrsa$/i,'Syrsa',0xf9f8ee,oscuro,0xe8c31e],
  [/^la voz de almer[ií]a$/i,'La Voz de Almería',0x174575,blanco,0x709ac4],
  [/^centro comercial oliveros$/i,'Oliveros',0x1c4a60,blanco,0x7daca9],
  [/^cajamar$/i,'Cajamar',0x116698,blanco,0xc12b4e],
  [/^bbva$/i,'BBVA',0x113663,blanco,0x1689c2],
  [/^banco santander$/i,'Santander',0xd52b2a,blanco,0xfde8db],
  [/^caixabank$/i,'CaixaBank',0x1e292d,blanco,0x1486b3],
  [/^unicaja banco$/i,'Unicaja',0x0c6548,blanco,0x62ad73],
  [/^bankinter$/i,'Bankinter',0xe37b21,blanco,0xfebe3d],
  [/^caja rural de granada$/i,'Caja Rural de Granada',0x196846,blanco,0xf8c339]
]
const alojamientos=[
  [/gran hotel almer/i,'Gran Hotel Almería',0xe1dfd3,0x2a3336,0xb0834c,'gran'],
  [/ciudad de almer/i,'Ciudad de Almería',0x333237,blanco,0xbb825d,'ciudad'],
  [/elba almer/i,'Hotel Elba Almería',0x252828,blanco,0x866959,'elba'],
  [/avenida hotel/i,'Avenida Hotel',0xe0ded8,0x333940,0xad6b4c,'avenida'],
  [/gran fama/i,'Sercotel Gran Fama',0x273342,blanco,0xc16536,'fama'],
  [/albergue juvenil de almer/i,'Albergue Inturjoven Almería',blanco,0x254557,0x247460,'albergue'],
  [/hotel catedral/i,'Hotel Catedral',0xddd0b6,0x402e21,0xae895b,'catedral'],
  [/hotel embajador/i,'Hotel Embajador',0x653f33,blanco,0xbd4337,'embajador']
]

export function distintivo(titulo,hotel=false){
  if(!titulo)return
  const fila=(hotel?alojamientos:cadenas).find(f=>f[0].test(titulo))
  if(fila){
    const [,nombre,fondo,tinta,acento,estilo]=fila
    return {nombre:nombre||titulo,fondo,tinta,acento,estilo}
  }
  if(hotel)return {nombre:titulo,fondo:0x384551,tinta:blanco,acento:0xb79564,estilo:'hostal'}
}

export function letrero(m,nombre,x,y,z,w,h,color){
  letters(m,nombre.normalize('NFC').replace(/[ôö]/gi,'o').replace(':','.'),[x,y,z],[1,0],w,h,color)
}

export function placa(m,x,y,z,w,h,tono,detalle){
  const {fondo,tinta,acento,nombre}=tono
  if(detalle)m.box(x,y,z,w,h,.166,fondo,M.metal,false)
  else cristal(m,x-w/2,x+w/2,y-h/2,h,z+.083,fondo,M.metal)
  letrero(m,nombre,x,y+h*.038,z+.102,w*.914,Math.min(h*.89,w*1.95/nombre.length),tinta)
  if(detalle){
    m.box(x,y-h*.442,z+.091,w*.994,h*.084,.024,acento,M.metal,false)
    for(const s of [-1,1])m.box(x+s*w*.363,y+h*.53,z,.075,.09,.27,oscuro,M.metal,false)
  }
}

function cristal(m,l,r,b,h,d,c,mat=M.window,uv){
  m.quad([l,b,d],[r,b,d],[r,b+h,d],[l,b+h,d],c,mat,uv)
}

function portadaCatedral(m,w,h,detalle){
  const piedra=0xdec8a8
  cristal(m,-w/2,w/2,-.549,h+.591,.034,piedra,M.ashlar,[0,0,w/4.5,h/4.5])
  const radio=Math.min(.906,h*.267),cota=h-radio-.343
  for(const s of [-1,0,1]){
    const x=s*w*.316,r=s?radio*1.336:radio
    const abajo=s?.328:-.129
    cristal(m,x-r,x+r,abajo,cota-abajo,.051,0x443832,M.window)
    if(detalle){
      for(const lado of [-1,1])m.box(x+lado*(r+.095),cota*.5,.121,.196,cota+.261,.176,0xebd8b8,M.marble,false)
      m.box(x,cota,.186,2*r+.462,.127,.218,piedra,M.marble)
      const n=s?11:2
      for(let j=1;j<n;j++){
        const u=x+r*(j*2/n-1)
        cristal(m,u-.024,u+.024,abajo,cota-abajo,.113,s?oscuro:0xa98c66,M.metal)
      }
    }
    if(s){
      cristal(m,x-r,x+r,cota+.091,.423,.066,0x655445,M.shutter)
      continue
    }
    const curva=(i,d,z)=>[x+Math.cos(i*Math.PI/14)*d,cota+Math.sin(i*Math.PI/14)*d,z]
    for(let i=0;i<14;i++){
      m.tri([x,cota,.103],curva(i,r,.103),curva(i+1,r,.103),0x6a583f,M.window)
      m.quad(curva(i+1,r,.144),curva(i,r,.144),curva(i,r+.223,.144),curva(i+1,r+.223,.144),i%2?piedra:0xe9d7bb,M.marble)
    }
    letrero(m,'Catedral',0,cota+.282,.154,r*1.522,.254,blanco)
  }
}

// Hojas correderas con perfilería estrecha y dos bandas de seguridad.
// Los escaparates de ambos lados se adaptan al tramo libre del portal.
export function accesoComercial(m,w,h,detalle,tono,fondo=0,banco=false){
  const hotel=tono.estilo,perfil=hotel?0x49423c:0x464e50
  const banda=Math.min(h*.213,hotel?.558:.766),dintel=h-banda
  if(!detalle){
    cristal(m,-w/2,w/2,-.228,dintel+.228,.071,hotel?0x48565c:0x496371)
    cristal(m,-w/2,w/2,dintel,banda,.096,tono.fondo,M.metal)
    return
  }
  const puerta=Math.min(w*.465,hotel?1.66:banco?1.214:1.955,w*.206+.418)
  const marco=hotel?0xe4ded0:banco?0xced3d7:0xd9d8d0
  cristal(m,-w/2,w/2,-.515,h+.51,.033,marco,M.plaster,[0,0,w/3,h/3])
  cristal(m,-w/2+.065,w/2-.065,-.284,dintel+.269,.051,perfil,M.metal)
  const lado=w*.5-puerta-.131
  for(const s of [-1,1]){
    if(lado>.216){
      const x=s*(puerta+lado/2+.041)
      const imagen=banco?M.services:hotel?M.window:M.grocers
      const fila=banco||!hotel?3:2
      cristal(m,x-lado/2,x+lado/2,.143,dintel-.194,.075,hotel?0x979998:0xe1dfd6,imagen,[.012,fila/4+.007,.988,fila/4+.243])
      const n=Math.max(1,Math.round(lado/1.683))
      for(let i=1;i<n;i++)m.box(x+lado*(i/n-.5),dintel/2,.119,.052,dintel,.069,perfil,M.metal,false)
    }
    const p=s*puerta*.5
    cristal(m,p-puerta*.5+.027,p+puerta*.5-.027,-.13,dintel+.063,.095,hotel?0x48565c:0x496371)
    for(const y of [.88,1.392])if(y<dintel-.105)
      cristal(m,p-puerta*.5+.029,p+puerta*.5-.029,y,.049,.112,y<1?tono.acento:blanco,M.plain)
    m.box(s*puerta,dintel/2-.08,.127,.072,dintel+.16,.113,aluminio,M.metal,false)
    m.box(s*.126,1.169,.184,.037,.572,.066,aluminio,M.metal,false)
  }
  const marquesina=fondo>.38 && dintel>=2.23
  if(marquesina){
    m.box(0,dintel+.065,fondo*.5,w-.048,.134,fondo,perfil,M.metal)
    const n=Math.max(2,Math.floor(w/1.748))
    for(let i=0;i<n;i++)m.box((i/(n-1)-.5)*w*.758,dintel-.006,fondo*.719,.136,.021,.129,0xffebbc,M.lamp,false)
  }
  const volado=marquesina?fondo:.147
  m.box(0,dintel+banda*.5,volado,w,banda,.157,tono.fondo,M.metal,false)
  if(tono.nombre)letrero(m,tono.nombre,0,dintel+banda*.51,volado+.098,w*.935,Math.min(.921*banda,w*1.98/tono.nombre.length),tono.tinta)
  m.box(0,dintel+.016,volado+.082,w,.042,.022,tono.acento,M.metal,false)
  if(banco && lado>1.17){
    const x=-w/2+lado*.5+.061
    m.box(x,1.077,.203,.904,1.832,.213,aluminio,M.metal,false)
    m.box(x,1.286,.321,.641,.566,.123,0x202426,M.metal,false)
    cristal(m,x-.266,x+.266,1.122,.333,.39,0x84b0b8,M.window)
    m.box(x,.857,.304,.512,.073,.331,perfil,M.metal,false)
    m.box(x,1.874,.335,.878,.214,.178,tono.fondo,M.metal,false)
    letrero(m,'24 h',x,1.874,.434,.684,.182,tono.tinta)
  }
  if(hotel && w>3.218 && /hotel|hostal|pensión|sercotel|ciudad de almer/i.test(tono.nombre)){
    m.box(-w/2+.251,1.48,.134,.364,.416,.122,0x184d87,M.metal,false)
    letrero(m,/hostal|pensión|guesthouse/i.test(tono.nombre)?'Hs':'H',-w/2+.251,1.48,.201,.311,.394,blanco)
  }
}

export function portalComercial(m,t,w,h,detalle){
  if(h<2.08||w<1.6)return false
  if(t.sello.estilo==='catedral'&&w>8.351)portadaCatedral(m,w,h,detalle)
  else accesoComercial(m,w,h,detalle,t.sello,t.marquesina,t.kind==='bank')
  return true
}
