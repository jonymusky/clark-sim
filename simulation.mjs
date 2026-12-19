import {createCones,dynamics} from './dynamics.mjs?v=4'
import {layout} from './courses.mjs?v=4'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const {sin,cos,abs,hypot}=Math
export class Run{
 constructor(limit,obstacles=[],course='basic'){
 this.course=course
 Object.assign(this,layout(course))
 this.movable=createCones(this.cones)
 this.roll=this.rollRate=this.pitch=this.pitchRate=0
 obstacles=[...obstacles,...this.cones.filter(o=>o.post)]
 this.passed=0
 Object.assign(this,{limit,obstacles,x:0,z:course==='ramp'?-.1:2,yaw:0,v:0,turn:0,h:.08,time:0,stage:0,events:[],score:100,warning:'',distance:0,peak:0,active:new Set()})
 }
 get load(){return {x:this.x-1.9*sin(this.yaw),z:this.z-1.9*cos(this.yaw)}}
 get gap(){return hypot(this.load.x-(this.stage?5:0),this.load.z+5)}
 get aligned(){return abs(this.load.x)<.13&&abs(this.yaw)<.125}
 get inserted(){return this.aligned&&abs(this.load.z+5)<.13}
 get gate(){return this.stage===1?this.gates[this.passed]:null}
 get docked(){return !this.gate&&this.gap<(this.course==='precision'?.16:.3)&&abs(this.yaw)<.24}
 get clear(){return this.stage===2&&hypot(this.load.x-this.drop.x,this.load.z-this.drop.z)>1.38}
 record(event,penalty=0){
 this.score=Math.max(0,this.score-penalty)
 this.events.push({event,penalty,seconds:+this.time.toFixed(2)})
 }
 tick(dt,keys){
 if(this.done)return
 this.time+=dt
 if(this.limit&&this.time>=this.limit){this.time=this.limit;this.done='timeout';return}
 const previous=this.active;this.active=new Set()
 const fault=(name,cost)=>{
 this.active.add(name)
 if(!previous.has(name)&&!this.events.some(e=>e.event===name&&this.time-e.seconds<1.5))this.record(name,cost)
 this.warning=name;this.until=this.time+1.4
 }
 if(this.time>this.until)this.warning=''
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 const drive=axis('w','s'),lift=axis('e','q')
 this.turn=approach(this.turn,axis('a','d')*.91,dt*2.8)
 let v=approach(this.v,drive>0?3.4:drive<0?-2.5:0,dt*(drive*this.v<0||!drive?3.5:1.55))
 if(keys.has(' '))v=approach(this.v,0,dt*6)
 const old=[this.x,this.z,this.yaw]
 const angle=this.yaw+v*dt*Math.tan(this.turn)/1.55
 // The front axle follows the heading. Rear steering swings the counterweight.
 this.x+=.726*(sin(angle)-sin(this.yaw))-sin(angle)*v*dt
 this.z+=.726*(cos(angle)-cos(this.yaw))-cos(angle)*v*dt
 this.yaw=Math.atan2(sin(angle),cos(angle))
 const overlap=(offset,r,o)=>{
 const x=this.x-offset*sin(angle),z=this.z-offset*cos(angle)
 return hypot(Math.max(0,abs(x-o.x)-o.w/2),Math.max(0,abs(z-o.z)-o.d/2))<r
 }
 const hits=o=>[[-.81,.62],[0,.64],[.68,.65],[1.35,.41],[1.95,this.stage===1?.78:.44]].some(([d,r])=>overlap(d,r,o))
 const source={x:0,z:-5,w:1.2,d:1.2}
 const onRamp=this.course==='ramp'&&this.z>1
 const edge=onRamp&&abs(this.x)>1.35&&abs(this.x)<2.68
 const shelf=this.level&&abs(this.load.x-5)<1.63&&abs(this.load.z+5)<1.46
 const under=shelf&&this.stage!==2&&(this.h<this.level+.12||this.load.z< -5.27||this.stage!==1||abs(this.yaw)>.3)
 const blocked=edge||under||abs(this.x)>10.15||abs(this.z)>9.93||this.obstacles.some(hits)
 const contact=this.stage===0&&hits(source)
 const valid=this.aligned&&this.h<=.12&&this.load.z>=-5.04
 if(blocked||contact&&!valid||this.stage===2&&(abs(this.yaw-this.drop.yaw)>.09||this.load.z<this.drop.z-.04)){
 ;[this.x,this.z,this.yaw]=old
 if(contact&&this.inserted&&abs(v)>.65)fault('impact',15)
 if(abs(v)>.001&&!(contact&&this.inserted)){
 if(this.stage===2)fault('straight',0)
 else if(under)fault('shelf',10)
 else fault(blocked?'collision':'entry',blocked?20:10)
 }
 v=0
 }
 dynamics(this,dt,v,fault)
 this.v=v
 const g=this.gate
 if(g&&hypot(this.x-g.x,this.z-g.z)<g.r&&(g.dir?g.dir*v>0&&g.dir*(g.z-old[1])<=0&&g.dir*(g.z-this.z)>=0&&cos(this.yaw)>.45:v===0)){
 this.passed++;this.record('gate')
 }
 if(onRamp&&abs(this.x)<1.35&&abs(v)>.1&&abs(this.yaw)>.32)fault('rampTurn',10)
 this.distance+=abs(v)*dt;this.peak=Math.max(this.peak,abs(v)*3.6)
 if(abs(v)>10/3.6)fault('speed',5)
 if(abs(v)>.25&&this.h>.34&&!(this.level&&this.gap<2.8&&abs(v)<.8))fault('high',10)
 if(abs(v)>1.85&&abs(this.turn)>.57)fault('turn',5)
 if(lift&&abs(v)>.04)fault('moving',5)
 else if(lift){
 let h=clamp(this.h+lift*dt*.36,.08,1.22)
 if(this.stage===2&&!this.clear)h=clamp(h,this.level+.08,this.level+.12)
 if(this.stage===1&&this.level&&h<=this.level+.12&&lift<0&&shelf){
 if(this.docked){this.stage=2;this.drop={...this.load,yaw:this.yaw};this.record('placed');h=this.level+.11}
 else{h=this.level+.13;fault('outside',5)}
 }
 if(!this.stage&&h>.12&&hits(source)){
 if(this.inserted){this.stage=1;this.record('pickup')}
 else{h=.12;fault('entry',10)}
 }
 if(this.stage===1&&h<=.12&&lift<0){
 if(!this.level&&this.docked){this.stage=2;this.drop={...this.load,yaw:this.yaw};this.record('placed')}
 else{h=.13;fault('outside',5)}
 }
 this.h=h
 }
 if(this.clear&&v===0&&this.h<.13){
 this.done='complete';this.record('withdrawn')
 }
 }
 report(){
 return {course:this.course,gatesPassed:this.passed,version:2,mode:this.limit?'assessment':'training',limitSeconds:this.limit,elapsedSeconds:+this.time.toFixed(2),outcome:this.done,stage:this.stage,score:this.done==='complete'?this.score:0,peakKmh:+this.peak.toFixed(2),meters:+this.distance.toFixed(2),events:this.events}
 }
}
