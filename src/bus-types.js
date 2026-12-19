import { pose } from './math.js'

// Metres from the body centre, looking along -Z. Doors determine where a
// bus stops, whereas the axles, bumpers and body define how it can turn.
export const electric={start:-6,end:6,width:2.528,hubX:1.141,axles:[-3.267,2.669],doors:[-5.078,-.128,4.619],
  probes:[-4.836,-2.934,-.96,.965,2.911,4.817],radius:1.1}
export const pivot=5.287,tow=3.856
export const articulated={start:-5.453,end:4.772,width:2.528,hubX:1.141,axles:[-2.731,3.126],doors:[-4.505,.476],
  probes:[-4.34,-2.36,-.44,1.56,3.728],radius:1.1}
export const trailer={start:-3.341,end:3.411,width:2.528,hubX:1.141,axles:[.625],doors:[-1.566],trailer:true,
  probes:[-2.174,0,2.209],radius:1.1}
export const mini={start:-4.234,end:4.234,width:2.08,hubX:.877,axles:[-3.157,1.943],doors:[-1.816,3.49],
  probes:[-3.285,-1.625,0,1.63,3.309],radius:.94}
// The microbus has a bonnet and the front door behind the first axle.
// Transform the whole instrument panel, including moving parts, together.
mini.desk=pose(.051,.036,-3.326)
mini.desk[0]=.864
mini.desk[5]=.921
mini.desk[10]=.926
export const design=car=>car.articulated?articulated:car.line===1?mini:electric
export const isArticulated=line=>line===11 || line===12 || line===19
