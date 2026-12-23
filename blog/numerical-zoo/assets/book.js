'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const theme=$('#theme'),root=document.documentElement;
 function updateTheme(){
  theme.setAttribute('aria-label',root.dataset.theme==='night'?'Use light theme':'Use dark theme');
 }
 updateTheme();
 theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='night'?'day':'night';updateTheme();try{localStorage.setItem('nzTheme',root.dataset.theme)}catch{}};
 const current=$('.rail [aria-current]');
 if(current){
  const rail=$('.rail');rail.scrollTop=Math.max(0,current.offsetTop-rail.clientHeight*.33);
  try{localStorage.setItem('nzLast',current.getAttribute('href'))}catch{}
 }else{
  try{const last=localStorage.getItem('nzLast'),link=all('.line').find(a=>a.getAttribute('href')===last);
   if(link){let r=$('#continue');r.href=last;r.hidden=false;r.textContent='Continue · '+link.querySelector('div').firstChild.textContent+' →'}
  }catch{}
 }
 const contents=$('#contentsDialog'),find=$('#find'),hits=$('#hits'),q=$('#query');
 $('#contentsButton').onclick=()=>{contents.showModal();let a=contents.querySelector('[aria-current]');if(a)a.scrollIntoView({block:'center'})};
 all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 all('dialog').forEach(d=>{d.addEventListener('click',e=>{let r=d.getBoundingClientRect();if(e.target.closest('a')||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})});
 const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function lookup(){
  let raw=clean(q.value),words=raw.split(/\s+/);hits.replaceChildren();
  const res=window.nzIndex.map(x=>{
   let body=clean(x.slice(2).join(' ')),h=clean(x[3]),tag=clean(x[4]);
   return [x,words.every(w=>body.includes(w))?1+Number(h.includes(raw))*9+Number(tag.includes(raw))*6+Number(body.includes(raw))*2:0]
  }).filter(([x,r])=>r>0&&(raw||x[1].endsWith('#s1'))).sort((a,b)=>b[1]-a[1]);
  for(const [[i,url,title,section]] of res.slice(0,40)){
   let a=document.createElement('a'),s=document.createElement('small');a.href=url;a.append(section);s.textContent=String(i).padStart(2,'0')+' · '+title;a.append(s);hits.append(a);
  }
  if(!res.length) hits.textContent='No matching section. Try a shorter term.';
 }
 function openSearch(){find.showModal();q.select();q.focus();lookup()}
 $('#searchButton').onclick=openSearch;
 all('[data-search]').forEach(b=>b.onclick=openSearch);
 q.addEventListener('input',lookup);
 q.onkeydown=e=>{if(e.key==='Enter'&&hits.firstElementChild){e.preventDefault();hits.firstElementChild.click()}};
 document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='/'&&!$('dialog[open]')){e.preventDefault();openSearch()}
 });
 const heads=all('main h2[id]'),local=all('.local a[href^="#s"]');
 function progress(){
  $('#progress').style.width=Math.min(100,100*scrollY/Math.max(1,root.scrollHeight-innerHeight))+'%';
  const active=heads.filter(h=>h.getBoundingClientRect().top<145).pop()||heads[0];
  local.forEach(a=>a.classList.toggle('active',active&&a.hash==='#'+active.id));
 }
 all('.onpage nav a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
 addEventListener('scroll',progress,{passive:true});progress();
 document.fonts.ready.then(()=>{all('.equation').forEach(e=>{if(e.scrollWidth>e.clientWidth+1){e.tabIndex=0;e.setAttribute('aria-label','Equation. Scroll horizontally to read.')}})});
})();
