import { clamp, mix, smooth } from './math.js'

// The Andarax is channelled through the eastern plain. Sample its centre
// once per metre of northing, preserving gaps in incomplete exports.
const north=-4700,south=2490
export class Channel {
  constructor(lines){
    this.east=new Float32Array(south-north+1)
    this.top=south;this.bottom=north
    for(const line of lines||[])for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i]
      const length=b[1]-a[1]
      if(Math.abs(length)<.001 || Math.abs((b[0]-a[0])/length)>4)continue
      const start=Math.max(north,Math.ceil(Math.min(a[1],b[1])))
      const end=Math.min(south,Math.floor(Math.max(a[1],b[1])))
      for(let z=start;z<=end;z++){
        const x=mix(a[0],b[0],(z-a[1])/length)
        if(x<2560 || x>4850)continue
        this.east[z-north]=x
        this.top=Math.min(this.top,z)
        this.bottom=Math.max(this.bottom,z)
      }
    }
    let previous=0
    for(let i=0;i<this.east.length;i++){
      if(this.east[i]===0)continue
      if(previous && i-previous<54 && Math.abs(this.east[previous]-this.east[i])<76) {
        for(let j=previous+1;j<i;j++)this.east[j]=mix(this.east[previous],this.east[i],(j-previous)/(i-previous))
      }
      previous=i
    }
    this.outlines=[]
    let left=[],right=[]
    for(let z=this.top;z<=this.bottom+8;z+=8){
      const x=this.center(z),r=this.radius(z)
      if(!x){
        if(left.length>1)this.outlines.push(left.concat(right.reverse()))
        left=[];right=[]
      }else{
        left.push([x-r,z]);right.push([x+r,z])
      }
    }
  }
  center(z){
    if(z<this.top || z>this.bottom)return 0
    const i=Math.floor(z)-north
    const a=this.east[i],b=this.east[i+1]
    return a && b?mix(a,b,z-Math.floor(z)):a
  }
  radius(z){
    return 54+6*smooth(-1650,-300,z)+12*smooth(1840,2120,z)
  }
  edge(x,z){
    if(x<2080 || x>5260)return Infinity
    const u=this.center(z)
    return u?Math.abs(x-u)-this.radius(z):Infinity
  }
  lift(x,z,h){
    const e=this.edge(x,z)
    if(e>185)return h
    // Damp the slopes of the approach roads. The drivable surface continues
    // over the lowered terrain all the way from one abutment to the other.
    const delta=clamp(4.09-h*.22,0,3.8)*smooth(this.top,this.top+98,z)*smooth(this.bottom,this.bottom-127,z)
    return h+delta*(1-smooth(5,185,e))
  }
  bed(x,z,h){
    const e=this.edge(x,z)
    if(e>0)return h
    const r=1-smooth(-8,0,e)
    const cut=Math.min(h-.22,5.641)*smooth(this.top,this.top+98,z)*smooth(this.bottom,this.bottom-39,z)
    return h-cut*r
  }
}
