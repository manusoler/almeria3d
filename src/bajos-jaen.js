import { aro, pletina } from './estacion-forja.js'
import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const blanco=0xfffcf5,marfil=0xefe9dc,negro=0x252327,plata=0xc6c7c3,vidrio=0x364650
const mar=0x2ba6d6,azul=0x125397,celeste=0x97e2ec,tabaco=0x912d21,oro=0xf49b36

function rotuloTabacos(m,x,y,d,detalle){
  letters(m,'TABACOS',[x+.024,y-.024,.083],[1,0],d,1.14,0x965321)
  letters(m,'TABACOS',[x,y,.116],[1,0],d,1.14,oro,null,M.backlit)
  if(detalle)letters(m,'EXP. Nº 31',[x+d*.367,y-.425,.123],[1,0],.931,.192,0xa5551a)
}

function cristal(m,x,d,h,puerta,detalle){
  paño(m,x,h/2,.063,d,h,negro,M.metal)
  paño(m,x,h/2,.081,d-.065,h-.048,vidrio,M.glass)
  if(!puerta || !detalle)return
  const w=Math.min(d-.183,1.086)
  paño(m,x,1.135,.098,w,2.273,plata,M.metal)
  paño(m,x,1.146,.115,w-.106,2.124,0x42545b,M.glass)
  paño(m,x,1.139,.128,w-.104,.094,tabaco)
  m.box(x+w*.377,1.102,.184,.042,.431,.049,plata,M.chrome)
  m.box(x,.044,.127,w+.029,.081,.235,marfil,M.marble)
}

function marmol(m,w,h,detalle){
  paño(m,0,h*.5-.122,.026,w,h+.634,marfil,M.marble,[0,0,w/2.5,h/2.5])
  paño(m,0,.022,.043,w,.902,negro,M.granito)
  if(detalle)for(let y=.476;y<h;y+=.411)paño(m,0,y,.041,w,.021,0xd1cabc)
}

// Las dos caras de la misma expendeduría comparten zócalo de granito.
// La bandera en perpendicular anuncia la esquina al llegar desde Lima.
export function estancoJaen(m,t,w,h,detalle){
  marmol(m,w,h,detalle)
  rotuloTabacos(m,0,h-.801,w*.711,detalle)
  for(const s of [-1,1])cristal(m,w*s*.236,1.934,h-1.583,s===1,detalle)
  const x=-w/2+.198,y=h-1.163
  m.box(x,y,.481,.141,.812,.986,tabaco,M.metal)
  for(const s of [-1,1]){
    letters(m,'T',[x+s*.083,y+.069,.486],[0,-s],.731,.902,oro,null,M.backlit)
    letters(m,'TABACOS',[x+s*.084,y-.235,.486],[0,-s],.83,.183,oro)
  }
  if(detalle){
    paño(m,w/2-.353,h-.724,.069,.535,.41,plata,M.shutter,[0,0,.536,.42])
    paño(m,w/2-.393,1.614,.074,.432,.787,blanco)
    for(let i=0;i<4;i++)paño(m,w/2-.393,1.335+i*.182,.097,.311,.115,i%2?azul:negro)
    paño(m,-w*.236,h-1.746,.104,1.931,.299,tabaco)
    letters(m,'TABACOS',[-w*.236,h-1.74,.117],[1,0],1.639,.362,oro)
  }
  return true
}

// La otra puerta mira a Ferrocarril, justo antes del cierre rosa de
// Travesuras. Sólo la de Jaén genera una ficha y una marca en el mapa.
export function estancoFerrocarril(m,w,h,detalle){
  marmol(m,w,h,detalle)
  const d=w*.478,x=-w*.239
  cristal(m,x,d-.241,h-1.425,true,detalle)
  paño(m,x,h-.799,.082,d-.173,.736,blanco,M.metal)
  paño(m,x,h-.461,.104,d-.173,.094,0x312f7e)
  for(const [i,c] of [0x6a4987,0xae3026,0x397956,0xbb3423].entries()){
    const u=x+(i-1.5)*.695
    paño(m,u,h-.828,.119,.413,.421,c)
    if(detalle)aro(m,u,h-.828,.136,.142,.024,blanco)
  }
  const u=w*.241
  rotuloTabacos(m,u,h-.787,w*.443,detalle)
  paño(m,u,h*.317,.076,w*.414,h*.608,0x869595,M.glass)
  letters(m,'CIUDAD JARDÍN',[u,1.174,.105],[1,0],w*.369,.384,negro)
  letters(m,'ESTANCO',[u,.885,.105],[1,0],1.916,.263,negro)
  if(detalle){
    aro(m,u,1.754,.119,.296,.031,negro,20)
    letters(m,'31',[u,1.754,.128],[1,0],.417,.415,negro)
    paño(m,u,.998,.114,1.429,.019,negro)
  }
}

