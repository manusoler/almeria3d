import { distance } from './math.js'

// Entre las casas bajas hay unos cuatro metros de fachada a fachada.
// Dejar paso por el lado de los impares, junto a la proa de Santa
// María. La horquilla, la escalera y la salida a Sereno no se mueven.
export function crucesBajas(roads){
  const n=roads.length
  for(let i=0;i<n;i++){
    const t=roads[i],p=t.points
    if(t.name!=='Calle Cruces Bajas' || p.length!==7 || distance(p[0],[-650.73,21.13])>.035)continue
    const base={...t,lanes:1,kerbs:[-1,-1],crucesBajas:true}
    if(!t.oneway && distance(p[1],[-636.09,22.28])<.035){
      roads[i]={...base,width:2.372,points:p.slice(0,2)}
      roads.push({...t,points:p.slice(1)})
    }else if(t.oneway && distance(p[6],[-763.98,15.81])<.035){
      roads[i]={...base,width:2.244,points:[p[0],[-655.903,17.713],[-657.79,15.567],
        [-660.53,13.963],[-662.492,12.962],[-669.066,9.689],[-675.41,6.851],[-681.53,4.432],p[2]]}
      roads.push({...base,width:3.413,points:p.slice(2)})
    }
  }
}
