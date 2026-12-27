// Flagships and supplies. Ship state is shared but each helm sees its own crates.
const captains=[['Brass Fang',260,0xffae28],['Crimson Wake',395,0xff353a],['Night Siren',565,0xb67aff],['Tempest King',790,0x00fff0]];
let boss,crates=[];
// Guns improve for the whole race, separately for each helm.
const capacity=p=>3+min(2,Math.floor(p.guns/3)),shotGap=p=>max(.47,.78-.045*p.guns),reloadTime=p=>max(1.38,2.55-.17*p.guns),shellSpeed=p=>56+min(24,3*p.guns),power=p=>32+4*p.guns;
const jetUp=p=>p.jetTill>t,finalLeg=p=>p.gate===gates.length-1;
const guarding=p=>finalLeg(p)&&boss.hp>0;
function makeFlagship(i){let vessel=pirateHull.clone(),stripe=basic(captains[i][2]);
 let canvas=document.createElement('canvas');canvas.width=canvas.height=256;let ctx=canvas.getContext('2d');ctx.fillStyle='#171027';ctx.fillRect(0,0,256,256);
 ctx.fillStyle='#'+captains[i][2].toString(16).padStart(6,'0');for(let y of [0,21,230,247])ctx.fillRect(0,y,256,9);
 ctx.beginPath();for(let [x,y] of [[54,128],[37,53],[96,87],[128,38],[160,87],[219,53],[202,128]])ctx.lineTo(x,y);ctx.fill();ctx.fillRect(55,136,146,10);ctx.font='bold 64px serif';ctx.textAlign='center';ctx.fillStyle='#fff4bc';ctx.fillText(['I','II','III','IV'][i],128,212);
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.repeat.x=-1;tex.offset.x=1;let sail=vessel.children.find(o=>o.material?.map);sail.material=basic(0xffffff,{map:tex});
 for(let s of [-1,1]){let wing=sail.clone();wing.scale.set(.53,.68,1);wing.position.set(2.66*s,3.04,1.36);wing.rotation.y=-s*.34;vessel.add(wing);
 rod(vessel,[0,.63,1.45],[s*2.65,4.63,1.4],.082,0x362238);rod(vessel,[s*1.25,.64,-1],[s*1.11,.78,2.53],.1,stripe);rod(vessel,[s*1.52,4.51,1],[s*3.85,4.51,1.72],.09,stripe);
 for(let j=0;j<=i;j++){let g=put(vessel,howitzer.clone(),s*1.12,.94,1.95-.85*j);g.rotation.y=-s*1.38}}
 vessel.scale.setScalar(1.72+.13*i);return vessel
}
const warships=captains.map((_,i)=>makeFlagship(i));
function packageModel(gun){let g=group(scene),bright=basic(gun?0xff9e22:0x20fff6),h=group(scene);
 box(h,0,0,0,1.85,1.8,1.85,gun?0x97432a:0x145789);
 for(let s of [-1,1]){box(h,0,s*.71,0,2,.18,2,bright);for(let j of [-1,1])box(h,s*.8,0,j*.8,.26,1.9,.26,0xfff8bc)}
 g.add(batch(h));mesh(g,new T.TorusGeometry(1.78,.075,6,32),bright,0,-.66,0).rotation.x=PI/2;
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128;let c=canvas.getContext('2d');c.fillStyle='#041e39';c.strokeStyle=gun?'#ffac39':'#26fffa';c.lineWidth=8;c.beginPath();c.arc(64,64,58,0,TAU);c.fill();c.stroke();c.fillStyle=c.strokeStyle;
 if(gun){for(let j=-1;j<2;j++){let x=64+j*23,y=40+abs(j)*11;c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-12);c.lineTo(x+8,y);c.lineTo(x+8,84);c.lineTo(x-8,84);c.fill();c.fillRect(x-8,88,16,7)}}else{c.beginPath();for(let q of [[62,21],[90,21],[69,55],[92,55],[41,109],[54,72],[33,72]])c.lineTo(...q);c.fill()}
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;let icon=put(g,new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false})),0,2.38,0);icon.scale.set(3.1,3.1,1);g.removeFromParent();return g
}
const parcels=[packageModel(false),packageModel(true)];
function positionCrate(c){let i=c.leg;
  let [x,z]=gates[i-1]||[0,0],[u,v]=gates[i],last=i===gates.length-1,len=hypot(x-u,z-v),cx,cz;
  for(let n=0;n<80;n++){
   let frac=last?1-(48+Math.random()*22)/len:.24+Math.random()*.52;
   let off=(2*Math.random()-1)*(last?3.8:7.8)*(n<40?1:.4);
   cx=x+(u-x)*frac+(v-z)*off/len;cz=z+(v-z)*frac-(u-x)*off/len;
   if(lands.every(([a,b,r])=>hypot(cx-a,cz-b)>r+6)&&pirates.every(e=>hypot(cx-e.x,cz-e.z)>6))break;
  }
  c.x=cx;c.z=cz
}
function deploy(){for(let c of crates)c.model.removeFromParent();crates=[];
 // Shuffle a balanced mix; keep one guaranteed weapon cache for the showdown.
 let mix=Array.from({length:gates.length-1},(_,i)=>i%2===1);
 for(let i=mix.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[mix[i],mix[j]]=[mix[j],mix[i]]}
 mix.push(true);
 for(let i=0;i<gates.length;i++){
  let gun=mix[i],model=parcels[+gun].clone();scene.add(model);let c={leg:i,gun,model,taken:[false,false]};positionCrate(c);crates.push(c)
 }
 let [gx,gz]=gates.at(-1),[u,v]=gates.at(-2),axis=atan2(gx-u,v-gz),[name,hp]=captains[stage];hp=Math.round(hp*(duo?1.45:1));
 boss={boss:true,round:0,resetTill:0,name,hp,maxHp:hp,x:gx,z:gz,axis,gx,gz,heading:axis+PI,leg:gates.length-1,speed:0,model:warships[stage],prey:null,lock:0,red:0,fired:-9,ready:0,firedCount:0,cool:0,active:false};scene.add(boss.model);pirates.push(boss)
}
function collect(p){let c=crates[p.gate];if(!c||c.taken[p.id]||range(p,c)>6.6)return;
 c.taken[p.id]=true;p.boxes++;burstAt(c.x,1.4,c.z,1.7,c.gun?1:2);chime(c.gun?[622,830,1245]:[784,988,1568]);
 if(c.gun){p.guns++;p.ammo=capacity(p);p.ready=t;notify(p,'Gun Lv '+(1+p.guns)+' · +4 damage',2)}else{p.jetTill=t+6;p.boost=1;notify(p,'Speed surge · 6s')}
}
function defend(){if(!boss.hp||boss.resetTill>t)return;
 let contenders=players.filter(p=>p.hp&&finalLeg(p)&&hypot(p.x-boss.gx,p.z-boss.gz)<86).sort((a,b)=>range(a,boss)-range(b,boss));
 let target=contenders[0];if(!target){boss.prey=null;boss.lock=0;return}
 if(!boss.active){boss.active=true;boss.start=t;boss.ready=max(boss.ready,t+(duo?.45:1.1));chime([196,147,98]);}
 let frenzy=boss.hp<=boss.maxHp/2;
 if(frenzy&&!boss.rage){boss.rage=true;burstAt(boss.x,4,boss.z,3,0);chime([185,139,110])}
 let shift=(3+stage)*sin((t-boss.start)*(.45+stage*.06));boss.x=boss.gx+shift*cos(boss.axis);boss.z=boss.gz+shift*sin(boss.axis);
 boss.prey=target;boss.heading=atan2(target.x-boss.x,boss.z-target.z);
 if(t<boss.ready||range(boss,target)>71)return;
 if(!boss.lock)boss.lock=t+.85-stage*.089;
 if(t>=boss.lock){for(let p of contenders)if(range(boss,p)<72){shoot(boss,p);if(stage>=2&&frenzy){shoot(boss,p,.19);shoot(boss,p,-.19)}}boss.lock=0;boss.ready=t+(3-.24*stage)*(frenzy?.79:1)}
}
// Slow at the blockade rather than letting a skipper sail past a locked goal.
function holdLine(p,d,gx,gz){if(!guarding(p)||d>=26)return false;
 // Deliberate boost charges may cross the normal cannon standoff distance.
 if(p.rebound>t||boss.active&&p.boosting&&down(controls[p.id][4])&&d>7)return true;
 let a=d>.002?atan2(p.x-gx,gz-p.z):boss.axis+PI;p.x=gx+26*sin(a);p.z=gz-26*cos(a);p.speed=0;return true
}
function cargoView(p){for(let c of crates){let m=c.model;m.visible=!lobby&&!c.taken[p.id]&&c.leg===p.gate;if(m.visible){m.position.set(c.x,1.13+.2*sin(t*3),c.z);m.rotation.y=.81*t}}}
function captainHUD(p,layer){let banner=layer.querySelector('.captain');if(!banner){layer.insertAdjacentHTML('beforeend','<div class="captain"><b></b><span></span><i></i><small></small></div><div class="loot"></div>');banner=layer.querySelector('.captain')}
 let active=guarding(p);banner.hidden=!active;
 if(active){banner.querySelector('b').textContent=boss.name;banner.querySelector('span').textContent=boss.hp+' HP';let line=banner.querySelector('i');line.style.width=(100*boss.hp/boss.maxHp)+'%';line.style.background=boss.rage?'#ff4849':'#ffbd29';let key=p.id?'Enter':matchMedia('(pointer:coarse)').matches?'Fire':'F';banner.querySelector('small').textContent=boss.resetTill>t?'BOSS RESET · FULL HP':range(p,boss)>72?'FINAL GATE LOCKED · CLOSE IN':(boss.rage?'ENRAGED · ':'')+'HOLD '+key+' TO SINK BOSS'}
 let buffs=layer.querySelector('.loot');buffs.innerHTML=(jetUp(p)?'<span>⚡ SPEED '+Math.ceil(p.jetTill-t)+'s</span>':'')+'<b>GUN LV '+(1+p.guns)+' · '+(power(p)+(p.boosting?18:0))+' DMG</b>'
}
