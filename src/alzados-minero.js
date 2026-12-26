import { maquina } from './alzados-escorpio.js'
import { ancho, fondo } from './cafe-cyrano.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xf5ebda,trigo=0xd6bb8f,arena=0xdec6aa,cuarzo=0xeccfbc,cobre=0xa96045
const hierro=0x3e3a39,neutro=0x887b71,azul=0x506273

export function cierre(m,x,y,w,h,c){
  paño(m,x,y+h/2-.186,.031,w,h+.372,hierro)
  paño(m,x,y+h/2-.139,.052,w-.154,h+.169,c,M.shutter,[0,0,w/2,h])
  m.box(x,y+h+.044,.101,w+.081,.148,.198,neutro,M.metal)
}

export function alix({m,w,y,nivel,top,cota,detalle}){
  const u=-w/2
  paño(m,-fondo/2,(y+top)/2,0,w-fondo,top-y,cuarzo)
  for(const x of [u+1.945,u+6.382,u+10.55,u+15.362]){
    cierre(m,x,cota(x),3.386,nivel-cota(x)-.416,0x9b9589)
    ventana(m,x,top-1.583,.047,2.016,1.44,cal,azul,detalle)
  }
  if(detalle)for(const x of [u+9.147,u+16.738])maquina(m,x,top-1.144)
  // Casa baja junto al café. Las tres contraventanas y los balcones
  // pertenecen al número 15, no al bloque moderno de la esquina.
  const x=u+21.677
  paño(m,x+.133,(top+y)/2,.01,9.212,top-y,0xe2c6b6)
  for(const k of [-1,0,1]){
    const a=x+k*2.886
    balconera(m,a,nivel+.013,1.416,2.294,arena,detalle,false)
    vuelo(m,a,nivel,1.943,.403,arena,detalle)
  }
  m.box(x+.132,top-.084,.183,9.287,.181,.423,arena,M.marble)
  ventana(m,x-2.886,nivel-1.447,.05,1.78,1.336,cal,azul,detalle)
  if(detalle)reja(m,x-2.886,nivel-1.447,.161,1.896,1.475)
  cierre(m,x+2.886,cota(x+2.886),2.63,nivel-cota(x+2.886)-.137,cal)
}

function apartamento(m,x,y,h,cerrado,detalle){
  const v=y+h/2
  paño(m,x,v,.017,9.953,h,arena,M.marble,[0,0,3.8,1.1])
  m.box(x,y+.046,.527,9.872,.163,1.103,cal,M.marble)
  for(const k of [-1,0,1]){
    const a=x+k*3.185
    ventana(m,a,v,.045,2.214,h-.582,cal,azul,detalle,3)
    if(detalle && k===1)paño(m,a,v+.263,.126,2.116,h-1.224,cal,M.shutter)
  }
  if(cerrado){
    ventana(m,x,y+h*.61,.998,9.817,h*.771,0x8c8278,azul,detalle,9,true)
    m.box(x,y+.356,.944,9.842,.682,.177,arena,M.marble)
  }else{
    paño(m,x,y+.597,1.061,9.839,.964,cal,M.rail,[0,0,11.169,1])
    m.box(x,y+1.069,1.061,9.875,.079,.075,cal,M.metal)
    if(detalle)for(const s of [-1,1]){
      const a=x+s*4.915
      m.box(a,y+.579,1.066,.054,.963,.061,cal,M.metal)
      m.box(a,y+1.069,.533,.066,.079,1.058,cal,M.metal)
      m.quad([a,y,0],[a,y,1.06],[a,y+1.044,1.06],[a,y+1.044,0],cal,M.rail,[0,0,1.1,1])
    }
  }
}

export function galeria(m,x,y,w,h,vidrio,detalle){
  const d=.731
  m.box(x,y+h/2,d-.049,w,h,.102,hierro,M.metal)
  for(const s of [-1,1]){
    const a=x+s*w/2
    m.box(a,y+h/2,d/2,.083,h,d+.062,hierro,M.metal)
    m.box(x,y+(s+1)*h/2,d/2,w+.154,.107,d+.089,hierro,M.metal)
    m.quad([a+s*.054,y+.074,0],[a+s*.054,y+.074,d],[a+s*.054,y+h-.074,d],[a+s*.054,y+h-.074,0],vidrio,M.glass)
  }
  ventana(m,x,y+h/2,d+.028,w,h,hierro,vidrio,detalle,3)
}

