import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'

const nogal=0x5c3628,marfil=0xffecd4,ocre=0xc99751,bronce=0x9e5e25,negro=0x30231c,dorado=0xf6ce73

// Miniaturas en sepia de vecinos imaginarios.
export function retrato(m,x,y,z,i){
  const fondo=i%2?0x473632:0x76544a,piel=i%3?0xf9dabc:0xd19c7a
  m.box(x,y,z,.704,.946,.066,bronce,M.metal)
  m.box(x,y,z+.035,.652,.881,.05,dorado,M.metal)
  paño(m,x,y,z+.064,.596,.818,fondo)
  for(const s of [-1,1])for(const t of [-1,1])
    m.ellipsoid(x+s*.313,y+t*.434,z+.056,.052,.059,.022,ocre,M.metal,8,4)
  m.at(pose(x,y,z+.065),()=>{
    for(let j=0;j<2;j++)m.ellipsoid(0,0,j*.003,.272-j*.017,.371-j*.014,.004,j?0xb79473:dorado,M.plaster,18,8)
    m.ellipsoid(0,-.209,.011,.197,.133,.008,negro,M.plaster,12,6)
    m.ellipsoid(0,-.136,.014,.078,.099,.009,marfil,M.plaster,10,5)
    m.ellipsoid(0,-.094,.019,.049,.051,.009,piel,M.plaster,9,5)
    const a=i%2?1:-1
    m.ellipsoid(-a*.031,.077,.022,.126,.165,.009,fondo,M.plaster,12,7)
    m.ellipsoid(a*.016,.045,.028,.102,.136,.01,piel,M.plaster,10,5)
    m.ellipsoid(a*.108,.028,.03,.032,.03,.011,piel,M.plaster,7,5)
    m.ellipsoid(a*.059,.076,.038,.016,.009,.006,negro,M.plaster,7,4)
    if(i%2)m.ellipsoid(.045,-.015,.035,.069,.021,.007,negro,M.plaster,9,5)
    if(i%3===1){
      m.box(0,.224,.029,.234,.135,.021,negro)
      m.box(0,.163,.042,.349,.023,.024,negro)
    }else m.ellipsoid(-a*.033,.179,.033,.128,.077,.011,negro,M.plaster,11,5)
  })
}

function radio(m){
  m.box(0,.147,0,.457,.294,.206,nogal,M.iroko)
  m.ellipsoid(0,.287,0,.228,.167,.101,nogal,M.iroko,14,7)
  m.ellipsoid(0,.269,.106,.166,.143,.014,dorado,M.plaster,18,6)
  for(let i=-3;i<=3;i++)
    m.box(i*.042,.264,.122,.019,.271-i*i*.011,.016,negro,M.iroko)
  m.box(0,.087,.11,.229,.071,.016,0xe68c47,M.lamp)
  for(const a of [-1,1])m.tube([a*.171,.084,.103],[a*.171,.084,.139],.032,.027,negro,M.porcelain,10)
  m.box(.034,.086,.122,.006,.062,.007,negro)
}

function reloj(m){
  m.box(0,.034,0,.373,.068,.168,ocre,M.metal)
  m.post(0,.06,0,.171,.112,bronce,M.metal,10,.041)
  m.tube([0,.27,-.036],[0,.27,.068],.176,.176,dorado,M.metal,20)
  m.tube([0,.27,.059],[0,.27,.074],.142,.142,marfil,M.porcelain,24)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    m.box(.122*Math.sin(a),.27+.122*Math.cos(a),.078,.011,.011,.008,negro)
  }
  m.tube([0,.27,.079],[-.059,.322,.079],.009,.006,negro,0,6)
  m.tube([0,.27,.081],[.102,.298,.081],.009,.005,negro,0,6)
}

