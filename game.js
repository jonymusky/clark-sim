import {courses,elevation} from './courses.mjs?v=4'
let moduleView
import {setCourse,instruments,T,scene,camera,truck,carriage,pallet,wheels,obstacles,steering,bays,beacon,render,resize} from './world.js?v=4'
const $=id=>document.querySelector('#'+id)
function home(){
 pallet.visible=false
 const narrow=camera.aspect<.8
 camera.fov=narrow?Math.max(51,2*Math.atan(.344/camera.aspect)*180/Math.PI):Math.max(32,2*Math.atan(.52/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix()
 camera.position.set(-5.35,1.52,-3.64)
 camera.lookAt(0,1.07,-.43)
 camera.setViewOffset(innerWidth,innerHeight,narrow?0:-innerWidth*.18,narrow?innerHeight*.225:0,innerWidth,innerHeight)
 carriage.position.y=-.06
 bays.forEach(o=>o.visible=false)
 render()
}
import {Run} from './simulation.mjs?v=4'
let en=new URLSearchParams(location.search).get('lang')==='en',assessment=false,run,paused=false,view=0,start,prev=0,orbit=0,drag,muted=false,ctx,motor,gain
const keys=new Set(),dialog=document.querySelector('dialog')
const tr=s=>s.split('|')[+en]||s.split('|')[0]
const names={
 cone:'Cono golpeado|Cone struck',
 gate:'Control superado|Checkpoint cleared',shelf:'Revisá altura y alineación en B|Check height and alignment at B',rampTurn:'Giro en rampa|Turning on ramp',
 impact:'Impacto contra el pallet|Pallet impact',collision:'Choque o salida del perímetro|Collision or boundary hit',entry:'Revisá altura y alineación|Check height and alignment',speed:'Exceso de velocidad|Speeding',high:'Circulación con horquillas altas|Travel with raised forks',moving:'Frená antes de operar el mástil|Stop before lifting or lowering',turn:'Giro brusco a velocidad alta|Fast cornering',outside:'Bajá la carga dentro de B|Lower the load inside B',straight:'Retirá en línea recta|Back out straight',pickup:'Pallet recogido|Pallet picked up',placed:'Entrega en B|Delivered to B',withdrawn:'Retiro completo|Forks withdrawn'
}
const disclaimer='Simulación orientativa. No acredita competencia laboral ni reemplaza la capacitación y evaluación práctica presencial.|Simulation only. Does not certify job competency or replace practical training and in-person assessment.'
function menu(){
 const selected=$('course').value||'basic'
 $('course').innerHTML=Object.entries(courses).map(([id,[name]])=>'<option value="'+id+'">'+tr(name)+'</option>').join('')
 $('course').value=selected
 document.documentElement.lang=en?'en':'es'
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t))
 $('lang').textContent=en?'ES':'EN'
 $('train').classList.toggle('active',!assessment)
 $('exam').classList.toggle('active',assessment)
 $('duration').hidden=!assessment
 $('desc').textContent=tr(assessment?'Trasladá el pallet de A a B y retirá las horquillas. Sin guía y con tiempo limitado.|Move the pallet from A to B and withdraw the forks. Timed, without guidance.':'Aprendé a recoger, trasladar y descargar un pallet con guía paso a paso.|Learn to pick up, carry and deliver a pallet with step-by-step guidance.')
 $('audio').title=tr(muted?'Activar sonido|Enable audio':'Silenciar|Mute')
 $('full').title=tr('Pantalla completa|Fullscreen')
}
$('train').onclick=()=>{assessment=false;menu()}
$('exam').onclick=()=>{assessment=true;menu()}
$('lang').onclick=()=>{en=!en;menu()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'×':'♫';menu()}
function sound(){
 if(muted||!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext();motor=ctx.createOscillator();gain=ctx.createGain()
 motor.type='triangle';gain.gain.value=0;motor.connect(gain).connect(ctx.destination);motor.start()
 }
 ctx.resume()
}
function beep(f){
 if(!ctx||muted)return
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=f;g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.35)
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.36)
}
function row(l,r){return '<div class="row"><span>'+tr(l)+'</span><b>'+r+'</b></div>'}
function panel(title,html,buttons){
 dialog.className='';keys.clear();paused=true
 if(gain)gain.gain.value=0
 dialog.innerHTML='<h2>'+tr(title)+'</h2>'+html+'<small>'+tr(disclaimer)+'</small>'
 buttons.forEach(([label,fn],i)=>{
 const b=document.createElement('button');b.textContent=tr(label);if(!i)b.className='primary'
 b.onclick=()=>{dialog.close();paused=false;fn()};dialog.append(b)
 })
 dialog.showModal()
}
function guide(){
 const id=$('course').value, elevated=['rack','dock'].includes(id)
 const route={
 basic:'Retrocedé para hacer espacio. Girá a la derecha y después a la izquierda para quedar frente a B.|Reverse to make room. Turn right, then left to face B.',
 precision:'Detené el centro del vehículo en el círculo STOP. Seguí entre los conos. La tolerancia en B es de 16 cm.|Stop the truck center inside STOP. Continue between the cones. B has a 16 cm tolerance.',
 slalom:'Rodeá los conos hasta el portal 1. Cruzá 1, 2 y 3 hacia el galpón en marcha adelante, sin tocar los conos.|Go around the cones to gate 1. Drive forward through 1, 2 and 3 toward the warehouse without hitting cones.',
 reverse:'Mirá hacia atrás. Pasá en reversa por los portales 1, 2 y 3 alejándote del galpón, con la carga doble.|Look back. Reverse through gates 1, 2 and 3 away from the warehouse with the double load.',
 ramp:'Subí en reversa por el centro de la rampa hasta pasar el portal 1. Bajá de frente por el 2 sin girar.|Reverse up the center of the ramp through gate 1. Drive down through gate 2 without turning.',
 dock:'Detenete a 2 m del muelle B y elevá a 95 cm. Entrá a menos de 2 km/h y bajá a 84 cm.|Stop 2 m from dock B and lift to 95 cm. Enter below 2 km/h and lower to 84 cm.',
 rack:'Detenete a 2 m del rack B y elevá a 120 cm. Centrá entre los postes y entrá a menos de 2 km/h. Bajá a 110 cm.|Stop 2 m from rack B and raise to 120 cm. Center between posts, enter below 2 km/h and lower to 110 cm.'
 }
 const steps=['Entrá recto en A a menos de 2 km/h con las horquillas a 8 cm. Frená y elevá a 20 cm.|Enter A straight below 2 km/h with forks at 8 cm. Stop and lift to 20 cm.',route[id],elevated?'Con el pallet apoyado, retirá las horquillas en línea recta al menos 1,4 m. Frená y bajá a 8 cm.|With the pallet resting, reverse straight at least 1.4 m. Stop and lower to 8 cm.':'Centrá el pallet en B mirando al galpón, frená y bajá a 8 cm. Retrocedé recto 1,4 m y frená.|Center the pallet in B facing the warehouse, stop and lower to 8 cm. Reverse straight 1.4 m and stop.']
 return '<b>'+tr(courses[id][0])+'</b><ol>'+steps.map((t,i)=>'<li class="'+(run&&!assessment&&i===run.stage?'current':'')+'">'+tr(t)+'</li>').join('')+'</ol><div class="criteria">'+tr('Completás al dejar la carga en B, retirar las horquillas y detenerte. Evitá choques, conos, giros bruscos y circular con la carga elevada.|Finish by placing the load in B, withdrawing the forks and stopping. Avoid impacts, cones, sharp turns and driving with a raised load.')+'</div>'
}
function controls(){
 const rows=[['Avanzar / retroceder|Forward / reverse','W S　↑ ↓'],['Dirección|Steer','A D　← →'],['Subir / bajar|Raise / lower','E Q　+ −'],['Frenar|Brake',tr('Espacio|Space')],['Cámara|Camera','C'],['Mirar atrás|Look back','R'],['Inclinarse en cabina|Lean in cab','Shift'],['Pausa|Pause','Esc']]
 panel(run?'Pausa|Paused':'Controles|Controls',guide()+rows.map(a=>row(...a)).join('')+'<p>'+tr('Límite del patio 10 km/h. Frená para elevar o bajar. Arrastrá para mirar alrededor. En evaluación el reloj sigue corriendo.|Yard limit 10 km/h. Stop to raise or lower. Drag to look around. Assessment time keeps running.')+'</p>',run?[['Continuar|Resume',()=>{}],['Reiniciar|Restart',brief],['Salir|Exit',reset]]:[['Volver|Back',()=>{}]])
 dialog.className='brief';dialog.scrollTop=0
}
document.querySelectorAll('.help').forEach(b=>b.onclick=controls)
$('pause').onclick=controls
dialog.oncancel=e=>{e.preventDefault();if(!run?.done){dialog.close();paused=false}}
function reset(){
 setCourse(null);truck.rotation.set(0,0,0,'YXZ')
 run=null;keys.clear();document.body.className='';$('hud').hidden=true
 truck.position.set(0,0,0);truck.rotation.y=0;pallet.position.set(0,0,-5);pallet.rotation.y=0
 wheels.forEach(w=>w.joint.rotation.y=0)
 camera.clearViewOffset();home()
}
function begin(){
 sound();keys.clear();run=new Run(assessment?Number($('mins').value)*60:0,obstacles,$('course').value);moduleView=setCourse(run)
 start=performance.now();prev=start;view=$('pov').checked?1:0;orbit=0
 document.body.className='running';$('hud').hidden=false
 camera.clearViewOffset();draw()
}
function brief(){
 if(assessment&&!$('mins').reportValidity())return
 if(run)reset()
 const course=courses[$('course').value]
 const touch=matchMedia('(pointer:coarse),(max-width:720px)').matches
 const items=touch?[['Avanzar / retroceder|Drive / reverse','↑ ↓'],['Girar|Steer','← →'],['Elevar / bajar|Raise / lower','+ −'],['Frenar|Brake','■'],['Cámara|Camera','C'],['Pausa|Pause','Ⅱ']]:
 [['Avanzar / retroceder|Drive / reverse','W S'],['Girar izquierda / derecha|Steer left / right','A D'],['Elevar / bajar|Raise / lower','E Q'],['Frenar|Brake',tr('Espacio|Space')],['Cambiar cámara|Cycle cameras','C'],['Mirar atrás|Look back','R'],['Inclinarse en cabina|Lean in cab','Shift'],['Pausa|Pause','Esc']]
 const cards=items.map(([label,k])=>row(label,k.split(' ').map(x=>'<kbd>'+x+'</kbd>').join(' '))).join('')
 const rules=assessment?'<p><b>'+$('mins').value+' min</b> · '+tr('El tiempo corre incluso en pausa. Intento incompleto = 0. Choque −20, impacto −15, cono, carga o rampa −10, otras faltas −5.|Time runs during pauses. Incomplete = 0. Collision −20, impact −15, cone, load or ramp faults −10, other faults −5.')+'</p>':''
 panel('Antes de arrancar|Before you start',guide()+'<div class="keys">'+cards+'</div><p>'+tr('Máximo 10 km/h. Frená antes de usar el mástil. Arrastrá para mirar alrededor.|Limit 10 km/h. Stop before using the mast. Drag to look around.')+'</p>'+rules,[[assessment?'Iniciar evaluación|Start assessment':'Iniciar capacitación|Start training',begin],['Volver|Back',()=>{}]])
 dialog.className='brief';dialog.scrollTop=0
}
$('mins').required=true
$('play').onclick=brief
function finish(){
 const report={...run.report(),initialView:$('pov').checked?'cab':'exterior'}
 const download=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='liftlab-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);finish()
 }
 panel(run.done==='timeout'?'Tiempo agotado|Time expired':'Maniobra completa|Task completed',row(assessment?'Evaluación|Assessment':'Capacitación|Training',report.score+' / 100')+row('Tiempo|Time',fmt(report.elapsedSeconds))+row('Velocidad máxima|Top speed',report.peakKmh+' km/h')+row('Recorrido|Distance',report.meters+' m')+report.events.map(e=>row(names[e.event],fmt(e.seconds)+(e.penalty?' −'+e.penalty:''))).join(''),[['Descargar informe JSON|Download JSON report',download],['Reintentar|Retry',brief],['Menú|Menu',reset]])
}
function cycle(){view=(view+1)%4;orbit=0}
$('cam').onclick=cycle
const key=e=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d','+':'e','-':'q'}[e.key.toLowerCase()]||e.key.toLowerCase())
onkeydown=e=>{
 if(!run||paused)return
 if(e.key==='Escape'){e.preventDefault();controls();return}
 if(key(e)==='c'&&!e.repeat)cycle()
 if(key(e)===' ')e.preventDefault()
 keys.add(key(e))
}
onkeyup=e=>keys.delete(key(e))
onblur=()=>{keys.clear();if(run&&!paused)controls()}
document.querySelectorAll('[data-k]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.k)
})
const canvas=document.querySelector('canvas')
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag!=null){orbit-=(e.clientX-drag)*.008;drag=e.clientX}}
canvas.onlostpointercapture=()=>{drag=null;orbit=0}
function fmt(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')}
function goal(r){
 if(r.gate){
 const g=r.gate,dist=Math.hypot(g.x-r.x,g.z-r.z)
 const direction=Math.atan2(g.x-r.x,r.z-g.z)+r.yaw
 const arrows=['↑','↗','→','↘','↓','↙','←','↖']
 return tr(g.dir===0?'Detenete en STOP|Stop on STOP':g.dir===1?'Avanzá al portal|Drive forward to gate':'Retrocedé al portal|Reverse to gate')+' '+(r.passed+1)+' / '+r.gates.length+'　'+arrows[(Math.round(direction*4/Math.PI)+8)%8]+' '+dist.toFixed(1)+' m'
 }
 if(r.stage===2&&r.clear)return tr('Bajá las horquillas y frená|Lower the forks and stop')
 if(r.stage===2&&r.level)return tr('Retrocedé recto antes de bajar|Reverse straight before lowering')
 if(r.stage===1&&r.level&&r.gap<2.8)return tr(r.docked?'Bajá sobre B|Lower onto B':r.course==='rack'?'Entrada a 120 cm · avanzá despacio|Enter at 120 cm · approach slowly':'Entrada a 95 cm · avanzá despacio|Enter at 95 cm · approach slowly')
 return tr(assessment?['Recoger A|Pick up A','Entregar en B hacia el galpón|Deliver to B facing warehouse','Retirar y frenar|Withdraw and stop'][r.stage]:hint(r))
}
function hint(r){
 if(!r.stage&&r.gap<2.6&&!r.inserted&&r.aligned&&r.h<=.12)return 'Avanzá de a toques. Entrá a menos de 2 km/h.|Tap forward. Approach below 2 km/h.'
 if(!r.stage)return r.inserted?'Frená y elevá con E (+) hasta 20 cm.|Stop and lift with E (+) to 20 cm.':r.h>.12?'Bajá con Q (−) a 8 cm.|Lower with Q (−) to 8 cm.':'Avanzá con W (↑) e insertá las horquillas en A.|Drive forward with W (↑) and insert the forks into A.'
 if(r.stage===2)return 'Bajá a 8 cm, retrocedé recto con S (↓) y frená.|Lower to 8 cm, reverse straight with S (↓) and stop.'
 if(r.h<.16&&!r.docked)return 'Elevá a 20 cm con E (+).|Raise to 20 cm with E (+).'
 if(r.h>.34)return 'Frená y bajá con Q (−) a 20 cm.|Stop and lower with Q (−) to 20 cm.'
 if(r.docked)return 'Frená y bajá con Q (−) hasta apoyar.|Stop and lower with Q (−) until grounded.'
 if(r.z<0&&r.x<1&&r.course!=='ramp')return 'Retrocedé con S (↓) para dejar espacio de giro.|Reverse with S (↓) to make room to steer.'
 return 'Usá A y D para girar. Alineá la carga en B mirando al galpón. C cambia la cámara.|Steer with A and D. Center the load in B facing the warehouse. C changes camera.'
}
function draw(){
 const r=run
 const y=r.course==='ramp'?elevation(r.x,r.z):0
 const pitch=r.course==='ramp'?Math.atan2(elevation(r.x,r.z-.73)-elevation(r.x,r.z+.83),1.56):0
 truck.rotation.x=pitch+r.pitch
 truck.rotation.z=r.roll
 moduleView.cones.forEach((o,i)=>{
 const c=r.movable[i]
 o.position.set(c.x,.18*Math.sin(c.tilt)+(r.course==='ramp'?elevation(c.x,c.z):0),c.z)
 o.rotation.y=c.azimuth;o.rotation.x=c.tilt
 })
 pallet.visible=true;instruments(r.v,r.h)
 truck.position.set(r.x,y,r.z);truck.rotation.y=r.yaw;carriage.position.y=r.h-.17
 steering.rotation.z=r.turn*3
 wheels.forEach(w=>w.joint.rotation.y=w.front?0:-r.turn)
 beacon.emissive.setHex(Math.sin(r.time*9)>0?0xff6600:0x431100)
 const p=r.stage===2?r.drop:r.stage?r.load:{x:0,z:-5}
 pallet.position.set(p.x,r.stage===1?r.h-.12+y+1.9*Math.sin(pitch):r.stage===2?r.level:0,p.z);pallet.rotation.y=r.stage===2?p.yaw:r.stage?r.yaw:0
 pallet.rotation.order='YXZ'
 pallet.rotation.x=r.stage===1?pitch+r.pitch:0
 pallet.rotation.z=r.stage===1?r.roll:0
 if(r.stage===1)pallet.position.y+=r.pitch*1.9
 const tall=moduleView.tall
 tall.visible=r.course==='reverse'
 if(tall.visible){tall.position.copy(pallet.position);tall.position.y+=1.062;tall.rotation.copy(pallet.rotation)}
 const a=r.yaw+orbit+(keys.has('r')?Math.PI:0)
 const at=(x,y,z)=>new T.Vector3(r.x+x*Math.cos(a)+z*Math.sin(a),y,r.z-x*Math.sin(a)+z*Math.cos(a))
 camera.fov=view===1?87:camera.aspect<.8?73:56
 camera.updateProjectionMatrix()
 if(view===1){const lean=keys.has('shift')
 camera.position.copy(at(lean?-.286:0,lean?1.94:1.83,lean?-.21:.13));camera.lookAt(at(lean?-.22:0,lean?-.88:.41,-3))}
 else if(view===2){camera.position.copy(at(-.04,.61,-1.29));camera.lookAt(at(0,.12,-3.2))}
 else if(view===3){camera.position.set(r.x,12,r.z+.01);camera.lookAt(r.x,0,r.z)}
 else{camera.position.copy(at(2.3,3.26,4.59));camera.lookAt(at(0,.78,-1.45))}
 camera.position.y+=y
 if(view===1){camera.rotateZ(r.roll);camera.rotateX(r.pitch+pitch)}
 moduleView.gates.forEach(({g,badge},i)=>{g.visible=!!r.gate&&i===r.passed;badge.quaternion.copy(camera.quaternion)})
 bays.forEach((o,i)=>{o.position.y=1.69+(i?r.level:tall.visible?1.05:0);o.visible=r.stage===i&&!r.gate;o.quaternion.copy(camera.quaternion)})
 $('cam').textContent='C · '+tr(['Exterior|Chase','Cabina POV|Cab POV','Horquillas|Forks','Aérea|Top'][view])
 $('shortcuts').textContent=tr(view===1?'Shift  Inclinarse     R  Mirar atrás     C  Cámara':'W S  Marcha     A D  Giro     E Q  Horquillas     Espacio  Freno|W S  Drive     A D  Steer     E Q  Forks     Space  Brake')
 if(view===1&&en)$('shortcuts').textContent='Shift  Lean     R  Look back     C  Camera'
 $('clock').textContent=fmt(r.limit?Math.ceil(r.limit-r.time):r.time)
 $('gauges').innerHTML='<b>'+(r.v<0?'R':r.v>0?'D':'N')+'</b> '+Math.abs(r.v*3.6).toFixed(1)+' km/h　↕ '+Math.round(r.h*100)+' cm'
 $('task').innerHTML='<b>'+tr(courses[r.course][0])+'　'+(r.stage+1)+'/3　'+(r.stage===2||r.gate?'':r.gap.toFixed(1)+' m')+'</b><br>'+goal(r)
 $('warning').textContent=r.warning?tr(names[r.warning]):''
 render()
}
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.max(0,Math.min(.15,(now-prev)/1000));prev=now
 if(!run||run.done)return
 if(run.limit)run.time=Math.max(0,(now-start)/1000-(paused?0:dt))
 if(run.limit&&now-start>=run.limit*1000){run.time=run.limit;run.done='timeout';finish();return}
 if(paused)return
 const before=run.time,count=run.events.length
 while(dt>0){const step=Math.min(dt,.01);run.tick(step,keys);dt-=step}
 for(const w of wheels)w.wheel.rotation.x-=run.v*(run.time-before)/w.r
 if(gain){gain.gain.value=muted?0:.055;motor.frequency.value=46+Math.abs(run.v)*19+(keys.has('e')?41:0)}
 if(run.events.length!==count)beep(run.events.at(-1).penalty?140:690)
 if(run.v<0&&Math.floor(before)!==Math.floor(run.time))beep(940)
 draw()
 if(run.done)finish()
}
menu();reset();requestAnimationFrame(loop)
T.DefaultLoadingManager.onLoad=()=>run?draw():home()
onresize=()=>{resize();run?draw():home()}