export function bajosMinero({m,w,y,nivel,top,cota,detalle}){
  const u=-w/2,h=top-nivel
  // La sala del Cyrano ocupa el resto de esta cara y continúa por Alix.
  paño(m,ancho/2,(y+top)/2,0,w-ancho,top-y,trigo)
  const p=u+10.281
  cierre(m,p,cota(p),4.238,nivel-cota(p)-.332,0xc3b9ab)
  for(let i=0;i<3;i++)ventana(m,u+7.299+2.082*i,top-1.404,.081,1.605,1.614,cal,azul,detalle)
  if(detalle)maquina(m,p,nivel+.443)
  paño(m,u+17.716,(y+nivel)/2,.012,9.981,nivel-y,arena,M.marble,[0,0,4,1.4])
  apartamento(m,u+17.716,nivel,h,false,detalle)
  // El frente de Muebles La Unión dobla la esquina hasta Javier Sanz.
  for(const [x,w] of [[21.062,2.835],[24.723,3.335],[28.396,3.367],[32.017,3.098],
                      [35.381,2.927],[39.156,3.711],[43.293,3.714],[47.096,3.442]]){
    const a=x+u,b=cota(a),alto=nivel-b-.551
    paño(m,a,b+alto/2-.091,.048,w,alto+.196,hierro)
    paño(m,a,b+alto/2,.065,w-.198,alto-.102,0xe7d9bb,M.workshops,[.105,.002,.905,.248])
    m.box(a,b+alto-.062,.138,w,.086,.181,neutro,M.metal)
  }
  for(const [x,d] of [[29.927,14.384],[43.055,11.872]]){
    paño(m,u+x,(nivel+y)*.5,.032,d,nivel-y,cal,M.marble,[0,0,d*.47,1.382])
    m.box(u+x,nivel-.023,.181,d,.177,.399,arena,M.marble)
    letters(m,'MUEBLES LA UNIÓN',[u+x+1.447,nivel-.311,.136],[1,0],4.783,.298,0x773f32)
  }
  paño(m,u+29.927,nivel+h/2,.023,14.384,h,cal)
  for(const x of [28.924,34.151])galeria(m,u+x,nivel,4.981,h,0x897e68,detalle)
  for(const x of [38.725,41.286,43.943,46.62])ventana(m,u+x,nivel+h/2,.027,2.32,2.178,cal,azul,detalle,3)
}

export function miradoresMinero({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  for(let i=0;i<plantas;i++){
    const v=y+i*h
    apartamento(m,4.976-w/2,v,h,i===2,detalle)
    if(w>12)for(const x of [16.114,21.341])galeria(m,x-w/2,v,4.981,h,i%2?0x756960:0x887665,detalle)
  }
}

export function balconesCyrano({m,i,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas,lateral=i===1,n=lateral?1:3
  const d=lateral?3.428:w/n,x=(w-d)/2
  paño(m,0,(top+y)/2,0,w,top-y,cuarzo)
  for(let j=0;j<plantas;j++){
    const v=y+j*h
    for(let k=0;k<n;k++){
      const a=x-k*d
      ventana(m,a,v+h*.475,.034,d-.794,h-.701,cal,azul,detalle,3)
      if((j+2*k)%4===1)paño(m,a,v+h*.512,.118,d-.933,h-1.093,cal,M.shutter)
    }
    // Prolongar hasta el encuentro de los dos vuelos en la esquina oblicua.
    const l=lateral?x+.463:-.463,longitud=(lateral?d:w)+.926
    m.box(l,v+(lateral?.254:.247),.557,longitud,.504,1.119,cobre,M.plaster)
    m.box(l,v+.515,1.077,longitud,.071,.134,cal,M.marble)
    for(const z of [.655,.986])m.box(l,v+z,1.114,longitud,.068,.071,hierro,M.metal)
    for(let k=0;k<=n;k++)m.box(l+longitud*(k/n-.5),v+.738,1.1,.052,.553,.063,hierro,M.metal)
    if(j%3===0)ventana(m,l,v+.281+h/2,1.123,longitud,h-.615,cal,azul,detalle,3*n,true)
    if(lateral)m.box(x-d/2,v+h/2,.51,.22,h,1.114,cuarzo,M.plaster)
  }
}

// Desde los ventanales del café se ve la otra esquina. Los zócalos
// de sillares quedan por debajo de los vanos altos con reja volada.
export function casasMinero({m,i,w,y,nivel,top,cota,filas,detalle}){
  const u=-w/2,alix=i===3
  const partes=alix?[[0,14.441,4,0xe3bcb0],[14.441,w,5,0xf1dfc8]]:
    [[0,24.251,8,0xd4b499],[24.251,39.746,5,0xefcbc0],[39.746,w,3,0xe3bcb0]]
  for(const [a,b,n,c] of partes){
    const x=u+(a+b)*.5,d=(b-a)/n
    paño(m,x,(top+y)/2,0,b-a,top-y,c)
    paño(m,x,(nivel+y)*.5,.008,b-a,nivel-y,arena,M.ashlar,[0,0,(b-a)/4.389,1.197])
    paño(m,x,y+.726,.025,b-a,1.481,neutro,M.marble,[0,0,(b-a)/5,.687])
    m.box(x,nivel-.157,.119,b-a,.145,.284,cal,M.marble)
    m.box(x,top-.134,.121,b-a,.242,.333,arena,M.marble)
    for(let k=0;k<n;k++){
      const v=a+(k+.5)*d,p=u+v
      balconera(m,p,nivel,1.283,2.369,cal,detalle,!!(k%2))
      vuelo(m,p,nivel,1.931,.443,arena,detalle)
      if(filas?.some(t=>t.l<v+.849 && t.r>v-.849))continue
      const base=cota(p)+.901,h=nivel-base-.516
      ventana(m,p,base+h/2,.055,1.476,h,0x76513f,0x4e5056,detalle,2,true)
      paño(m,p,base+h/2,.176,1.619,h+.15,hierro,M.rail,[0,0,1.871,h*.64])
      if(detalle)for(const z of [base-.059,base+h+.067]){
        m.box(p,z,.165,1.649,.068,.107,hierro,M.metal)
        for(const s of [-1,1])m.box(p+s*.777,z,.101,.063,.071,.203,hierro,M.metal)
      }
    }
  }
}