// Balandro, olas y rueda de timón en la placa blanca del café bar.
function letreroBar(m,x,y,detalle){
  m.box(x,y,.102,5.673,.741,.153,blanco,M.metal)
  letters(m,'EL PATRÓN DEL SUR',[x,y+.078,.197],[1,0],4.019,.521,azul,null,M.backlit)
  if(!detalle)return
  const u=x-2.466,v=x+2.406
  aro(m,u,y,.206,.191,.047,azul,16)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/4,b=.274*Math.cos(a),c=.274*Math.sin(a)
    pletina(m,u-b,y-c,u+b,y+c,.212,.031,azul)
  }
  m.quad([v-.175,y-.102,.204],[v+.161,y-.102,.204],[v+.309,y+.024,.204],[v-.302,y+.024,.204],mar)
  m.tri([v-.195,y+.059,.204],[v+.027,y+.059,.204],[v+.027,y+.272,.204],azul)
  for(let k=0;k<2;k++)for(let j=0;j<52;j++){
    const a=y-.177-.077*k,b=x-2.132+j*.094
    pletina(m,b,a+(j%2)*.034,b+.094,a+((j+1)%2)*.034,.203,.021,mar)
  }
}

export function patronDelSur(m,t,w,h,detalle){
  paño(m,0,h/2-.142,.027,w,h+.684,blanco)
  paño(m,0,.296,.049,w,1.527,mar)
  const entrada=1.162-w/2
  paño(m,entrada,1.262,.073,1.626,2.573,azul,M.metal)
  paño(m,entrada,1.223,.092,1.349,2.462,vidrio,M.glass)
  if(detalle){
    for(const s of [-1,1])m.box(entrada+s*.817,1.254,.096,.099,2.589,.173,marfil,M.marble)
    m.box(entrada+.411,1.062,.172,.051,.618,.061,plata,M.chrome)
    m.box(entrada,.046,.167,1.653,.079,.341,marfil,M.marble)
    paño(m,entrada,.121,.113,1.377,.243,azul,M.metal)
  }
  const x=w*.069,d=2.914,puerta=w*.383
  ventana(m,x,1.676,.073,d,1.484,0xb8703d,vidrio,detalle,1)
  paño(m,x,1.241,.129,d-.245,.265,0xbacdcf)
  letters(m,'CAFÉ · BAR',[x,1.248,.145],[1,0],1.679,.255,negro)
  paño(m,puerta,1.123,.067,1.071,2.298,blanco,M.metal)
  paño(m,puerta,1.114,.094,.981,2.227,azul,M.metal)
  for(const [u,a] of [[w*.264,1.235],[w*.446,.674]]){
    paño(m,u,h-1.046,.067,a,.527,0x375979,M.metal)
    if(detalle)for(let i=-3;i<=3;i++)paño(m,u,h-1.046+i*.062,.086,a,.02,0x81a1b9)
  }
  letreroBar(m,-1.426,h-.692,detalle)
  const y=h-1.355
  for(const s of [-1,1]){
    const u=s*(w/4-.068),a=w/2-.228
    m.box(u,y,.206,a,.112,.357,celeste,M.cloth)
    m.box(u,y-.074,.348,a,.082,.107,blanco,M.metal)
    if(detalle)for(const k of [-1,1])m.box(u+k*.482*a,y,.191,.067,.201,.404,plata,M.metal)
  }
  if(!detalle)return true
  reja(m,puerta,1.127,.128,.939,2.19,0x50acde)
  for(let i=0;i<4;i++)paño(m,puerta,.354+i*.512,.157,.96,.027,celeste)
  for(const u of [-5.819,3.431]){
    m.box(u,y-.144,.128,.374,.103,.179,plata,M.metal)
    m.box(u,y-.194,.178,.296,.049,.112,blanco,M.lamp)
  }
  m.tube([2.572,y+.15,.048],[2.572,y+.42,.435],.026,.026,plata,M.metal,5)
  m.at(pose(2.572,y+.646,.434,.96),()=>m.ellipsoid(0,0,0,.269,.291,.052,blanco,M.metal,9,5))
  return true
}

