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
  var fitSel='.ph,.ehero h1,.h-big,.step-head h2,.spot h2,.ecard h3,.pull blockquote,.keyfact .yr,.stat .num,.enav .t,.door h3,.person h3,.data .d b';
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

  // Homepage title: KNOWLEDGE fills the full width of the page
  // Homepage hero fills the first screen exactly, with the moving red strip at the bottom edge.
  // KNOWLEDGE IS POWER is as wide as the page allows, but shrinks if needed so there is always
  // equal space between the top line, the title, the red timeline and the red strip.
  function kipFit(){ var el=$('.kip-anim'); if(!el)return;
    var mq=$('.marquee'), ctr=$('.hero-center'), grp=$('.hgroup');
    if(mq) document.documentElement.style.setProperty('--mqh', mq.offsetHeight+'px');
    var w1=el.querySelector('.wd'), l2=el.children[1]; el.style.fontSize='100px'; l2.style.fontSize=''; var w=w1.offsetWidth; if(!w)return;
    var fs=Math.floor(100*el.clientWidth/w*0.99); el.style.fontSize=fs+'px';
    var phone=innerWidth<=640, r2=1;
    if(phone){ // lock line 2 ("IS POWER") to the same width as "KNOWLEDGE"
      var a=document.createRange(); a.selectNodeContents(el.children[0]); var wa=a.getBoundingClientRect().width;
      a.selectNodeContents(l2); var wb=a.getBoundingClientRect().width; if(wa&&wb){ r2=wa/wb; l2.style.fontSize=(r2*100)+'%' } }
    var gap=Math.max(18,Math.min(56,innerHeight*0.045)), avail=ctr.clientHeight-grp.offsetHeight-gap*3, h=el.offsetHeight;
    if(h>avail&&h>0){ fs=Math.max(36,Math.floor(fs*avail/h)); el.style.fontSize=fs+'px' } }
  kipFit();
  if(document.fonts){ document.fonts.ready.then(kipFit); try{document.fonts.addEventListener('loadingdone',kipFit)}catch(e){}
    try{document.fonts.load('700 100px adobe-caslon-pro').then(kipFit)}catch(e){} }
  addEventListener('load',kipFit);
  if('ResizeObserver' in window && $('.marquee')){ var mqH=0; new ResizeObserver(function(){ var h=$('.marquee').offsetHeight; if(h!==mqH){mqH=h;kipFit()} }).observe($('.marquee')) }
  var lw5=innerWidth, lh5=innerHeight; addEventListener('resize',function(){ if(innerWidth!==lw5||Math.abs(innerHeight-lh5)>150){lw5=innerWidth;lh5=innerHeight; kipFit()} });

  // Phone header: logo grows to fill the room left of the Menu button (max 24px)
  function fitBrand(){ var br=$('.top .brand'), bt=br&&br.querySelector('.bt'), mb2=$('.menu-btn'); if(!bt)return;
    if(innerWidth>640){ br.style.fontSize=''; return }
    var room=br.parentNode.clientWidth-parseFloat(getComputedStyle(br.parentNode).paddingLeft)*2-mb2.offsetWidth-14;
    br.style.fontSize='100px'; var w=bt.getBoundingClientRect().width; if(w) br.style.fontSize=Math.min(24,Math.floor(100*room/w*10)/10)+'px' }
  fitBrand(); if(document.fonts){document.fonts.ready.then(fitBrand); try{document.fonts.addEventListener('loadingdone',fitBrand)}catch(e){}}
  addEventListener('resize',fitBrand);

  // Stretch type to fill its row exactly (footer logo)
  function stretch(){ $$('[data-stretch]').forEach(function(el){ var sp=el.firstChild; el.style.fontSize='100px'; var w=sp.getBoundingClientRect().width; if(w) el.style.fontSize=Math.floor(100*el.clientWidth/w*0.995*10)/10+'px' }) }
  stretch(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(stretch);
  var lw3=innerWidth; addEventListener('resize',function(){ if(innerWidth!==lw3){lw3=innerWidth; stretch()} });

  // Era numbers: measure each glyph so every number is the same height and sits the same distance from the corner
  function fitNums(){ var cv=document.createElement('canvas').getContext('2d');
    $$('.eno').forEach(function(el){ var cs=getComputedStyle(el), base=100;
      cv.font=cs.fontStyle+' '+cs.fontWeight+' '+base+'px '+cs.fontFamily;
      var m=cv.measureText(el.textContent), gh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent; if(!gh)return;
      var target=parseFloat(el.getAttribute('data-h')||84), pad=parseFloat(el.getAttribute('data-pad')||16), fs=base*target/gh, k=fs/base;
      var gw=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*k; if(gw>target*1.7){fs*=target*1.7/gw;k=fs/base}
      var fA=(m.fontBoundingBoxAscent||m.actualBoundingBoxAscent)*k, fD=(m.fontBoundingBoxDescent||m.actualBoundingBoxDescent)*k;
      var baseline=(fs-(fA+fD))/2+fA;
      el.style.fontSize=fs+'px'; el.style.lineHeight=fs+'px';
      el.style.bottom=(pad-(fs-baseline-m.actualBoundingBoxDescent*k))+'px';
      el.style.right=(pad-(m.width*k-m.actualBoundingBoxRight*k))+'px';
      el.classList.add('ok') }) }
  fitNums(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitNums);

  // Eras page: interactive timeline
  var tl=$('[data-tl]');
  if(tl){
    var view=$('.tl-view',tl), tc=$$('.tcard',tl), ts=$$('.tstop',tl), fill=$('.tl-fill',tl), cnt=$('.tl-count',tl), pv=$('.tl-arrow.prev',tl), nx=$('.tl-arrow.next',tl), cur=-1;
    function go(i,smooth){ i=Math.max(0,Math.min(tc.length-1,i)); var c=tc[i];
      view.scrollTo({left:c.offsetLeft-(view.clientWidth-c.offsetWidth)/2, behavior:(smooth===false||reduce)?'auto':'smooth'}); setActive(i) }
    function setActive(i){ if(i===cur)return; cur=i;
      tc.forEach(function(c,k){c.classList.toggle('on',k===i)});
      ts.forEach(function(s,k){s.classList.toggle('on',k===i);s.classList.toggle('done',k<i);s.setAttribute('aria-current',k===i?'step':'false')});
      fill.style.width=(i/(tc.length-1)*100)+'%'; cnt.textContent='Era '+tc[i].getAttribute('data-n')+' of 12';
      pv.disabled=i===0; nx.disabled=i===tc.length-1;
      if(ready){try{history.replaceState(null,'','#era-'+tc[i].getAttribute('data-n'))}catch(e){}} }
    function nearest(){ var mid=view.scrollLeft+view.clientWidth/2, best=0, bd=1e9;
      tc.forEach(function(c,k){var d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid); if(d<bd){bd=d;best=k}}); return best }
    var raf; view.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){ if(!dragging)setActive(nearest()) })},{passive:true});
    ts.forEach(function(s,k){s.addEventListener('click',function(){go(k)})});
    pv.addEventListener('click',function(){go(cur-1)}); nx.addEventListener('click',function(){go(cur+1)});
    view.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)} else if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}
      else if(e.key==='Enter'&&e.target===view){location.href=tc[cur].querySelector('.tgo').href} });
    var down=false,dragging=false,moved=false,sx=0,sl=0;
    view.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse'||e.button!==0)return; down=true;moved=false;sx=e.clientX;sl=view.scrollLeft });
    addEventListener('pointermove',function(e){ if(!down)return; var dx=e.clientX-sx;
      if(!dragging&&Math.abs(dx)>6){dragging=moved=true;view.classList.add('drag')}
      if(dragging){view.scrollLeft=sl-dx; setActive(nearest())} });
    addEventListener('pointerup',function(){ if(!down)return; down=false;
      if(dragging){dragging=false;view.classList.remove('drag');go(nearest())} setTimeout(function(){moved=false},0) });
    tc.forEach(function(c,k){ c.addEventListener('click',function(e){
      if(moved){e.preventDefault();e.stopPropagation();return}
      if(k!==cur){e.preventDefault();go(k)} },true) });
    var hm=location.hash.match(/era-(\d\d)/), start=hm?Math.min(11,Math.max(0,parseInt(hm[1],10)-1)):0;
    var ready=false; go(start,false); ready=true;
    var lw4=innerWidth; addEventListener('resize',function(){ if(innerWidth!==lw4){lw4=innerWidth; var c=tc[cur]; view.scrollLeft=c.offsetLeft-(view.clientWidth-c.offsetWidth)/2} });
  }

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
