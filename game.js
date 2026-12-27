const routes=[[[-14,-78],[54,-162],[168,-127],[207,-52],[262,45],[196,124],[125,164],[11,107],[-39,31],[-160,-2]],[[-71,-7],[-91,-104],[-132,-214],[-179,-292],[-131,-377],[-25,-372],[87,-390],[171,-366],[275,-394],[365,-357],[368,-258],[343,-141]],[[0,-95],[45,-202],[115,-166],[187,-118],[249,-51],[204,47],[128,139],[32,100],[-47,46],[-100,-25],[-71,-120],[-135,-192],[-136,-279],[-33,-365]],[[67,25],[162,-49],[157,-140],[234,-231],[349,-240],[382,-319],[324,-381],[210,-340],[106,-373],[-4,-378],[-49,-286],[-139,-208],[-114,-99],[8,-89],[68,-190],[106,-268],[187,-289],[296,-294]]];
const wrap=a=>atan2(sin(a),cos(a)),pad=n=>('0'+Math.floor(n)).slice(-2),timeStr=s=>pad(s/60)+':'+pad(s%60)+'.'+pad(s*100%100);
let ac,master,surf,muted=false;
function audio(){if(muted)return;try{if(ac){if(ac.state==='suspended')ac.resume();return}ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);surf=ac.createGain();let noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()-.5;let src=ac.createBufferSource(),filter=ac.createBiquadFilter();src.buffer=noise;src.loop=true;filter.frequency.value=950;filter.type='lowpass';surf.gain.value=.05;src.connect(filter).connect(surf).connect(master);src.start()}catch{}}
function chime(notes){if(!ac||muted)return;notes.forEach((note,i)=>{let o=ac.createOscillator(),vol=ac.createGain(),at=ac.currentTime+.09*i;o.frequency.value=note;vol.gain.setValueAtTime(.0001,at);vol.gain.exponentialRampToValueAtTime(.108,at+.015);vol.gain.exponentialRampToValueAtTime(.0001,at+.8);o.connect(vol).connect(master);o.start(at);o.stop(at+.84)})}
$('sound').onclick=()=>{muted=!muted;audio();if(master)master.gain.value=muted?0:1;$('waves').setAttribute('d',muted?'M15 9l7 7m0-7l-7 7':'M16 8q4 4 0 8M19 4q8 8 0 16');chime([659])};
const stages=[
 ['Atoll Sprint',[0,2,5,8],0xffffff,0xffffff,0xffedd1],
 ['Corsair Cay',[0,1,3,4,6,7,9,11],0xffc282,0xffddd1,0xffb36a],
 ['Violet Passage',[0,1,2,3,4,5,6,7,9,10,11,12,13],0xb398ef,0xcacbff,0xffadb9],
 ['Rogue Regatta',[0,1,2,2,3,4,5,6,7,8,9,10,11,12,13,14,15,15,16,17],0xc6fff7,0xcffaff,0xffe186]
];
let t=0,elapsed=0,stage=0,duo=false,players=[],pirates=[],paused=false,won=false,lobby=true,started=false,keys={},tapUntil={},contact=0;
const controls=[['KeyW','KeyS','KeyA','KeyD','Space','KeyR','KeyF'],['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','Slash','Enter']];
const target=p=>gates[min(p.gate,gates.length-1)];
function notify(p,text,duration=1.55){p.notice=text;p.until=t+duration}
function place(p){let [a,b]=p.gate?gates[p.gate-1]:[0,0],[u,v]=target(p);p.heading=p.yaw=atan2(u-a,b-v);let off=duo?(p.id?2.7:-2.7):0;p.x=a+off*cos(p.heading);p.z=b+off*sin(p.heading);p.speed=p.turn=p.dx=p.dz=0;p.shield=t+2}
function clearKeys(){keys={};tapUntil={};document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))}
function configure(){
 resetBattle();clearKeys();started=paused=won=false;elapsed=contact=0;gates=lobby?routes[stage]:newChart();$('overlay').hidden=true;
 let [name,patrols,hue,seaHue,light]=stages[stage];sky.material.uniforms.tint.value.setHex(hue);U.tint.value.setHex(seaHue);sun.color.setHex(light);scene.fog.color.set(0xb8ebfa).multiply(U.tint.value);
 players=Array.from({length:duo?2:1},(_,id)=>{let p={id,gate:0,sail:0,boost:1,boosting:false,warn:0,until:0,clearTime:-10,hits:0,boxes:0,jetTill:0,guns:0,hp:100,ammo:3,sunk:0,losses:0,ready:0,fired:-10,firedCount:0,spawnUntil:t+2,invuln:t+2,red:0,green:0};place(p);return p});
 boat2.visible=duo&&!lobby;
 for(const e of pirates)e.model.removeFromParent();pirates=[];
 patrols.forEach((leg,i)=>{
 let [a,b]=gates[leg-1]||[0,0],[c,d]=gates[leg],heading=atan2(c-a,b-d),sgn=(i%2?1:-1),x,z;
 for(let off of [24,-24,16,-16,10,-10,0]){x=a+(c-a)*.61+off*sgn*cos(heading);z=b+(d-b)*.61+off*sgn*sin(heading);if(pirates.every(p=>hypot(p.x-x,p.z-z)>10)&&lands.every(([u,v,r])=>hypot(u-x,v-z)>r+6))break}
 let kind=fleets[stage][i],spec=shipTypes[kind],model=patrolModels[kind].clone(),hp=Math.round(spec.hp*[60,75,90,110][stage]);
 scene.add(model);pirates.push({kind,spec,sight:lookout[stage],flank:sgn,x,z,leg,heading:heading+PI*.85,model,speed:0,cool:0,prey:null,spent:false,hp,maxHp:hp,ready:0,lock:0,fired:-10,firedCount:0,red:0});
 });
 deploy();$('total').textContent=' / '+gates.length;$('raceName').textContent='0'+(stage+1)+'  /  '+name;$('courseLabel').textContent=name;$('menu').hidden=!lobby;$('hud').hidden=lobby;document.body.classList.toggle('split',duo&&!lobby);resize();
}
function choose(i){stage=i;configure();document.querySelectorAll('#tracks button').forEach((e,j)=>e.setAttribute('aria-pressed',j===stage));$('solo').setAttribute('aria-pressed',!duo);$('pair').setAttribute('aria-pressed',duo);$('guide').innerHTML=`<strong style="color:${shipTypes[i+1].color}">${briefings[i]}</strong><br>`+(duo?'P1: WASD · Space · F fire &nbsp; / &nbsp; P2: Arrows · Shift · Enter fire':'Cyan: speed · Orange: upgrade guns · New route every race');$('launch').textContent=duo?'Race together  →':'Set sail  →'}
function menu(){lobby=true;choose(stage);if(surf)surf.gain.value=0}
function begin(){lobby=false;configure();started=true;audio();for(let p of players)p.sail=1;chime([440,659])}
function pause(){if(lobby||won)return;paused=!paused;clearKeys();$('overlay').hidden=!paused;if(!paused)return;
 $('heading').textContent='Paused';$('message').innerHTML=(duo?'P1 &nbsp; WASD · Space boost · F fire · R recover<br>P2 &nbsp; Arrows · Shift boost · Enter fire · / recover':'W / ↑ sail · S / ↓ slow · A / D or ← / → steer<br>Space boost · F fire · R recover')+'<br>Cyan: speed · Orange: +1 gun level<br>Gun levels survive wrecks. Gates reshuffle.<br>Sink the boss to unlock the last gate.<br>Clean gate +12 HP · Cannon kill +8 HP<br>Pirate sight: '+lookout[stage]+' m · Islands block sight.<br>Sinking in battle restores the boss!';$('primary').textContent='Resume';$('restart').hidden=false;if(surf)surf.gain.value=0}
