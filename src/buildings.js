import { flatRoof } from './azoteas.js'
import { centroPublico, fachadaPublica } from './edificios-publicos.js'
import { fachadaComercial } from './edificios-comerciales-fachadas.js'
import { cubiertaComercial } from './edificios-comerciales-cubiertas.js'
import { area, distance, pick, random } from './math.js'
import { M, rgb, tint, UP } from './mesh.js'
import { molinosLow } from './molinos-plan.js'
import { isRegiones } from './regiones-plan.js'
import { frontage, isChanca } from './chanca.js'
import { greenhouse } from './vega.js'
import { historic } from './city.js'
import { paredesPaso, tramosCerrados } from './pasajes.js'
import { elevationType, elevationUV, residentialDetails } from './balcones.js'
import { ensanche } from './ensanche.js'
import { drawFronts } from './tiendas.js'
import { alzadoCentro } from './frentes-centro.js'
import { letters } from './lettering.js'
import { lobby, mirador, smallHouses, streetSide, warehouse } from './fachadas.js'
import { streetFinish } from './mobiliario.js'
import { dibujarNave, naveComun } from './industria.js'
import { casaBaja } from './popular.js'

const plaster=[0xfffffa,0xfffcf5,0xfffffd,0xf4f1ed,0xeee9e5,0xffe6c6,0xffedd6,0xfff9f0,0xedd3b6,0xe2ddd3,0xffdfae]
const pastels=[0xffd69a,0xfffbee,0xdbe4df,0xacf1ee,0x72b9dc,0xf7b997,0xe6c2a9,0xfff8ea,0xf0af6e]
const walls=[0xefe9d7,0xf5ebde,0xdcc4a5,0xf4e6d1,0xe6e1d8]
const shopsLively=[0,1,1,1,2,3,1,3],shopsQuiet=[0,1,1,1,1,1,3,1,1]
const shopUV=[0,1,2,3].map(i=>[.003,i*.25+.003,.997,(i+1)*.25-.003])
// Entre las dos persianas de locales.webp quedan la reja, la entrada y
// los buzones. Conservar su proporción en los paños sin sitio para garajes.
const portalUV=[.27,.253,.738,.497]
const puertaRejaUV=[.27,.253,.632,.497],puertaBuzonUV=[.418,.253,.738,.497]
const secondaryShops=[0,3,2,3]
const shopShade=[.68,.68,.94,.94]

function pitchedRoof(mesh,pts,b,y,trim){
  const red=b.seed%2===0?0xab6140:0xc57651
  const p=pts.map(([x,z])=>[x,y,z])
  const a=distance(pts[0],pts[1]),d=distance(pts[1],pts[2])
  if(a>d)p.push(p.shift())
  const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
  const lo=mid(p[0],p[1]),hi=mid(p[2],p[3])
  const t=b.roof==='gabled'?0:b.roof==='pyramidal'?.5:Math.min(.5,.46*Math.min(a,d)/Math.max(a,d))
  const ridge=(a,c)=>[a[0]*(1-t)+c[0]*t,y+b.rise,a[2]*(1-t)+c[2]*t]
  const u=ridge(lo,hi),v=ridge(hi,lo)
  const c=t===0?trim:red,mat=t===0?M.plaster:M.tile
  mesh.tri(p[0],p[1],u,c,mat)
  mesh.tri(p[2],p[3],v,c,mat)
  if(t===.5){
    mesh.tri(p[1],p[2],u,c,mat)
    mesh.tri(p[3],p[0],u,c,mat)
  }else{
    mesh.quad(p[1],p[2],v,u,red,M.tile,[0,0,Math.max(a,d)/2,Math.min(a,d)/4])
    mesh.quad(p[3],p[0],u,v,red,M.tile,[0,0,Math.max(a,d)/2,Math.min(a,d)/4])
  }
}

