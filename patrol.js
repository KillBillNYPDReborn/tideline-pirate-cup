// Coastal patrols. Spotting, firing and losing a target have separate ranges.
const lookout=[60,85,110,135];
const briefings=['Raiders intercept you. Darts flank at speed.','Rams charge head-on. Turn when they commit.','Snipers circle and fire from up to 82 m.','Galleons fire three-shot spreads. Dodge early.'];
const shipTypes=[
 {name:'Raider',color:'#ff5157',hp:1,speed:10.7,turn:2.6,reach:53,shot:34,delay:3.8,hit:10,size:1},
 {name:'Dart',color:'#44ecdf',hp:.75,speed:15,turn:3.2,reach:44,shot:35,delay:3.15,hit:7,size:.88},
 {name:'Ram',color:'#ff9b28',hp:1.24,speed:11,turn:2.1,reach:37,shot:35,delay:4.5,hit:8,size:1.12},
 {name:'Sniper',color:'#e293ff',hp:.88,speed:10.4,turn:2.5,reach:82,shot:55,delay:4.25,hit:14,size:1.03},
 {name:'Galleon',color:'#ffde58',hp:1.52,speed:8.7,turn:1.55,reach:65,shot:43,delay:4.8,hit:12,size:1.31}
];
const fleets=[[0,1,0,1],[2,0,1,2,1,0,2,1],[3,1,0,2,3,1,2,0,3,2,1,0,3],[4,2,3,1,0,4,3,1,2,0,4,2,3,1,0,3,2,4,1,4]];
function pirateVariant(spec,k){let hull=pirateHull.clone();if(!k)return hull;
 let cloth=hull.children.find(o=>o.material?.map),canvas=document.createElement('canvas');canvas.width=canvas.height=256;let c=canvas.getContext('2d');
 c.drawImage(cloth.material.map.image,0,0);c.fillStyle=spec.color;c.fillRect(0,0,256,17);c.fillRect(0,224,256,32);
 for(let s of [-1,1]){c.beginPath();c.moveTo(128+s*128,0);c.lineTo(128+s*64,0);c.lineTo(128+s*128,180);c.fill()}
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;cloth.material=basic(0xffffff,{map});
 const accent=basic(spec.color),iron=0x222038;
 for(let s of [-1,1]){
  rod(hull,[s*1.18,.7,2.2],[s*1.19,.64,-1.4],.085,accent);
  if(k===1){mesh(hull,geo([s*.91,.78,2,s*2.55,1.21,4.3,s*1.18,.7,.38]),accent);cloth.scale.x=.75}
  if(k===2){rod(hull,[s*1.1,.65,-1],[s*.12,.45,-5.6],.35,0x574240,.065);rod(hull,[s*1.2,1,-.8],[0,.6,-5.6],.13,accent,.035);box(hull,s*1.2,.7,.7,.3,.95,3.7,iron)}
  if(k===3){let barrel=hull.getObjectByName(s<0?'port':'starboard');barrel.scale.set(1.1,1.1,1.85);rod(hull,[0,5.95,0],[s*1.36,7.68,.1],.04,iron)}
  if(k===4){box(hull,s*1.25,.65,.64,.5,.83,3.8,iron);for(let z of [-.92,1.84])put(hull,howitzer.clone(),s*1.3,1.16,z).rotation.y=-s*1.39}
 }
 if(k===3){rod(hull,[0,6,0],[0,8.68,0],.065,iron);mesh(hull,geo([-1.4,7.75,0,1.4,7.75,0,0,6.25,0]),accent)}
 if(k===4){let rear=cloth.clone();rear.position.set(0,5.6,2.1);rear.scale.set(.79,.73,.8);hull.add(rear);rod(hull,[0,.8,2.1],[0,8,2.1],.12,iron);rod(hull,[-1.8,7.16,2.1],[1.8,7.16,2.1],.08,accent)}
 hull.scale.setScalar(spec.size);return hull
}
const patrolModels=shipTypes.map(pirateVariant);
function unobscured(e,p){return !lands.some(([x,z,r])=>legGap(x,z,e.x,e.z,p.x,p.z)<r*.96)}
function intercept(e,dt){
 if(!e.hp)return;
 if(e.prey&&(!e.prey.hp||range(e,e.prey)>e.sight+24||e.prey.gate>e.leg+1||!unobscured(e,e.prey))){e.prey=null;e.speed=0;e.lock=0}
 if(!e.prey){let best=e.sight;for(let p of players){if(!p.hp||p.gate<e.leg-1||p.gate>e.leg+1)continue;
  let d=range(e,p);if(d<=best&&unobscured(e,p)){best=d;e.prey=p}}
 }
 e.charging=false;
 if(!e.prey){e.speed=0;return}
 let p=e.prey,d=range(p,e),spec=e.spec;
 if(e.cool>t)e.speed*=Math.exp(-dt*1.3);else{
  let lead=min(1.65,d/17),a=atan2(p.x+sin(p.heading)*p.speed*lead-e.x,e.z-p.z+cos(p.heading)*p.speed*lead);
  let speed=spec.speed+stage*.87,turn=spec.turn;
  if(e.kind===1&&d>15)a+=e.flank*.59;
  if(e.kind===2&&d<34&&abs(wrap(a-e.heading))<.48){e.charging=true;speed+=9;turn=1.2}
  if(e.kind===3&&d<65){a+=e.flank*(d<39?2.39:1.43);speed*=.83}
  if(e.kind===4&&d<35){a+=e.flank*1.13;speed*=.69}
  e.heading+=clamp(wrap(a-e.heading),-dt*turn,dt*turn);e.speed+=(speed-e.speed)*(1-Math.exp(-dt*(e.charging?3:1.6)))
 }
 e.x+=sin(e.heading)*e.speed*dt;e.z-=cos(e.heading)*e.speed*dt;shore(e,1.85*spec.size)
}
function salvo(e,v){shoot(e,v);if(e.kind===4){shoot(e,v,-.145);shoot(e,v,.145)}}
