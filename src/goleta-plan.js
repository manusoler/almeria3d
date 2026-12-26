// West edge of the fairground, south of the access to Preferencia.
// The festival walks and the organisation of the stands are an interpretation
// of the night fair, kept separate from the public driving network.
export const gate=[2894,236,Math.PI/2],wheel=[3078,287,Math.PI/2]
// El paseo y la calzada comparten el mismo cruce. Redondear el extremo
// del paseo por separado deja la conexión peatonal a unos décimos de mm.
export const accesoConciertos=[2835.056,649]
export const natacion=[2945,1013,Math.PI/2],mc=[2898,-192,Math.PI*.514]
export const goletaPlots=[
  {id:'feria',x:3007,z:457,rx:149,rz:379},
  {id:'subestacion',x:2893,z:28,rx:38,rz:41},
  {id:'arcos',x:2898,z:-192,rx:38,rz:31},
  {id:'natacion',x:2945,z:1013,rx:119,rz:139}
]
export const goletaPlaces=[
  ['Recinto Ferial · Portada',2894,236,'plaza',[2869.6,236.18],[2897,236],-.284,[2863.8,235]],
  ['Noria de la Feria',3078,287,'plaza',[3036,285],[3078,287],-.281,[2847,283]],
  ['Club Natación Almería',2945,1013,'stadium',[2844,976],[2889,977.18],-.034,[2823,976]],
  ['McDonald’s del Estadio',2898,-192,'plaza',[2862,-189],[2898,-192],-.054,[2850,-189]]
]
export const fairOutline=[[2858,85],[3063,79],[3147,236],[3173,629],[3088,853],[2896,855],[2852,506]]

export function goletaDistrict({way,walk,polygon,data,circle,ring,goleta}){
  const plaza=circle(2844,236,19.713,9.174)
  // The regional ring road stays outside this precinct. Continue to the
  // eastern side only via the public access and the paths into the fair.
  way('Calle Acebo',[ring[0],[2654,213],[2744,225],plaza[16]],12.71,{lanes:4})
  way('Calle Árbol del Paraíso',[[2843,-149],[2842,-86],[2843,126],[2844,139],plaza[8]],13.912,{lanes:4})
  way('Calle Árbol del Paraíso',[plaza[24],[2843,362],[2842,497],accesoConciertos,[2833,694],[2827,818]],13.912,{lanes:4})
  way('Camino del Jaúl Bajo',[[2827,818],[2823,976],[2820,1132]],8.59)
  way('Camino de la Goleta',[goleta[24],[2197,358],[2273,364],[2382,401],[2501,432],[2635,459],[2733,478],[2842,497]],10.7)
  const slant={lanes:2,oneway:'yes'}
  way('Calle Árbol del Caucho',[ring[24],[2517,276],[2509,336],[2501,432],[2493,556],[2488,647],[2483,710]],8.1)
  way('Calle Árbol de la Seda',[[2654,213],[2645,350],[2635,459],[2627,574],[2618,665],[2609,761]],12.874,{lanes:4})
  way('Calle Árbol del Amor',[[2744,225],[2739,358],[2733,478],[2722,679],[2714,741]],7.47)
  way('Calle Galán de Noche',[[2509,336],[2645,350],[2739,358],[2843,362]],6.984)
  way('Lateral Avenida Vega de Acá',[[2108,396],[2053,485],[2017,579],[1997,648],[1995,752]],6.15)
  way('Calle Periodista Manuel Falces Aznar',[[2053,485],[2168,501],[2265,520],[2356,533],[2493,556],[2627,574]],7.49,slant)
  way('Calle Antonio Franco Navarro',[[2722,679],[2618,665],[2488,647],[2349,624],[2188,622],[2017,579]],7.41,slant)
  way('Calle La Flauta Mágica',[[2349,624],[2356,533],[2361,474],[2357,392.51]],7)
  way('Calle de Fernando Roda Segura',[[2383,219],[2392,306],[2509,336]],6.8)
  way('',[[1593,757],[1960,761],[1995,752],[2325,793],[2609,761],[2827,818]],9.65)
  way('',[[2820,1132],[2965,1161],[3265,1136],[3379,1133]],8.22)
  way('',[[2843,-149],[2850,-189],[2863,-218],[2915,-222],[2952,-213],[2972,-186],[3004,-136]],8.8)
  way('',[[2863,-218],[2910,-247]],8.8)
  way('',[[2972,-186],[3017,-221]],7.7)
  const lane=points=>way('',points,6.1,{highway:'service',service:'parking_aisle'})
  lane([[2850,-189],[2862,-157],[2923,-154],[2934,-188],[2952,-213]])
  way('McAuto',[[2923,-154],[2923,-174],[2916,-178],[2913,-185],[2913,-198],[2907,-208],[2887,-209],[2877,-207],[2869,-209],[2863,-218]],4.14,
    {highway:'service',service:'parking_aisle',oneway:'yes'})
  lane([[2854,105],[2889,98],[2887,73],[2843,126]])
  polygon('parking',[[2850,-221],[2950,-224],[2956,-149],[2854,-123]])
  polygon('parking',[[2863,56],[3043,54],[3052,121],[2864,121]])
  polygon('plaza',fairOutline)
  polygon('plaza',[[2830,869],[3058,871],[3054,1148],[2832,1139]])
  polygon('park',[[3165,242],[3264,221],[3304,731],[3241,886],[3127,898],[3190,650]])
  polygon('park',[[2733,522],[2824,527],[2822,673],[2727,671]])
  polygon('plaza',[[2867,158],[2867,115],[2964,112],[2989,130],[2964,154]])
  // Three entrances and wide walks leading to the attractions, the open
  // dining area and the concert enclosure. Access for cars ends at the gate.
  walk('Paseo de la Feria',[plaza[0],[2894,236],[2938,236],[2990,236],[3036,236],[3111,236]],6.246)
  walk('Paseo de la Feria',[[2938,141],[2938,236],[2938,311],[2938,408],[2938,535],[2938,649],[2938,809]],5.32)
  walk('',[[2843,362],[2894,370],[2938,408],[3036,408],[3111,408]],4.137)
  walk('',[[2842,497],[2897,511],[2938,535],[3036,535],[3111,535]],4.351)
  walk('',[[2844,139],[2938,141],[3036,141],[3036,236],[3036,287],[3036,408],[3036,535],[3036,649],[3036,809]],4.6)
  walk('',[[2938,311],[2990,311],[3036,311]],4.392)
  walk('',[[3036,287],[3065,287]],3.348)
  walk('',[[3111,236],[3111,408],[3111,535],[3111,649],[3036,649],[2938,649],accesoConciertos],4.184)
  walk('',[[2823,976],[2841,976],[2874,979]],3.89)
  walk('',[[2850,-189],[2866,-189],[2880,-192]],3.085)
  data.stops.push([2834,297,'Recinto Ferial'],[2824,747,'Árbol del Paraíso'],[2631,409,'Árbol de la Seda'])
}
