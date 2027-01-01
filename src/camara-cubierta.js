// Holgura bajo las correas para el plano cercano de la cámara.
const holgura=.2

// Inclinación máxima con la que la mirada llega al jugador por debajo de
// una marquesina. Solo cuenta la cubierta que la línea cruza de abajo
// arriba: si entra por encima del alero, ya no hay nada que salvar.
// Cuando el coche sale con el ojo aún bajo la cubierta, `held` mantiene
// la mirada baja hasta que el ojo también sale, sin atravesar la chapa.
// Cada cubierta guarda su centro, su giro, sus dos semiejes, la altura
// libre en el eje largo y lo que sube hacia cada alero.
export function canopyPitch(city,ax,ay,az,forward,range,pitch,held=false){
  const list=city.canopies
  if(!list?.length || pitch<=0)return pitch
  const rise=Math.tan(pitch)
  let limit=pitch
  for(const k of list){
    const u=ax-k.x,v=az-k.z,far=k.w+k.d+range
    if(Math.abs(u)>far || Math.abs(v)>far)continue
    const a=u*k.c+v*k.s,b=v*k.c-u*k.s
    const da=-forward[0]*k.c-forward[1]*k.s,db=forward[0]*k.s-forward[1]*k.c
    // Retenida, la mirada no sube hasta que el ojo se aparta del alero.
    const w=k.w+(held?1:0),d=k.d+(held?1:0)
    let t0=0,t1=range
    if(Math.abs(da)<1e-8){
      if(Math.abs(a)>w)continue
    }else{
      const m=(-w-a)/da,n=(w-a)/da
      t0=Math.max(t0,Math.min(m,n))
      t1=Math.min(t1,Math.max(m,n))
    }
    if(Math.abs(db)<1e-8){
      if(Math.abs(b)>d)continue
    }else{
      const m=(-d-b)/db,n=(d-b)/db
      t0=Math.max(t0,Math.min(m,n))
      t1=Math.min(t1,Math.max(m,n))
    }
    if(t1<=t0+1e-6)continue
    const under=t=>city.land.base(ax-forward[0]*t,az-forward[1]*t)+k.h+k.rise*Math.abs(b+db*t)-holgura
    if(ay+rise*t0>=under(t0) && !(held && t1>=range))continue
    const check=t=>{
      const top=under(t)
      if(ay+rise*t>top)limit=Math.min(limit,Math.atan((top-ay)/t))
    }
    check(t1)
    // El canalón central es el punto más bajo entre las dos aguas.
    const ridge=k.rise && Math.abs(db)>1e-8?-b/db:-1
    if(ridge>t0 && ridge<t1)check(ridge)
  }
  return Math.max(limit,Math.min(pitch,.03))
}
