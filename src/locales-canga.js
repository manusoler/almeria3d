import { numero, toldo, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xf5efe4,negro=0x332f31,laton=0xd6ac6c,verde=0x29443a
const piedra=0xc6b09b,boj=0x4e5e39,vidrio=0x3f4f56

function aplacado(m,w,h,c){
  paño(m,0,h*.5-.217,.039,w,h+.439,c,M.granito,[0,0,w/3,h/3])
}

// Vitrinas del chaflán. El interior de peluquería y los marcos
// dorados son una interpretación del local que mira a las dos calles.
export function salonCanga(m,t,w,h,detalle){
  const frente=!!t.title,alto=h-.691
  aplacado(m,w,h,negro)
  if(frente){
    ventana(m,-w*.328,alto*.5,.073,w*.18,alto,negro,vidrio,detalle,2)
    vitrina(m,w*.119,.163,w*.672,alto-.173,detalle,negro,M.services,1,.47)
  }else{
    vitrina(m,0,.196,w*.882,alto-.206,detalle,negro,M.services,1,.576)
  }
  paño(m,0,h-.318,.126,w,.656,negro,M.metal)
  letters(m,'TRISTÁN',[0,h-.276,.151],[1,0],Math.min(3.21,w*.72),.437,cal,null,M.backlit)
  letters(m,'PELUQUEROS',[0,h-.559,.152],[1,0],2.084,.177,laton)
  if(detalle){
    paño(m,0,h-.048,.165,w,.029,laton)
    paño(m,0,h-.657,.166,w,.022,laton)
    for(const s of [-1,1]){
      const x=w*s*.473
      paño(m,x,alto/2,.132,.068,alto,laton,M.metal)
      m.box(x,alto-.182,.297,.109,.114,.464,negro,M.metal)
      m.box(x,alto-.261,.428,.121,.064,.148,cal,M.backlit)
    }
    const x=frente?.189*w:0
    m.box(x,alto/2,.124,.058,alto,.092,negro,M.metal)
    for(let i=0;i<5;i++){
      const u=x-.758+.134*i,y=.769+.047*(i%2)
      m.box(u,y,.116,.097,(y-.653)*2,.143,i%3?cal:laton,M.porcelain)
      m.box(u,2*y-.642,.117,.048,.045,.086,negro,M.metal)
    }
    m.box(x-.491,.626,.146,.891,.072,.264,laton,M.metal)
    if(frente){
      numero(m,w*.418,alto*.711,'9')
      m.box(-w*.293,.994,.238,.047,.618,.061,laton,M.chrome)
      m.box(-w*.19,.28,.266,.342,.631,.346,piedra,M.iroko)
      m.ellipsoid(-w*.19,.817,.266,.238,.389,.24,boj,M.grass,8,4)
    }
  }
  return true
}

export function nacar(m,t,w,h,detalle){
  const alto=h-.957
  aplacado(m,w,h,0xddb9a2)
  for(const s of [-1,1]){
    const x=w*.236*s
    paño(m,x,alto*.5,.078,w*.427,alto,negro,M.metal)
    paño(m,x,alto*.5,.096,w*.411,alto-.185,0x979594,M.shutter)
    if(detalle)for(const d of [-1,1])m.box(x+w*d*.036,.34,.139,.138,.046,.039,negro,M.metal)
  }
  // El mirador de la planta alta sobresale justo sobre las letras.
  m.box(0,h-.517,.173,w,.857,.352,verde,M.metal)
  paño(m,0,h-.836,.354,w-.063,.023,laton)
  letters(m,'NÁCAR',[0,h-.558,.381],[1,0],2.97,.514,cal,null,M.backlit)
  if(detalle)toldo(m,0,alto+.046,w-.073,.457,verde,'NÁCAR     ·     NÁCAR',0xedcd99)
  return true
}

export function preston(m,t,w,h,detalle){
  const corto=!t.title,fondo=corto?0x423e3e:0x555662,tinta=corto?cal:laton
  aplacado(m,w,h,corto?0x4c494a:piedra)
  const alto=h-(corto?.972:.664),an=w-(corto?.515:.633)
  paño(m,0,alto*.5,.061,an+.137,alto+.209,negro,M.metal)
  paño(m,0,alto*.5,.081,an,alto,corto?0x374242:0xb0a599,corto?M.window:M.shutter)
  if(detalle && corto){
    paño(m,0,alto*.5,.134,an,alto,negro,M.rejilla,[0,0,an*.968,alto])
    for(const i of [-1,0,1])m.box(i*(an*.373),alto*.5,.176,.052,alto,.072,negro,M.metal)
  }
  paño(m,0,h-(corto?.468:.319),.115,w-.154,corto?.911:.619,fondo,M.metal)
  if(corto)letters(m,'CAFÉ BAR',[0,h-.252,.144],[1,0],w*.617,.323,cal,null,M.backlit)
  letters(m,'PRESTON',[0,h-(corto?.658:.32),.153],[1,0],w*.832,corto?.433:.481,tinta,null,M.backlit)
  if(detalle && !corto){
    for(const s of [-1,1])paño(m,w*s*.437,.446,.14,.316,1.036,0x4c4442,M.granito)
  }
  return true
}
