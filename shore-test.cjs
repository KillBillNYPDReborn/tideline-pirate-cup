const THREE=require('./three.min.js'),fs=require('fs'),read=f=>fs.readFileSync(f+'.js','utf8');
const world=read('world').split('// Waves')[0].replace(/renderer=new T.WebGLRenderer.*;/,'renderer=null;');
eval(world+read('game').split('\n')[0]+read('chart')+`
// Independently measure rendered geometry, not the chart's shoreline approximations.
const meshes=scene.children.filter(m=>m.isMesh&&m!==cloudMesh&&m.material.vertexColors),peaks=meshes.pop();
if(meshes.length!==lands.length)throw Error('terrain count');
const radius=meshes.map((m,k)=>{let [x,z]=lands[k],v=m.geometry.attributes.position,r=0;for(let i=0;i<v.count;i++)r=max(r,hypot(x-v.getX(i),z-v.getZ(i)));return r});
let outer=peaks.geometry.attributes.position,margin=Infinity;
for(let i=0;i<outer.count;i++)margin=min(margin,max(-320-outer.getX(i),outer.getX(i)-410,-395-outer.getZ(i),outer.getZ(i)-282));
console.log('Skyline vertices: signed clearance from race rectangle',margin,'m');
let stage,routeSeed=8123,covered=0,legs=0,worst=Infinity,tight=Infinity,unsafe=0;
Math.random=()=>((routeSeed=(Math.imul(1664525,routeSeed)+1013904223)>>>0)/4294967296);
let ray=new T.Raycaster(),down=vec(0,-1,0);
ray.set(vec(-288.42089703526466,150,264.02933987190204),down);
if(ray.intersectObject(peaks,false).some(hit=>hit.point.y>0))throw Error('Original mountain still covers gate');
for(let i=0;i<outer.count;i+=3){const x=[0,1,2].map(k=>outer.getX(i+k)),z=[0,1,2].map(k=>outer.getZ(i+k));if(max(-320-max(...x),min(...x)-410,-395-max(...z),min(...z)-282)<67.99)throw Error('Peak triangle too close')}
function verify(path){let a=0,b=0;for(let [x,z] of path){legs++;
 if(x< -320||x>410||z< -395||z>282)throw Error('bounds');
 if(margin<12&&max(-320-x,x-410,-395-z,z-282)>margin-10){ray.set(vec(x,150,z),down);let hit=ray.intersectObject(peaks,false)[0];if(hit&&hit.point.y>0){if(!covered)console.log('Gate embedded at',x,z,'rock height',hit.point.y);covered++}}
 for(let j=0;j<lands.length;j++){let [u,v]=lands[j],dx=x-a,dz=z-b,q=max(0,min(1,((u-a)*dx+(v-b)*dz)/(dx**2+dz**2)));
 let shore=hypot(x-u,z-v)-radius[j],lane=hypot(a+q*dx-u,b+q*dz-v)-radius[j];worst=min(worst,shore);tight=min(tight,lane);if(shore<15||lane<8)unsafe++}
 a=x;b=z;
}}
for(stage=0;stage<4;stage++){
 let misses=0;for(let k=0;k<500;k++){let a=newChart(),i=k%a.length,b=newChart(i,a);verify(a);verify(b);if(a[i][0]===b[i][0])misses++}console.log('Stage',stage+1,'500 races + 500 respawns, unchanged targets',misses)}
console.log({legs,covered,worst,tight,unsafe});if(covered||unsafe||margin<35)process.exitCode=1;
`);
