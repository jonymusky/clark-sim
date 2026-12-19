export const courses={
 basic:['Traslado básico|Basic transfer','Recogé el pallet A, entregalo en B mirando al galpón y retirá las horquillas.|Pick up A, deliver to B facing the warehouse and withdraw the forks.'],
 precision:['Pasillo y parada|Aisle and stop','Con carga, detené el centro del vehículo en la marca STOP. Entrá entre los conos y descargá en B.|With the load, stop the center of the truck on STOP. Enter the cone lane and unload at B.'],
 slalom:['Eslalon con carga|Loaded slalom','Con el pallet, pasá el centro del vehículo por los tres portales en orden hacia adelante. Entregá en B.|With the pallet, drive forward through the three gates in order with the truck center. Deliver at B.'],
 reverse:['Reversa con carga alta|Tall load in reverse','Con la carga alta, cruzá los tres portales en reversa con el centro del vehículo. Después entregá en B.|With the tall load, reverse through the three gates in order with the truck center. Then deliver at B.'],
 ramp:['Rampa de doble sentido|Two-way ramp','Con carga, subí en reversa por la rampa hasta el portal. Volvé por la rampa hacia adelante y entregá en B.|Reverse up the ramp with the load to the gate. Return forward down the ramp and deliver at B.'],
 dock:['Muelle de carga|Loading dock','Recogé A. Frente al muelle elevá a 95 cm, avanzá despacio y apoyá en B a 84 cm. Retirá recto antes de bajar.|Pick up A. At the dock raise to 95 cm, approach slowly and set down at B at 84 cm. Withdraw straight before lowering.'],
 rack:['Estantería|Pallet rack','Recogé A. Frente al rack elevá a 120 cm, avanzá despacio y apoyá en B a 110 cm. Retirá recto antes de bajar.|Pick up A. At the rack raise to 120 cm, approach slowly and set down at B at 110 cm. Withdraw straight before lowering.']
}
export function layout(id){
 const gates=[],cones=[]
 const gate=(x,z,dir,r=1.25)=>{
 gates.push({x,z,dir,r})
 if(dir)for(const s of [-1,1])cones.push({x:x+s*(r+.71),z,w:.35,d:.35})
 }
 if(id==='precision'){
 gate(5,.15,0,.86)
 for(const x of [3.75,6.25])for(const z of [-5,-3.7,-2.4])cones.push({x,z,w:.36,d:.36})
 }
 if(id==='reverse'){gate(0,-.6,-1);gate(-1.55,4.05,-1);gate(.25,7.8,-1)}
 if(id==='slalom'){gate(-5.6,4,1);gate(-3.7,.25,1);gate(-5.6,-3.6,1)}
 if(id==='ramp'){gate(0,6.5,-1);gate(0,-.45,1)}
 const level=id==='rack'?.98:id==='dock'?.72:0
 if(level)for(const x of [3.9,6.1])cones.push({x,z:-5,w:.12,d:1.8,post:true})
 return {gates,cones,level}
}
export const elevation=(x,z)=>Math.abs(x)<=2?Math.max(0,Math.min(.5,(z-.9)*.12)):0