export function drawBuilding(mesh,b,city,detail) {
  if(b.modelled || b.modelo?.(mesh,b,city,detail))return
  // En un pasaje con techo y escaparates propios los alzados recortan
  // sus dos portadas. Mantener el nivel de los demás locales de la finca.
  if(b.interiorPasaje){
    b.interiorPasaje(mesh,detail)
    b={...b,passages:null,clearance:0}
  }
  if(b.type==='greenhouse' && !b.minHeight && !b.facades?.size)return greenhouse(mesh,b,city,detail)
  const rand=random(b.seed),{cx:x,cz:z}=b,height=b.height-(b.rise||0)
  const outer=b.outer||(area(b.points)>0?b.points.slice().reverse():b.points)
  const rings=[outer]
  if(b.holes)for(const h of b.holes)rings.push(area(h)<0?h.slice().reverse():h)
  const raised=b.minHeight||b.clearance||0
  const datum=b.datum?city.land.base(...b.datum):city.land.base(x,z),base=datum+raised, top=datum+height
  const floors=b.levels && !b.clearance?b.levels:Math.max(1,Math.round((height-raised-.6)/3.2))
  const old=historic(x,z)||b.style===4||b.era===1, newArea=b.style===6||b.era===5||b.era===6||(x>1660 && z>200) || z<-1620
  const industrial=/industrial|warehouse|garage|shed|factory/.test(b.type)
  if(naveComun(b,industrial))
    return dibujarNave(mesh,b,city,outer,detail)
  const comercio=!industrial && !b.modelo && b.comercio
  const centro=!industrial && !comercio && centroPublico(city,b,outer,base,top,floors)
  const low=!b.plinth && !raised && ((floors<=2 && !industrial) || x<-950)
  const facade=industrial?M.plaster:low?M.barrio:elevationType(b,rand,old,newArea)
  const shade=rgb(pick(rand,low?pastels:plaster))
  const roofColor=pick(rand,walls)
  const shops=!raised && (floors>1 || b.plinth) && !low && !industrial
  if(raised)mesh.polygon(outer,base,0x8c8278,M.plaster,5,b.holes)
  const trim=pick(rand,[0xe6ded0,0xece9df,0xd2cabc,0xd3c2a5,0xebe6d9])
  if(b.passages)paredesPaso(mesh,b,city,base,trim,detail)
  const shift=Math.floor(rand()*7)
  const shopTypes=old || z>1100 || (x<540 && z>0)?shopsLively:shopsQuiet
  let finish
  for (const p of rings)for (let i=0;i<p.length;i++){
    const shopType=pick(rand,shopTypes)
    const a=p[i],f=p[(i+1)%p.length],length=distance(a,f)
    if (length<.12) continue
    const dx=(f[0]-a[0])/length,dz=(f[1]-a[1])/length
    const n=[-dz,0,dx]
    const ya=city.land.base(...a), yb=city.land.base(...f)
    const bottomA=raised?base:ya-.32,bottomB=raised?base:yb-.32
    const pos=(u,y,v)=>[a[0]+u*dx-dz*v,y,a[1]+u*dz+dx*v]
    const panel=(start,end,y0,y1,depth,col,m=M.plain,uv,ao)=>
      mesh.quad(pos(start,y0,depth),pos(end,y0,depth),pos(end,y1,depth),pos(start,y1,depth),col,m,uv,n,ao)
    if(b.passages){
      for(const [l,r] of tramosCerrados(b,a,f)){
        panel(l,r,Math.min(ya,yb)-.34,base,.002,trim,M.plaster,[0,0,(r-l)/3.2,1],[.65,.65,.92,.92])
        const jamba=Math.min(.14,(r-l)*.5)
        for(const k of [l,r-jamba])panel(k,k+jamba,Math.min(ya,yb)-.32,base,.066,0xe1d6c3,M.plaster)
      }
      panel(0,length,base-.12,base+.14,.12,trim)
    }
    const lip=(y,d,h,c)=>{
      const a=pos(0,y,0),b=pos(length,y,0),e=pos(length,y,d),f=pos(0,y,d)
      mesh.quad(a,b,e,f,tint(c,.73),M.plain,undefined,[0,-1,0])
      panel(0,length,y,y+h,d,c)
      if (y<top-.3) mesh.quad(pos(0,y+h,d),pos(length,y+h,d),pos(length,y+h,0),pos(0,y+h,0),c,M.plain,undefined,UP)
    }
    const hasWindows=length>2.65 && top-Math.max(ya,yb)>1.65 && !industrial
    const floorH=(top-base-.22)/floors
    const rows=p===outer && b.facades?.get(i)
    // Una fachada medida se respeta también en oficinas y edificios
    // públicos. El resto de sus paños conserva el modelo institucional.
    const alzado=p===outer && !industrial && b.frentesCentro?.[i]
    const frente=alzado && (!centro || typeof alzado==='function')
    let level=Math.min(top,raised?base:base+floorH+.21)
    if(frente && b.dintelesCentro?.[i]>level)level=b.dintelesCentro[i]
    if(rows)drawFronts(mesh,rows,city,top,level,detail)
    if(frente){
      alzadoCentro({m:mesh,b,i,a,f,w:length,base,top,ya,yb,plantas:floors,nivel:level,filas:rows,detalle:detail})
      continue
    }
    if(comercio){
      fachadaComercial({m:mesh,b,forma:comercio,detalle:detail,exterior:p===outer,i,filas:rows,
        pos,n,base,plantas:floors,ancho:length,alto:top,sueloA:bottomA,sueloB:bottomB,ya,yb,nivel:level})
      continue
    }
    if(rows){
      if(!raised){
        const groundAt=u=>ya+(yb-ya)*u/length
        mesh.quad(pos(0,ya-.501,.012),pos(length,yb-.501,.012),
          pos(length,level,.012),pos(0,level,.012),trim,M.plaster,[0,0,length/3.5,1.08],n,[.64,.64,.95,.95])
        let left=.024
        for(let j=0;j<=rows.length;j++){
          const right=rows[j]?.l??length-.024
          const gap=right-left
          if(gap>1.16){
            const panes=Math.max(1,Math.round(gap/3.715))
            for(let k=0;k<panes;k++){
              const l=left+gap*k/panes+.127,r=left+gap*(k+1)/panes-.127,mid=(l+r)/2
              const y=groundAt(mid),w=r-l
              if(y+1.828>level)continue
              panel(l,r,y-.207,level-.136,.026,0x585552,M.metal)
              panel(l+.071,r-.071,y-.182,level-.254,.037,trim,M.shutter,[0,0,w,level-y+.182])
              if(detail)panel(l+.071,r-.071,y+.12,y+.17,.061,0x696b6b,M.metal)
            }
          }
          left=rows[j]?.r
        }
      }
      if(level>top-.05){
        if(detail)lip(top-.131,.153,.149,trim)
        continue
      }
    }
    if(centro){
      fachadaPublica({m:mesh,b,forma:centro,detalle:detail,exterior:p===outer,i,filas:rows,
        pos,n,panel,base,plantas:floors,ancho:length,alto:top,sueloA:bottomA,sueloB:bottomB,ya,yb})
      continue
    }
    // Skip openings on party walls. A short ray beyond the facade also
    // picks up joined houses set at a slight angle to the street.
    if(!rows && b.style!=null && p===outer && !industrial && !raised){
      const other=city.buildingAt((a[0]+f[0])*.5-.794*dz,(a[1]+f[1])*.5+.794*dx)
      if(other && other!==b){
        panel(0,length,Math.min(ya,yb)-.56,top+.276,.002,roofColor,M.plaster)
        continue
      }
    }
    if(b.party && !rows){
      const {a,direction,left,right}=b.party
      const u=dx*Math.cos(a)+dz*Math.sin(a),v=dx*Math.sin(a)-dz*Math.cos(a)
      // Common walls stay blind. The end houses turn a second facade
      // towards the cross-street, leaving the rhythm of the row intact.
      if(u*direction<.95 && !(left && v<-.95) && !(right && v>.95)){
        panel(0,length,Math.min(ya,yb)-.63,top+.276,.002,roofColor,M.plaster)
        continue
      }
    }
    if(!rows && !industrial && !raised && p===outer){
      const hilera=height<12.88 && (b.party||b.style===5||isChanca(x,z)||isRegiones(x,z)||molinosLow(x,z))
      if((hilera || facade===M.barrio) && casaBaja(mesh,city,b,i,length,pos,ya,yb,top,floors,hilera,detail))continue
      if(hilera){
        frontage(mesh,b,detail,length,pos,panel,ya,yb,top,i,b.party||isRegiones(x,z)||molinosLow(x,z))
        continue
      }
    }
    const seed=Math.abs(b.seed+43501*i)
    if(!rows && !raised && p===outer && length>4.3 && Math.abs(ya-yb)<1.17){
      const clear=top-Math.max(ya,yb)
      if(industrial && clear>2.66 && streetSide(city,pos,length)){
        warehouse(mesh,pos,length,ya,yb,top,seed,finish??=streetFinish(x,z),detail)
        continue
      }
      if(facade===M.barrio && !b.rise && floors<=2 && length<35.5 && clear>2.56*floors &&
          clear<4.67*floors && streetSide(city,pos,length)){
        smallHouses(mesh,pos,length,ya,yb,top,floors,seed,finish??=streetFinish(x,z),detail)
        continue
      }
    }
    const ground=!raised && (!!rows || shops && p===outer && hasWindows && top>Math.max(ya,yb)+(b.plinth?2.54:4.2))
    const y0=ground?Math.min(top,base+floorH+.21):bottomA
    const y1=ground?y0:bottomB
    let mat=hasWindows?facade:M.plaster
    const levels=floors-(ground?1:0)
    const uv=elevationUV(mat,length,levels,shift)
    const w=uv[2]-uv[0]
    const bottom=ground?.82:.61
    const street=detail && p===outer && ground && length>6 && streetSide(city,pos,length)
    if(street)finish??=streetFinish(x,z)
    if(!ground || levels)mesh.quad(pos(0,y0,0),pos(length,y1,0),pos(length,top,0),pos(0,top,0),
      mat===M.plaster?trim:shade,mat,uv,n,[bottom,bottom,1,1])
    const reps=ground && !rows?Math.max(1,Math.round(length/13.7)):0
    if (reps) {
      const base=u=>bottomA+(bottomB-bottomA)*u/length
      for(let j=0;j<reps;j++){
        const l=j*length/reps,r=(j+1)*length/reps
        let shop=j===0 && length>6?shopType:1
        // Alternar usos solo en tramos sin portal en relieve. Reservar
        // una entrada para la finca y respetar los locales cartografiados.
        const entrance=(seed+j)%3!==0
        if(j && !entrance && (shopType===1 || reps>2) &&
            (shopTypes===shopsLively || (seed>>>4)%4===0)){
          shop=secondaryShops[((seed>>>7)+j)%4]
          if(j===1 && shop===shopType)shop=shop===3?2:3
        }
        let panelUV=shopUV[shop]
        if(shop===1 && r-l<6.56)
          panelUV=r-l>=4.8?portalUV:seed%2?puertaRejaUV:puertaBuzonUV
        mesh.quad(pos(l,base(l),0),pos(r,base(r),0),pos(r,y1,0),pos(l,y0,0),
          shade,M.shops,panelUV,n,shopShade)
        if(street && shop===1 && entrance && Math.abs(ya-yb)<.74)
          lobby(mesh,pos,l,r,base((l+r)*.5)+.277,y0,finish.paint,seed+j)
        if(detail && !j && (shop===3 || shop===2 && b.seed%2===0)){
          const names=shop===3?['AZAHAR','LINO','MAR DE ALBORÁN','ÍNDALO','LAS CONCHAS','MODA SUR','MIRADOR']:
            ['LA ESPIGA','PAN Y DULCE','EL HORNO','LA TAHONA','MIGA']
          const name=names[Math.abs(b.seed+i*3)%names.length]
          const wide=(r-l)*.86,mid=(l+r)*.5,h=y0-.465
          const sign=shop===3?[0x395b5e,0x263344,0x7d604e][Math.abs(b.seed)%3]:0x743c2e
          panel(mid-.5*wide,mid+.5*wide,h-.429,h+.373,.044,sign)
          letters(mesh,name,pos(mid,h,.062),[dx,dz],wide*.91,.721,0xffefcf)
        }
      }
    }
    if (length<2.6) continue
    if(detail)lip(top-.145,.225,.21,trim)
    if (reps) {
      // El ancho de los pilares y el color del toldo también cuentan
      // en la secuencia que elige la tienda del siguiente paño.
      if(detail)lip(y0-.12,.17,.19,trim)
      for (let k=0;k<length+.01;k+=length/reps) {
        const f=.17+.055*rand()
        if(!detail)continue
        const floor=ya+(yb-ya)*k/length-.18
        panel(Math.max(.003,k-f),Math.min(length-.003,k+f),floor,y0,.044,trim,M.plaster,[0,0,.4,2])
      }
      const fill=shopType===0 && length>8 && length<28 && pick(rand,[0x417e62,0x315e51,0xb36a45,0x34646a])
      if (detail && fill) {
        // El toldo de la cafetería termina antes del siguiente portal.
        const span=length/reps,strips=Math.floor(span/.3)
        for(let j=0;j<strips;j++) {
          const left=.4+j*(span-.8)/strips,right=.4+(j+1)*(span-.8)/strips
          const color=j%2?0xf9eece:fill
          mesh.quad(pos(left,y0-.75,1.33),pos(right,y0-.75,1.33),pos(right,y0-.21,.06),pos(left,y0-.21,.06),color,M.cloth)
          panel(left,right,y0-.93,y0-.748,1.33,color)
        }
      }
    }
    if(!detail)continue
    if(p===outer && !industrial && hasWindows && length>3.1 && (ground || raised) &&
      !city.buildingAt?.((a[0]+f[0])*.5-dz*1.04,(a[1]+f[1])*.5+dx*1.04,.02,Math.min(height-.5,raised+4.41))){
      if(ensanche(mesh,city,b,i,length,mat,uv,pos,top,y0,levels,street))continue
      residentialDetails(mesh,b,i,length,mat,uv,pos,top,y0,levels,detail,street?finish:null)
    }
    if (mat===M.levante || mat===M.centro || mat===M.vega) {
      for (let k=0;k<levels;k++) {
        const y=y0+(top-y0)*k/levels
        if (mat===M.centro) {
          if (length>6) {
            const count=Math.max(1,Math.round(w*4))
            for (let j=0;j<count;j++) {
              const u=length*(j+.5)/count, span=Math.min(.99,length/count*.36)
              const l=u-span,r=u+span,f=.35
              const yb=y+.27
              const band=(top-y0)/levels
              if(street && count>=3 && seed%4!==2 && k<2 && j===1+seed%(count-2) && band>2.673){
                mirador(mesh,pos,u,yb,span*1.117,band-.212,finish.paint,seed)
                continue
              }
              mesh.quad(pos(l,yb,0),pos(r,yb,0),pos(r,yb,f),pos(l,yb,f),trim)
              panel(l,r,yb-.08,yb+.048,f,trim)
              panel(l,r,yb+.69,yb+.729,f,0x303134,M.metal)
              for(let h=0;h<=4;h++) panel(l+(r-l)*h/4,l+(r-l)*h/4+.027,yb+.04,yb+.7,f,0x373631,M.metal)
            }
          }
        } else {
          lip(y,.31,.126,trim)
          if (mat===M.vega) panel(0,length,y+.98,y+1.018,.12,0x566774,M.metal)
        }
      }
    } else if (length>6 && !raised) {
      panel(.09,.174,Math.min(ya,yb),top,.04,tint(trim,.72),M.metal)
    }
  }
  if(b.rise)return pitchedRoof(mesh,outer,b,top,trim)
  if(comercio?.recinto && cubiertaComercial(mesh,b,outer,top,detail))return
  flatRoof(mesh,b,city,rings,top,b.roofPaint??(comercio?.nave?0xd4d8d6:roofColor),trim,industrial||comercio?.nave,detail)
}
