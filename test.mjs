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
 hold(steer+(left<=run.v**2/7?'':Math.abs(run.v)>1.2?'':key),1)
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
