// Grow a new course through open water. Check whole legs, not just the ends.
function legGap(x,z,a,b,u,v){let dx=u-a,dz=v-b,f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);return hypot(x-a-f*dx,z-b-f*dz)}
function clearLeg(path,u,v,last){
 let [a,b]=path.at(-1)||[0,0];
 const {west,east,north,south}=chartBounds;
 if(u<west||u>east||v<north||v>south)return false;
 // The lit arch extends 9.54 m from its center. Leave room for both hulls as well.
 for(let [x,z,r,edge] of coasts){
  if(hypot(x-u,z-v)<max(r+(last?27:19),edge+(last?24:15)))return false;
  if(legGap(x,z,a,b,u,v)<max(r+(last?13:10),edge+(last?11:8)))return false;
 }
 if(path.length&&legGap(0,0,a,b,u,v)<44)return false;
 for(let i=0;i<path.length-1;i++){
  let [x,z]=path[i],[h,k]=path[i-1]||[0,0];
  if(legGap(x,z,a,b,u,v)<46||legGap(u,v,h,k,x,z)<46)return false;
 }
 return true
}
function newChart(from=0,old=[]){
 const total=routes[stage].length,path=old.slice(0,from);
 let budget;
 function grow(){let i=path.length;if(i===total)return true;
  let [a,b]=path.at(-1)||[0,0],[x,z]=path.at(-2)||[0,0],bearing=atan2(a-x,z-b),last=i===total-1;
  for(let j=0;j<44&&--budget>0;j++){
   let angle=i?bearing+(Math.random()*2-1)*(1.23+stage*.045):Math.random()*TAU;
   let len=i?(last?108:81)+Math.random()*48:66+Math.random()*20;
   let u=a+sin(angle)*len,v=b-cos(angle)*len;
   if(old[i]&&hypot(u-old[i][0],v-old[i][1])<13||!clearLeg(path,u,v,last))continue;
   path.push([u,v]);if(grow())return true;path.pop();
  }return false
 }
 for(let n=0;n<5;n++){budget=2200;if(grow())return path}
 // A narrow channel at a checkpoint may have only one exit. Resample around
 // the known safe line, retaining the original heading and island margins.
 if(old.length){let result=old.map(q=>q.slice());for(let i=from;i<total;i++){
  let [u,v]=old[i],last=i===total-1,prefix=result.slice(0,i),[a,b]=result[i-1]||[0,0];
  for(let j=0;j<70;j++){
   let ang=Math.random()*TAU,d=(j<35?12:3)*Math.random()+1,X=u+d*sin(ang),Z=v-d*cos(ang);
   if(hypot(X-a,Z-b)<(last?94:65)||!clearLeg(prefix,X,Z,last))continue;
   if(!last&&!clearLeg([...prefix,[X,Z]],...old[i+1],i+2===total))continue;
   result[i]=[X,Z];break
  }
 }return result}
 return newChart(0,routes[stage])
}
function rechart(p){
 let from=p.gate;
 for(let other of players)if(other!==p)from=max(from,other.gate+(other.hp?1:0));
 if(from>=gates.length)return;
 gates=newChart(from,gates);p.clippedGate=-1;
 for(let e of pirates)if(!e.boss&&e.leg>=from&&e.hp&&!e.prey&&!e.spent){
  let [x,z]=gates[e.leg-1]||[0,0],[u,v]=gates[e.leg];
  let h=atan2(u-x,z-v);for(let off of [-18,18,-9,9,0]){
   let X=x+(u-x)*.6+cos(h)*off,Z=z+(v-z)*.6+sin(h)*off;
   if(lands.every(([a,b,r])=>hypot(X-a,Z-b)>r+6)&&pirates.every(o=>o===e||!o.hp||hypot(o.x-X,o.z-Z)>8)){
    e.x=X;e.z=Z;e.heading=h+PI*.85;break
   }
  }
 }
 let [gx,gz]=gates.at(-1),[u,v]=gates.at(-2),axis=atan2(gx-u,v-gz);
 Object.assign(boss,{gx,gz,axis,x:gx,z:gz,heading:axis+PI});
 for(let c of crates)if(c.leg>=from)positionCrate(c);
}
