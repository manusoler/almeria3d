import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { along, bounds, distance, pose } from './math.js'
import { M } from './mesh.js'

const cemento=0xb3a99b,chapa=0xb4b6af,valla=0xc45327,metal=0x6a6e6c

function cierre(m,w,y,detalle){
  const n=Math.ceil(w/2.5),d=w/n
  m.box(0,y+.868,-.047,w,3.349,.122,chapa,M.metal)
  m.box(0,y+2.55,-.046,w,.126,.203,metal,M.metal)
  if(!detalle)return
  for(let i=0;i<=n;i++)m.box((i-n/2)*d,y+1.207,-.026,.111,2.696,.162,metal,M.metal)
  for(let i=0;i<n*11;i++)m.box((i+.5-n*5.5)*d/11,y+1.17,.029,.066,2.692,.051,chapa,M.metal)
  m.box(.511,y+1.681,.081,1.311,.548,.069,0xe0b44a,M.metal)
  letters(m,'OBRAS',[.511,y+1.681,.123],[1,0],1.07,.277,0x353330)
  for(const s of [-1,1]){
    m.box(s*w*.394,y+1.182,.066,.551,.561,.044,0xf6efdd,M.metal)
    for(let i=0;i<5;i++)paño(m,s*w*.394,y+1.321-i*.069,.104,.361-i*.018,.028,0x585963,M.metal)
  }
}

function estructura(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz),forjados=[4.319,7.574,10.829]
  for(const cota of forjados)m.polygon(p,y+cota,cemento,M.plaster,4)
  for(const i of [0,2]){
    const f=frente(p,i)
    m.at(pose(f.x,y,f.z,f.yaw),()=>{
      const suelo=city.land.base(f.x,f.z)-y
      cierre(m,f.w,suelo,detalle)
      const w=f.w-.451
      paño(m,0,2.104,-4.342,w,4.619,0x95604b,M.brick,[0,0,w/3,1])
      for(const s of [-1,1])paño(m,s*w*.374,7.355,-5.474,w*.225,6.586,0x924e39,M.brick,[0,0,1,2])
      for(const x of [-w/2,0,w/2]){
        m.box(x,5.791,-.488,.435,10.763,.475,cemento,M.plaster)
        if(detalle)for(const u of [-.128,.128])for(const v of [-.611,-.36])
          m.box(x+u,11.436,v,.029,1.134,.029,0x7d4631,M.metal)
      }
      for(const h of forjados){
        m.box(0,h-.161,-.225,f.w,.342,.478,cemento,M.plaster)
        for(let k=0;k<6;k++)m.box((k-2.5)*w/5,h+.512,-.145,.051,1.054,.051,valla,M.metal)
        for(const z of [.478,1.016])m.box(0,h+z,-.134,w,.072,.072,valla,M.metal)
      }
      if(detalle)for(let k=0;k<2;k++){
        const x=(k?1:-1)*2.354,h=forjados[k]
        m.box(x,h+.56,-1.92,2.746,1.121,1.163,0xbd6e4a,M.brick)
        m.box(x,h+.072,-1.92,2.936,.143,1.242,0x916440,M.iroko)
      }
    })
  }
  // Soportes interiores entre medianeras, visibles entre los forjados.
  for(const d of [.23,.47,.71]){
    const a=along(p[1],p[2],d),c=along(p[0],p[3],d)
    for(const k of [.04,.503,.965]){
      const [x,z]=along(a,c,k)
      m.box(x,y+5.556,z,.437,11.03,.448,cemento,M.plaster)
    }
  }
  return true
}

// La finca en obras une el Paseo con la calle San Francisco. Se cierra
// en los dos extremos sin dar por terminado el bajo comercial previsto.
export function obrasPaseo(city,finca,mercado){
  const paseo=finca(13.61,17.3),sanFrancisco=finca(-1.27,18.96)
  if(!paseo || !sanFrancisco || city.buildingAt(4,6,1))return
  const p=contorno(paseo),s=contorno(sanFrancisco),c=contorno(mercado)
  if(p.length!==4 || s.length!==5 || c.length!==4 || distance(p[2],s[0])>.15)return
  const points=[p[1],c[1],c[0],s[1],p[2]]
  city.addBuilding({points,type:'construction',height:12.048},bounds(points))
  city.buildings.at(-1).modelo=estructura
}
