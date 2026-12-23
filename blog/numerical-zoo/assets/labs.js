'use strict';
(()=>{
const rust="var(--rust)",teal="var(--teal)",grey="var(--muted)",ink="var(--ink)";
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),abs=Math.abs,exp=Math.exp,fixed=(x,k=4)=>x.toFixed(k),fmt=x=>x===0?'0':(abs(x)<.001||abs(x)>999)?x.toExponential(2):Number(x.toPrecision(5)).toString();
const labs={
 contact:['Do more points always help?',5,19,11,2,'Samples',['Runge curve','Evenly spaced','Chebyshev roots']],
 precision:['When the cosine rounds to one',1,14,8,1,'Exponent k in x = 10⁻ᵏ',['Direct','Half-angle']],
 roots:['Two ways towards √2',1,6,3,1,'Steps',['Bisection','Newton']],
 residuals:['How much can a small residual hide?',1,100,100,1,'Offset t (%)',['Relative error','Relative residual']],
 sweeps:['Old or updated values?',1,8,2,1,'Sweeps',['Jacobi','Gauss–Seidel']],
 panels:['How much water entered the tank?',1,24,4,1,'Trapezoids',['Flow rate','Linear approximation']],
 euler:['Two estimates of e',2,60,4,1,'Steps to time 1',['Exact','Forward Euler','Backward Euler']],
 stiffness:['Will the numerical solution decay?',1,23,21,1,'Step (ms)',['Exact','Forward Euler','Backward Euler']],
 systems:['A circle and its numerical orbit',12,96,32,2,'Steps to time 6.4',['Exact','Forward Euler']],
 shooting:['Try a launch slope',0,30,20,1,'Initial slope',['Exact boundary solution','Two Euler steps']],
 descent:['What happens in the steep direction?',1,22,17,1,'Step size',['First coordinate','Second coordinate']],
 fourier:['Five arrows, one frequency',0,4,1,1,'Frequency k',['Phase factors','First turn']]
};
function mount(box){
 const id=box.dataset.lab,cover=box.hasAttribute('data-cover');
 const [title,min,max,start,step,label,names]=labs[id];
 const colors=names.length===3?[grey,rust,teal]:[rust,teal],uid='step-'+id;
 box.innerHTML='<div class="labtop"><span>'+(cover?'Interpolation':'Experiment')+'</span><button type="button">Reset ↺</button></div><h3>'+title+'</h3><svg role="img" aria-label="'+title+'"></svg><div class="legend">'+names.map((s,i)=>'<span style="--c:'+colors[i]+'">'+s+'</span>').join('')+'</div><div class="control" style="margin-top:14px"><label for="'+uid+'">'+label+' &nbsp;<output for="'+uid+'"></output></label><input type="range" min="'+min+'" max="'+max+'" value="'+start+'" step="'+step+'" id="'+uid+'"></div><p aria-live="polite" class="message"></p>';
 const svg=box.querySelector('svg'),slider=box.querySelector('input'),result=box.querySelector('output');
 function render(){
  let k=+slider.value,value=k,info='',W=Math.max(242,Math.floor(svg.getBoundingClientRect().width)),H=cover?198:W<420?193:236;
  if(id==='fourier'||id==='systems')H=W<420?225:264;
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  let code='',X=x=>x,Y=y=>y;
  function line(x,y,u,v,col='var(--line)',width=1,dash=''){code+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+col+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'}
  function word(x,y,s,anchor='middle'){code+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>'}
  function dot(x,y,col,r=3){code+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+r+'" fill="'+col+'" stroke="var(--card)" stroke-width="1"/>'}
  function path(pts,col,width=2.2,dash=''){
   code+='<polyline points="'+pts.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
  }
  function axis(x0,x1,y0,y1,xs,ys){
   let l=W<380?38:46,r=W-16,t=14,b=H-26;
   X=x=>l+(x-x0)/(x1-x0)*(r-l);Y=y=>b-(y-y0)/(y1-y0)*(b-t);
   for(let y of ys){line(l,Y(y),r,Y(y),y===0?'var(--muted)':'var(--line)');word(l-7,Y(y)+4,fmt(y),'end')}
   for(let x of xs){line(X(x),b,X(x),b+3,grey);word(X(x),b+18,fmt(x))}
  }
  function circle(range){
   let unit=(H-30)/(2*range);X=x=>W/2+x*unit;Y=y=>H/2-y*unit;
   line(X(-range),Y(0),X(range),Y(0));line(X(0),Y(-range),X(0),Y(range));
   path(seq(161,j=>[Math.cos(Math.PI*j/80),Math.sin(Math.PI*j/80)]),id==='systems'?rust:grey,1.7,'5 3');
   if(id==='systems'){word(X(-1),Y(0)+16,'−1');word(X(1),Y(0)+16,'1')}
  }
  if(id==='contact'){
   const f=x=>1/(1+25*x*x);
   const interp=a=>x=>a.reduce((s,z,i)=>s+f(z)*a.reduce((v,t,j)=>i===j?v:v*(x-t)/(z-t),1),0);
   const even=seq(k,i=>2*i/(k-1)-1),cheb=seq(k,i=>Math.cos((2*i+1)*Math.PI/(2*k)));
   const u=interp(even),c=interp(cheb),data=seq(601,j=>j/300-1);
   const us=data.map(u),cs=data.map(c);
   let low=Math.min(-.16,...us,...cs),high=Math.max(1.15,...us,...cs),margin=(high-low)*.055;
   axis(-1,1,low-margin,high+margin,[-1,-.5,0,.5,1],[...(low<-.5?[Number(low.toFixed(1))]:[]),0,...(high>1.4 && high-low<6?[1]:[]),high>1.25?Number(high.toFixed(1)):1]);
   path(data.map(x=>[x,f(x)]),grey,2,'5 4');path(data.map((x,i)=>[x,us[i]]),rust);path(data.map((x,i)=>[x,cs[i]]),teal);
   even.forEach(x=>dot(x,f(x),rust,3.4));
   const error=y=>Math.max(...y.map((z,i)=>abs(z-f(data[i]))));
   info='The largest errors on a 601-point grid are '+fixed(error(us),3)+' with even spacing and '+fixed(error(cs),3)+' with Chebyshev roots.';
  }else if(id==='precision'){
   let x=10**(-k),a=1-Math.cos(x),b=2*Math.sin(x/2)**2;
   const series=seq(14,i=>{let t=10**(-i-1);return [i+1,(1-Math.cos(t))/(t*t/2),2*Math.sin(t/2)**2/(t*t/2)]});
   axis(1,14,-.05,1.25,[1,4,8,11,14],[0,.5,1]);
   line(X(k),Y(0),X(k),Y(1.22),grey,1.5,'4 3');
   for(const j of [2,1]){let col=j===1?rust:teal;path(series.map(q=>[q[0],q[j]]),col,j===2?3.4:2,j===1?'4 4':'');dot(k,series[k-1][j],col,j===1?4:6)}
   info='Values divided by x²/2 are plotted against k. At this step the direct value is '+fmt(a)+' and the half-angle value is '+fmt(b)+'.';
  }else if(id==='roots'||id==='sweeps'){
   let a=[],b=[],lo=1,hi=2,x=1,v=0,u=0,r=0,s=0;
   for(let j=1;j<=k;j++){
    if(id==='roots'){let z=(lo+hi)/2;if(z*z>2)hi=z;else lo=z;x=(x+2/x)/2;a.push(abs(z-Math.SQRT2));b.push(abs(x-Math.SQRT2))}
    else{[u,v]=[(3+v)/4,(2+u)/3];r=(3+s)/4;s=(2+r)/3;a.push(Math.max(abs(1-u),abs(1-v)));b.push(Math.max(abs(1-r),abs(1-s)))}
   }
   let floor=id==='roots'?-16:-9;
   axis(.8,max+.2,floor,0,seq(max,i=>i+1),id==='roots'?[-16,-12,-8,-4,0]:[-9,-6,-3,0]);
   [a,b].forEach((arr,j)=>{let pts=arr.map((e,i)=>[i+1,Math.max(floor,Math.log10(e))]);path(pts,colors[j]);pts.forEach(p=>dot(...p,colors[j],3.5))});
   info='The vertical axis shows log₁₀ of '+(id==='roots'?'absolute':'maximum-norm')+' error, clipped below '+floor+'. After '+k+(k===1?' step, ':' steps, ')+names[0]+' gives error '+fmt(a.at(-1))+' and '+names[1]+' gives '+fmt(b.at(-1))+'.';
  }else if(id==='residuals'){
   let t=k/100;value=k+'%';
   axis(0,100,0,105,[0,25,50,75,100],[0,50,100]);
   for(let j=0;j<2;j++){let d=j===0?1:.01;path([[0,0],[100,100*d]],colors[j]);dot(k,k*d,colors[j],5)}
   info='The trial vector is ('+fixed(1+t,2)+', '+fixed(1-t,2)+'). In percent the error is '+k+' and the residual is only '+fixed(k/100,2)+'. Both axes use percentages.';
  }else if(id==='panels'){
   const f=x=>1-exp(-x),pts=seq(k+1,i=>[2*i/k,f(2*i/k)]);
   axis(0,2,0,1,[0,.5,1,1.5,2],[0,.5,1]);
   for(let p of pts)line(X(p[0]),Y(p[1]),X(p[0]),Y(0),teal,1);
   path(seq(141,i=>[i/70,f(i/70)]),rust,3);path(pts,teal,2);pts.forEach(p=>dot(...p,teal,2.5));
   const area=pts.reduce((s,p,j)=>s+(j===0||j===k?.5:1)*p[1],0)*2/k;
   info='The trapezoids give '+fixed(area,6)+' litres in two minutes, short by '+fmt(1+exp(-2)-area)+' litres.';
  }else if(id==='euler'||id==='stiffness'){
   const stiff=id==='stiffness',n=stiff?10:k,h=stiff?k/10000:1/k,z=stiff?-1000*h:h;value=stiff?fixed(h*1000,1):k;
   let a=seq(n+1,j=>[stiff?j:h*j,(1+z)**j]),b=seq(n+1,j=>[stiff?j:h*j,(1-z)**(-j)]);
   const peak=Math.max(1,...a.map(p=>abs(p[1]))),last=stiff?n:1;
   if(stiff)axis(0,n,-peak*1.08,peak*1.08,[0,2,4,6,8,10],[-Number(peak.toPrecision(2)),0,Number(peak.toPrecision(2))]);
   else axis(0,1,.94,4.13,[0,.25,.5,.75,1],[1,2,3,4]);
   path(seq(301,j=>[last*j/300,exp(z*n*j/300)]),grey,2.3,'4 4');
   [a,b].forEach((p,j)=>{path(p,colors[j+1]);if(n<20)p.forEach(q=>dot(...q,colors[j+1]))});
   info=stiff?'With y′ = −1000y the forward multiplier is '+fixed(1+z,1)+' per step and the backward one is '+fixed(1/(1-z),3)+'. The horizontal axis counts steps.':'At time 1 the two estimates are '+fixed(a.at(-1)[1],6)+' and '+fixed(b.at(-1)[1],6)+'. Compare with e ≈ 2.718282.';
  }else if(id==='systems'){
   let x=1,u=0,h=6.4/k,p=[[x,u]];for(let i=0;i<k;i++){[x,u]=[x+h*u,u-h*x];p.push([x,u])}
   circle(Math.hypot(x,u)*1.14);path(p,teal,2);p.forEach(q=>dot(...q,teal,k<54?2.9:1.6));
   info='Position is horizontal and velocity is vertical. With h = '+fixed(h,4)+' the final radius is '+fixed(Math.hypot(x,u),4)+'. The exact radius is 1.';
  }else if(id==='shooting'){
   let s=k/10;value=fixed(s,1);
   axis(0,1,0,3.12,[0,.25,.5,.75,1],[0,1,2,3]);path(seq(101,j=>[j/100,j/100+Math.sinh(j/50)/Math.sinh(2)]),rust);
   let p=[[0,0],[.5,.5*s],[1,s]];path(p,teal);p.forEach(q=>dot(...q,teal,4));dot(1,2,rust,3);
   info='At x = 1 the signed miss is '+fixed(s-2,1)+'. At the midpoint, Euler gives '+fixed(s/2,2)+' against the exact value '+fixed(.5+Math.sinh(1)/Math.sinh(2),4)+'.';
  }else if(id==='descent'){
   let h=k/100;value=fixed(h,2);const r=Math.max(1,Math.abs(1-10*h)**12);
   axis(0,12,-r*1.08,r*1.08,[0,3,6,9,12],[-Number(r.toPrecision(2)),0,Number(r.toPrecision(2))]);
   [2,10].forEach((q,i)=>{let p=seq(13,j=>[j,(1-h*q)**j]);path(p,colors[i]);p.forEach(a=>dot(...a,colors[i]))});
   info='Each iteration multiplies the first coordinate by '+fixed(1-2*h,2)+' and the second by '+fixed(1-10*h,2)+'. '+(k<20?'Both tend to zero.':k===20?'The second component keeps switching sign at full size.':'The second component grows in magnitude.');
  }else if(id==='fourier'){
   circle(1.21);let z=seq(5,j=>[Math.cos(-2*Math.PI*k*j/5),Math.sin(-2*Math.PI*k*j/5)]);
   z.forEach(([a,b],i)=>{line(X(0),Y(0),X(a),Y(b),i===1?teal:rust,1.4);dot(a,b,i===1?teal:rust,4);if(k)word(X(a*1.20),Y(b*1.2)+4,'y'+i)});
   if(k)path(seq(60,i=>[.65*Math.cos(-2*Math.PI*k*i/295),.65*Math.sin(-2*Math.PI*k*i/295)]),teal,2.4);else word(W/2,Y(.8),'All five coincide');
   info='For five unit samples, each turn is '+k*72+'° clockwise. '+(k?'The five phase factors cancel. The sum is 0.':'All five arrows point right. The sum is 5.');
  }
  svg.innerHTML=code;result.textContent=value;box.querySelector('.message').textContent=info;
 }
 slider.oninput=render;box.querySelector('button').onclick=()=>{slider.value=start;render()};render();let width=box.clientWidth;
 new ResizeObserver(()=>{if(box.clientWidth!==width){width=box.clientWidth;render()}}).observe(box);
}
document.querySelectorAll('[data-lab]').forEach(mount);
})();
