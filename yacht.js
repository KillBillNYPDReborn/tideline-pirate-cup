const boat=group(scene),body=group(boat),oak=0x9d4c27,cream=0xfff4d6,teak=0xe19a4d,blue=0x112c49,red=0xf04523;
let hullLines=[[-3.68,.025,.28],[-3.1,.56,.18],[-2.3,.94,.1],[-1.25,1.22,.02],[0,1.32,0],[1.3,1.27,.03],[2.32,1.1,.09],[2.85,.93,.16]];
function strip(a,b,c,d,e,f,k){let v=[];for(let i=1;i<hullLines.length;i++){
 let pt=(j,s,u,h,off)=>{let [z,w,y]=hullLines[j];return [s*w*u,y+h,z+off]};
 for(let s of [-1,1]){let q=pt(i-1,s,a,b,c),r=pt(i-1,s,d,e,f),t=pt(i,s,d,e,f),l=pt(i,s,a,b,c);v.push(...q,...r,...t,...t,...l,...q)}
 if(i==hullLines.length-1){let q=pt(i,1,a,b,c),r=pt(i,-1,a,b,c),l=pt(i,1,d,e,f),t=pt(i,-1,d,e,f);v.push(...q,...r,...t,...t,...l,...q)}}mesh(body,geo(v),k)}
strip(.52,-.7,0,.89,-.06,0,red);strip(.89,-.06,0,.92,.09,0,cream);strip(.92,.09,0,1,.61,0,blue);strip(1,.49,.01,1.01,.54,.01,0xffc55c);strip(1.015,.6,0,1.025,.72,0,cream);strip(1.025,.72,0,0,.72,0,teak);
for(let i=1;i<hullLines.length;i++){
 let pt=(j,s)=>[hullLines[j][1]*s,hullLines[j][2]+.755,hullLines[j][0]];
 for(let s of [-1,1]){rod(body,pt(i-1,s),pt(i,s),.058,oak);for(let j=1;j<7;j++){let q=pt(i-1,s*j/7),r=pt(i,s*j/7);q[1]-=.034;r[1]-=.034;rod(body,q,r,.007,oak)}}}
rod(body,[-.94,.915,2.85],[.94,.915,2.85],.065,oak);
box(body,0,.874,-.57,1.68,.34,1.95,cream);box(body,0,1.14,-.57,1.39,.3,1.74,blue);box(body,0,1.33,-.57,1.62,.12,1.9,cream);box(body,0,1.405,-.77,.85,.05,.95,teak);
for(let s of [-1,1]){
 box(body,s*.59,1.17,.31,.09,.29,.08,oak);box(body,s*.85,.89,1.62,.34,.24,1.72,cream);box(body,s*.85,1.026,1.62,.38,.063,1.75,oak);
 for(let j=0;j<4;j++){let [z,w,h]=hullLines[j+4];cyl(body,s*w,h+.975,z,.024,.024,.5,blue);if(j){let [zz,ww,hh]=hullLines[j+3];rod(body,[s*w,h+1.22,z],[s*ww,hh+1.22,zz],.017,cream)}}
 rod(body,[s*1.31,.75,0],[0,7.85,-.45],.012,blue);rod(body,[s*.935,1.37,2.85],[0,1.37,2.85],.028,oak);
}
box(body,0,1.02,2.316,1.24,.24,.42,teak);cyl(body,0,1.1,1.25,.076,.096,.72,blue);mesh(body,new T.TorusGeometry(.316,.036,6,24),oak,0,1.43,1.32);for(let i=0;i<3;i++)box(body,0,1.43,1.32,.76,.031,.027,oak).rotation.z=i*PI/3;
for(let j=0;j<8;j++)mesh(body,new T.TorusGeometry(.284,.079,7,6,PI/4),j%2?red:cream,0,.839,2.943).rotation.z=j*PI/4;
cyl(body,0,4.53,-.45,.045,.085,7.7,oak);rod(body,[0,8.23,-.45],[0,1,-3.65],.018,blue);
boat.add(batch(body));
function cloth(main,second=false){let c=document.createElement('canvas');c.width=768;c.height=1280;let ctx=c.getContext('2d');ctx.fillStyle='#fff8df';ctx.fillRect(0,0,768,1280);
 function band(y,h,hex){ctx.fillStyle=second?(h<40?'#13eedb':h<100?'#08bdd2':'#0a70d7'):hex;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(768,y+162);ctx.lineTo(768,y+162+h);ctx.lineTo(0,y+h);ctx.fill()}
 if(main){band(758,35,'#ffb81e');band(818,87,'#ff7721');band(903,149,'#f43e1b');band(1070,15,'#f64921');
 ctx.save();ctx.translate(557,623);ctx.fillStyle='#143655';ctx.beginPath();ctx.arc(0,0,112,PI,TAU);ctx.fill();for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(-133,j*30+4);ctx.bezierCurveTo(-40,j*30+36,34,j*30-16,133,j*30+4);ctx.bezierCurveTo(38,j*30+6,-44,j*30+68,-133,j*30+4);ctx.fill()}ctx.restore()
 }else{band(895,31,'#ffb41b');band(941,118,'#f3481e')}
 ctx.fillStyle='rgba(120,89,54,.19)';for(let j=1;j<10;j++)ctx.fillRect(0,j*128,768,2);ctx.strokeStyle='#e4b878';ctx.lineWidth=13;ctx.strokeRect(0,0,768,1280);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const fabric=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide});fabric.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight = 0.45 * outgoingLight + diffuseColor.rgb * vec3(.643,.613,.57);\n#include <opaque_fragment>')};return fabric}