// El frente corto, visto al cruzar Lima desde Play, termina en la
// misma esquina azul que la puerta del café. La acera sube hacia el este.
export function lateralPatron({m,w,y,nivel,top,plantas,detalle,cota}){
  const x=w*.247,base=cota(x),d=w*.506,alto=top-nivel
  paño(m,0,(y+nivel)/2,0,w,nivel-y,marfil,M.marble,[0,0,w/3,1.46])
  paño(m,x,(y+nivel)/2,.028,d,nivel-y,blanco)
  paño(m,x,(y+base+1.056)/2,.049,d,base+1.056-y,mar)
  ventana(m,x,base+1.647,.071,d*.621,1.472,0xb8703d,vidrio,detalle,3)
  m.box(x,base+2.644,.182,d-.117,.153,.379,celeste,M.cloth)
  m.box(x,base+2.572,.348,d-.117,.078,.109,blanco,M.metal)
  const u=-w*.255
  paño(m,u,cota(u)+1.081,.049,w*.345,3.124,plata,M.shutter,[0,0,3.73,3.2])
  paño(m,0,nivel+alto/2,0,w,alto,0xe0aa80,M.buffBrick,[0,0,w/2.5,alto/2.5])
  const paso=(alto-.178)/(plantas-1)
  for(let j=0;j<plantas-1;j++)for(const p of [-.361,-.14,.161,.361])
    ventana(m,p*w,nivel+(j+.531)*paso,.035,1.765,1.602,marfil,0x53504a,detalle)
  m.box(0,nivel+.018,.173,w,.144,.412,marfil,M.marble)
  m.box(0,top-.116,.184,w,.232,.479,marfil,M.marble)
}

export function bloqueJaen({m,w,y,nivel,top,plantas,filas,detalle,cota}){
  const [bar,estanco]=filas,x=(estanco.l+bar.r-w)/2,d=estanco.l-bar.r
  const h=nivel-cota(x),alto=top-nivel,ladrillo=0xe0aa80
  paño(m,0,(y+nivel)/2,0,w,nivel-y,0xe3cfb6,M.marble,[0,0,w/2,h/2])
  paño(m,x,nivel-h*.683,.024,d*.687,h*.631,0x7d6954,M.iroko)
  paño(m,x,nivel-h*.682,.039,d*.628,h*.59,0x443c32,M.glass)
  for(const s of [-1,1])m.box(x+s*d*.4,nivel-h*.535,.128,d*.204,h*1.092,.278,0xe2cbae,M.marble)
  m.box(x,nivel-h*.359,.133,d,.146,.299,marfil,M.marble)
  if(detalle){
    for(let j=1;j<=6;j++)paño(m,x,nivel-h+j*.366,.051,d*.61,.018,plata)
    m.box(x+.746,nivel-h+1.328,.125,.318,.183,.16,0xba9152,M.metal)
  }
  // Voladizo continuo de ladrillo, rejas blancas y celosía sobre el portal.
  m.box(0,nivel+alto/2,.347,w,alto,.719,ladrillo,M.buffBrick)
  paño(m,0,nivel+alto/2,.712,w,alto,ladrillo,M.buffBrick,[0,0,w/2.5,alto/2.5])
  m.box(0,nivel+.014,.366,w,.139,.786,marfil,M.marble)
  const paso=(alto-.178)/(plantas-1)
  for(let j=0;j<plantas-1;j++){
    const v=nivel+(j+.531)*paso
    for(const [u,a] of [[2.34,2.016],[6.343,1.575],[9.89,2.059],[14.079,4.573],[18.467,1.092],[20.98,.778]]){
      const p=u-w/2
      ventana(m,p,v,.739,a,1.605,marfil,0x505054,detalle,a>4?3:2)
      if(a>4 || j%3===2)paño(m,p,v,.875,a-.062,1.494,0xdbcdb9,M.shutter,[0,0,a,1.5])
      else if(detalle && !j && u<11)reja(m,p,v-.129,.929,a-.096,1.408,blanco)
    }
  }
  for(const u of [11.572,16.599])m.box(u-w/2,nivel+alto/2,.841,.139,alto-.316,.295,marfil,M.marble)
  m.box(0,top-.116,.418,w,.232,1.049,marfil,M.marble)
}
