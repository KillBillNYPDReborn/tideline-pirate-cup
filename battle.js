// Swivelling deck guns. Share the meshes across all the ships.
function deckGun(){
 let g=group(scene),iron=0x253344,brass=0xffb332;
 cyl(g,0,-.16,0,.25,.32,.23,iron);cyl(g,0,-.07,0,.27,.27,.08,brass);
 for(let s of [-1,1]){box(g,s*.2,.08,0,.09,.39,.48,0xac5127);rod(g,[0,.13,0],[s*.28,.13,0],.072,brass)}
 rod(g,[0,.13,.31],[0,.25,-1.21],.235,iron,.17,14);
 for(let f of [0,.29,1.43])rod(g,[0,.13+.079*f,.31-f],[0,.14+.079*f,.205-f],.26-.035*f,brass, .26-.035*f,14);
 rod(g,[0,.245,-1.2],[0,.26,-1.25],.127,0x0a111f);
 const o=batch(g);o.removeFromParent();return o
}
const howitzer=deckGun();
for(let hull of [boat,boat2,pirateHull])for(let side of [-1,1]){
 let gun=put(hull,howitzer.clone(),side*1.15,1.16,hull===pirateHull?.47:1.51);gun.rotation.y=-side*.86;gun.name=side<0?'port':'starboard'
}
const shots=[],flashes=[],rounds=[0xff5727,0xffe453,0x48fdff,0xfff9e0].map(c=>basic(c));
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function resetBattle(){for(let fx of [...shots,...flashes])fx.obj.removeFromParent();shots.length=flashes.length=0}
function burstAt(x,y,z,size,index){
 let obj=group(scene,x,y,z);for(let j=0;j<12;j++)mesh(obj,ball,rounds[j%3?index:3]);flashes.push({obj,size,start:t});
}
function boomSound(pitch){if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(pitch,at);o.frequency.exponentialRampToValueAtTime(29,at+.21);g.gain.setValueAtTime(.23,at);g.gain.exponentialRampToValueAtTime(.0001,at+.37);o.connect(g).connect(master);o.start(at);o.stop(at+.4)}
function mend(p,n){if(!p.hp)return 0;let old=p.hp;p.hp=min(100,p.hp+n);if(p.hp>old)p.green=t+.55;return p.hp-old}
function hurt(p,damage,label,impact=false){if(!p.hp||p.spawnUntil>t||(!impact&&p.invuln>t))return;
 p.hp=max(0,p.hp-damage);p.red=t+.48;if(!impact)p.invuln=t+.48;notify(p,label+'  −'+damage+' HP',1.2);boomSound(93);
 if(!p.hp){resetCaptain(p);p.wreck=t;p.losses++;p.jetTill=0;p.boosting=false;p.speed=0;burstAt(p.x,1,p.z,4,0)}
}
function hitPirate(e,p,damage,rammed=false){if(!e.hp)return;e.hp=max(0,e.hp-damage);e.red=t+.32;burstAt(e.x,1.4,e.z,e.hp?1.7:4.5,0);
 if(!e.hp){if(e.boss){for(let player of players)notify(player,'Boss sunk! Gate open',3);burstAt(e.x,4,e.z,7,1);chime([392,523,659,784,1047])}e.wreck=t;e.prey=null;e.speed=0;if(!p){boomSound(127);return}p.sunk++;p.boost=min(1,p.boost+.22);let gain=rammed?0:mend(p,8);if(!e.boss)notify(p,'Pirate sunk! '+(gain?'+'+gain+' HP':'Boost +22%'));chime([523,784,1047]);boomSound(127)}else chime([260])
}
function enemyFor(p){if(guarding(p)&&boss.active&&range(p,boss)<72)return boss;let d=72,victim=null;for(let e of pirates){if(!e.hp||e.boss)continue;let r=range(p,e);if(r<d){victim=e;d=r}}return victim}
function aim(s,v,velocity){if(!v)return s.heading;let lead=range(s,v)/velocity;return atan2(v.x-s.x+sin(v.heading)*v.speed*lead,s.z-v.z+cos(v.heading)*v.speed*lead)}
function shoot(s,v,spread=0){
 const friendly=s.id!=null,velocity=friendly?shellSpeed(s):s.boss?46:s.spec.shot,a=aim(s,v,velocity),side=wrap(a-s.heading)<0?-1:1;
 let localZ=friendly?1.51:.47,x=s.x+side*1.15*cos(s.heading)-localZ*sin(s.heading),z=s.z+side*1.15*sin(s.heading)+localZ*cos(s.heading);
 let angle=v?atan2(v.x-x+sin(v.heading)*v.speed*range(s,v)/velocity,z-v.z+cos(v.heading)*v.speed*range(s,v)/velocity):a;
 angle+=spread;const vx=sin(angle)*velocity,vz=-cos(angle)*velocity,idx=friendly?s.id+1:0;
 s.fired=t;s.fireSide=side;s.angle=angle;s.ready=t+(friendly?shotGap(s):s.boss?3:s.spec.delay-stage*.22);s.firedCount++;if(friendly&&--s.ammo===0)s.ready=t+reloadTime(s);
 const obj=group(scene,x,1.43,z);mesh(obj,ball,rounds[idx]).scale.setScalar(.32);mesh(obj,ball,rounds[3]).scale.setScalar(.24);
 for(let j=1;j<=5;j++)mesh(obj,ball,rounds[j===1?3:idx],-vx*j*.013,0,-vz*j*.013).scale.setScalar(.23-j*.033);
 shots.push({round:boss.round,obj,x,z,vx,vz,owner:s,friendly,end:t+1.65,damage:friendly?power(s)+(s.boosting?18:0):s.boss?10+stage*2:s.spec.hit+2*stage});burstAt(x+vx/velocity*1.32,1.47,z+vz/velocity*1.32,.96,idx);boomSound(friendly?190:138)
}
function battle(dt){
 for(let p of players){
  if(!p.hp||t<p.ready||guarding(p)&&boss.resetTill>t)continue;
  if(!p.ammo||(t-p.fired>reloadTime(p)))p.ammo=capacity(p);
  if(down(controls[p.id][6]))shoot(p,enemyFor(p))
 }
 for(let e of pirates){if(e.boss)continue;let v=e.prey;if(!e.hp||!v?.hp||e.cool>t||range(e,v)>e.spec.reach||!unobscured(e,v)){e.lock=0;continue}
 if(e.ready<=t){if(!e.lock)e.lock=t+(duo?.49:.78);else if(t>=e.lock){salvo(e,v);e.lock=0}}
 }
 for(let i=shots.length-1;i>=0;i--){let q=shots[i];q.x+=q.vx*dt;q.z+=q.vz*dt;q.obj.position.set(q.x,1.43+.62*sin(PI*(q.end-t)/1.65),q.z);
 let stop=((q.friendly||q.owner.boss)&&q.round!==boss.round)||t>q.end||lands.some(([x,z,r])=>hypot(q.x-x,q.z-z)<r*.92);
 if(!stop)for(let v of (q.friendly?pirates:players))if(v.hp&&(!v.boss||boss.active&&finalLeg(q.owner))&&range(q,v)<(v.boss?4.6:2.56*(v.spec?.size||1))){
 if(q.friendly)hitPirate(v,q.owner,q.damage);else{hurt(v,q.damage,'Cannon hit');burstAt(q.x,1.45,q.z,1.5,0)}stop=true;break}
 if(stop){q.obj.removeFromParent();shots.splice(i,1)}
 }
 for(let i=flashes.length-1;i>=0;i--){let {obj,size,start}=flashes[i],f=(t-start)/(.21+.11*size);if(f>=1){obj.removeFromParent();flashes.splice(i,1);continue}
 obj.children.forEach((o,j)=>{let k=f*size;o.position.set(k*sin(j*2.4),k*(1.3+cos(j*13)-f*1.3),k*cos(j*2.4));o.scale.setScalar(size*.29*(1-f))})}
}
function pointGuns(s,hull,v){
 let a=t-s.fired<.22?s.angle:aim(s,v,s.id!=null?shellSpeed(s):s.boss?46:s.spec.shot);
 for(let side of [-1,1]){let gun=hull.getObjectByName(side<0?'port':'starboard');if(s.id!=null)gun.scale.setScalar(1+min(s.guns,9)*.045);let delta=wrap(a-s.heading);gun.rotation.y=-(delta*side>0?delta:side*.79);gun.rotation.x=-(s.fireSide===side?max(0,.23-(t-s.fired)):0)}
 if(!s.hp){let f=t-s.wreck;hull.position.y-=f*f*2.7;hull.rotation.z+=min(1.4,f);hull.visible=f<2}else{hull.visible=true;if(s.red>t)hull.rotation.z+=.11*sin(26*(s.red-t))}
}
function panelFor(node){let layer=document.createElement('div');layer.className='battleLayer';layer.innerHTML=`<div class="readout"><div class="meterTitle"><b></b><span></span></div><div class="bar"><i></i></div><div class="weapon"><em></em><strong></strong></div></div>`;node.appendChild(layer);return {layer,labels:[]}}
let views=[];
function drawBattle(p){
 let {layer,labels}=views[duo?p.id+1:0],bar=layer.querySelector('.readout'),v=enemyFor(p),shot=t<p.ready,shield=p.invuln>t;
 bar.querySelector('b').textContent=p.hp+' HP';bar.querySelector('span').textContent=p.sunk+' SUNK';let fill=bar.querySelector('i');fill.style.width=p.hp+'%';fill.style.background=p.hp<30?'#ff5445':p.hp<60?'#ffbf31':'#4be6b1';
 bar.querySelector('em').textContent=p.hp?(p.id?'Enter':matchMedia('(pointer:coarse)').matches?'Hold':'F')+' '+('●'.repeat(p.ammo)+'○'.repeat(capacity(p)-p.ammo)):'Wrecked';bar.querySelector('strong').textContent=!p.hp?Math.ceil(3-t+p.wreck)+'s':shot?(!p.ammo?'↻ ':'')+(p.ready-t).toFixed(1)+'s':p.boosting?'POWER':v?'LOCKED':'READY';
 layer.style.boxShadow=t<p.red?'inset 0 0 58px #ff362ebb':t<p.green?'inset 0 0 40px #0affad91':shield?'inset 0 0 22px #3ceaff99':'';
 captainHUD(p,layer);let count=0;
 for(let e of pirates){if(e.boss||!e.hp||range(e,p)>max(76,e.sight)||!e.model.visible)continue;let pos=vec(e.x,(e.kind===3?9:7.35)*e.spec.size,e.z).project(cam);if(pos.z>=1||abs(pos.x)>.9||abs(pos.y)>.9)continue;
 let tag=labels[count++];if(!tag){tag=document.createElement('div');tag.innerHTML='<span></span><i></i>';layer.appendChild(tag);labels.push(tag)}
 let aiming=e.lock>t&&e.prey===p;tag.hidden=false;tag.className='enemyHP'+(e===v?' marked':'')+(aiming?' locked':'');tag.style.left=(1+pos.x)*50+'%';tag.style.top=max(15,(1-pos.y)*50)+'%';tag.style.setProperty('--classColor',e.spec.color);tag.firstChild.textContent=(aiming?'! ':'')+(e.charging?'CHARGE':e.spec.name)+' · '+e.hp+' HP';tag.lastChild.style.width=(100*e.hp/e.maxHp)+'%';
 }
 for(let i=count;i<labels.length;i++)labels[i].hidden=true
}
