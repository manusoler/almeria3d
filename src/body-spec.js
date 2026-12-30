// The same physical widths, wheel centres, glazing and roof lines are
// used in all three mesh resolutions. Local -Z is the front of the car.
// Length, width, height, belt, tyre radius, axles, glass ends, roof ends.
const shapes=[
  [4.61,1.874,1.683,1.001,.347,-1.371,1.362,-1.167,2.088,-.435,1.718],
  [4.39,1.81,1.437,.903,.324,-1.341,1.288,-1.078,1.571,-.313,.936],
  [3.789,1.705,1.486,.882,.297,-1.201,1.172,-1.063,1.716,-.375,1.345],
  [4.267,1.802,1.481,.942,.319,-1.296,1.318,-1.125,1.886,-.291,1.285],
  [4.625,1.802,1.512,.92,.323,-1.369,1.338,-1.21,1.939,-.338,1.095],
  [4.432,1.842,1.781,.993,.332,-1.386,1.352,-1.261,2.088,-.594,1.885],
  [4.477,1.735,1.414,.848,.316,-1.31,1.319,-1.112,1.423,-.536,1.006],
  [3.672,1.686,1.508,.878,.295,-1.207,1.129,-.952,1.72,-.439,1.412],
  [4.593,1.889,1.997,1.061,.334,-1.41,1.482,-1.296,2.199,-.642,2.146],
  [4.582,1.873,1.642,1.017,.362,-1.399,1.297,-1.136,1.939,-.29,1.405],
  [4.105,1.819,1.389,.886,.322,-1.31,1.217,-1.022,1.734,-.271,.939],
  [4.562,1.825,1.511,.928,.325,-1.397,1.366,-1.18,2.039,-.37,1.612]
]
const versions=[0,6,2,3,9,1,7,8,5,4,10,11,4,4]

export function bodySpec(style){
  const type=versions[style]??1
  const [length,width,y,belt,r,front,rear,a,b,c,d]=shapes[type]
  const tall=type===0 || type===5 || type===8 || type===9
  const roof=type===6?.798:type===8?.841:tall?.805:type===7?.779:.738
  const roofColor=type===7?0xfef5e3:type===9?0x191d22:null
  return {type,length,n:length/2,w:width/2,y,belt,r,front,rear,a,b,c,d,taxi:type===4,
    licence:style===12?'132':style===13?'057':'278',tall,axles:[front,rear],
    hinge:front+r+.061,split:type===7||type===10?.388:type===8?.164:.144,
    jamb:rear-r-.061,hingeX:width*.5-.063,
    coupe:type===7 || type===10,van:type===8,classic:type===6,roof,roofColor,
    tyreWidth:type===0 || type===9?.244:type===6 || type===7?.188:.209}
}

// La carrocería del tráfico conserva sus medidas al aparcar, arrancar
// desde una parada de taxi o retroceder para dejar paso.
const fleet=versions.map((_,id)=>bodySpec(id))
export const trafficSpec=v=>fleet[v.modelId??v.variant??v.style]||fleet[0]

// Negative index is the hand-built sports coupé. Taxi models only appear
// at a rank. The other bodies can be selected as the player's own car.
export const catalogue=[
  [-1,'Coupé deportivo','Deportivo',7.93,45,1],
  [10,'Compacto GT','Deportivo',7.27,43,.96],
  [3,'Compacto','Cinco puertas',5.92,38.5,.87],
  [2,'Urbano','Cinco puertas',5.18,36.4,.85],
  [6,'Urbano clásico','Tres puertas',4.71,34,.82],
  [1,'Berlina clásica','Cuatro puertas',4.92,37.5,.793],
  [5,'Berlina','Cuatro puertas',6.41,40,.92],
  [11,'Familiar','Cinco puertas',5.67,39,.84],
  [0,'Todocamino','Cinco puertas',5.54,39,.78],
  [4,'Todocamino GT','Cinco puertas',6.44,41.5,.92],
  [8,'Monovolumen','Cinco plazas',4.92,36.5,.756],
  [7,'Furgoneta','Reparto',4.16,33.3,.688]
].map(([id,name,category,accel,max,pitch])=>{
  const b=id<0?null:bodySpec(id)
  return {id,name,category,accel,max,pitch,b,
    lift:b?b.van?.151:b.tall?.091:b.y<1.46?-.056:0:0,
    base:b?b.rear-b.front:2.788}
})
export const wheelDesign=style=>[0,4,5,2,6,1,4,7,3,3,6,0,3,3][style]??0
const byId=new Map(catalogue.map(e=>[e.id,e]))
export const personal=c=>c && !c.bus && !c.work && c.garage>=0?byId.get(c.garage):null

// Las vías del cupé son distintas. El semiancho de la banda se expresa
// como fracción del ancho total y la caída del hombro como fracción del
// radio. El dibujo y el contacto con los bordillos usan el mismo perfil.
export const coupe={w:.96,n:2.324,front:-1.394,rear:1.394,axles:[-1.394,1.394],
  r:.353,belt:.908,y:1.405,tyreWidth:.27,treadRatio:.411,shoulderDrop:.08,
  hinge:-.902,split:.764,hingeX:.915}
const taxi=bodySpec(9)
export const roadBody=c=>personal(c)?.b||(c.work?.kind==='taxi'?taxi:coupe)
export const halfTrack=(b,front)=>b===coupe?(front?.832:.849):b.hubX??b.w-b.tyreWidth*.426

// Coche de prácticas del recinto. El asiento, la dirección y los dos
// ejes usan el origen en el centro de la batalla, a ras del suelo.
export const kart={eje:.526,via:.418,radio:.166,largo:1.689,ancho:1.031,limite:10/3.6}
