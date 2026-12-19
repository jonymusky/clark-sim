import {instruments,T,scene,camera,truck,carriage,pallet,wheels,obstacles,steering,bays,beacon,render,resize} from './world.js'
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
import {Run} from './simulation.mjs'
let en=new URLSearchParams(location.search).get('lang')==='en',assessment=false,run,paused=false,view=0,start,prev=0,orbit=0,drag,muted=false,ctx,motor,gain
const keys=new Set(),dialog=document.querySelector('dialog')
const tr=s=>s.split('|')[+en]||s.split('|')[0]
const names={
 impact:'Impacto contra el pallet|Pallet impact',collision:'Choque o salida del perímetro|Collision or boundary hit',entry:'Revisá altura y alineación|Check height and alignment',speed:'Exceso de velocidad|Speeding',high:'Circulación con horquillas altas|Travel with raised forks',moving:'Frená antes de operar el mástil|Stop before lifting or lowering',turn:'Giro brusco a velocidad alta|Fast cornering',outside:'Bajá la carga dentro de B|Lower the load inside B',straight:'Retirá en línea recta|Back out straight',pickup:'Pallet recogido|Pallet picked up',placed:'Entrega en B|Delivered to B',withdrawn:'Retiro completo|Forks withdrawn'
}
const disclaimer='Simulación orientativa. No acredita competencia laboral ni reemplaza la capacitación y evaluación práctica presencial.|Simulation only. Does not certify job competency or replace practical training and in-person assessment.'
function menu(){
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
 keys.clear();paused=true
 if(gain)gain.gain.value=0
 dialog.innerHTML='<h2>'+tr(title)+'</h2>'+html+'<small>'+tr(disclaimer)+'</small>'
 buttons.forEach(([label,fn],i)=>{
 const b=document.createElement('button');b.textContent=tr(label);if(!i)b.className='primary'
 b.onclick=()=>{dialog.close();paused=false;fn()};dialog.append(b)
 })
 dialog.showModal()
}
function controls(){
 const rows=[['Avanzar / retroceder|Forward / reverse','W S　↑ ↓'],['Dirección|Steer','A D　← →'],['Subir / bajar|Raise / lower','E Q　+ −'],['Frenar|Brake',tr('Espacio|Space')],['Cámara|Camera','C'],['Mirar atrás|Look back','R'],['Inclinarse en cabina|Lean in cab','Shift'],['Pausa|Pause','Esc']]
 panel(run?'Pausa|Paused':'Controles|Controls',rows.map(a=>row(...a)).join('')+'<p>'+tr('Límite del patio 10 km/h. Frená para elevar o bajar. Arrastrá para mirar alrededor. En evaluación el reloj sigue corriendo.|Yard limit 10 km/h. Stop to raise or lower. Drag to look around. Assessment time keeps running.')+'</p>',run?[['Continuar|Resume',()=>{}],['Reiniciar|Restart',begin],['Salir|Exit',reset]]:[['Volver|Back',()=>{}]])
}
document.querySelectorAll('.help').forEach(b=>b.onclick=controls)
$('pause').onclick=controls
dialog.oncancel=e=>{e.preventDefault();if(!run?.done){dialog.close();paused=false}}
function reset(){
 run=null;keys.clear();document.body.className='';$('hud').hidden=true
 truck.position.set(0,0,0);truck.rotation.y=0;pallet.position.set(0,0,-5);pallet.rotation.y=0
 wheels.forEach(w=>w.joint.rotation.y=0)
 camera.clearViewOffset();home()
}
function begin(){
 sound();keys.clear();run=new Run(assessment?Number($('mins').value)*60:0,obstacles)
 start=performance.now();prev=start;view=$('pov').checked?1:0;orbit=0
 document.body.className='running';$('hud').hidden=false
 camera.clearViewOffset();draw()
}
$('play').onclick=()=>{
 if(assessment){
 if(!$('mins').value||!$('mins').reportValidity()){if(!$('mins').value)$('mins').value=5;return}
 panel('Evaluación|Assessment','<p>'+$('desc').textContent+'</p>'+row('Tiempo|Time',$('mins').value+' min')+row('Choque|Collision','−20')+row('Impacto contra el pallet|Pallet impact','−15')+row('Entrada incorrecta / carga alta|Bad entry / high load','−10')+row('Otras faltas|Other faults','−5')+'<p>'+tr('Límite 10 km/h. El reloj no se detiene. Si no terminás, el resultado es 0. Consultá los controles antes de iniciar.|Limit 10 km/h. Timer cannot be paused. Incomplete attempts score 0. Review controls before starting.')+'</p>',[['Iniciar evaluación|Start assessment',begin],['Volver|Back',()=>{}]])
 }else begin()
}
function finish(){
 const report={...run.report(),initialView:$('pov').checked?'cab':'exterior'}
 const download=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='liftlab-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);finish()
 }
 panel(run.done==='timeout'?'Tiempo agotado|Time expired':'Maniobra completa|Task completed',row(assessment?'Evaluación|Assessment':'Capacitación|Training',report.score+' / 100')+row('Tiempo|Time',fmt(report.elapsedSeconds))+row('Velocidad máxima|Top speed',report.peakKmh+' km/h')+row('Recorrido|Distance',report.meters+' m')+report.events.map(e=>row(names[e.event],fmt(e.seconds)+(e.penalty?' −'+e.penalty:''))).join(''),[['Descargar informe JSON|Download JSON report',download],['Reintentar|Retry',begin],['Menú|Menu',reset]])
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
function hint(r){
 if(!r.stage&&r.gap<2.6&&!r.inserted&&r.aligned&&r.h<=.12)return 'Avanzá de a toques. Entrá a menos de 2 km/h.|Tap forward. Approach below 2 km/h.'
 if(!r.stage)return r.inserted?'Frená y elevá con E (+) hasta 20 cm.|Stop and lift with E (+) to 20 cm.':r.h>.12?'Bajá con Q (−) a 8 cm.|Lower with Q (−) to 8 cm.':'Avanzá con W (↑) e insertá las horquillas en A.|Drive forward with W (↑) and insert the forks into A.'
 if(r.stage===2)return 'Bajá a 8 cm, retrocedé recto con S (↓) y frená.|Lower to 8 cm, reverse straight with S (↓) and stop.'
 if(r.h<.16&&!r.docked)return 'Elevá a 20 cm con E (+).|Raise to 20 cm with E (+).'
 if(r.h>.34)return 'Frená y bajá con Q (−) a 20 cm.|Stop and lower with Q (−) to 20 cm.'
 if(r.docked)return 'Frená y bajá con Q (−) hasta apoyar.|Stop and lower with Q (−) until grounded.'
 if(r.z<0&&r.x<1)return 'Retrocedé con S (↓) para dejar espacio de giro.|Reverse with S (↓) to make room to steer.'
 return 'Usá A y D para girar. Alineá la carga en B mirando al galpón. C cambia la cámara.|Steer with A and D. Center the load in B facing the warehouse. C changes camera.'
}
function draw(){
 const r=run
 pallet.visible=true;instruments(r.v,r.h)
 truck.position.set(r.x,0,r.z);truck.rotation.y=r.yaw;carriage.position.y=r.h-.17
 steering.rotation.z=r.turn*3
 wheels.forEach(w=>w.joint.rotation.y=w.front?0:-r.turn)
 beacon.emissive.setHex(Math.sin(r.time*9)>0?0xff6600:0x431100)
 const p=r.stage===2?r.drop:r.stage?r.load:{x:0,z:-5}
 pallet.position.set(p.x,r.stage===1?r.h-.12:0,p.z);pallet.rotation.y=r.stage===2?p.yaw:r.stage?r.yaw:0
 const a=r.yaw+orbit+(keys.has('r')?Math.PI:0)
 const at=(x,y,z)=>new T.Vector3(r.x+x*Math.cos(a)+z*Math.sin(a),y,r.z-x*Math.sin(a)+z*Math.cos(a))
 camera.fov=view===1?87:camera.aspect<.8?73:56
 camera.updateProjectionMatrix()
 if(view===1){const lean=keys.has('shift')
 camera.position.copy(at(lean?-.286:0,lean?1.94:1.83,lean?-.21:.13));camera.lookAt(at(lean?-.22:0,lean?-.88:.41,-3))}
 else if(view===2){camera.position.copy(at(-.04,.61,-1.29));camera.lookAt(at(0,.12,-3.2))}
 else if(view===3){camera.position.set(r.x,12,r.z+.01);camera.lookAt(r.x,0,r.z)}
 else{camera.position.copy(at(2.3,3.26,4.59));camera.lookAt(at(0,.78,-1.45))}
 bays.forEach((o,i)=>{o.visible=r.stage===i;o.quaternion.copy(camera.quaternion)})
 $('cam').textContent='C · '+tr(['Exterior|Chase','Cabina POV|Cab POV','Horquillas|Forks','Aérea|Top'][view])
 $('shortcuts').textContent=tr(view===1?'Shift  Inclinarse     R  Mirar atrás     C  Cámara':'W S  Marcha     A D  Giro     E Q  Horquillas     Espacio  Freno|W S  Drive     A D  Steer     E Q  Forks     Space  Brake')
 if(view===1&&en)$('shortcuts').textContent='Shift  Lean     R  Look back     C  Camera'
 $('clock').textContent=fmt(r.limit?Math.ceil(r.limit-r.time):r.time)
 $('gauges').innerHTML='<b>'+(r.v<0?'R':r.v>0?'D':'N')+'</b> '+Math.abs(r.v*3.6).toFixed(1)+' km/h　↕ '+Math.round(r.h*100)+' cm'
 $('task').innerHTML='<b>'+tr(assessment?'Evaluación|Assessment':'Capacitación|Training')+'　'+(r.stage+1)+'/3　'+(r.stage===2?'':r.gap.toFixed(1)+' m')+'</b><br>'+tr(assessment?['Recoger A|Pick up A','Entregar en B hacia el galpón|Deliver to B facing warehouse','Retirar y frenar|Withdraw and stop'][r.stage]:hint(r))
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
