// Semi-implicit integration of compliant chassis roll and pitch plus cone contacts.
export function createCones(layout){
 const cones=layout.filter(o=>!o.post)
 for(const x of [-8.5,8.5])for(let z=-8;z<=8;z+=4)cones.push({x,z})
 return cones.map(o=>({...o,vx:0,vz:0,tilt:0,spin:0,azimuth:0}))
}
export function dynamics(r,dt,v,fault){
 const lateral=v*v*Math.tan(r.turn)/1.55
 const acceleration=Math.max(-7,Math.min(7,(v-r.v)/dt))
 const lift=r.stage===1?1.25+r.h*.75:1
 const rollTarget=Math.max(-.115,Math.min(.115,-lateral*.012*lift))
 r.rollRate+=((rollTarget-r.roll)*89-r.rollRate*11)*dt
 r.roll+=r.rollRate*dt
 r.pitchRate+=((acceleration*.006*lift-r.pitch)*110-r.pitchRate*13)*dt
 r.pitch+=r.pitchRate*dt
 const sx=-Math.sin(r.yaw),sz=-Math.cos(r.yaw)
 for(const c of r.movable){
 const dx=c.x-r.x,dz=c.z-r.z
 const front=r.h<.6?2.35:1.14
 const t=Math.max(-.85,Math.min(front-.32,dx*sx+dz*sz))
 const nx=dx-t*sx,nz=dz-t*sz,d=Math.hypot(nx,nz)||.001
 const radius=(t>1.05&&r.stage!==1?.41:.61)+.18
 if(d<radius&&Math.abs(v)>.001){
 const speed=Math.abs(v)*(1+Math.abs(t*Math.tan(r.turn)/1.55)*.37)
 const j=speed*1.24
 c.x+=nx/d*(radius-d);c.z+=nz/d*(radius-d)
 c.vx=nx/d*j+sx*v*.25;c.vz=nz/d*j+sz*v*.25
 if(!c.hit){r.record('cone',10);r.warning='cone';r.until=r.time+1.5;c.hit=true}
 if(c.tilt<.03){c.azimuth=Math.atan2(c.vx,c.vz);c.spin=Math.max(c.spin,j*3.6)}
 }
 const drag=Math.max(0,1-3.7*dt/(Math.hypot(c.vx,c.vz)||.001))
 c.vx*=drag;c.vz*=drag;c.x+=dt*c.vx;c.z+=dt*c.vz
 if(c.tilt||c.spin){
 c.spin+=(25*Math.sin(c.tilt-.42)-1.6*c.spin)*dt
 c.tilt+=c.spin*dt
 if(c.tilt<=0){c.tilt=0;c.spin=0}
 if(c.tilt>=1.76){c.tilt=1.76;c.spin=c.spin>1?-c.spin*.24:0}
 }
 }
}
