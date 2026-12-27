const white='#fff',goldHUD='#ffda47',cyan='#62f0ec';
function context(id,w=180,h=180){let c=$(id).getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.textAlign='center';c.textBaseline='middle';return c}
function arc(c,x,y,r,a,b,w,col,fill=false){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=c.fillStyle=col;if(fill)c.fill();else c.stroke()}
function drawSpeed({speed,boost,boosting,id}){let c=context(duo?'speed'+id:'speed'),kn=speed*1.94384;c.lineCap='round';let a=.79*PI,l=1.42*PI;
 arc(c,0,0,75,a,a+l,7,'#52758b');arc(c,0,0,75,a,a+max(.001,l*min(1,kn/38)),7,boosting?goldHUD:cyan);
 for(let i=0;i<=36;i++){let q=a+l*i/36;arc(c,0,0,64,q,q+.003,i%6?1.6:3,i%6?'#acd5e2':white)}
 c.fillStyle=white;c.font='56px Display';c.fillText(kn.toFixed(1),-2,-11);c.font='12px Barlow';c.fillStyle='#bdeaff';c.fillText('K N O T S',0,24);
 c.strokeStyle='#496578';c.lineWidth=6;c.beginPath();c.moveTo(-43,46);c.lineTo(43,46);c.stroke();if(boost>.01){c.beginPath();c.moveTo(-43,46);c.lineTo(-43+boost*86,46);c.strokeStyle=goldHUD;c.stroke()}
 c.fillStyle=goldHUD;c.font='11px Barlow';c.fillText('B O O S T',0,63)
}
function drawCompass({heading}){let c=context('compass',368,74),h=heading*180/PI;c.lineCap='round';
 for(let i=Math.round(h/5)-12;i<=Math.round(h/5)+12;i++){let dx=(i*5-h)*3.03,q=(i%72+72)%72;c.globalAlpha=clamp((181-abs(dx))/65,0,1);c.strokeStyle=white;c.fillStyle=white;c.lineWidth=q%3?1.4:2.4;c.beginPath();c.moveTo(dx,-2);c.lineTo(dx,q%3?4:9);c.stroke();if(q%9===0){c.font='18px Barlow';c.fillText(['N','NE','E','SE','S','SW','W','NW'][q/9],dx,-17)}else if(q%3===0){c.font='12px Barlow';c.fillText(q*5,dx,-16)}}
 c.globalAlpha=1;c.beginPath();c.moveTo(0,12);c.lineTo(-7,24);c.lineTo(7,24);c.fillStyle=goldHUD;c.fill()
}
function drawMap(p){let {heading,x,z,gate,id}=p,c=context(duo?'map'+id:'map');c.save();arc(c,0,0,88,0,TAU,1,'#0d546c',true);c.clip();c.rotate(-heading);let s=.54;for(let [a,b,r] of lands){let u=(a-x)*s,v=(b-z)*s;if(hypot(u,v)>92+r*s)continue;for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<14;i++){let f=i*TAU/14,R=(r*s+[5,1,-1][j])*(1+.14*sin(a+f*3)+.11*sin(b+f*5));c.lineTo(u+R*cos(f),v+R*sin(f))}c.fillStyle=['#167e90','#ffe39c','#61bb60'][j];c.fill()}}
 c.beginPath();c.moveTo(0,0);for(let i=gate;i<gates.length;i++)c.lineTo((gates[i][0]-x)*s,(gates[i][1]-z)*s);c.strokeStyle='#ffffff9c';c.setLineDash([4,5]);c.lineWidth=1.65;c.stroke();c.setLineDash([]);
 let cargo=crates[gate];if(cargo&&!cargo.taken[id]){let u=(cargo.x-x)*s,v=(cargo.z-z)*s;c.fillStyle=cargo.gun?'#ff9e22':'#29fff3';c.fillRect(u-4,v-4,8,8)}
 for(let e of pirates){if(!e.hp)continue;let u=(e.x-x)*s,v=(e.z-z)*s;if(hypot(u,v)<88){arc(c,u,v,e.boss?10:6,0,TAU,1,e.boss?'#b955ff':e.spec.color,true);arc(c,u,v,6,0,TAU,1,'#fff');if(e.prey===p)arc(c,u,v,9,0,TAU,2,'#ff3d40')}}
 if(duo){let other=players[1-id];arc(c,(other.x-x)*s,(other.z-z)*s,5,0,TAU,1,id?'#ffa454':'#3cffff',true)}
 let [a,b]=target(p),u=a-x,v=b-z,k=min(s,74/hypot(u,v));arc(c,u*k,v*k,8,0,TAU,2,goldHUD);arc(c,u*k,v*k,3.8,0,TAU,1,goldHUD,true);c.restore();arc(c,0,0,84,0,TAU,6,'#052a3fbd');
 c.save();c.translate(-75*sin(heading),-75*cos(heading));c.fillStyle=white;c.font='14px Barlow';c.fillText('N',0,0);c.restore();c.beginPath();c.moveTo(0,-14);c.lineTo(10,10);c.lineTo(0,6);c.lineTo(-10,10);c.closePath();c.strokeStyle='#032e4f';c.lineWidth=3;c.stroke();c.fillStyle=white;c.fill()
}
function drawHUD(p){let {x,z,gate,id,heading}=p;
 let tag=$(duo?'tag'+id:'target'),notice=$(duo?'alert'+id:'notice');
 drawSpeed(p);drawMap(p);
 if(!duo){drawCompass(p);$('time').textContent=timeStr(elapsed);$('passed').textContent=gate;$('hints').style.opacity=elapsed>7?0:1}else{$('progress'+id).textContent=gate+' / '+gates.length;$('stamp'+id).textContent=timeStr(elapsed)}
 drawBattle(p);let incoming=pirates.some(e=>e.lock>t&&e.hp&&e.prey===p);
 notice.textContent=!p.hp?(p.bossWreck?'Boss reset! Return in ':'Sunk! Returning in ')+Math.ceil(3-t+p.wreck)+'s':t<p.until?p.notice:p.danger?'Boost softens rams!':incoming?'Incoming fire!':'';notice.style.background=p.danger||incoming||t<p.red?'#bc2339':'#07243cf2';notice.style.opacity=notice.textContent?1:0;
 let [a,b]=target(p),d=hypot(a-x,b-z),pos=vec(a,9.9,b).project(cam),angle=wrap(atan2(a-x,z-b)-heading),side=abs(pos.x)>.83||pos.z>1||abs(angle)>1.5;
 tag.classList.toggle('side',side);tag.style.left=side?(angle<0?'13%':'87%'):((1+pos.x)*50)+'%';tag.style.top=side?'46%':max(duo?26:18,(1-pos.y)*50)+'%';tag.textContent=(side&&angle<0?'◀  ':'')+Math.ceil(d)+' m'+(side&&angle>0?'  ▶':'');tag.hidden=won||guarding(p)&&!side||d<8||(d<15&&!side)
}
let viewW,viewH,stack;
function resize(){let split=duo&&!lobby;stack=matchMedia('(max-aspect-ratio:11/10)').matches;viewW=innerWidth/(split&&!stack?2:1);viewH=innerHeight/(split&&stack?2:1);cam.aspect=viewW/viewH;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.7,Math.sqrt((split?1810000:2450000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);renderer.setScissorTest(split)}
function renderView(p){
 const {x,z,gate,heading,yaw,speed,turn,id}=p;
 let slim=clamp(cam.aspect,.55,1),back=16.4+(1-slim)*6+speed*.066,side=4.6*slim;
 let duel=finalLeg(p)?clamp((85-hypot(x-boss.gx,z-boss.gz))/30,0,1)*(boss.hp?1:max(0,1-(t-boss.wreck)/1.45)):0;side+=duel*6.5*slim;back+=duel*2;
 if(lobby&&cam.aspect>1.15){side+=4.6;back+=3.9}
 cam.position.set(x+cos(yaw)*side-sin(yaw)*back,6.55+duel*1.5+.08*sin(t*1.25),z+sin(yaw)*side+cos(yaw)*back);cam.rotation.set(lobby?-.23:-.184,-yaw+(.129+.206*duel)*slim,turn*.025,'YXZ');cam.fov=52+speed*.2+max(0,1-cam.aspect)*31;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sky.position.copy(cam.position);cloudMesh.position.set(cam.position.x+sin(t*.007)*24,0,cam.position.z);water.position.set(Math.round(x/8)*8,0,Math.round(z/8)*8);
 let [a,b]=target(p);gateRing.position.set(a,0,b);let [lastX,lastZ]=gates[gate-1]||[0,0];gateRing.rotation.y=atan2(lastX-a,lastZ-b);gateRing.visible=!won&&!guarding(p);cargoView(p);cleared.visible=t-p.clearTime<1.5;if(cleared.visible){cleared.position.set(lastX,0,lastZ);cleared.rotation.y=p.axis;cleared.scale.setScalar(1+(t-p.clearTime)**2*.21)}U.t.value=t;U.hull.value.set(x,z,cos(heading),sin(heading));U.speed.value=min(1,speed/10);U.gate.value.set(a,b);
 let left=stack?0:id*viewW,bottom=stack&&duo&&!lobby?(1-id)*viewH:0;
 // A trailing rival can pass between this camera and its skipper.
 let hidden=[];if(!lobby){let ax=x-cam.position.x,az=z-cam.position.z,l2=ax*ax+az*az;for(let obj of [...(duo?[id?boat:boat2]:[]),...pirates.map(e=>e.model)]){if(!obj.visible)continue;let u=obj.position.x-cam.position.x,v=obj.position.z-cam.position.z,f=(u*ax+v*az)/l2;if(f>-.15&&f<.84&&hypot(u-f*ax,v-f*az)<2.6){obj.visible=false;hidden.push(obj)}}}
 renderer.setViewport(left,bottom,viewW,viewH);renderer.setScissor(left,bottom,viewW,viewH);renderer.render(scene,cam);for(let obj of hidden)obj.visible=true;if(!lobby)drawHUD(p)
}
function frame(now){let dt=clamp((now-prev)/1000,0,.12);prev=now;
 while(dt>0&&!paused&&!won){let step=min(dt,.016);update(step);dt-=step}
 animateWorld(t);
 for(let e of pirates){e.model.position.set(e.x,.16*sin(t*1.7+e.x*.3),e.z);e.model.rotation.set(.02*sin(t),-e.heading,.06*sin(t*2+e.z),'YXZ');pointGuns(e,e.model,e.prey)}
 players.forEach((p,i)=>{animateBoat(t,p,i);pointGuns(p,i?boat2:boat,enemyFor(p))});if(!duo||lobby)boat2.visible=false;renderView(players[0]);if(duo&&!lobby)renderView(players[1]);requestAnimationFrame(frame)
}
for(let i=0;i<2;i++)$('duoHud').insertAdjacentHTML('beforeend',`<div class="view"><div class="pilot"><b>P${i+1}</b><span id="progress${i}"></span><span class="instructions">${i?'Arrows · Shift':'WASD · Space'}</span></div><div class="trackTime" id="stamp${i}"></div><canvas class="miniMap" width="360" height="360" id="map${i}"></canvas><canvas class="miniSpeed" width="360" height="360" id="speed${i}"></canvas><div class="miniTag" id="tag${i}"></div><div class="warning" id="alert${i}"></div></div>`);
stages.forEach(([name,patrol],i)=>{let b=document.createElement('button');let path=routes[i].map(([x,z])=>x+','+z).join(' ');b.style.setProperty('--tint',['#125e76','#93402e','#624284','#177659'][i]);b.innerHTML=`<label>0${i+1}<svg viewBox="-220 -415 615 605" preserveAspectRatio="xMaxYMid meet"><polyline points="0,0 ${path}" stroke="white" stroke-width="22" fill="none" stroke-linejoin="round"/><circle cx="0" cy="0" r="39" fill="#ffdb4a"/></svg></label><b>${name}</b><small>${routes[i].length} gates · ${patrol.length} pirates + boss</small><small class="scouts">Sight ${lookout[i]} m · ${i+2} classes</small>`;b.onclick=()=>choose(i);$('tracks').appendChild(b)});
views=[$('hud'),...document.querySelectorAll('.view')].map(panelFor);addEventListener('resize',resize);choose(0);let prev=performance.now();requestAnimationFrame(frame);
