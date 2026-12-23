// «Palmeras de San Isidro». Vals original en re mayor para cuarteto.
// Cada fila es un compás de 3/4. Los dos violines llevan pares de nota
// y duración en corcheas. Al final van las tres notas del acompañamiento
// de la viola, el bajo y la respuesta grave del violonchelo.
const bars=[
  [[66,2,69,1,74,1,76,1,74,1], [62,4,66,2], 57,62,57,38,45],
  [[73,3,71,1,69,2],           [64,2,67,2,64,2], 57,61,57,37,45],
  [[66,1,69,1,71,2,74,2],     [62,2,66,2,69,2], 54,59,54,47,42],
  [[71,4,69,1,67,1],          [62,2,67,1,66,1,64,2], 59,62,59,43,38],
  [[66,2,69,1,74,1,78,2],     [62,2,66,2,69,2], 57,62,57,42,45],
  [[76,1,74,1,71,2,67,2],     [67,2,64,2,59,2], 55,59,55,40,47],
  [[69,2,71,1,69,1,73,2],     [64,2,67,2,64,2], 57,61,55,45,40],
  [[74,6],                    [66,2,64,1,62,1,61,2], 54,57,54,38,38],

  [[74,4,76,2],               [59,2,62,1,66,1,69,1,66,1], 54,59,54,47,42],
  [[78,3,76,1,73,2],          [61,3,64,1,66,2], 58,61,58,42,49],
  [[74,2,73,1,71,1,69,2],     [66,2,64,2,62,2], 59,62,59,47,42],
  [[67,2,71,4],               [59,1,62,1,67,2,64,2], 55,59,55,43,38],
  [[71,1,73,1,74,2,78,2],     [62,2,66,4], 59,62,59,47,42],
  [[79,2,78,1,76,1,74,2],     [64,2,67,2,71,2], 55,59,55,40,47],
  [[73,1,74,1,76,2,71,2],     [69,2,64,1,67,1,64,2], 57,61,57,45,40],
  [[73,4,69,2],               [64,2,61,2,57,2], 55,57,55,45,45],

  [[66,2,69,1,74,1,76,1,74,1], [62,4,66,2], 57,62,57,38,45],
  [[73,3,71,1,69,2],           [64,2,67,2,64,2], 57,61,57,37,45],
  [[71,1,74,1,79,2,78,2],      [62,2,67,2,71,2], 59,62,59,43,38],
  [[76,3,74,1,71,2],           [67,1,66,1,64,2,59,2], 55,59,55,40,47],
  [[69,2,74,1,76,1,78,2],      [66,4,69,2], 57,62,57,42,45],
  [[79,1,78,1,76,2,73,2],      [71,1,69,1,67,2,64,2], 55,61,57,45,40],
  [[74,2,69,2,66,1,69,1],      [66,2,64,2,61,2], 54,57,55,38,45],
  [[74,6],                     [66,6], 57,57,57,38,38]
]

export const title='Palmeras de San Isidro'
export const beats=bars.length*3
export const sections=['Paseo','En la fuente','Regreso']
export const voices=['Violín I','Violín II','Viola','Violonchelo']
export const stage=.462,podium=-3.11
// Posiciones compartidas por sillas, atriles, instrumentos y cámaras.
export const players=[[-2.65,-5.627,.82],[-.961,-6.813,.26],[.961,-6.813,-.26],[2.65,-5.627,-.82]]
  .map(([x,z,a],i)=>({x,z,a:Math.PI-a,style:[13,6,9,16][i]}))

// Las corcheas de una misma ligadura comparten objeto. La duración del
// arco en la imagen y la del sonido provienen exactamente de esta tabla.
function part(index){
  const line=[]
  let bow=1
  for(const [bar,[v1,v2,a,b,c,bass,answer]] of bars.entries()){
    const notes=[v1,v2,bar===bars.length-1?[a,6]:[a,2,b,2,c,2],
      bass===answer?[bass,6]:[bass,4,answer,2]][index]
    for(let i=0;i<notes.length;i+=2){
      const length=notes[i+1]/2
      const gain=[.88,.689,.583,.91][index]*(line.length%6===0?1.12:1)*(bar>=8 && bar<16?(index===1?1.36:.827):1)
      const note={pitch:notes[i],start:line.length/2,length,bow,gain}
      for(let j=0;j<length*2;j++)line.push(note)
      bow=-bow
    }
  }
  return line
}
export const score=voices.map((_,i)=>part(i))
export const noteAt=(s,i)=>score[i][Math.min(2*beats-1,Math.floor(s.beat*2+1e-8))]
