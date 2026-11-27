(() => {
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  if (pref.matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const nodes = new Set();
  function add(selector, stagger=65, direction=0) {
    document.querySelectorAll(selector).forEach((el,i)=>{
      if(nodes.has(el)) return;
      nodes.add(el); el.classList.add('motion-item');
      el.style.setProperty('--motion-delay', `${Math.min(i%4 * stagger,195)}ms`);
      if(direction) el.style.setProperty('--motion-x', `${direction}px`);
    });
  }
  add('section:not(.hero) > small, section:not(.hero) > h2, section:not(.hero) > p');
  add('.about-metrics a, .about-profile',90,-18);
  add('.about-copy > *',80,18);
  add('.career-company, .career-step, .career-stats',80);
  add('.case',80);
  add('.expert-card, .ai-grid > *, .expert-process, .edu-record',65);
  add('.certificate-card, .credential-more, .publication-row, .contact-grid > *, .contact-actions > *',65);
  document.querySelectorAll('.phone-menu a').forEach((a,i)=>a.style.setProperty('--menu-index',i));
  function count(el) {
    const span=el.querySelector('span'); if(!span)return;
    const final=span.textContent.trim(); const match=final.match(/^(\d+)(\+?)$/); if(!match)return;
    const target=Number(match[1]); const start=performance.now();
    function frame(now){if(pref.matches){span.textContent=final;return;}const p=Math.min(1,(now-start)/750);const n=Math.floor(target*(1-Math.pow(1-p,3)));span.textContent=p===1?final:String(n).padStart(match[1].length,'0')+match[2];if(p<1)requestAnimationFrame(frame);}
    requestAnimationFrame(frame);
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const el=entry.target;el.classList.add('motion-visible');observer.unobserve(el);
    if(el.matches('.about-metrics a'))count(el);
  }),{threshold:0,rootMargin:'0px 0px -24px 0px'});
  nodes.forEach(el=>observer.observe(el)); root.classList.add('motion-enhanced');
  document.addEventListener('focusin',e=>{let el=e.target.closest('.motion-item');while(el){el.classList.add('motion-visible');el=el.parentElement?.closest('.motion-item');}});
  pref.addEventListener?.('change',()=>{if(pref.matches){observer.disconnect();root.classList.remove('motion-enhanced');nodes.forEach(el=>el.classList.add('motion-visible'));}});
})();

(() => {
  const phone = document.getElementById('handset');
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  let bounce;
  if (!phone || !phone.animate) return;
  function bump() {
    if (pref.matches) return;
    bounce?.cancel();
    phone.style.animation = 'none';
    bounce = phone.animate([
      {translate:'0 0',offset:0}, {translate:'0 -12px',offset:.25},
      {translate:'0 2px',offset:.5}, {translate:'0 -4px',offset:.72},
      {translate:'0 0',offset:1}
    ], {duration:650,easing:'ease-in-out'});
  }
  for (const id of ['unlock','relock']) document.getElementById(id)?.addEventListener('click',bump);
  pref.addEventListener?.('change',()=>{if(pref.matches)bounce?.cancel();});
})();
