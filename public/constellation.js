(()=>{
 const hero=document.querySelector('.hero');if(!hero)return;
 const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 const canvas=document.createElement('canvas');canvas.className='constellation';canvas.setAttribute('aria-hidden','true');hero.prepend(canvas);
 const g=canvas.getContext('2d');if(!g)return;
 let w=0,h=0,dpr=1,stars=[],x=0,y=0,active=false,raf=0,visible=true,paletteTheme,paletteRgb;
 const toggle=document.querySelector('.innovation-toggle');
 const enabled=()=>media.matches&&!document.hidden&&visible&&toggle?.getAttribute('aria-pressed')!=='true';
 function resize(){w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);stars=[];for(let a=0;a<w;a+=46)for(let b=0;b<h;b+=46)stars.push({x:a+8+Math.random()*30,y:b+8+Math.random()*30,r:.6+Math.random()*.8,p:Math.random()*6.28,a:0});}
 function line(a,b,alpha,rgb){g.strokeStyle=`rgba(${rgb},${alpha})`;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();}
 function draw(t){raf=0;if(!enabled()){g.clearRect(0,0,w,h);return;}g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const light=document.body.classList.contains('light');if(paletteTheme!==light){paletteTheme=light;paletteRgb=getComputedStyle(document.body).getPropertyValue(light?'--accent-ink-rgb':'--accent-rgb').trim();}const rgb=paletteRgb,white=light?'70,85,48':'245,250,231',near=[];
 for(const s of stars){const target=active?Math.max(0,1-Math.hypot(s.x-x,s.y-y)/165):0;s.a+=(target-s.a)*.16;if(s.a>.08)near.push(s);}
 for(let i=0;i<near.length;i++){const s=near[i];for(let j=i+1;j<near.length;j++){const b=near[j],d=Math.hypot(s.x-b.x,s.y-b.y);if(d<82)line(s,b,Math.min(s.a,b.a)*(1-d/105)*.85,rgb);}if(active&&s.a>.52)line(s,{x,y},s.a*.24,rgb);}
 for(const s of stars){g.fillStyle=`rgba(${white},${.08+.05*(1+Math.sin(t*.001+s.p))+s.a*.72})`;g.shadowColor=`rgb(${rgb})`;g.shadowBlur=s.a*12;g.beginPath();g.arc(s.x,s.y,s.r+s.a*1.1,0,Math.PI*2);g.fill();g.shadowBlur=0;if(s.a>.48){const r=3+s.a*3;g.lineWidth=.8;line({x:s.x-r,y:s.y},{x:s.x+r,y:s.y},s.a*.8,rgb);line({x:s.x,y:s.y-r},{x:s.x,y:s.y+r},s.a*.8,rgb);g.lineWidth=1;}}
 raf=requestAnimationFrame(draw);}
 function sync(){if(enabled()){if(!raf)raf=requestAnimationFrame(draw);}else{cancelAnimationFrame(raf);raf=0;active=false;g.clearRect(0,0,w,h);}}
 hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=hero.getBoundingClientRect();x=e.clientX-b.left;y=e.clientY-b.top;active=!e.target.closest('a,button,input,select');sync();},{passive:true});hero.addEventListener('pointerleave',()=>active=false);
 if(window.ResizeObserver)new ResizeObserver(()=>{resize();sync();}).observe(hero);else addEventListener('resize',resize);
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();}).observe(hero);
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});if(toggle)new MutationObserver(sync).observe(toggle,{attributes:true,attributeFilter:['aria-pressed']});media.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);resize();sync();
})();
