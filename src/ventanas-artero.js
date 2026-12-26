import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'
import { ventana } from './ventanas.js'

export const blanco=0xf5f2eb,cemento=0xcecac1,acero=0x46525b,cristal=0x506671
const aluminio=0xa7a592

// El vidrio y los paños de ladrillo blanco quedan entre dos bandas de piedra.
// Las ventanas más altas llevan tres barras y los ojos de buey miran a la plaza.
export function cinta(m,x,y,w,n,detalle,h=1.913,barras=false){
  const paso=w/n
  paño(m,x,y,.018,w,h,blanco,M.buffBrick,[0,0,w/2.39,h/2.39])
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*paso
    ventana(m,u,y,.039,paso*.634,h,acero,cristal,detalle,2,!barras)
  }
  for(const s of [-1,1])m.box(x,y+s*(h*.5+.074),.095,w+.172,.146,.253,cemento,M.marble)
  if(barras)barandas(m,x,y-h/2,w)
}

function barandas(m,x,y,w){
  for(const t of [.22,.451,.682])m.box(x,y+t,.127,w,.035,.038,aluminio,M.metal)
  for(let j=0,n=Math.ceil(w/1.82);j<=n;j++)
    m.box(x+w*(j/n-.5),y+.357,.127,.027,.709,.035,aluminio,M.metal)
}

export function pisoEsquina(m,w,i,y,top,detalle){
  const v=top-.94
  // La ventana de la terraza gira en ángulo recto detrás del balcón curvo.
  if(i===0 || i===1){
    const l=i===0?2.379:0,n=i===0?4:5,d=(w-l)/n
    if(i===0)cinta(m,-w/2+4.41,y+1.414,8.48,3,detalle)
    for(let j=0;j<n;j++){
      const x=i===0?w/2-(j+.5)*1.369:(j+.5)*d-w/2
      ventana(m,x,y+1.492,.042,i===0?1.158:d*.776,2.486,acero,cristal,detalle,1)
    }
    const a=i===0?w/2-3.102:0
    m.box(a,v-.188,.412,i===0?8.451:w+.304,.184,.917,blanco,M.plaster)
    m.box(a,v-.177,.884,i===0?8.451:w+.304,.188,.071,cemento,M.marble)
  }else if(i===2)paño(m,0,y+1.61,.045,w,2.898,blanco,M.buffBrick,[0,0,w/2.39,1.21])
  else if(i===3)cinta(m,0,y+1.407,w-.161,2,detalle)
  if(i<=3)m.box(0,top-.099,.082,w+.156,.195,.275,cemento,M.marble)
}

export function frenteAlas(m,b,i,w,low,detalle){
  const h=b.height,mitad=(h+low)*.5
  if(b.alaArtero==='oeste' && i===1){
    for(const [x,a,n] of [[-13.53,7.953,3],[-3.63,9.201,4],[3.79,4.118,2]]){
      cinta(m,x+w*.5-5.771,low+1.414,a,n,detalle)
    }
    for(const u of [-19.052,-17.273,-14.659,-11.717,-8.824,-5.985]){
      const x=u+w*.5-5.771
      ventana(m,x,mitad+1.274,.053,1.027,1.923,acero,cristal,detalle,1)
      if(detalle)barandas(m,x,mitad+.318,1.037)
    }
    cinta(m,.775+w*.5-5.771,mitad+1.312,9.221,3,detalle,1.776,true)
    return true
  }
  if(b.alaArtero==='este'){
    if(i===1){
      cinta(m,w*.5-1.894,mitad+1.302,3.588,2,detalle,1.622,true)
      return true
    }
    if(i===2){
      for(const y of [low,mitad]){
        cinta(m,-.913,y+1.329,w-2.117,2,detalle,1.672,y===mitad)
        oculo(m,w*.5-.834,y+1.338,.065,.431,cemento,cristal,detalle)
      }
      return true
    }
  }
  return false
}
