(async()=>{
let log=document.createElement('pre');log.style='position:fixed;top:0;left:0;background:#000e;color:white;z-index:100;font-size:14px';document.body.appendChild(log);
const note=s=>log.textContent+=s+'\n',assert=(b,m)=>{if(!b)throw Error(m)},step=()=>new Promise(requestAnimationFrame);
const key=(code,pressed)=>{if(!!keys[code]!==pressed)window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code,bubbles:true}))};
try{
 muted=true;for(let n=0;n<125;n++){flutter(n/15);const v=flag.geometry.attributes.position;for(let j=0;j<v.count;j++)if(v.getX(j)==0)assert(v.getZ(j)===0 && flag.position.z===-.45,'flag seam')}
 note('Flag seam: pinned');
 for(let n=0;n<4;n++){
  choose(n);begin();let p=players[0],e=pirates[0],dist=[60,85,110,135][n];
  assert(new Set(pirates.filter(a=>!a.boss).map(a=>a.kind)).size===n+2,'class count');
  e.x=dist+.1;e.z=0;intercept(e,.016);assert(!e.prey,'outside sight');e.x=dist-.1;intercept(e,.016);assert(e.prey===p,'inside sight '+n);
  e.x=6;e.z=66;p.x=6;p.z=26;intercept(e,.016);assert(!e.prey,'lost behind island');intercept(e,.016);assert(!e.prey,'cannot see through land');
  if(n===3){p.x=p.z=0;for(let k=0;k<5;k++){
   let f=pirates.find(a=>a.kind===k);Object.assign(f,{heading:-PI/2,leg:0,x:30,z:0,speed:0});intercept(f,.1);assert(f.prey===p,'target '+k);
   if(!k)assert(abs(f.heading+PI/2)<.001,'direct');if(k===1)assert(abs(f.heading+PI/2)>.2,'flank');if(k===2)assert(f.charging&&f.speed>5,'charge');if(k===3)assert(abs(f.heading+PI/2)>.2&&f.spec.reach===82,'sniper');
   resetBattle();salvo(f,p);assert(shots.length===(k===4?3:1)&&new Set(shots.map(q=>q.vz)).size===shots.length,'spread '+k);
  }}
 }
 note('Sight 60/85/110/135, island cover, 5 classes and volleys OK');menu();choose(0);
 $('pair').click();$('launch').click();let h=players[0].heading;key('KeyA',true);key('ArrowRight',true);key('ShiftRight',true);for(let i=0;i<24;i++)update(.016);assert(players[0].heading<h&&players[1].heading>h&&players[1].boosting&&!players[0].boosting,'controls');key('Slash',true);assert(players[1].heading===h&&players[0].heading<h,'P2 recovery');key('KeyR',true);assert(players[0].heading===h,'P1 recovery');$('pause').click();assert(paused,'pause');$('primary').click();assert(!paused,'resume');$('pause').click();$('back').click();note('P1/P2 controls, recovery, pause, menu OK');

 $('solo').click();$('launch').click();let test=players[0];let foe=pirates[0];
 let tick=n=>{for(let i=0;i<n;i++)update(.016)};
 let oldRoute=gates;test.hp=68;foe.x=test.x+sin(test.heading)*37;foe.z=test.z-cos(test.heading)*37;key('KeyF',true);tick(137);key('KeyF',false);assert(!foe.hp&&test.sunk===1&&test.hp===76,'sink + repair '+foe.hp+' '+test.hp);
 for(let j=0;j<500&&!test.gate;j++)tick(1);assert(test.gate===1&&test.hp===88,'gate repair '+test.hp);mend(test,40);assert(test.hp===100,'hp cap');note('Sunk ship +8, gate +12, HP cap OK');
 test.guns=4;test.spawnUntil=test.invuln=0;hurt(test,100,'Wreck');assert(!test.hp,'sink');recover(test);assert(!test.hp,'no recovery shortcut');tick(195);assert(test.hp===100&&test.invuln>t&&test.gate===1,'respawn');hurt(test,90,'hit');assert(test.hp===100,'shield');assert(test.guns===4&&test.ammo===4&&gates[0]===oldRoute[0]&&gates.slice(1).every((g,i)=>g[0]!==oldRoute[i+1][0]),'respawn chart');note('Respawn: course changes after last gate, upgrades retained');
 $('restart').click();test=players[0];foe=pirates[0];test.sail=0;test.spawnUntil=test.invuln=0;foe.x=test.x+sin(test.heading)*40;foe.z=test.z-cos(test.heading)*40;tick(163);assert(test.hp<100&&test.hits===0,'pirate fire '+test.hp+' '+test.hits);note('Pirate shot: '+test.hp+' HP');tick(150);assert(test.hits>0,'ram');note('After ram: '+test.hp+' HP');
 $('pause').click();$('back').click();$('pair').click();$('launch').click();key('Enter',true);tick(4);key('Enter',false);assert(players[1].firedCount===1&&players[0].firedCount===0,'P2 cannon');key('KeyF',true);tick(4);key('KeyF',false);assert(players[0].firedCount===1,'P1 cannon');note('Independent weapons OK');$('pause').click();$('back').click();
 for(let n=0;n<4;n++){choose(n);let prev='';for(let k=0;k<20;k++){let original=gates;begin();assert(gates.every(([x,z],j)=>original[j]?.[0]!==x&&clearLeg(gates.slice(0,j),x,z,j===gates.length-1)),'unsafe or repeated gate');let now=crates.map(c=>[c.x,c.z,c.gun]).join();assert(prev!==now,'repeated crates');prev=now;assert(crates.at(-1).gun&&crates.some(c=>!c.gun),'mix');for(let c of crates)assert(lands.every(([x,z,r])=>hypot(c.x-x,c.z-z)>r+5.9),'land crate '+n+' '+c.leg)}}note('80 randomized courses & crates OK');menu();choose(0);
 $('pair').click();$('launch').click();let [one,two]=players,first=crates.find(c=>!c.gun),weapon=crates.find(c=>c.gun);one.gate=two.gate=first.leg;one.x=first.x;one.z=first.z;collect(one);assert(jetUp(one)&&!jetUp(two)&&one.boost===1,'independent speed');two.x=first.x;two.z=first.z;collect(two);assert(jetUp(two),'second pickup');
 one.gate=weapon.leg;one.x=weapon.x;one.z=weapon.z;one.ammo=0;one.ready=t+1;collect(one);one.boosting=true;assert(one.guns===1&&two.guns===0&&one.ammo===3,'gun crate');shoot(one,null);assert(shots.at(-1).damage===54&&one.ready-t<.78,'damage/rate');one.ammo=1;shoot(one,null);assert(one.ready-t<2.55,'reload');t+=90;one.boosting=false;assert(!jetUp(one)&&one.guns===1&&power(one)===36&&one.boxes===2,'90s');for(let c of crates.filter(c=>c.gun&&!c.taken[0]).slice(0,2)){one.gate=c.leg;one.x=c.x;one.z=c.z;collect(one)}assert(one.guns===3&&one.ammo===4&&power(one)===44&&two.guns===0,'stack');note('90s lasting damage, stacking, ammo, independent levels OK');
 function setup(){begin();[one,two]=players;for(let p of players){p.sail=0;p.spawnUntil=p.invuln=0}}
 setup();let reef=v=>{one.x=-42;one.z=-23;one.speed=v;one.heading=0;shore(one,2.4)};reef(3);let scrape=100-one.hp;for(let j=0;j<100;j++){t+=.016;reef(12)}assert(one.hp===100-scrape,'repeat scrape');t+=1;reef(21);assert(100-scrape-one.hp>scrape,'impact scaling');note('Reefs: '+scrape+' scrape, '+(100-scrape-one.hp)+' crash, no repeat');
 setup();one.gate=1;two.gate=2;place(two);let before=gates;one.spawnUntil=0;strike(one,100,'Test');tick(191);assert(gates[2]===before[2]&&gates[3]!==before[3],'2P protected route');note('2P active target preserved');
 setup();let [a0,b0]=gates[0],h0=one.heading;one.x=a0+6*cos(h0)-1.2*sin(h0);one.z=b0+6*sin(h0)+1.2*cos(h0);one.speed=10;tick(1);assert(one.gate===1&&one.hp<100,'post '+one.hp);note('Gate post: '+one.hp+' HP');
 setup();one.z=two.z=0;one.x=0;two.x=2;one.speed=two.speed=15;one.heading=PI/2;two.heading=-PI/2;tick(1);assert(one.hp===two.hp&&one.hp<100,'2P crash');note('2P: '+one.hp+' HP each');
 for(let pow of [false,true]){setup();foe=pirates[0];foe.x=one.x;foe.z=one.z-3;foe.heading=PI;foe.speed=12;one.boosting=pow;one.speed=12;ram(foe,one);assert(one.hp<100&&foe.hp<foe.maxHp,'ram both');note((pow?'Boost':'Normal')+' ram: '+one.hp+' HP, pirate '+foe.hp)}
 setup();one.hp=42;one.boosting=true;foe=pirates[0];foe.hp=5;foe.x=one.x;foe.z=one.z-3;ram(foe,one);assert(!foe.hp&&one.hp<42,'ram kill damage');note('Ram kill still costs HP');
 setup();let [e1,e2]=pirates;e1.x=e2.x;e1.z=e2.z+3;tick(1);assert(e1.hp<e1.maxHp&&e2.hp<e2.maxHp,'npc');
 for(let mode of [false,true]){duo=mode;setup();one.gate=gates.length-1;one.x=boss.gx;one.z=boss.gz;tick(220);assert(!won&&guarding(one)&&range(one,boss)>18&&boss.firedCount>0&&one.hp<100,'gate lock + damage '+one.hp);
 one.x=boss.x;one.z=boss.z+7;one.speed=17;let old=one.hp;tick(1);assert(one.hp<old&&boss.hp<boss.maxHp,'boss collision');
 let goalBefore=boss.gx;boss.hp=18;boss.rage=true;crates.at(-1).taken[0]=true;shoot(one,boss);one.hp=1;strike(one,5,'Test');assert(!one.hp&&!boss.rage&&boss.hp===boss.maxHp&&!crates.at(-1).taken[0],'reset');tick(190);assert(boss.gx!==goalBefore&&boss.gx===gates.at(-1)[0]&&one.hp===100&&boss.hp===boss.maxHp&&one.gate===gates.length-1,'respawn + old rounds');note((duo?'2P':'Solo')+' boss ram, death reset, respawn OK')}
 $('pause').click();$('back').click();
 for(let mode=0;mode<2;mode++){
 $(mode?'pair':'solo').click();$('tracks').children[0].click();$('launch').click();
 for(let n=0;n<4;n++){
 assert(stage===n&&duo===!!mode&&!won,'stage switch');assert(pirates.length-1===[4,8,13,20][stage],'fleet');let hits=0,blocks=0,hold=0,frames=0;
 for(let i=0;i<26000&&!won;i++){
 for(let p of players){let [a,b]=target(p),delta=wrap(atan2(a-p.x,p.z-b)-p.heading)-p.turn*.13;
 let c=controls[p.id];key(c[6],true);key(c[2],delta<-.033);key(c[3],delta>.033);key(c[4],(n%2===1||p.id===1)&&p.danger&&p.boost>.04);
 if(p.notice==='Pirate repelled!'&&p.last!==p.until){p.last=p.until;blocks++}}
 update(.016);
 if(i%160===0||won){prev=performance.now();await step();frames++}
 }
 assert(!boss.hp&&boss.active&&boss.firedCount>0&&boss.rage,"boss "+n+" "+boss.hp+" gates "+players.map(p=>[p.gate,p.losses,p.hp,p.x,p.z]));assert(won&&players.some(p=>p.gate===gates.length),'stuck at '+stage+' '+players.map(p=>p.gate));
 hits=players.reduce((a,p)=>a+p.hits,0);note((duo?'2P':'Solo')+' '+stages[n][0]+' '+players.map(p=>p.gate).join(':')+' '+timeStr(elapsed)+' sunk '+players.map(p=>p.sunk)+' hp '+players.map(p=>p.hp)+' losses '+players.map(p=>p.losses)+' boss shots '+boss.firedCount+' upgrades '+players.map(p=>p.guns));
 if(n<3)$('primary').click();else{$('primary').click();assert(!won&&players.every(p=>p.gate===0),'replay');$('pause').click();$('back').click()}
 }
 }
note('COMPLETE')
}catch(e){note('FAIL '+e.stack)}
})();
