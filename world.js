import * as T from './vendor/three.module.js'
import {RoundedBoxGeometry} from './vendor/rounded.js'
import {mergeGeometries} from './vendor/utils.js'
export {T}
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.025,160)
const renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas')})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const loader=new T.TextureLoader()
const sky=loader.load('sky.webp');sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping
scene.background=scene.environment=sky
scene.environmentIntensity=.66
scene.backgroundIntensity=1.13
scene.fog=new T.FogExp2(0xe5ebf0,.019)
const sun=new T.DirectionalLight(0xffebcb,3.2)
scene.add(sun,sun.target,new T.HemisphereLight(0xdbeaff,0xc0b6a4,.68))
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:60})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00014;sun.shadow.normalBias=.012;sun.shadow.radius=2
export function render(){
 sun.target.position.copy(truck.position)
 sun.position.set(-11,16,-9).add(truck.position)
 renderer.render(scene,camera)
}
export function resize(){
 camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,2100/innerWidth))
 renderer.setSize(innerWidth,innerHeight,false)
}
resize()
const mats=new Map()
function material(c){
 if(c.isMaterial)return c
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.68}))
 return mats.get(c)
}
function place(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
export function group(parent=scene,x=0,y=0,z=0){return place(parent,new T.Group(),x,y,z)}
function mesh(p,g,m,x,y,z){
 const o=place(p,new T.Mesh(g,material(m)),x,y,z)
 o.castShadow=o.receiveShadow=true;return o
}
function b(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function cyl(p,c,x,y,z,r,h,axis='y',n=24,top=r){
 const o=mesh(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z)
 if(axis==='x')o.rotation.z=Math.PI/2
 if(axis==='z')o.rotation.x=Math.PI/2
 return o
}
function ring(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,10,48),c,x,y,z)}
function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
function sign(p,str,x,y,z,w,h,rot=0,fg='#fff',bg='transparent'){
 const map=texture(512,128,(ctx,W,H)=>{
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 ctx.fillStyle=fg;ctx.font='1000 112px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,W/2,H*.55,490)
 })
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false}),x,y,z)
 o.rotation.y=rot;o.castShadow=false;return o
}
// Batch rigid pieces by material, keeping the movable joints independent.
function bake(p){
 const batches=new Map()
 for(const o of [...p.children]){
 if(!o.isMesh||!o.castShadow)continue
 o.updateMatrix()
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
 g.applyMatrix4(o.matrix)
 if(!batches.has(o.material))batches.set(o.material,[])
 batches.get(o.material).push(g);p.remove(o)
 }
 for(const [m,gs] of batches)mesh(p,mergeGeometries(gs),m,0,0,0)
}
const paint=(color,roughness=.28,metalness=.29)=>new T.MeshStandardMaterial({color,roughness,metalness})
const green=paint(0xb4d509,.235),iron=paint(0x252930,.37,.54),rim=paint(0x93989b,.32,.67),chrome=paint(0xd9e0e7,.17,.9),rubber=0x16181b,black=0x0d1013,seat=0x26282b,amber=0xff8000,yellow=0xffb600
const light= new T.MeshBasicMaterial({color:0xfff9e3})
const shade=texture(128,128,(ctx)=>{const g=ctx.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#000d');g.addColorStop(.56,'#0007');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)})
function ao(p,x,z,w,d,y=.009){
 const o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,y,z)
 o.rotation.x=-Math.PI/2;o.castShadow=false
}
export const truck=group(),wheels=[],mast=group(truck,0,.17,-1.07),carriage=group(mast)
ao(truck,0,0,2.45,4.1)
b(truck,iron,0,.32,.04,1.01,.35,2.06,.09)
b(truck,green,0,.48,.05,1.13,.29,1.09,.085)
b(truck,green,0,.67,.44,1.13,.46,.93,.12)
b(truck,green,0,.66,.995,1.21,.71,.68,.196)
b(truck,green,0,.91,.82,1.17,.3,.95,.134)
b(truck,iron,0,.87,1.293,.8,.239,.098,.046)
for(let i=0;i<5;i++)b(truck,black,0,.798+i*.036,1.344,.69,.018,.012)
sign(truck,'CLARK',0,.59,1.339,.58,.143,0,'#191d20')
b(truck,iron,0,.246,1.08,1.12,.19,.515,.084)
b(truck,iron,0,.623,-.23,1.05,.074,.91,.024)
b(truck,iron,0,.876,.32,1.04,.14,.807,.066)
b(truck,seat,0,1.01,.28,.59,.157,.58,.073)
b(truck,seat,0,1.295,.54,.57,.61,.149,.07).rotation.x=.17
for(let i=0;i<6;i++)b(truck,rubber,0,1.15+i*.062,.437+i*.011,.39,.018,.012,.005)
b(truck,black,0,1.62,.591,.345,.17,.12,.049)
b(truck,iron,0,.879,-.65,1.043,.48,.305,.064)
b(truck,black,0,1.115,-.62,1.061,.113,.356,.044)
cyl(truck,iron,-.138,1.114,-.413,.064,.583).rotation.x=.43
export const steering=group(truck,-.138,1.36,-.29)
steering.rotation.x=-1.09
ring(steering,black,0,0,0,.184,.019);cyl(steering,iron,0,0,0,.054,.066,'z')
for(let i=0;i<3;i++){
 const a=i*2.094;b(steering,iron,.095*Math.cos(a),.095*Math.sin(a),0,.17,.027,.021).rotation.z=a
 cyl(truck,iron,.21+i*.09,1.12,-.283,.012,.39).rotation.x=-.31
 cyl(truck,i===0?amber:black,.21+i*.09,1.311,-.347,.03,.077)
}
cyl(steering,rubber,0,.166,.044,.028,.069,'z')
b(truck,iron,0,2.18,.052,1.149,.088,1.47,.032)
b(truck,black,0,2.231,.04,1.071,.03,1.31,.011)
for(let i=-4;i<=4;i++)b(truck,iron,i*.11,2.254,.04,.057,.024,1.19,.011)
cyl(truck,black,.4,2.278,.622,.081,.073)
export const beacon=paint(amber)
cyl(truck,beacon,.4,2.37,.622,.061,.126,'y',24,.047)
for(const s of [-1,1]){
 b(truck,iron,s*.519,1.56,.66,.097,1.23,.13,.021).rotation.x=.058
 b(truck,iron,s*.519,1.536,-.64,.085,1.27,.101,.018).rotation.x=.119
 b(truck,iron,s*.511,2.091,-.685,.159,.115,.106,.021)
 b(truck,light,s*.511,2.091,-.741,.131,.08,.015,.006)
 b(truck,rubber,s*.53,2.09,.754,.167,.104,.085,.018)
 b(truck,0xba1710,s*.53,2.09,.801,.133,.066,.015,.005)
 b(truck,iron,s*.621,1.809,-.664,.19,.028,.033)
 b(truck,iron,s*.7,1.85,-.67,.112,.188,.051,.024)
 b(truck,rim,s*.7,1.85,-.642,.093,.165,.008)
 b(truck,green,s*.514,.803,-.705,.285,.133,.78,.058)
 b(truck,iron,s*.52,.729,-.7,.284,.041,.747,.014)
 b(truck,black,s*.56,.475,-.089,.07,.183,.441,.025)
 b(truck,iron,s*.591,.38,-.089,.131,.041,.49,.011)
 for(let j=0;j<8;j++)b(truck,rim,s*.616,.402,-.28+j*.055,.071,.004,.014)
 b(truck,iron,s*.569,.716,.425,.012,.17,.6)
 sign(truck,'CLARK',s*.58,.718,.425,.531,.136,s*Math.PI/2)
 sign(truck,'25',s*.612,.762,.984,.195,.117,s*Math.PI/2,'#16191a')
 for(const front of [true,false]){
 const r=front?.332:.264,z=front?-.726:.826
 const joint=group(truck,s*.494,r,z),wheel=group(joint)
 wheels.push({joint,wheel,front,r})
 ao(truck,s*.494,z,.61,.82)
 cyl(wheel,rubber,0,0,0,r*.96,.218,'x',48)
 for(const side of [-1,1])ring(wheel,rubber,side*.08,0,0,r*.823,r*.15).rotation.y=Math.PI/2
 for(let i=0;i<38;i++){
 const a=Math.PI*i/19
 b(wheel,0x202124,0,r*.97*Math.cos(a),r*.97*Math.sin(a),.19,.019,r*.125).rotation.x=a
 }
 for(const [rad,x,c] of [[.62,.121,rim],[.545,.127,iron],[.477,.133,rim],[.259,.146,iron],[.18,.156,rim]])cyl(wheel,c,s*x,0,0,r*rad,.02,'x',40)
 for(let j=0;j<8;j++)cyl(wheel,iron,s*.153,r*.354*Math.cos(.785*j),r*.354*Math.sin(.785*j),.014,.029,'x',6)
 bake(wheel)
 }
 for(const x of [.388,.483])b(mast,iron,s*x,1.004,0,.058,2.133,.164,.008)
 b(mast,rim,s*.441,1,.021,.03,2.035,.09)
 cyl(mast,black,s*.302,.61,.037,.048,1.28)
 cyl(mast,chrome,s*.302,1.596,.037,.031,.77)
 cyl(mast,iron,s*.239,1,0,.014,1.99)
 for(let j=0;j<60;j++)b(mast,black,s*.239,.05+j*.032,0,.04,.023,.04)
 b(carriage,iron,s*.539,.557,-.118,.041,1.12,.055,.006)
 b(carriage,iron,s*.285,.329,-.205,.114,.677,.054,.009)
 b(carriage,iron,s*.285,0,-.744,.114,.043,1.11,.008)
 b(carriage,rim,s*.285,0,-1.308,.113,.031,.026)
}
b(mast,iron,0,2.018,0,.986,.115,.146)
for(const y of [.18,.538,1.108])b(carriage,iron,0,y,-.132,1.109,.087,.095,.007)
for(let i=-3;i<=3;i++)b(carriage,iron,i*.134,.826,-.128,.022,.519,.035)
for(const p of [truck,mast,carriage,steering])bake(p)
const road=loader.load('asphalt.webp');road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(26,26);road.anisotropy=12;road.colorSpace=T.SRGBColorSpace
const ground=mesh(scene,new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({map:road,bumpMap:road,bumpScale:.042,roughness:.88,color:0xc0c0c0}),0,0,0)
ground.rotation.x=-Math.PI/2;ground.castShadow=false
const yard=group()
const lines=paint(0xf4b829,.77,0)
lines.map=road;lines.color.multiplyScalar(4)
export const obstacles=[]
function block(x,z,w,d){obstacles.push({x,z,w,d});ao(scene,x,z,w*1.65,d*1.55)}
for(const s of [-1,1]){
 b(yard,lines,s*9,.002,0,.1,.004,26)
 b(yard,lines,0,.002,s*10,18,.004,.1)
 for(let i=-4;i<=4;i++)b(yard,lines,s*10,.002,i*2,2,.004,.083).rotation.y=-.72
 for(let i=-2;i<=2;i++){
 const x=s*8.5,z=4*i
 block(x,z,.38,.38)
 b(yard,rubber,x,.041,z,.398,.08,.398,.029)
 cyl(yard,0xff5006,x,.335,z,.16,.56,'y',24,.042)
 for(const h of [.3,.445])cyl(yard,0xfefefe,x,h,z,.163-(h-.09)*.21,.081,'y',24,.146-(h-.09)*.21)
 }
}
function container(x,z,c,y=0){
 if(!y)block(x,z,6.1,2.49)
 b(yard,c,x,y+1.3,z,6.05,2.6,2.37)
 for(const s of [-1,1]){
 for(let j=-15;j<=15;j++)b(yard,c,x+j*.19,y+1.3,z+s*1.196,.092,2.45,.088)
 for(const h of [.064,2.54])b(yard,c,x,y+h,z+s*1.19,6.1,.126,.103)
 for(let j=-1;j<=1;j++)b(yard,iron,x+s*3.035,y+1.3,z+j*1.113,.074,2.53,.06)
 for(const a of [-.93,-.24,.24,.93])cyl(yard,rim,x+s*3.08,y+1.3,z+a,.024,2.37)
 sign(scene,'NORTHLINE',x,y+1.74,z+s*1.25,2.73,.56,s>0?0:Math.PI)
 }
}
for(let i=-2;i<=2;i++){
 container(i*6.3,13.3,[0x94412a,0x274559,0x99432a,0x233b44,0x863523][i+2])
 if(i%2)container(i*6.3,13.3,0x34455a,2.6)
}
for(const s of [-1,1]){
 for(let j=-1;j<=1;j++)container(s*14.4,j*4,j?0x34475a:0x9a4029)
 const x=s*10
 cyl(yard,iron,x,4,-9,.083,8)
 b(yard,iron,x,8,-9,1.61,.068,.12)
 for(let i=-1;i<=1;i++)b(yard,rim,x+i*.57,7.8,-9,.43,.33,.16).rotation.x=.38
}
b(yard,0xa8aaac,0,4.15,-15,44,8.3,6)
for(let i=-135;i<=135;i++)b(yard,0xcdd0cd,i*.16,4.2,-11.991,.043,8.3,.056)
b(yard,iron,0,8.3,-12,44,.27,.51)
b(yard,iron,0,5.5,-11.39,44,.123,1.62)
b(yard,yellow,0,5.444,-10.57,44,.13,.041)
for(let i=-3;i<=3;i++){
 const x=i*5.8
 b(yard,iron,x,2.4,-11.81,4.37,4.8,.4)
 b(yard,0x697277,x,2.2,-11.59,3.88,4.4,.1)
 for(let j=1;j<27;j++)b(yard,iron,x,j*.156,-11.53,3.886,.013,.023)
 for(let j=-1;j<=1;j++)b(yard,0x172737,x+j*1.14,2.31,-11.49,1.014,.382,.043,.021)
 sign(scene,'0'+(i+4),x,6.69,-11.83,2.099,1.43,0,'#252f36')
 for(const s of [-1,1]){
 cyl(yard,yellow,x+s*2.129,.538,-11.01,.102,1.077)
 for(let j=0;j<3;j++)cyl(yard,iron,x+s*2.129,.441+j*.22,-11.01,.104,.117)
 }
}
export const pallet=group()
for(const x of [-.54,0,.54])b(pallet,0x91633d,x,.083,0,.117,.119,1.17)
for(let i=-3;i<=3;i++)b(pallet,0xd4a56a,0,.155,i*.173,1.2,.03,.148)
for(const z of [-.515,0,.515])b(pallet,0xb88455,0,.012,z,1.2,.024,.148)
for(const x of [-.29,.29])for(const z of [-.29,.29])for(let j=0;j<2;j++){
 b(pallet,j?0xb48354:0xaa7646,x,.39+j*.443,z,.573,.439,.573,.009)
 b(pallet,0xc59866,x,.611+j*.443,z,.07,.004,.57)
 if(z>0)sign(pallet,'↑↑  035',x,.418+j*.443,.579,.28,.088,0,'#111','#eee')
}
for(const x of [-.355,.355]){
 b(pallet,iron,x,1.059,0,.025,.008,1.164)
 for(const s of [-1,1])b(pallet,iron,x,.604,s*.581,.025,.929,.006)
}
bake(pallet)
for(const s of [-1,1])for(let j=-1;j<=1;j++)for(let l=0;l<=(j===0?2:0);l++){
 const o=pallet.clone()
 scene.add(o);o.position.set(s*9.97,l*1.066,5.2+j*1.3)
 if(!l)block(o.position.x,o.position.z,1.2,1.2)
}
export const bays=[]
for(const [x,name,col] of [[0,'A',0xffc600],[5,'B',0x32dbec]]){
 for(const s of [-1,1]){
 b(yard,col,x+.96*s,.005,-5,.081,.005,2.01)
 b(yard,col,x,.005,-5+.969*s,1.92,.005,.082)
 }
 const marker=group(scene,x,1.69,-5)
 const badge=sign(marker,name,0,0,0,1.83,.64,0,'#111',x?'#5de6ed':'#ffcf24')
 badge.scale.x=.42;badge.material.side=T.DoubleSide
 bays.push(marker)
}
bake(yard)

// Instrument cluster angled toward the operator.
const cluster=group(truck,.232,1.274,-.55)
cluster.rotation.x=-.72
b(cluster,iron,0,0,0,.31,.157,.06,.018)
const screen=texture(512,224,()=>{})
const display=mesh(cluster,new T.PlaneGeometry(.274,.122),new T.MeshBasicMaterial({map:screen}),0,0,.031)
display.castShadow=false
let lastReadout
export function instruments(v,h){
 const speed=Math.abs(v*3.6).toFixed(1),height=Math.round(h*100),gear=v===0?'N':v>0?'D':'R'
 const id=gear+speed+'/'+height
 if(lastReadout===id)return
 lastReadout=id
 const c=screen.image.getContext('2d')
 c.fillStyle='#08151a';c.fillRect(0,0,512,224)
 c.fillStyle='#ffcd28';c.font='bold 46px Arial';c.fillText(gear,24,61)
 c.fillStyle='#e4ffff';c.font='bold 91px monospace';c.fillText(speed,20,157)
 c.font='bold 36px Arial';c.fillText('km/h',245,155);c.fillText(height+' cm',351,61)
 for(let i=0;i<23;i++){
 c.fillStyle=i<Math.abs(v)*7?'#f2b827':'#34474b';c.fillRect(26+i*20,182,15,20)
 }
 screen.needsUpdate=true
}

const modules=new Map()
export function setCourse(r){
 for(const m of modules.values())m.root.visible=false
 if(!r)return
 if(!modules.has(r.course)){
 const root=group(),fixtures=group(root)
 const tall=pallet.clone()
 root.add(tall);tall.visible=false
 for(const o of r.cones){
 if(o.post){
 for(const z of [-.81,.81])b(fixtures,0x15447a,o.x,1.31,o.z+z,.113,2.62,.112)
 continue
 }
 b(fixtures,rubber,o.x,.035,o.z,.352,.074,.352)
 cyl(fixtures,0xff5500,o.x,.331,o.z,.162,.554,'y',20,.035)
 cyl(fixtures,0xffffff,o.x,.344,o.z,.107,.091,'y',20,.083)
 }
 if(r.level){
 const h=r.level
 b(fixtures,0x59606a,5,h-.06,-5,2.22,.12,1.71)
 b(fixtures,0xf57d11,5,h-.065,-4.131,2.25,.131,.051)
 if(r.course==='rack'){
 b(fixtures,0xf57d11,5,2.49,-4.131,2.25,.131,.051)
 for(const s of [-1,1])for(let i=0;i<4;i++)b(fixtures,0x204275,5+s*1.1,.31+i*.62,-5,.043,.049,1.74).rotation.x=i%2?.35:-.35
 }else b(fixtures,0x454b52,5,h/2,-5.05,2.13,h,1.57)
 for(const s of [-1,1])b(fixtures,0x32dbec,5+s*.884,h+.006,-5,.06,.012,1.68)
 }
 if(r.course==='ramp'){
 const slope=group(root,0,.25,2.9833);slope.rotation.x=-Math.atan(.12)
 b(slope,0x595d60,0,-.28,0,4,.56,4.197)
 b(fixtures,0x595d60,0,.25,8.085,4,.5,6.04)
 for(const s of [-1,1]){
 b(slope,yellow,s*1.947,.045,0,.105,.1,4.197)
 b(fixtures,yellow,s*1.947,.545,8.085,.105,.1,6.04)
 }
 for(let j=0;j<16;j++)b(slope,rim,0,.005,-2+j*.26,3.78,.009,.032)
 }
 const gates=r.gates.map(({x,z,dir,r:radius},i)=>{
 const g=group(root,x,r.course==='ramp'&&z>4?.5:0,z)
 const hoop=ring(g,dir?0x18f0df:0xff3425,0,.025,0,radius,.034);hoop.rotation.x=Math.PI/2
 const badge=sign(g,dir?String(i+1):'STOP',0,1.7,0,1.24,.49,0,dir?'#102327':'white',dir?'#3ff4da':'#be2917')
 return {g,badge}
 })
 bake(fixtures)
 modules.set(r.course,{root,tall,gates})
 }
 const module=modules.get(r.course)
 module.root.visible=true
 return module
}
