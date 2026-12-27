// Normal closing speed discounts glancing blows and includes knockback.
function closing(a,b,nx,nz){
 const along=s=>(s.speed*sin(s.heading)+(s.dx||0))*nx+(-s.speed*cos(s.heading)+(s.dz||0))*nz;
 return max(0,(b?along(b):0)-along(a));
}
function severity(v,lo,hi,limit=22){return lo+Math.round((hi-lo)*min(1,v/limit))}
// Mark the last touching frame, not the last damage frame: sustained contact
// is a single impact. Ships must separate before a second hit can register.
function fresh(a,b){let map=a.contacts??=new Map(),last=map.get(b);map.set(b,t);return last==null||t-last>.85}
function strike(p,hp,label){
 if(!p.hp||p.spawnUntil>t)return;
 if(p.id==null)hitPirate(p,null,hp);else hurt(p,hp,label,true)
}
function shore(p,radius){for(let land of lands){let [a,b,r]=land,dist=hypot(p.x-a,p.z-b);if(dist>=r+radius)continue;
 let n=atan2(p.x-a,p.z-b),nx=sin(n),nz=cos(n),v=closing(p,null,nx,nz);
 p.x=a+(r+radius+.03)*nx;p.z=b+(r+radius+.03)*nz;p.speed*=.38;
 if(fresh(p,land))strike(p,severity(v,7,25),'Reef');
}}
function gateContact(p,gx,gz,axis){
 if(guarding(p))return;
 for(let s of [-1,1]){let x=p.x-gx-s*8*cos(axis),z=p.z-gz+s*8*sin(axis),d=hypot(x,z);if(d>2.55)continue;
 let key='post'+p.gate+':'+s;if(!fresh(p,key))continue;
 let v=closing(p,null,x/(d||1),z/(d||1));strike(p,severity(v,4,12),'Gate post');p.speed*=.67;p.clippedGate=p.gate;
 p.dx-=s*4*cos(axis);p.dz+=s*4*sin(axis)
 }}
function bumpPair(a,b,limit){if(!a.hp||!b.hp)return;
 let d=range(a,b);if(d>=limit)return;
 let angle=atan2(a.x-b.x,a.z-b.z),nx=sin(angle),nz=cos(angle),v=closing(a,b,nx,nz),hit=fresh(a,b);
 for(let p of [a,b]){let k=p===a?1:-1;p.x+=k*(limit+.01-d)*.5*nx;p.z+=k*(limit+.01-d)*.5*nz;
 if(!hit)continue;
 if(p.id!=null){p.dx=k*6*nx;p.dz=k*6*nz;strike(p,severity(v,5,21,36),'Hull clash')}
 else{p.heading=atan2(k*nx,-k*nz);p.cool=t+1;strike(p,severity(v,6,22,30),'Hull clash')}
 p.speed*=.76
 }}
function ram(e,p){if(!e.hp||!p.hp)return;
 let d=range(p,e);if(d<26&&e.cool<t)p.danger=true;let limit=2.4+2.1*e.spec.size;if(d>=limit)return;
 let a=atan2(p.x-e.x,e.z-p.z),nx=sin(a),nz=-cos(a),v=closing(p,e,nx,nz);
 e.x-=(limit+.03-d)*nx;e.z-=(limit+.03-d)*nz;if(!fresh(e,p))return;
 let power=p.boosting,damage=power?severity(v,4,10,34):severity(v,12,24,28)+stage*2;if(e.kind===2)damage+=power?2:7;
 e.heading=a+PI;e.cool=t+4.5;e.speed=power?26:15;p.hits++;p.speed*=power?.87:.44;
 p.dx=nx*(power?5:12);p.dz=nz*(power?5:12);
 hitPirate(e,p,power?severity(v,40,65,34):severity(v,9,28,28),true);
 strike(p,damage,power?'Boost ram':'Pirate ram');chime(power?[523,784]:[165,98]);
}
function flagshipImpact(p){if(!p.hp||!boss.hp||!boss.active||boss.resetTill>t)return;
 let d=range(p,boss);if(d>=8.5)return;
 let a=atan2(p.x-boss.x,boss.z-p.z),nx=sin(a),nz=-cos(a),v=closing(p,boss,nx,nz);
 p.x=boss.x+nx*8.6;p.z=boss.z+nz*8.6;
 if(!fresh(p,boss))return;
 let rival=p.id==null;p.speed=0;p.dx=nx*16;p.dz=nz*16;p.rebound=t+1.2;
 strike(p,severity(v,20,38),'Boss ram');
 if(p.hp&&!rival&&finalLeg(p))hitPirate(boss,p,severity(v,32,90),true);
 else if(rival){p.heading=a;p.cool=t+1}
}
function resetCaptain(p){
 if(!boss.hp||!boss.active||!finalLeg(p))return;
 boss.hp=boss.maxHp;boss.rage=false;boss.lock=0;boss.prey=null;boss.red=0;boss.active=false;
 boss.x=boss.gx;boss.z=boss.gz;boss.heading=boss.axis+PI;
 boss.resetTill=t+3;boss.ready=t+4;boss.round++;p.bossWreck=true;
 for(let c of crates)if(c.leg===boss.leg)c.taken[p.id]=false;
 for(let r of players)if(r.hp)notify(r,'Boss restored to full HP',3);
}
