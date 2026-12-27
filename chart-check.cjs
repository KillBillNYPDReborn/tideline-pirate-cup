let fs=require('fs'),read=f=>fs.readFileSync(f+'.js','utf8');
const THREE=require('./three.min.js'),world=read('world').split('// Waves')[0].replace(/renderer=new T.WebGLRenderer.*;/,'renderer=null;');
eval(`${world}${read('game').split('\n')[0]}${read('chart')}
for(let p of routes)if(!p.every(([x,z],i)=>clearLeg(p.slice(0,i),x,z,i===p.length-1)))throw Error('Invalid fallback');
for(let stage=0;stage<4;stage++){};let stage;for(stage=0;stage<4;stage++){let errs=0,dups=0,coverage=0,ms=Date.now();for(let k=0;k<500;k++){let a=newChart(),i=k%a.length,b=newChart(i,a);for(let p of [a,b]){for(let j=0;j<p.length;j++)if(!clearLeg(p.slice(0,j),...p[j],j===p.length-1))errs++}if(a[i][0]===b[i][0])dups++;if(a[0][0]<0)coverage++}console.log(stage,errs,dups,coverage,Date.now()-ms)} `)