export function aparador(m,d){
  m.at(pose(0,0,-d),()=>{
    m.box(0,.987,.149,6.943,1.976,.298,nogal,M.iroko)
    for(let i=-3;i<=3;i++){
      const a=i*.977
      retrato(m,a,2.978,.066,i+3)
      paño(m,a,1.342,.301,.931,1.181,0xe9d5b6)
      for(let j=0;j<3;j++){
        const h=.804+j*.405
        m.box(a,h,.391,.982,.042,.36,marfil,M.iroko)
        for(let k=0;k<5;k++){
          const x=a+(k-2)*.172,c=[0x90372b,0x35687c,0x8ac4c3,0xe08d42][(k+j+i+4)%4]
          m.post(x,h+.022,.461,.219,.067,c,M.porcelain,8)
          m.post(x,h+.102,.461,.052,.069,marfil,0,8)
          m.post(x,h+.241,.461,.032,.07,ocre,M.metal,8)
        }
      }
    }
    m.box(0,2.021,.312,7.144,.109,.686,0xd19f5d,M.iroko)
    for(const s of [-1,1])m.box(0,2.02+s*.034,.657,7.144,.012,.014,nogal)
    m.at(pose(1.944,2.076,.465),()=>radio(m))
    m.at(pose(.406,2.076,.444),()=>reloj(m))
    for(const x of [-2.771,-1.194,-.668,1.17,2.927]){
      m.post(x,2.076,.421,.036,.103,ocre,M.metal,10)
      m.post(x,2.112,.421,.234,.08,marfil,M.porcelain,9,.037)
      m.ellipsoid(x,2.334,.421,.076,.093,.076,marfil,M.porcelain,9,6)
      m.ellipsoid(x,2.482,.421,.053,.069,.054,marfil,M.porcelain,8,5)
    }
  })
}

export function piano(m,r,w){
  const a=1.001
  m.at(pose(w,0,a,Math.PI/2),()=>{
    m.box(0,.669,.184,1.622,1.339,.368,negro,M.iroko)
    m.box(0,1.337,.19,1.705,.055,.407,nogal,M.iroko)
    m.box(0,.732,.485,1.571,.134,.247,negro,M.iroko)
    for(const s of [-1,1]){
      m.post(s*.737,0,.508,.711,.047,negro,M.iroko,10)
      m.box(s*.737,.753,.475,.106,.238,.309,nogal,M.iroko)
      m.box(s*.074,.058,.455,.049,.032,.176,ocre,M.metal)
    }
    for(let i=0;i<52;i++){
      const x=(i-25.5)*.026
      m.box(x,.809,.49,.024,.021,.217,marfil,M.porcelain)
      if(![1,4].includes(i%7) && i<51)m.box(x+.013,.832,.45,.014,.032,.132,negro,M.porcelain)
    }
    m.box(0,.416,.949,.738,.09,.341,nogal,M.iroko)
    for(const s of [-1,1])for(const t of [-1,1])m.post(s*.314,0,.948+t*.121,.384,.029,nogal,M.iroko,7)
  })
  r.block(w-.583,a,1.166,1.792,1.372)
}

export function araña(m,x,z,alto){
  m.at(pose(x,alto-.991,z),()=>{
    m.post(0,0,0,1.022,.017,bronce,M.metal,8)
    m.post(0,.079,0,.192,.094,ocre,M.metal,12,.028)
    m.ellipsoid(0,.024,0,.111,.117,.111,dorado,M.metal,10,6)
    for(let i=0;i<6;i++)m.at(pose(0,0,0,TAU*i/6),()=>{
      m.tube([.042,.059,0],[.264,.008,0],.014,.016,ocre,M.metal,6)
      m.tube([.264,.008,0],[.414,.102,0],.016,.013,ocre,M.metal,6)
      m.post(.406,.087,0,.082,.051,bronce,M.metal,9,.026)
      m.ellipsoid(.406,.229,0,.051,.086,.051,0xffe6a1,M.lamp,8,5)
      m.post(.262,-.109,0,.113,.005,ocre,M.metal,6)
      m.post(.262,-.201,0,.098,.003,marfil,M.chrome,5,.037)
    })
  })
}