function finish(p){won=true;clearKeys();let best=elapsed,k='tideline.lookout.'+stage;if(!duo)try{best=min(elapsed,+localStorage.getItem(k)||Infinity);localStorage.setItem(k,best)}catch{}
 $('heading').textContent=duo?'Player '+(p.id+1)+' wins!':stage===3?'Regatta won!':'Finish!';$('message').innerHTML=`${p.gate} / ${gates.length} gates &nbsp; · &nbsp; ${timeStr(elapsed)}<br>`+(duo?'Player '+(2-p.id)+': '+players[1-p.id].gate+' gates':best===elapsed?'New personal best!':'Personal best: '+timeStr(best));$('message').innerHTML+='<br>'+players.map(r=>(duo?'P'+(r.id+1)+': ':'')+'Lv '+(1+r.guns)+' · '+r.sunk+' sunk · '+r.hp+' HP · '+r.losses+' wrecks').join('<br>');$('overlay').hidden=false;$('primary').textContent=stage<3?'Next: '+stages[stage+1][0]:'Race again';$('restart').hidden=stage===3;chime([523,659,784,1047,1319]);if(surf)surf.gain.value=0}
$('pause').onclick=pause;$('primary').onclick=()=>{if(won){stage=min(stage+1,3);begin()}else pause()};$('restart').onclick=begin;$('back').onclick=menu;$('launch').onclick=begin;
$('solo').onclick=()=>{duo=false;choose(stage)};$('pair').onclick=()=>{duo=true;choose(stage)};
function recover(p){if(!p.hp)return;place(p);p.sail=.72;notify(p,'Back on course')}
function translate(k){if(k==='ShiftLeft')return 'ShiftRight';let i=controls[1].indexOf(k);return !duo&&i>=0?controls[0][i]:k}
function down(k){return !!keys[k]||tapUntil[k]>t}
function press(k){if(paused||won)return;if(lobby){if(['KeyW','ArrowUp','Space','Enter'].includes(k))begin();else return}k=translate(k);keys[k]=true;tapUntil[k]=t+(k==='Space'||k==='ShiftRight'?.24:k==='KeyS'||k==='ArrowDown'?.12:.068);for(let p of players){let c=controls[p.id];if(c[5]===k)recover(p);if((c[0]===k||k===c[4])&&!p.sail)p.sail=1}}
window.addEventListener('keydown',e=>{let k=e.code;if(k==='KeyP'||k==='Escape'){if(!e.repeat)pause();return}if(k==='KeyM'){if(!e.repeat)$('sound').click();return}if(won||paused||((k==='Enter'||k==='Space')&&document.activeElement?.matches('button')&&lobby))return;
 if(controls.some(c=>c.includes(translate(k)))||k==='Enter'){e.preventDefault();if(!e.repeat)press(k)}});
