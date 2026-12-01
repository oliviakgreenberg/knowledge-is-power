(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var store = {
    get:function(k){try{return JSON.parse(localStorage.getItem('kip-'+k))}catch(e){return null}},
    set:function(k,v){try{localStorage.setItem('kip-'+k,JSON.stringify(v))}catch(e){}}
  };
  function toast(msg){
    var t=$('.toast'); if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}
    t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('show')},2200);
  }

  // Fit big type so no word ever runs off the screen, whatever the font's width
  var fitSel='.kip,.ph,.ehero h1,.h-big,.step-head h2,.spot h2,.ecard h3,.pull blockquote,.keyfact .yr,.stat .num,.enav .t,.door h3,.person h3,.data .d b';
  function fitAll(){ $$(fitSel).forEach(function(el){ el.style.fontSize=''; var fs=parseFloat(getComputedStyle(el).fontSize), i=0;
    while(el.scrollWidth>el.clientWidth+1 && i<60 && fs>14){ fs*=0.96; el.style.fontSize=fs+'px'; i++ } }) }
  fitAll(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
  var rt, lastW=innerWidth; addEventListener('resize',function(){ if(innerWidth===lastW)return; lastW=innerWidth; clearTimeout(rt); rt=setTimeout(fitAll,200)});

  // Mobile menu
  var mb=$('.menu-btn'), nav=$('.nav');
  if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'})}

  // Scroll progress + parallax
  var prog=$('.progress'), big=$('.bignum'), lines=$$('.mlist');
  function onScroll(){
    var h=document.documentElement, max=h.scrollHeight-h.clientHeight;
    if(prog) prog.style.width=(max>0?(h.scrollTop/max*100):0)+'%';
    lines.forEach(function(l){
      var r=l.getBoundingClientRect(), vh=innerHeight, p=Math.min(1,Math.max(0,(vh*0.75-r.top)/r.height));
      var ln=l.querySelector('.line'); if(ln) ln.style.height=(p*(r.height-12))+'px';
    });
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Reveal + count up
  function countUp(el){
    var raw=el.getAttribute('data-count'), n=parseFloat(raw.replace(/,/g,'')), comma=raw.indexOf(',')>-1, t0=null, dur=1400;
    if(reduce||isNaN(n)){el.textContent=raw;return}
    el.style.minWidth=el.getBoundingClientRect().width+'px'; el.style.textAlign='right';
    function step(t){ if(!t0)t0=t; var p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,3), v=Math.round(n*e);
      el.textContent=comma?v.toLocaleString('en-US'):String(v); if(p<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      e.target.classList.add('in'); if(e.target.hasAttribute('data-count'))countUp(e.target); io.unobserve(e.target)}})},{threshold:.15});
    $$('.rv,[data-count]').forEach(function(el){io.observe(el)});
  } else { $$('.rv').forEach(function(el){el.classList.add('in')}) }

  // Statement: every word starts in a different era font and keeps switching.
  // Each word's box is locked to its first font's size; later fonts are scaled to fit, so the page never moves.
  var words=$$('.statement .w');
  if(words.length){
    var fonts=['f01','f02','f03','f04','f05','f06','f07','f08','f09','f10','f11','f12'], st=$('.statement');
    words.forEach(function(w,i){ w._f0=fonts[(i*2)%12]; w._f=w._f0; w.firstChild.classList.add(w._f) });
    function fitWord(w){ var wi=w.firstChild; wi.style.transform='translate(-50%,-50%)'; var nw=wi.offsetWidth, nh=wi.offsetHeight;
      var s=Math.min(1, nw?w._W/nw:1, nh?w._H/nh:1); wi.style.transform='translate(-50%,-50%) scale('+s+')' }
    function lock(){ st.classList.remove('locked');
      words.forEach(function(w){ var wi=w.firstChild; wi.classList.remove(w._f); wi.classList.add(w._f0); wi.style.transform=''; w.style.width=''; w.style.height='' });
      var cw=st.querySelector('h2').clientWidth; words.forEach(function(w){ var r=w.firstChild.getBoundingClientRect(); w._W=Math.min(r.width,cw); w._H=r.height });
      words.forEach(function(w){ w.style.width=w._W+'px'; w.style.height=w._H+'px'; var wi=w.firstChild; wi.classList.remove(w._f0); wi.classList.add(w._f) });
      st.classList.add('locked'); words.forEach(fitWord) }
    function setFont(w,f){ var wi=w.firstChild; wi.classList.remove(w._f); w._f=f; wi.classList.add(f); fitWord(w) }
    function next(w){ setFont(w, fonts[(fonts.indexOf(w._f)+1)%12]) }
    words.forEach(function(w){ w.addEventListener('mouseenter',function(){next(w)}); w.addEventListener('click',function(){next(w)}) });
    lock(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(lock);
    var lw2=innerWidth; addEventListener('resize',function(){ if(innerWidth!==lw2){lw2=innerWidth; lock()} });
    if(!reduce) setInterval(function(){ next(words[Math.floor(Math.random()*words.length)]) },900);
  }

  // Stretch type to fill its row exactly (footer logo)
  function stretch(){ $$('[data-stretch]').forEach(function(el){ var sp=el.firstChild; el.style.fontSize='100px'; var w=sp.getBoundingClientRect().width; if(w) el.style.fontSize=Math.floor(100*el.clientWidth/w*0.995*10)/10+'px' }) }
  stretch(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(stretch);
  var lw3=innerWidth; addEventListener('resize',function(){ if(innerWidth!==lw3){lw3=innerWidth; stretch()} });

  // Who could vote in 1789
  var who=$$('.who button');
  if(who.length){
    var sc=$('.score'), seen=0;
    who.forEach(function(b){b.addEventListener('click',function(){
      if(b.classList.contains('shown'))return; b.classList.add('shown'); seen++;
      var v=b.getAttribute('data-v'); b.classList.add(v);
      b.querySelector('.ans').textContent= v==='yes'?'Could vote':v==='no'?'Shut out':'Depended on the state';
      if(sc) sc.textContent = seen===who.length ? 'All revealed. Out of eight groups, only two could count on voting.' : seen+' of '+who.length+' revealed';
    })});
  }

  // Flip cards
  $$('.flip').forEach(function(f){f.addEventListener('click',function(){var o=f.classList.toggle('on');f.setAttribute('aria-pressed',o)})});

  // Checklists (saved on this device only)
  $$('[data-checklist]').forEach(function(list){
    var key='check-'+list.getAttribute('data-checklist'), saved=store.get(key)||{}, btns=$$('button',list), meter=$('.meter i'), lab=$('.meter-label');
    function upd(){var d=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).length;
      if(meter)meter.style.width=(d/btns.length*100)+'%'; if(lab)lab.textContent=d===btns.length?'All done. You’re ready.':d+' of '+btns.length+' done'}
    btns.forEach(function(b,i){ if(saved[i])b.setAttribute('aria-pressed','true');
      b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);saved[i]=on;store.set(key,saved);upd()})});
    upd();
  });

  // Voting plan fields
  var plan=$('[data-plan]');
  if(plan){
    var pv=store.get('plan')||{};
    $$('input,select',plan).forEach(function(inp){ if(pv[inp.name])inp.value=pv[inp.name];
      inp.addEventListener('input',function(){pv[inp.name]=inp.value;store.set('plan',pv)})});
    var cp=$('[data-copy-plan]');
    if(cp)cp.addEventListener('click',function(){
      var txt='My voting plan\n'+$$('label',plan).map(function(l){var i=$('input,select',l);return l.firstChild.textContent.trim()+' '+(i.value||'—')}).join('\n');
      share(txt,'Plan copied');
    });
  }

  // Pledge
  var pl=$('[data-pledge]');
  if(pl){
    var card=$('.pledge'), pd=store.get('pledge')||{};
    $$('input',pl).forEach(function(inp){
      var tgt=$('[data-for="'+inp.name+'"]',card); if(pd[inp.name])inp.value=pd[inp.name];
      function sync(){ tgt.textContent=inp.value||tgt.getAttribute('data-ph'); pd[inp.name]=inp.value; store.set('pledge',pd);
        card.classList.toggle('done',$$('input',pl).every(function(i){return i.value.trim()})) }
      inp.addEventListener('input',sync); sync();
    });
    var sb=$('[data-share-pledge]');
    if(sb)sb.addEventListener('click',function(){
      var g=function(n){return (pl.querySelector('[name='+n+']').value||'').trim()};
      var msg='I, '+(g('me')||'___')+', will vote on '+(g('when')||'___')+', and I’m bringing '+(g('friend')||'you')+'. Don’t go alone. Check your registration and make a plan: '+location.href.split('#')[0];
      share(msg,'Pledge copied. Paste it to your friend.');
    });
  }
  $$('[data-share]').forEach(function(b){b.addEventListener('click',function(){
    share(b.getAttribute('data-share')+' '+(b.getAttribute('data-url')||location.href.split('#')[0]),'Link copied')})});
  function share(text,ok){
    if(navigator.share){navigator.share({text:text}).catch(function(){});return}
    if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){toast(ok)},function(){toast('Copy failed. Select and copy by hand.')});return}
    toast('Sharing isn’t supported in this browser.');
  }

  // Sticky step nav highlighting
  var sn=$$('.steps-nav a');
  if(sn.length&&'IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      sn.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    sn.forEach(function(a){var t=document.getElementById(a.getAttribute('href').slice(1));if(t)so.observe(t)});
  }

  // Literacy test
  var test=$('[data-test]');
  if(test){
    var tm=$('.timer'), left=60, run=false, h, startBtn=$('[data-start]'), endBtn=$('[data-finish]'), qs=$('.qs');
    function fmt(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
    function finish(){ clearInterval(h); run=false; $('.verdict').classList.add('show'); endBtn.disabled=true;
      $('.verdict').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}) }
    startBtn.addEventListener('click',function(){ if(run)return; run=true; qs.hidden=false; startBtn.hidden=true; endBtn.hidden=false;
      tm.textContent=fmt(left); h=setInterval(function(){left--; tm.textContent=fmt(Math.max(0,left)); if(left<=0)finish()},1000);
      qs.querySelector('button,input').focus() });
    endBtn.addEventListener('click',finish);
    $$('.opts',test).forEach(function(g){$$('button',g).forEach(function(b){b.addEventListener('click',function(){
      $$('button',g).forEach(function(x){x.setAttribute('aria-pressed','false')}); b.setAttribute('aria-pressed','true')})})});
  }

  // Copy buttons on QR page
  $$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){share(b.getAttribute('data-copy'),'Copied')})});
})();