let boom=group(boat,0,1.91,-.45);rod(boom,[0,0,0],[-3.67,.08,0],.06,oak);
for(let main of [true,false]){
 let v=[],uv=[];function point(u,t){let w=(1-t)*u;v.push(...(main?[-3.56*w-.06,.08+6*t+.08*w,-1.08*sin(PI*u)*(1-t)]:[1.22*w+.06+.36*sin(PI*u)*(1-t),1.2+6.13*t+.74*w,-3.5+3.05*t+2.69*w]));uv.push(1-w,t)}
 for(let j=0;j<18;j++)for(let i=0;i<16;i++){let u=i/16,t=j/18,x=u+1/16,y=t+1/18;point(u,t);point(x,t);point(u,y);point(x,t);point(x,y);point(u,y)}
 mesh(main?boom:boat,geo(v,uv),cloth(main))}
// The luff shares the mast's axis. Deform the free end only, in local coordinates.
const bunting=[];
for(let i=0;i<16;i++)for(let [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
 let f=(i+u)/16;bunting.push(-1.5*f,(v-.5)*.37*(1-f),0)
}
const flag=mesh(boat,geo(bunting),basic(0xff301d),0,8.18,-.45);flag.rotation.y=.54;
function flutter(t){let a=flag.geometry.attributes.position;for(let i=0;i<a.count;i++){let u=-a.getX(i)/1.5;a.setZ(i,u*(.105*sin(t*4.1-u*6)+.045*sin(t*2.3-u*2)))}a.needsUpdate=true}
cyl(boat,0,8.38,-.45,.061,.061,.064,0xffbb38);
const gateRing=group(scene),gold=basic(0xffad13),pale=basic(0xfff59a);
for(let [radius,width,c] of [[8,.34,gold],[8,.18,pale],[8.6,.036,pale],[7.45,.044,pale]])mesh(gateRing,new T.TorusGeometry(radius,width,9,80,PI),c,0,0,c==pale?.3:0);
for(let i=1;i<=5;i++)mesh(gateRing,new T.TorusGeometry(8,.34+i*.24,8,72,PI),basic(0xffb500,{transparent:true,opacity:.045,depthWrite:false,blending:T.AdditiveBlending}));
for(let s of [-1,1]){let g=group(gateRing,8*s,0,0);cyl(g,0,.48,0,.72,1.06,1.46,gold);cyl(g,0,.48,0,.895,.97,.29,blue);cyl(g,0,1.21,0,.81,.81,.22,pale)}
const cleared=gateRing.clone();scene.add(cleared);cleared.visible=false;let clearTime=-10;
let spark=[];for(let i=0;i<52;i++)spark.push(box(gateRing,0,0,0,.1,.1,.1,pale));
const birds=[];for(let i=0;i<21;i++){
 let g=group(scene);for(let s of [-1,1])mesh(g,geo([0,0,.18,0,0,-.18,.52*s,.25,0,0,0,-.18,.56*s,.25,-.23,.52*s,.25,0,.52*s,.25,0,.56*s,.25,-.23,1.16*s,.11,.25]),basic(i%3===0?0xfffcee:0x30425a));birds.push(g)}
const spray=new T.InstancedMesh(ball,basic(0xe3ffff,{transparent:true,opacity:.78}),220);spray.frustumCulled=false;boat.add(spray);
const boat2=boat.clone();scene.add(boat2);const boom2=boat2.children[boat.children.indexOf(boom)],spray2=boat2.children[boat.children.indexOf(spray)];
boat2.children[boat.children.indexOf(flag)].material=basic(0x08dbfd);
boom2.children.at(-1).material=cloth(true,true);boat2.children.find(o=>o.material?.map).material=cloth(false,true);
const dummy=new T.Object3D();function animateBoat(t,{x,z,speed,heading,turn},index){
 const [boat,boom,spray]=index?[boat2,boom2,spray2]:[windowBoat,windowBoom,windowSpray];
 boat.position.set(x,.115*sin(x*.48+z*.27+t*1.44)+.08*sin(z*.75-x*.21+t*1.22),z);boat.rotation.set(.023*sin(1.27*t)-speed*.002,-heading,-.045+.045*sin(t*1.58)+turn*.144,'YXZ');
 let v=min(speed/10,1);boom.rotation.y=.51+.29*sin(heading+.59)+.037*cos(1.7*t);
 for(let i=0;i<220;i++){let a=(t*(.84+.14*sin(i*214))+i*.0618)%1,s=i%2?1:-1,b=sin(4593*i),c=sin(i*29),r=(.033+.07*(.5+.5*b))*sin(a*PI)*(.36+v);
 dummy.scale.set(r*1.4,r*.63,r*(1.66+v*2));dummy.position.set(s*(.87+a*(1.72+.59*c)),.06+.16*c+sin(PI*a)*(.13+v*.63*max(0,b)),-1.48+a*(3.7+4*v)+c);dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix)}spray.instanceMatrix.needsUpdate=true;
}
const [windowBoat,windowBoom,windowSpray]=[boat,boom,spray];
function animateWorld(t){flutter(t);
 birds.forEach((g,i)=>{let a=i*31.34+t*.15;g.position.set(-14+cos(a)*21+(i%4)*5,11+sin(a*.5)*2+i%5,-48+sin(a)*17-floorGroup(i));g.rotation.y=-a;g.rotation.z=sin(a)*.25;g.children.forEach((o,j)=>o.rotation.z=(j?1:-1)*sin(t*3+i)*.24)});
 spark.forEach((o,i)=>{let a=(i*.618+t*.26)%1,r=.17*sin(a*PI);o.position.set(8.9*sin(i*21.4),a*7,.83*sin(i*33));o.rotation.z=t+i;o.scale.set(r,r,r)})
}
function floorGroup(i){return Math.floor(i/7)*80}
// Black-sailed interceptors, built once and shared by the patrols.
function pirateModel(){
 const g=group(scene),h=group(scene),ink=0x142139,trim=0xf53129;
 for(const s of [-1,1]){
  let p=[0,.84,-3.92],q=[1.27*s,.72,-.95],r=[1.08*s,1,2.42],a=[0,-.64,-2.7],b=[.7*s,-.63,2.2];
  mesh(h,geo([...p,...q,...a,...a,...q,...b,...q,...r,...b,...r,...b,0,1,2.42,0,1,2.42,...b,0,-.63,2.2]),ink);
  rod(h,p,q,.116,trim);rod(h,q,r,.116,trim);rod(h,[0,6.12,0],r,.034,ink);
  box(h,s*1.13,.55,.6,.27,.46,2.53,ink);
 }
 box(h,0,.68,.55,2.1,.22,3.75,ink);box(h,0,.85,2.4,2.25,.27,.15,trim);cyl(h,0,3.69,0,.062,.111,6.42,ink);rod(h,[-2.3,5.8,0],[2.3,5.8,0],.07,ink);rod(h,[0,.67,-3.4],[0,.89,-4.4],.17,trim,.035);
 g.add(batch(h));let c=document.createElement('canvas');c.width=c.height=256;let q=c.getContext('2d');q.fillStyle='#16172b';q.fillRect(0,0,256,256);q.fillStyle='#ed272c';q.fillRect(0,0,256,14);q.fillRect(0,224,256,32);q.fillStyle='#fff1dc';q.beginPath();q.arc(128,92,54,0,TAU);q.fill();q.fillRect(99,120,58,35);q.strokeStyle='#fff1dc';q.lineWidth=10;
 for(let s of [-1,1]){q.fillStyle='#12112c';q.beginPath();q.arc(128+s*22,100,14,0,TAU);q.fill();q.beginPath();q.moveTo(128-72*s,160);q.lineTo(128+72*s,210);q.stroke()}
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;let sailMesh=new T.PlaneGeometry(4.22,4.28,4,12),a=sailMesh.attributes.position;for(let i=0;i<a.count;i++){let v=a.getY(i)/4.28;a.setX(i,a.getX(i)*(1-.27*v));a.setZ(i,-.65*cos(PI*v))}
 mesh(g,sailMesh,basic(0xffffff,{map}),0,3.63,0);mesh(g,geo([0,6.88,0,-1.7,6.67,.46,0,6.31,0]),basic(trim));
 for(let s of [-1,1])mesh(g,geo([s*.95,.13,-1,s*1.44,.13,1.61,s*2.44,.15,5.4]),basic(0xddffff,{transparent:true,opacity:.57}));
 g.removeFromParent();return g
}
const pirateHull=pirateModel();