window.addEventListener('keyup',e=>keys[translate(e.code)]=false);
window.addEventListener('blur',()=>{clearKeys();if(started&&!paused&&!won)pause()});
for(let b of document.querySelectorAll('[data-key]')){let key=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(key);b.classList.add('on')};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[key]=false;b.classList.remove('on')}}
function move(p,dt){
 const [up,brake,left,right,burst]=controls[p.id],steer=(down(right)?1:0)-(down(left)?1:0);
 p.turn+=(steer-p.turn)*(1-Math.exp(-dt*8));p.heading+=p.turn*dt*(1.37-.027*p.speed);p.yaw+=(p.heading-p.yaw)*(1-Math.exp(-dt*5.5));
 if(down(brake))p.sail=max(0,p.sail-dt*1.4);else if(down(up))p.sail=min(1,p.sail+dt*1.55);
 collect(p);p.boosting=(jetUp(p)||down(burst)&&p.boost>.002)&&p.sail>0;p.boost=jetUp(p)?1:clamp(p.boost+dt*(p.boosting?-.285:down(burst)?0:.065),0,1);
 let goal=(10.3+1.48*cos(p.heading-.85)-1.28*abs(p.turn))*p.sail+(p.boosting?(jetUp(p)?10:7):0);p.speed+=(goal-p.speed)*(1-Math.exp(-dt*(down(brake)?3.1:p.boosting?2:1.19)));
 p.x+=dt*(p.speed*sin(p.heading)+p.dx);p.z+=dt*(-p.speed*cos(p.heading)+p.dz);p.dx*=Math.exp(-2.4*dt);p.dz*=Math.exp(-2.4*dt);shore(p,2.4);if(!p.hp)return;
 let [gx,gz]=target(p),d=hypot(gx-p.x,gz-p.z),[ox,oz]=gates[p.gate-1]||[0,0],axis=atan2(ox-gx,oz-gz);
 flagshipImpact(p);if(!p.hp||holdLine(p,d,gx,gz))return;
 gateContact(p,gx,gz,axis);if(!p.hp)return;
 if(d<7.7&&abs((p.x-gx)*cos(axis)-(p.z-gz)*sin(axis))<6.65&&abs((p.x-gx)*sin(axis)+(p.z-gz)*cos(axis))<2.5){p.clearTime=t;p.axis=axis;let clean=p.clippedGate!==p.gate;p.gate++;let gain=clean?mend(p,12):0;p.boost=min(1,p.boost+.32);if(p.gate===gates.length)finish(p);else{chime([659,988]);if(clean)notify(p,`Gate ${p.gate} cleared!`+(gain?'  +'+gain+' HP':''))}}else if(d>440)recover(p)
}
function update(dt){t+=dt;if(lobby)return;elapsed+=dt;
 for(let p of players){p.danger=false;if(!p.hp){if(t-p.wreck<3)continue;rechart(p);place(p);p.hp=100;p.ammo=capacity(p);p.ready=0;p.boost=1;p.bossWreck=false;p.invuln=p.spawnUntil=p.shield=t+4;p.sail=1;notify(p,'Respawn · 4s shield')}move(p,dt);if(won)return}
 if(duo)bumpPair(players[0],players[1],3.35);
 for(let i=0;i<pirates.length;i++){let e=pirates[i];if(e.boss||!e.hp)continue;
 intercept(e,dt);flagshipImpact(e);for(let p of players)ram(e,p);
 for(let j=0;j<i;j++)bumpPair(pirates[j],e,2.1*(pirates[j].spec.size+e.spec.size));
 }
 defend();battle(dt);if(surf)surf.gain.value=.04+.008*max(...players.map(p=>p.speed))+.014*sin(t*1.3)
}
