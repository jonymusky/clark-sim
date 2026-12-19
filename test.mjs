import assert from 'node:assert/strict'
import { Run } from './simulation.mjs'
let run=new Run(120)
function hold(keys,ticks){
 for(let i=0;i<ticks;i++)run.tick(.01,new Set(keys))
}
function drive(key,meters,steer=''){
 const start=run.distance
 for(let i=0;i<2000;i++){
 const left=meters-(run.distance-start)
 if(left<.01&&run.v===0)return
 hold(steer+(left<=run.v**2/7?'':Math.abs(run.v)>(run.level?.65:1.2)?'':key),1)
 }
 throw Error(JSON.stringify(run))
}
function turn(key){
 hold(key,40)
 drive('w',Math.PI/2*1.55/Math.tan(.91),key)
 hold('',40)
}
drive('w',4.98)
assert.ok(run.inserted)
hold('e',35)
assert.equal(run.stage,1)
drive('s',6)
turn('d')
drive('w',5-2*1.55/Math.tan(.91))
turn('a')
drive('w',6-2*1.55/Math.tan(.91)+.12)
assert.ok(run.docked,JSON.stringify(run))
hold('q',50)
drive('s',1.65)
console.log(run.report())
assert.equal(run.report().score,100)
run=new Run(1)
hold('',110)
assert.equal(run.done,'timeout')
assert.equal(run.report().score,0)
run=new Run(120)
hold('w',400)
assert.ok(run.events.some(e=>e.event==='impact'))
run=new Run(120,[{x:0,z:-3,w:1,d:1}])
hold('w',300)
assert.equal(run.events.filter(e=>e.event==='collision').length,1)
hold('e',150)
hold('s',100)
assert.ok(run.events.some(e=>e.event==='high'))
import {courses} from './courses.mjs'
for(const course of Object.keys(courses)){
 run=new Run(180,[],course)
 drive('w',course==='ramp'?2.88:4.98)
 hold('e',35)
 assert.equal(run.stage,1,course)
 if(course==='ramp'){
 drive('s',9.7)
 assert.equal(run.passed,1)
 drive('w',7.4)
 assert.equal(run.passed,2)
 }else{
 for(const g of run.gates){
 const n=run.passed
 run.x=g.x;run.z=g.z
 if(g.dir)hold(g.dir>0?'s':'w',10)
 assert.equal(run.passed,n)
 hold(g.dir===1?'w':g.dir===-1?'s':' ',50)
 hold('',35)
 assert.equal(run.passed,n+1,course)
 }
 }
 run.x=5;run.z=-1.5;run.yaw=0
 if(run.level)hold('e',Math.ceil((run.level+.22-run.h)/.0036))
 drive('w',1.6)
 hold('q',100)
 assert.equal(run.stage,2,course)
 drive('s',1.65)
 hold('q',350)
 assert.equal(run.done,'complete',course)
 assert.equal(run.report().score,100,course); console.log(course,run.report().score)
}
run=new Run(90)
run.x=8.5;run.z=3;run.movable=run.movable.filter(c=>c.z===0)
hold('w',140)
hold('',100)
assert.ok(run.movable.some(c=>c.hit&&c.tilt>1.5))
assert.equal(run.events.filter(e=>e.event==='cone').length,1)
run=new Run(90)
hold('s',140);hold('sd',50)
assert.ok(Math.abs(run.roll)>.02)
hold(' ',200)
assert.ok(Math.abs(run.roll)<.001)
