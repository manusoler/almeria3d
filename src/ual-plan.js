import { offset } from './math.js'

// The two long walks align most of the campus. The older college, the
// seafront road and the auditorium each have their own bearing.
export const university=[5304,1185,-.363]
export const onCampus=(u,v)=>offset(university,u,v,university[2])
export const campusFrame=(u,v,turn=0)=>[...onCampus(u,v),university[2]+turn]
export const college=campusFrame(116.7,78,-.0917)
export const campusPoint=(x,z)=>offset([0,0],x-university[0],z-university[1],-university[2])
export function academicPlot(x,z){
  if(x<4890 || x>5740 || z<797 || z>1496)return false
  const [u,v]=campusPoint(x,z)
  return u> -306 && u<380 && v> -236 && v<132 && !(u< -244 && v< -129)
}
export function campusPaving(land,park,plaza){
  const area=(fn,u,v,w,d)=>fn([[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]].map(a=>onCampus(...a)))
  area(park,32,-45,697,366)
  area(plaza,253.4,-181,218.61,94.82)
  area(plaza,-79.01,167.52,102.2,74.18)
  area(park,148,132,202,67)
  area(plaza,6,-50,20,344)
  area(plaza,27,-1,569,16)
  area(plaza,70,-132,617,12)
  area(plaza,-145,-62,15,368)
  area(plaza,-216,37,97,46)
  area(plaza,78,-61,116,117)
  area(plaza,170,-63,60,122)
  area(plaza,273,44,114,90)
  area(plaza,108,89,116,73)
  area(plaza,147,-175,26,93)
  area(plaza,319,-14,116,26)
  // Maintain the local levels of the terraces and approaches without
  // changing either of the two bus roads bordering the campus.
  const pad=(u,v,w,d,y,edge=10,a=0)=>land.platform(...onCampus(u,v),w*.5,d*.5,a+university[2],edge,y)
  pad(6,-1,40,36,3.015,14)
  pad(114,83,151,108,3.092,12,-.0917)
  pad(-221,29,100,59,3.82,13)
  pad(79,-176,105,83,4.073,13)
  pad(80,-54,108,99,3.672,16)
  pad(306,51,128,75,3.115,11,.0413)
  pad(302.13,52.61,46.94,28.655,2.25,8.47,.0386)
  pad(7.7,141.5,17,17,2.035,5)
  pad(-16,188.4,18,18,2.066,5)
}
