import { letters } from './lettering.js'
import { M } from './mesh.js'
import { along, distance, offset } from './math.js'

const piedra=0xc6aa91,negro=0x343737,vidrio=0x556b71,azul=0x165594

function placa(m,x,y,z){
  m.box(x,y,z,.116,.917,.856,0xf5ebdf,M.metal)
  m.box(x,y,z,.137,.834,.78,azul,M.metal)
  for(const s of [-1,1])letters(m,'P',[x+s*.083,y,z],[0,-s],.654,.813,0xffffff,null,M.backlit)
}

// Cajas de escalera y ascensor. La parte de lamas rodea el núcleo ciego
// y el cerramiento acristalado mantiene a la vista los montantes.
export function accesoParking({m,at,city,p,rect},u,v,grande=false,giro=0){
  const w=grande?7.34:5.683,d=grande?2.871:1.946
  for(const x of [-w*.5,0,w*.5])for(const z of [-d*.5,d*.5]){
    const pos=p(...offset([u,v],x,z,giro))
    if(city.collision(...pos,.267) || city.net.surface(...pos,.24))return
  }
  rect(u,v,w,d,2.978,giro)
  at(u,v,giro,()=>{
    m.box(0,.054,0,w+.123,.763,d+.14,piedra,M.ashlar)
    m.box(0,1.581,0,w-.032,2.311,d-.047,vidrio,M.window)
    m.box(w*.318,1.637,0,w*.339,2.371,d,negro,M.metal)
    for(const s of [-1,1]){
      const z=s*d*.5
      for(let j=0;j<=5;j++)m.box(w*(j/5-.5),1.565,z,.104,2.431,.084,negro,M.metal)
      m.box(0,2.093,z,w,.081,.093,negro,M.metal)
      for(let i=0;i<17;i++)m.box(w*.32,.523+i*.123,z,w*.359,.057,.086,0x64625d,M.metal)
      for(let j=0;j<4;j++)m.box(s*w*.5,1.582,d*(j/3-.5),.107,2.371,.079,negro,M.metal)
    }
    m.box(0,2.873,0,w+.547,.173,d+.568,negro,M.metal)
    m.box(0,2.971,0,w+.488,.059,d+.5,0x727069,M.metal)
    m.box(0,2.783,0,w+.551,.041,d+.575,0x9d8b63,M.metal)
    placa(m,w*.5+.107,2.166,0)
    if(grande){
      // Pequeña figura reclinada sobre el acceso junto al mercado.
      const bronce=0x586151
      m.ellipsoid(1.171,3.126,.816,.804,.168,.247,bronce,M.metal)
      m.tube([1.489,3.13,.822],[2.102,3.337,.868],.196,.219,bronce,M.metal,9)
      m.ellipsoid(2.213,3.521,.912,.148,.176,.162,bronce,M.metal)
      for(const s of [-1,1]){
        m.tube([.899,3.159,.816+s*.093],[.186,3.239,.846+s*.119],.131,.087,bronce,M.metal,6)
        m.tube([.186,3.239,.846+s*.119],[-.542,3.061,.818+s*.136],.091,.066,bronce,M.metal,6)
        m.tube([2.042,3.319,.849+s*.198],[2.383,3.047,.852+s*.244],.078,.058,bronce,M.metal,5)
      }
    }
  })
}

export function ventilacion({m,rect,at},x,z){
  rect(x,z,1.664,1.369,3.032)
  at(x,z,0,()=>{
    m.box(0,.909,0,1.664,2.768,1.369,piedra,M.ashlar)
    m.box(0,2.724,0,1.69,.926,1.386,negro,M.metal)
    for(let i=0;i<9;i++)m.box(0,2.284+i*.109,0,1.713,.054,1.407,0x535451,M.metal)
    m.box(0,3.241,0,1.749,.116,1.424,negro,M.metal)
  })
}

export function pretil({city,m,p,rect,at},x,v,w,t,giro=0){
  if(city.net.surface(...p(x,v),.112) || city.collision(...p(x,v),.19))return
  rect(x,v,w,.193,t+.43,giro)
  at(x,v,giro,()=>{
    m.box(0,(t-.246)/2,0,w+.011,t+.246,.193,piedra,M.ashlar)
    m.box(0,t,0,w+.019,.087,.243,0xe9d5bd,M.marble)
    m.post(.07-w/2,t,0,.438,.038,negro,M.metal,6)
    m.box(0,t+.431,0,w+.023,.056,.076,negro,M.metal)
  })
}

// Las dos bocas de Purchena siguen la alineación de las vías de servicio.
// En la salida oeste el pretil gira con la curva de la rampa.
export function parkingPurchena(site,uv){
  accesoParking(site,...uv([-8.143,-185.61]),false,.624-site.a)
  for(const puntos of [
    [[-13.73,-179.89],[-9.63,-178.25],[-5.93,-177.98],[-1.056,-178.746]],
    [[23.75,-176.62],[34.63,-168.72],[36.64,-166.445]]
  ]){
    let paso=0
    for(let i=1;i<puntos.length;i++){
      const a=puntos[i-1],b=puntos[i],giro=Math.atan2(b[1]-a[1],b[0]-a[0])
      const d=distance(a,b),n=Math.ceil(d/2.274)
      for(let j=0;j<n;j++,paso++){
        const c=along(a,b,(j+.5)/n)
        for(const s of [-1,1]){
          const pos=uv(offset(c,0,2.257*s,giro))
          pretil(site,...pos,d/n+.035,1.016-.077*paso,giro-site.a)
        }
      }
    }
  }
}

// En el Mercado quedan libres tanto la entrada como el cruce de Ulpiano Díaz.
export function rampaMercado(site,u){
  const {m,rect,at}=site
  for(const s of [-1,1]){
    const v=s<0?3.884:8.165
    for(let i=0;i<6;i++)pretil(site,u+2*i,v,2,1.114-.095*i)
  }
  const v=8.579
  rect(u-.6,v,.248,.251,3.944)
  at(u-.6,v,0,()=>{
    m.post(0,0,0,3.994,.067,negro,M.metal,6)
    placa(m,0,3.72,0)
    m.box(0,2.983,0,.123,.493,.912,negro,M.metal)
    letters(m,'MERCADO',[.074,2.98,0],[0,-1],.763,.22,0xefe9dc,null,M.backlit)
  })
}
