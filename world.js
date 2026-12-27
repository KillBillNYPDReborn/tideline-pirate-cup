const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,abs,hypot,min,max,atan2}=Math,clamp=(v,a,b)=>max(a,min(v,b)),vec=(...p)=>new T.Vector3(...p),color=c=>new T.Color(c);
let seed=715;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.14,950), renderer=new T.WebGLRenderer({antialias:true,canvas:$('sea'),powerPreference:'high-performance'});
scene.background=color(0xb5edfc);scene.fog=new T.FogExp2(0xb8ebfa,.0047);
const hemi=new T.HemisphereLight(0xfffcf6,0x93b6de,1.74);scene.add(hemi);
const sun=new T.DirectionalLight(0xffedd1,2.04);sun.position.set(-50,85,32);scene.add(sun);
const matCache={};function mat(c){return c.isMaterial?c:matCache[c]??(matCache[c]=new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}))}
const basic=(c,opts={})=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,...opts});
function put(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(p,...a){return put(p,new T.Group(),...a)}
function mesh(p,g,c,...a){return put(p,new T.Mesh(g,mat(c)),...a)}
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),rockGeo=new T.IcosahedronGeometry(1,1);
function box(p,x,y,z,w,h,d,c){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
function rock(p,x,y,z,w,h,d,c,smooth=0){let o=mesh(p,smooth?rockGeo:ball,c,x,y,z);o.scale.set(w,h,d);o.rotation.y=rnd()*6;return o}
function cyl(p,x,y,z,rt,rb,h,c,n=12){return mesh(p,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)}
function rod(p,a,b,r,c,rt=r,n=7){a=vec(...a);b=vec(...b);let o=cyl(p,...a.clone().lerp(b,.5).toArray(),rt,r,a.distanceTo(b),c,n);o.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize());return o}
function geo(v,uv){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
function batch(root,material){root.updateMatrixWorld(true);let v=[],c=[],pt=vec();root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry,ps=g.attributes.position,idx=g.index,col=o.material.color;for(let i=0;i<(idx?idx.count:ps.count);i++){pt.fromBufferAttribute(ps,idx?idx.getX(i):i).applyMatrix4(o.matrixWorld);v.push(pt.x,pt.y,pt.z);c.push(col.r,col.g,col.b)}});let g=geo(v);g.setAttribute('color',new T.Float32BufferAttribute(c,3));root.removeFromParent();return mesh(scene,g,material||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}))}
const sky=mesh(scene,new T.SphereGeometry(790,40,24),new T.ShaderMaterial({side:T.BackSide,uniforms:{tint:{value:color(0xffffff)}},depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 tint;varying vec3 d;void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 sky=mix(vec3(.85,.967,1.),vec3(.19,.71,.98),smoothstep(-.06,.29,h));sky=mix(sky,vec3(.035,.374,.871),smoothstep(.20,.77,h));float s=distance(n,normalize(vec3(-.55,.232,-1.)));sky+=vec3(1.,.67,.31)*(.36*exp(-4.8*s)+.53*exp(-14.*s));sky=mix(sky,vec3(1.,1.,.94),1.-smoothstep(.049,.052,s));gl_FragColor=vec4(sky*tint+vec3(.48,.13,.04)*(1.-tint.b)*(1.-smoothstep(0.,.35,h)),1.);}`}));sky.renderOrder=-10;
const clouds=group(scene);
for(let i=0;i<42;i++){
 let a=TAU*i/42,h=19+rnd()**2*81,sz=6+rnd()*14,g=group(clouds,sin(a)*385,h,-cos(a)*385);g.rotation.y=-a;
 for(let j=0;j<10;j++){let k=j/9-.5,r=(.3+rnd()*.6)*(1.2-abs(k));rock(g,sz*4*k,sz*r*.55,sz*rnd()*.5,sz*r*1.43,sz*r,sz*r,0xffffff,1)}
 rock(g,0,0,0,sz*2.65,sz*.27,sz*.83,0xffffff,1)
}
const cloudMesh=batch(clouds,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false,emissive:0x8cacc6}));
let gates=[[0,-68],[56,-168],[182,-183],[253,-73],[217,64],[114,138],[-32,102],[-95,-20],[-64,-148],[-165,-225]];
const lands=[[-42,-47,22,13],[30,-58,15,5,1],[-31,-149,22,16],[98,-88,39,25],[141,-234,26,19],[230,-171,16,7],[309,-61,30,24],[168,6,33,13,1],[267,95,22,9],[98,78,19,11],[17,172,28,19],[-104,74,25,12,1],[-149,-57,24,16],[-98,-206,14,6],[-208,-253,27,12,1],[32,-290,42,43],[178,220,35,25],[-230,65,32,22],[343,42,30,23],[-230,-148,21,16],[6,46,13,6]];
const terrain=group(scene),sand=0xffdc8b;
function palm(p,x,y,z,s){let a=rnd()*TAU,dx=cos(a)*s*.22,dz=sin(a)*s*.22;let prev=[x,y,z];for(let i=1;i<=6;i++){let f=i/6,q=[x+dx*f*f,y+f*s,z+dz*f*f];rod(p,prev,q,s*(.038-.015*f),i%2?0x985231:0xb87943,s*(.033-.015*f));prev=q}
 let top=group(p,...prev);
 for(let i=0;i<11;i++){let l=s*(.38+rnd()*.35),up=i%3===0?.42:.16,drop=.22+rnd()*.57,v=[],last=[0,0,0],a=[0,0,0],b=a;for(let j=1;j<=5;j++){let f=j/5,w=l*.137*sin(f*PI)**.65,yy=l*(sin(f*PI)*.31+up*f-drop*f*f),m=[l*f,yy,0],a2=[l*f,yy-w*.55,w],b2=[l*f,yy-w*.55,-w];v.push(...last,...a,...m,...m,...a,...a2,...last,...m,...b,...b,...m,...b2);last=m;a=a2;b=b2}mesh(top,geo(v),[0x50b632,0x8ed52d,0x269546,0x67c733][i%4]).rotation.y=2.4*i+a0()}
 function a0(){return a+rnd()*.19}
}
function lighthouse(p,y){let g=group(p,0,y,0),white=0xfff9de,red=0xe33c28,dark=0x203756;
 cyl(g,0,.4,0,2.3,2.6,.8,dark);for(let i=0;i<5;i++)cyl(g,0,1.85+i*2.1,0,1.88-i*.16,2.04-i*.16,2.1,i%2?red:white,16);
 for(let i=0;i<3;i++)box(g,0,2+i*4.1,1.9-i*.31,.45,.85,.14,dark);
 cyl(g,0,11.55,0,2.05,1.85,.48,dark,16);cyl(g,0,12.94,0,1.18,1.18,2.34,0xffcc62);cyl(g,0,14.52,0,.23,1.72,1.05,red);cyl(g,0,15.48,0,.06,.11,1,dark);
 for(let j=0;j<12;j++){let a=j*PI/6;cyl(g,cos(a)*1.93,12.23,sin(a)*1.93,.05,.05,1,dark,5);if(j%2==0)cyl(g,cos(a)*1.17,13,sin(a)*1.17,.09,.09,2.35,dark,5)}
 mesh(g,new T.TorusGeometry(1.93,.063,5,16),dark,0,12.73,0).rotation.x=PI/2;
 box(g,-3,1.5,0,4,3,3.7,white);cyl(g,-3,3.7,0,.1,3.39,1.7,red,4).rotation.y=PI/4;box(g,-3,1,1.86,1,2,.09,dark)
}
for(let [x,z,r,h,light] of lands){let g=group(terrain,x,0,z);let hues=[0x229c61,0x4fb730,0x76c839,0x2a9952,0x9ad538];
 rock(g,0,-1.64,0,r*1.07,3.25,r*1.07,sand,1);rock(g,0,-1.2,0,r*.841,4.05,r*.84,0x92ce42,1);
 for(let i=0;i<26;i++){let a=i*2.4,d=r*(.68+.345*rnd()),s=r*(.034+rnd()**3*.146);rock(g,d*cos(a),.15,d*sin(a),s*1.47,s*(.48+rnd()*.77),s,[0x656475,0x7a7780,0x55586b,0x8e837c][i%4])}
 for(let j=0;j<(light?1:7);j++){
 let d=j?rnd()*r*.48:0,xx=d*cos(j*2.4),zz=d*sin(j*2.4),height=h*(1-d/r)*(j?.6+rnd()*.6:1),w=r*(.26+rnd()*.24);rock(g,xx,.3,zz,w,height,w*.91,0x787074,1);rock(g,xx,height*.77,zz,w*.81,height*.32,w*.8,hues[j%5],1)}
 if(light)lighthouse(g,h*.96);
 for(let i=0;i<46;i++){let a=rnd()*TAU,d=r*(.28+rnd()*.47),s=r*(.052+rnd()*.095);rock(g,d*cos(a),1.92,d*sin(a),s,s*(.7+rnd()*.71),s,hues[i%5])}
 for(let j=0;j<10;j++){let a=2.4*j+rnd()*.38,d=(.65+rnd()*.184)*r;palm(g,d*cos(a),.8,d*sin(a),3.3+rnd()*5.6)}
}
// Use the full rendered footprint, including the outlying rocks, for route planning.
const coasts=[...terrain.children].map((island,i)=>{
 const [x,z,r]=lands[i],points=batch(island).geometry.attributes.position;
 let radius2=r*r;
 for(let j=0;j<points.count;j++)radius2=max(radius2,(points.getX(j)-x)**2+(points.getZ(j)-z)**2);
 return [x,z,r,sqrt(radius2)]
});
// Every backdrop peak must lie completely beyond one edge of the race area.
const chartBounds={west:-320,east:410,north:-395,south:282};
for(let i=0;i<58;i++){
 const a=i*2.4,dx=cos(a),dz=sin(a),ox=90,oz=-40,r=87,pad=r+68;
 const toX=dx>0?chartBounds.east-ox:ox-chartBounds.west;
 const toZ=dz>0?chartBounds.south-oz:oz-chartBounds.north;
 const outside=min((toX+pad)/abs(dx),(toZ+pad)/abs(dz));
 const d=max(515+rnd()*140,outside),h=20+rnd()**2*83;
 rock(terrain,ox+d*dx,-7,oz+d*dz,r,h,86,0x547fac,1)
}
batch(terrain);
// Waves, sun glitter, shoals, foam, and reflections share one surface.
let data=new Uint8Array(256*256*4);for(let i=0;i<data.length;i++)data[i]=rnd()*256;
const noiseTex=new T.DataTexture(data,256,256);noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.magFilter=T.LinearFilter;noiseTex.minFilter=T.LinearMipMapLinearFilter;noiseTex.generateMipmaps=true;noiseTex.needsUpdate=true;
const U={tint:{value:color(0xffffff)},t:{value:0},noiseMap:{value:noiseTex},land:{value:lands.map(a=>vec(a[0],a[1],a[2]))},hull:{value:new T.Vector4()},speed:{value:0},gate:{value:new T.Vector2()}};
const water=mesh(scene,new T.PlaneGeometry(1100,1100,260,260).rotateX(-PI/2),new T.ShaderMaterial({uniforms:U,vertexShader:`uniform float t;varying vec3 P;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;p.xz=modelMatrix[3].xz+position.xz*(.14+abs(position.xz)*.0016);p.y=.155*sin(p.x*.48+p.z*.27+t*1.44)+.115*sin(p.z*.75-p.x*.21+t*1.22)+.046*sin(p.x*1.2+p.z*1.3-t*2.);P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 tint;uniform vec3 land[${lands.length}];uniform vec4 hull;uniform vec2 gate;uniform float speed,t;uniform sampler2D noiseMap;varying vec3 P;
 vec4 noise4(vec2 p){return texture2D(noiseMap,p/256.);}
 void main(){vec2 p=P.xz;vec3 eye=cameraPosition-P;float d=length(eye);eye/=d;
 vec4 a=noise4(p*vec2(.32,.64)+vec2(.05,.31)*t),b=noise4(p*vec2(.83,1.61)-vec2(.33,.36)*t),c=noise4(p*vec2(2.5,5.)+vec2(.26,.62)*t+a.rg),e=noise4(p*vec2(7.,15.)-vec2(.6,.8)*t+2.*b.xy);
 float shore=80.;for(int i=0;i<${lands.length};i++)shore=min(shore,length(land[i].xy-p)-land[i].z);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;n=normalize(n+vec3((b.x-.5)*.14+(c.y-.5)*.096,0.,(b.z-.5)*.12+(c.z-.5)*.14));
 float f=pow(1.-clamp(dot(n,eye),0.,1.),3.);float shoal=1.-smoothstep(-2.,27.,shore+a.x*3.);float w=a.r*.45+b.r*.28+c.r*.17+e.r*.10;
 vec3 col=mix(vec3(.018,.29,.565),vec3(.0,.735,.84),.59+.55*P.y+.32*(w-.5)-.005*min(d,100.));
 col=mix(col,vec3(.095,.88,.812)+.09*(w-.5),shoal);col+=vec3(.03,.105,.115)*(n.z*.9+(w-.5)*.6);col=mix(col,vec3(.36,.79,.94),f*.73);
 vec2 delta=p-hull.xy,local=vec2(dot(delta,hull.zw),dot(delta,vec2(-hull.w,hull.z)));float x=abs(local.x),z=local.y;
 col*=1.-.53*(1.-smoothstep(.35,1.4,length(vec2(x*.54,z*.25))));
 float slope=abs(x-(1.34+z*.24)-.54*(w-.5));float wake=(1.-smoothstep(.06,.92,slope))*(1.-smoothstep(2.,18.,z))*smoothstep(-2.6,.1,z);wake+=.65*(1.-smoothstep(.45,1.44,x))*(1.-smoothstep(2.,14.,z))*smoothstep(1.,3.,z);
 float foam=smoothstep(.684,.793,w+.06*P.y+.44*wake*(.3+speed)+.36*(1.-smoothstep(-.2,3.,abs(shore-.45+.55*sin(shore*2.-t*2.)))));
 col=mix(col,vec3(.87,1.,1.),foam*.9);vec3 ref=reflect(-eye,n);float spec=max(0.,dot(ref,normalize(vec3(-.55,.232,-1.))));col+=vec3(1.,.91,.68)*(.34*pow(spec,24.)+1.28*pow(spec,240.));
 float light=max(dot(ref,normalize(vec3(.36,.63,-.72))),0.);col+=vec3(.75,.92,1.)*pow(light,120.)*smoothstep(.48,.76,e.g);
 vec2 gg=gate-p;float gleam=abs(length(gg)-8.);col+=vec3(1.,.56,.035)*exp(-gleam*.69)*(.4+.6*w);
 col=mix(col,vec3(.69,.906,.964),smoothstep(75.,370.,d));gl_FragColor=vec4(col*tint,1.);}` }));
