// Portfolio interactions. app.js owns the language, assembly state and motion preference.
(()=>{
'use strict';
const svgNS='http://www.w3.org/2000/svg';
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const round=n=>+n.toFixed(2);
const attr=(el,key,value)=>el.setAttribute(key,value);
const move=(el,x,y)=>attr(el,'transform','translate('+round(x)+' '+round(y)+')');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

// Orthographic camera shared with tools/render.cjs. Screen displacements are
// projected from the physical axes, including the endpoints of both belts.
const ca=Math.cos(.617),sa=Math.sin(.617),se=Math.sin(.528),ce=Math.cos(.528);
const project=(x,y,z=0)=>[ca*x-sa*y,(sa*x+ca*y)*se-ce*z];
function beltRoute(s,x,y){
 return [
  [x+24*s,y-12,113*s,y-12],
  [120*s,y-19,120*s,-127],
  [134*s,-127,134*s,127],
  [127*s,134,-127*s,134],
  [-134*s,127,-134*s,y+19],
  [-127*s,y+12,x-24*s,y+12]
 ];
}

function makePlan(){
 const toggle=document.createElement('button'),sheet=document.createElement('div');
 const caption=model.querySelector('.caption');
 const row=document.createElement('div');row.className='planRow';
 caption.before(row);row.append(caption,toggle);
 toggle.className='planToggle';toggle.type='button';toggle.setAttribute('aria-pressed','false');
 sheet.className='planSheet';sheet.setAttribute('role','img');
 const rings=(x,y)=>`<circle cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="3"/>`;
 const edges=[-1,1].map(s=>`
  <path d="M${96*s} -128V128M${106*s} -128V128M-127 ${106*s}H127M-127 ${96*s}H127"/>
  <rect x="${127*s-18}" y="-145" width="36" height="36" rx="3"/>
  ${rings(127*s,-127)}${rings(127*s,127)}
  <text x="${160*s}" y="-123">${s<0?'A':'B'}</text>
  <rect x="${127*s-14}" y="113" width="28" height="28" rx="4" fill="none"/>
 `).join('');
 sheet.innerHTML=`<svg viewBox="0 0 440 370" aria-hidden="true">
 <defs><pattern id="millimeterGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" stroke="#90d5ff" opacity=".23" stroke-width=".7"/></pattern></defs>
 <rect width="440" height="370" fill="url(#millimeterGrid)" stroke="none"/>
 <g transform="translate(220 181)">
 <path d="M-145 0H145M0 -145V145M-145 -150V-166M145 -150V-166M-144 -159H144M-136 -162L-144 -159L-136 -156M136 -162L144 -159L136 -156" opacity=".55"/>
 <rect x="-84" y="-84" width="168" height="168" stroke-dasharray="4 4" fill="none" opacity=".6"/>
 <path d="M-28 -84V84M28 -84V84M-84 -28H84M-84 28H84" stroke-dasharray="4 4" opacity=".6"/>
 ${edges}
 <g class="planRail"><path d="M-106 -6H106M-106 6H106"/>
 ${[-1,1].map(s=>`<rect x="${101*s-13}" y="-20" width="26" height="40" rx="3"/>${rings(113*s,-19)}${rings(127*s,19)}`).join('')}</g>
 <path class="planBelt" stroke="#64edff" stroke-width="2.4" fill="none"/>
 <path class="planBelt" stroke="#ffb562" stroke-width="2.4" fill="none"/>
 <g class="planHead"><rect x="-24" y="-18" width="48" height="36" rx="3"/><circle r="15"/><circle r="10" stroke="#67f6ff"/><path d="M-18 0H18M0 -18V18"/></g></g>
 <path d="M22 334V302M22 334H55M19 308L22 302L25 308M49 331L55 334L49 337"/>
 <text x="22" y="295">Y</text><text x="64" y="338">X</text>
 <text x="222" y="349" class="viewName"></text><text x="393" y="349">XY / 01</text>
 </svg>`;
 stage.append(sheet);
 const rail=sheet.querySelector('.planRail'),head=sheet.querySelector('.planHead'),belts=sheet.querySelectorAll('.planBelt');
 let open=false;
 function labels(){
  toggle.textContent=open?t('К модели','Model'):t('Чертёж','Drawing');
  sheet.setAttribute('aria-label',t('Чертёж CoreXY. Вид сверху','CoreXY top view'));
  sheet.querySelector('.viewName').textContent=t('COREXY · ВИД СВЕРХУ','COREXY · TOP VIEW');
 }
 function show(on){
  if(on===open)return;
  sheet.getAnimations().forEach(a=>a.cancel());
  if(activePart!==-1)showPart(-1);
  open=on;model.classList.toggle('showPlan',on);
  sheet.setAttribute('aria-hidden',!on);
  toggle.setAttribute('aria-pressed',on);labels();
  pins.forEach(pin=>pin.inert=on);
  if(!reduce.matches)sheet.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],
    {duration:530,direction:on?'normal':'reverse',easing:'cubic-bezier(.42,0,.2,1)'});
 }
 toggle.onclick=()=>show(!open);
 views.forEach(b=>b.addEventListener('click',()=>show(false)));
 $('#lang').addEventListener('click',labels);labels();
 sheet.setAttribute('aria-hidden','true');
 return (x,y)=>{
  move(rail,0,y);move(head,x,y);
  [-1,1].forEach((side,i)=>{
   const seg=beltRoute(side,x,y);let d='M'+seg[0][0]+' '+seg[0][1];
   seg.forEach(([a,b,c,e],j)=>{
    if(j)d+='A7 7 0 0 '+(side===1? (j===1?0:1):(j===1?1:0))+' '+a+' '+b;
    d+='L'+c+' '+e;
   });
   attr(belts[i],'d',d);
  });
 };
}
function setupRobot(){
 const plan=makePlan();
 const bridge=$('.gantry'),grip=$('.grip'),belts=$('.beltSpans');
 const spans=[-1,1].map(s=>{
  const g=document.createElementNS(svgNS,'g');
  g.innerHTML='<path fill="#131722" stroke="#11141b" stroke-width="1"/><path stroke="#4b5260" stroke-width=".8"/><path stroke="#444957" stroke-dasharray=".65 1.45" stroke-width="1"/>';
  belts.append(g);
  return (x,y)=>{
   const height=(s<0?10:22)+2.2;
   let faces='',top='',teeth='';
   for(const [a,b,c,d] of beltRoute(s,x,y)){
    const [u,v]=project(a,b,height+6.6),[p,q]=project(c,d,height+6.6);
    const line='M'+round(220+u)+' '+round(224+v)+'l'+round(p-u)+' '+round(q-v);
    top+=line;
    teeth+='M'+round(220+u)+' '+round(226+v)+'l'+round(p-u)+' '+round(q-v);
    faces+=line+'v5.7l'+round(u-p)+' '+round(v-q)+'Z';
   }
   [faces,top,teeth].forEach((path,i)=>attr(g.children[i],'d',path));
  }
 });
 let x=8,y=6,tx=x,ty=y,frame=0,last=0;
 function draw(){
  plan(x,y);
  const [u,v]=project(x-8,y-6);
  move(bridge,...project(0,y-6));move(grip,u,v);
  spans.forEach(render=>render(x,y));
  pins[1].style.left=(52+u/4.4)+'%';
  pins[1].style.setProperty('--pin-y',v/3.7+'%');
 }
 function tick(time){
  frame=0;
  if(activePart!==-1||pins.some(p=>p.matches(':hover,:focus-visible')))return;
  const amount=1-Math.exp(-limit(time-last,1,55)/94);
  last=time;
  x+=(tx-x)*amount;y+=(ty-y)*amount;
  if(Math.hypot(x-tx,y-ty)>.08)frame=requestAnimationFrame(tick);
  else{x=tx;y=ty}
  draw();
 }
 function seek(a,b){
  tx=a;ty=b;
  if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function track(e){
  if(reduce.matches||model.dataset.mode==='assembled'&&!model.classList.contains('showPlan')||activePart!==-1||
     e.target.closest('button,aside')||!e.isPrimary)return;
  const touch=e.pointerType==='touch';
  if(touch&&e.type!=='pointerup')return;
  const box=$('.base').getBoundingClientRect();
  const dx=(e.clientX-box.left)*440/box.width-220;
  const dy=((e.clientY-box.top)*370/box.height-224+ce*26)/se;
  // Limit travel before the bearing blocks reach the corner brackets.
  seek(limit(ca*dx+sa*dy,-58,58),limit(-sa*dx+ca*dy,-48,59));
 }
 stage.addEventListener('pointermove',track,{passive:true});
 stage.addEventListener('pointerup',track,{passive:true});
 stage.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!reduce.matches)seek(8,6)});
 views.forEach(button=>button.addEventListener('click',()=>{if(!reduce.matches)seek(8,6)}));
 reduce.addEventListener('change',()=>{cancelAnimationFrame(frame);frame=0;x=tx=8;y=ty=6;draw()});
 draw();
}
setupRobot();

function animateOnceInView(el,play,finish=()=>{}){
 if(!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.intersectionRatio>=.38&&!reduce.matches)play();
   else if(!entry.isIntersecting)finish();
  }
 },{threshold:[0,.38]});
 observer.observe(el);
 reduce.addEventListener('change',finish);
}

// Each absolute M in these drawings starts a new pen stroke. Draw the
// letters in order instead of revealing all subpaths at the same time.
function penStrokes(sketch){
 const strokes=[];
 for(const path of sketch.querySelectorAll('path')){
  const parts=path.getAttribute('d').match(/M[^M]+/g);
  if(!parts)continue;
  for(const d of parts){
   const segment=path.cloneNode(false);
   attr(segment,'d',d);
   path.before(segment);
   strokes.push({segment,length:segment.getTotalLength()+10});
  }
  path.remove();
 }
 return strokes;
}
function setupSketches(){
 if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
 const sketches=$$('.stage .note,.stage .handstar,.stage .xo,.art .arrow,.art .orbit,.art .handstar,.art .xo,.who .handstar,h1 .underline,h2 .underline,.section-top .flare');
 const states=new Map();
 const easing='cubic-bezier(.33,.05,.22,1)';
 function cancel(state){
  for(const animation of state.animations)animation.cancel();
  state.animations=[];
 }
 function draw(sketch,state){
  const animate=(node,frames,duration,delay=0,curve=easing)=>{
   state.animations.push(node.animate(frames,{duration,delay,easing:curve,fill:'backwards'}));
  };
  if(sketch.matches('.underline')){
   // The brush line is a filled silhouette, so reveal its original contour.
   animate(sketch,[{clipPath:'inset(-20% 101% -20% -2%)',opacity:0},
    {clipPath:'inset(-20% -2% -20% -2%)',opacity:1}],1150);
  }else if(sketch.matches('.flare')){
   animate(sketch,[{opacity:0,scale:'.78'},{opacity:1,scale:'1'}],900);
  }else{
   const note=sketch.matches('.note');
   const duration=note?1700:sketch.matches('.arrow')?950:1250;
   const strokes=state.strokes;
   const total=strokes.reduce((sum,s)=>sum+s.length,0);
   let start=0;
   for(const {segment,length} of strokes){
    const time=duration*length/total;
    const dash=length+'px '+length+'px';
    animate(segment,[{strokeDasharray:dash,strokeDashoffset:length+'px'},
     {strokeDasharray:dash,strokeDashoffset:'0px'}],time,start,
     note?'cubic-bezier(.32,.08,.42,1)':'cubic-bezier(.36,.06,.36,1)');
    start+=time;
   }
   animate(sketch,[{opacity:0},{opacity:1}],260);
  }
 }
 const enter=new IntersectionObserver(entries=>{
  for(const {target, isIntersecting} of entries){
   const state=states.get(target);
   if(!isIntersecting||!state.ready||reduce.matches)continue;
   state.ready=false;
   target.style.opacity='';
   draw(target,state);
   if(state.once)enter.unobserve(target);
  }
 });
 // A small scroll around the edge of the viewport must not restart a drawing.
 const leave=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting||reduce.matches||!target.getClientRects().length)continue;
   const state=states.get(target);
   if(state.ready)continue;
   cancel(state);
   state.ready=true;
   target.style.opacity='0';
  }
 },{rootMargin:'120px 0px'});
 for(const sketch of sketches){
  const once=sketch.matches('h1 .underline,.handstar,.flare');
  const strokes=sketch.matches('.underline,.flare')?[]:penStrokes(sketch);
  states.set(sketch,{once,strokes,animations:[],ready:true});
 }
 function configure(){
  enter.disconnect();leave.disconnect();
  for(const [sketch,state] of states){
   cancel(state);
   sketch.style.opacity='';
   if(reduce.matches||state.once&&!state.ready)continue;
   state.ready=true;
   sketch.style.opacity='0';
   enter.observe(sketch);
   if(!state.once)leave.observe(sketch);
  }
 }
 configure();
 reduce.addEventListener('change',configure);
}
setupSketches();
for(const brand of $$('.brand')){
 const mark=brand.querySelector('img');
 const bands=document.createElement('span');
 bands.className='bands';bands.setAttribute('aria-hidden','true');
 for(let i=0;i<3;i++){const copy=mark.cloneNode();bands.append(copy)}
 mark.replaceWith(bands);
 let active=[];
 function split(){
  if(reduce.matches||active.some(a=>a.playState==='running'))return;
  active=Array.from(bands.children,(band,i)=>band.animate([
   {transform:'translate(0,0)'},{transform:'translate('+(i===1?-17:13)+'%,'+((i-1)*11)+'%)',offset:.38},
   {transform:'translate(0,0)'}],{duration:570,delay:i*38,easing:'ease-in-out'}));
 }
 brand.addEventListener('pointerenter',split);
 brand.addEventListener('focus',split);
 reduce.addEventListener('change',()=>active.forEach(a=>a.cancel()));
}

const blue='#194fff',ink='#181c29',paper='#ecebe6',accent='#65e8fa';
const path=(d,fill='none',stroke=ink,w=1.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const rect=(x,y,w,h,r,fill,stroke=ink,width=1.6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const dot=(x,y,r,fill,stroke='none',w=1.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
const textAt=(x,y,label,color=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" stroke="none" font-family="Consolas,monospace" font-size="12" font-weight="bold">'+label+'</text>';
const drawing=(body)=>'<svg viewBox="0 0 160 112" class="machine" aria-hidden="true" focusable="false">'+body+'</svg>';
const tau=Math.PI*2;
function gearOutline(n,module){
 const pitch=module*n/2,root=pitch-1.25*module,tip=pitch+module;
 const pressure=Math.PI/9,base=pitch*Math.cos(pressure);
 const involute=a=>Math.tan(a)-a;
 const at=(r,angle)=>round(r*Math.cos(angle))+' '+round(r*Math.sin(angle));
 let shape='';
 for(let i=0;i<n;i++){
  const center=tau*i/n;
  for(let side of [-1,1]){
   for(let j=0;j<=7;j++){
    const u=side<0?j:7-j;
    const r=u===0?root:base+(tip-base)*(u-1)/6;
    const flank=tau/(4*n)+involute(pressure)-involute(Math.acos(Math.min(1,base/r)));
    shape+=(shape?'L':'M')+at(r,center+side*flank);
   }
  }
 }
 return shape+'Z';
}
function gear(n,x,y,offset,color){
 const outline=gearOutline(n,3.5);
 const holes=n===24?repeat(6,i=>dot(round(26*Math.cos(i*tau/6)),round(26*Math.sin(i*tau/6)),6.9,paper,ink)):dot(0,0,12,ink,blue,2);
 const face=path(outline,color,ink,1.3)+holes+dot(0,0,8,'#fff',ink)+dot(0,0,3.7,ink)+path('M0 0V-6','none',ink,2)+dot(0,-(n===24?36:15),2.3,'#fff');
 return group(x,y,'<g class="rotation" transform="rotate('+offset+')">'+face+'</g>');
}
function gearbox(svg){
 const angle=-25,theta=angle*tau/360;
 const cx=43+63*Math.cos(theta),cy=79+63*Math.sin(theta);
 svg.innerHTML=path('M7 79H84M43 40V109M40 52H154M100 1V107','none','#9094a1',.8)
  +gear(24,cx,cy,angle+180+7.5,blue)+gear(12,43,79,angle,ink)+textAt(8,19,'2 : 1')+path('M15 54Q26 42 42 43l-5 -4m5 4 -5 5','none',blue,2.4);
 const [wheel,pinion]=svg.querySelectorAll('.rotation');
 return p=>{
  const spin=720*(p-Math.sin(p*tau)/tau);
  attr(pinion,'transform','rotate('+(angle+spin)+')');
  attr(wheel,'transform','rotate('+(angle+187.5-spin/2)+')');
 };
}
function circuit(svg){
 const routes=['M13 21H32L46 35H61','M11 45H61','M11 78H29L45 62H61','M29 94H44L65 73',
 'M98 37H112L129 20H147','M98 48H126L139 35H148','M98 59H120L142 81H148','M98 71H109L131 93H147'];
 let body=rect(5,12,150,93,9,ink)+rect(5,8,150,93,9,'#163bb0');
 body+=repeat(4,i=>dot(i%2?148:12,i>1?94:15,2.6,paper,ink,1));
 body+=repeat(8,i=>path(routes[i],'none','#719bff',2.4));
 body+=repeat(8,i=>'<path class="pulseTrace" d="'+routes[i]+'" pathLength="100" stroke="'+accent+'" stroke-width="3.3" stroke-dasharray="18 112"/>');
 body+=repeat(4,i=>'<g transform="rotate('+i*90+' 80 54)">'+repeat(6,j=>rect(64+j*6,27,3,7,1,'#e1ebff','none'))+'</g>');
 body+=rect(59,33,42,42,3,ink,'#080e20')+rect(62,36,36,36,3,'#303a53','none')+dot(67,41,1.6,paper);
 body+=path('M70 56H75L78 47L82 62L86 52H91','none',accent,2.2);
 body+=repeat(4,i=>group(12,21+12*i,rect(-3,-2,7,5,1,'#f9c86c','none')));
 body+=repeat(4,i=>dot(147,[20,35,81,93][i],3.7,ink)+dot(147,[20,35,81,93][i],2.7,'#ffd56c'));
 body+=repeat(3,i=>rect(71+11*i,88,7,5,1,ink,'#a8b8ff',1));
 body+=repeat(4,i=>'<circle class="led" cx="147" cy="'+[20,35,81,93][i]+'" r="5" stroke="white" fill="#82ffde"/>');
 svg.innerHTML=body;
 const signals=[...svg.querySelectorAll('.pulseTrace')],leds=[...svg.querySelectorAll('.led')];
 return p=>{
  signals.forEach((line,i)=>{
   const u=clamp01((p-(i%4)*.115-(i<4?0:.28))/.30);
   attr(line,'stroke-dashoffset',18-120*u);
  });
  leds.forEach((light,i)=>attr(light,'opacity',Math.sin(Math.PI*clamp01((p-.51-i*.115)/.15))));
 };
}
function printer(svg){
 // Front view of a badge. The three coloured stripes share a clear backing.
 const bed=94,scale=1.38;
 const stripes=[[0,30,4,35],[0,28,4,33],[5,36,10,41]];
 const linesData=stripes.flatMap(([l,r,t,u],k)=>Array.from({length:4},(_,j)=>{
  const left=l+(t-l)*(j+.5)/4,right=r+(u-r)*(j+.5)/4;
  return {x:51+scale*(j%2?right:left),to:51+scale*(j%2?left:right),
   y:bed-scale*(13*k+2*j+1),travel:j?0.12:0.31};
 }));
 const levels=linesData.length;
 svg.innerHTML=rect(19,5,122,98,6,ink)+rect(28,13,104,81,2,paper,'none')
 +rect(16,97,128,9,3,ink)+path('M33 15V93M127 15V93','none','#8992a4',3)
 +rect(35,bed,90,4,1,'#728299')+dot(26,101,2.4,accent)
 +rect(45,42,70,51,4,'#c7e4ff66','#9bb9dc',1)
 +repeat(levels,i=>{const {x,to,y}=linesData[i];return '<path class="filament" d="M'+x+' '+y+'H'+to+'" pathLength="1" stroke-dasharray="1" stroke="'+(i%2?blue:'#315eff')+'" stroke-width="'+(2*scale+.32)+'"/>'})
 +'<g class="zAxis">'+rect(23,-22,114,10,2,'#acb8ca')+path('M25 -18H135','none','#fff',1.5)
 +'<g class="tool">'+rect(-13,-31,26,23,3,blue)+dot(0,-19.5,8,ink)+dot(0,-19.5,4,'none','#a0baff')
 +rect(-5,-8,10,4,1,ink)+path('M-4 -4H4L1 0H-1Z','#ffc356',ink,1)+'</g></g>';
 const axis=svg.querySelector('.zAxis'),tool=svg.querySelector('.tool'),lines=svg.querySelectorAll('.filament');
 return p=>{
  const pos=clamp01(p/.86)*levels,i=Math.min(levels-1,Math.floor(pos)),u=pos-i;
  const pass=linesData[i],prev=linesData[i-1];
  const fraction=easeBetween(u,pass.travel,1);
  const x0=prev?prev.to:41,y0=prev?prev.y:bed;
  const travel=easeBetween(u,0,pass.travel);
  const x=x0+(pass.x-x0)*travel+(pass.to-pass.x)*fraction;
  const y=y0+(pass.y-y0)*travel;
  move(axis,0,y-scale-7*easeBetween(p,.86,.92));
  move(tool,x+easeBetween(p,.92,1)*(110-x),0);
  lines.forEach((line,j)=>attr(line,'stroke-dashoffset',j<i?0:j===i?1-fraction:1));
 };
}

function apartment(){
 const room=(name,body)=>'<g class="'+name+'">'+body+'</g>';
 const night=body=>room('atNight',body);
 const floor=path('M6 77L80 46L154 77V82L80 113L6 82Z',ink)+path('M6 77L80 46L154 77L80 108Z','#d4d9e3');
 const window=rect(9,8,36,26,1,'#8dc6ff')+dot(36,15,4,'#ffec96')
  +night(rect(9,8,36,26,1,'#071950')+dot(36,15,4,'#fff6b8')+dot(38,13,3.8,'#071950')
  +path('M10 33V24H15V27H21V20H28V28H34V24H39V30H44V33Z','#264480','none')+dot(25,24,1,'#ffc752')+dot(13,27,1,'#ffc752'))
  +path('M27 8V34M8 35H46','none',ink,2.1);
 const left='<g transform="matrix(1 -.42 0 1 6 35)">'+rect(0,0,74,42,0,'#e1e9fa')+night(rect(0,0,74,42,0,'#3a5898'))+window+'</g>';
 const right='<g transform="matrix(1 .42 0 1 80 4)">'+rect(0,0,74,42,0,'#abbce2')+night(rect(0,0,74,42,0,'#223767'))
  +rect(16,6,40,23,1.5,ink)+path('M18 27V8H54V27Z','#384559','none')
  +night(path('M18 27V8H54V27Z',blue,'none')+path('M18 26L30 15L38 23L45 18L54 26Z','#83e7ff','none')+dot(45,13,3,'#ffec96'))
  +rect(13,33,46,6,1,'#f3f5fc')+path('M34 33V39M17 36H24','none',ink,1.2)
  +rect(6,23,5,17,1,ink)+rect(61,23,5,17,1,ink)+dot(8.5,29,1.5,paper)+dot(63.5,29,1.5,paper)+'</g>';
 const rug=path('M44 76L84 59L124 76L84 94Z','#8699c9','none');
 const sofa=path('M23 70L56 56L79 66V78L46 92L23 82Z','#0a329f')
 +path('M23 70L56 56L79 66L46 80Z','#83adff')+path('M23 70V59L55 46L62 49V60L30 74Z',blue)
 +path('M30 74V63L62 49V60Z','#3c75ff')+path('M46 81L79 67V74L46 88Z',blue)
 +path('M23 65L46 75V88L23 78Z',blue)+path('M23 65L29 62L52 72L46 75Z','#7facff')
 +path('M47 58V67L62 74','none','#0f389b',1.3);
 const table=path('M75 79V85M101 79V85','none',ink,2.4)+'<ellipse cx="88" cy="78" rx="15" ry="6" fill="#faf8ef"/>'+dot(89,76,2,blue);
 const lamp=path('M68 13V31','none',ink,1.7)
 +night(path('M63 34H73L93 70Q70 83 44 70Z','#ffde9080','none')+dot(68,35,6,'#ffe895'))
 +path('M59 34L64 27H72L77 34Z',ink)+night(path('M62 35H74','none','#ffe29c',3));
 const house=floor+left+right+rug+night(path('M8 77L80 46L152 77L80 107Z','#0c27744d','none'))+sofa+table+lamp;
 return drawing(house);
}

const machines=[gearbox,circuit,printer];
const playIcon='<svg class="repeatIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10A8.3 8.3 0 1 1 6 18M4 4v6h6"/></svg>';
function demoButton(content){
 const button=document.createElement('button');
 button.className='demoArt';button.type='button';
 button.innerHTML=content;
 return button;
}
const demos=$$('.skill').map((row,i)=>{
 const btn=demoButton(drawing('')+playIcon);
 row.querySelector('svg').replaceWith(btn);
 const render=machines[i](btn.firstElementChild);
 const duration=[4100,2450,5700][i];
 let frame=0,started=0,finished=0;
 function stop(){
  cancelAnimationFrame(frame);frame=0;
  render(1);
 }
 function tick(time){
  const u=clamp01((time-started)/duration);
  render(u);
  if(u<1)frame=requestAnimationFrame(tick);
  else{frame=0;finished=time}
 }
 function play(restart=false){
  if(reduce.matches||(!restart&&(frame||performance.now()-finished<350)))return;
  cancelAnimationFrame(frame);
  started=performance.now();
  frame=requestAnimationFrame(tick);
 }
 btn.disabled=reduce.matches;
 reduce.addEventListener('change',()=>btn.disabled=reduce.matches);
 btn.onclick=()=>play(true);
 btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')play()});
 stop();
 animateOnceInView(btn,()=>play(),stop);
 return btn;
});

// The same cutaway appears in the work history and briefly by the theme control.
const homeSwitch=demoButton(apartment()+'<span class="switchLight"></span>');
homeSwitch.classList.add('homeSwitch');
const job=$('.experience > div');
job.classList.add('currentJob');
job.prepend(homeSwitch);
const preview=document.createElement('div');
preview.className='lightPreview';preview.hidden=true;
preview.setAttribute('aria-hidden','true');
preview.innerHTML=apartment();
$('.tools').append(preview);
const themeControl=$('#theme');
let timeout;
function labels(){
 const change=dark?t('Выключить свет','Lights off'):t('Включить свет','Lights on');
 homeSwitch.lastElementChild.textContent=change;
 homeSwitch.title=change+' · '+themeControl.getAttribute('aria-label');
 homeSwitch.setAttribute('aria-label',homeSwitch.title);
 demos.forEach(btn=>{
  const label=btn===demos[2]?t('Напечатать логотип заново','Print the logo again'):t('Повторить анимацию','Replay animation')+' · '+btn.parentNode.querySelector('h3').textContent;
  btn.title=label;btn.setAttribute('aria-label',label);
 });
}
labels();
$('#lang').addEventListener('click',labels);
document.addEventListener('folio-theme',labels);
homeSwitch.onclick=toggleTheme;
function dismissPreview(){clearTimeout(timeout);preview.hidden=true}
themeControl.addEventListener('click',()=>{
 const rect=homeSwitch.getBoundingClientRect();
 if(reduce.matches||rect.top>=header.offsetHeight&&rect.bottom<=innerHeight)return;
 if(preview.hidden){
  preview.classList.toggle('lit',!dark);
  preview.hidden=false;
  preview.getBoundingClientRect();
 }
 preview.classList.toggle('lit',dark);
 clearTimeout(timeout);timeout=setTimeout(dismissPreview,2600);
});
addEventListener('scroll',dismissPreview,{passive:true});
document.addEventListener('pointerdown',e=>{if(!themeControl.contains(e.target))dismissPreview()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissPreview()});
reduce.addEventListener('change',dismissPreview);
})();


;(()=>{
 const notice=document.createElement('div');
 notice.className='unlock';notice.hidden=true;const message=document.createElement('span'),dismiss=document.createElement('button');
 message.setAttribute('role','status');
 dismiss.type='button';dismiss.textContent='×';
 dismiss.onclick=()=>{notice.hidden=true;exitDraft.focus({preventScroll:true})};
 notice.append(message,dismiss);
 document.body.append(notice);
 const hud=document.createElement('span');hud.className='coords';hud.setAttribute('aria-hidden','true');
 stage.append(hud);
 const canvas=(parent,w,h,cls)=>{
  const el=document.createElement('canvas');el.width=w;el.height=h;el.className=cls;
  el.setAttribute('aria-hidden','true');parent.append(el);return el.getContext('2d');
 };
 const heading=canvas($('h1'),142,62,'pixelTitle');
 function letters(){
  const c=heading;
  c.clearRect(0,0,142,62);
  function line(label,y,width,color){
   c.font='bold 24px Arial';c.letterSpacing='2px';c.fillStyle=color;
   c.save();c.scale(width/c.measureText(label).width,1);c.fillText(label,0,y);c.restore();
  }
  line(t('ПРИВЕТ,','HI, I’M'),22,106,'#78e8ff');
  line(t('Я ГЕОРГИЙ','GEORGY'),56,140,'#eefaff');
  const data=c.getImageData(0,0,142,62);
  for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]>105?255:0;
  c.putImageData(data,0,0);
 }
 const rig=$('.rig'),ctx=canvas($('.base'),176,148,'pixelRig');
 let sources;
 function paint(){
  if(exitDraft.hidden||!sources)return;
  const [chassis,bridge,head]=sources;
  ctx.setTransform(.4,0,0,.4,0,0);ctx.clearRect(0,0,440,370);
  function layer(img,cls){
   if(!img.naturalWidth)return;
   const tr=cls?rig.querySelector(cls).transform.baseVal.getItem(0).matrix:null;
   ctx.drawImage(img,tr?.e||0,tr?.f||0,440,370);
  }
  layer(chassis);layer(bridge,'.gantry');
  ctx.fillStyle='#061425';
  for(const p of rig.querySelectorAll('.beltSpans g path:first-child'))ctx.fill(new Path2D(p.getAttribute('d')));
  layer(head,'.grip');
  const {e,f}=rig.querySelector('.grip').transform.baseVal.getItem(0).matrix;
  const x=Math.round(8+Math.cos(.617)*e+Math.sin(.617)*f/Math.sin(.528));
  const y=Math.round(6-Math.sin(.617)*e+Math.cos(.617)*f/Math.sin(.528));
  hud.textContent='X '+x+'  Y '+y;
 }
 function prepare(){
  letters();
  if(sources)return;
  sources=Array.from(rig.querySelectorAll('image'),el=>{
   const img=new Image();img.onload=paint;img.src=el.getAttribute('href');return img;
  });
  for(const img of $$('.stage img.board,.art > img')){
   const context=canvas(img.parentElement,144,121,'pixelCopy '+(img.className||'posterPixel'));
   img.after(context.canvas);
   const draw=()=>context.drawImage(img,0,0,144,121);
   if(img.naturalWidth)draw();else img.addEventListener('load',draw,{once:true});
  }
 }
 new MutationObserver(paint).observe(rig.querySelector('.grip'),{attributes:true,attributeFilter:['transform']});
 $('#lang').addEventListener('click',letters);
 document.addEventListener('super-mode',event=>{
  notice.hidden=!event.detail;
  if(!event.detail)return;
  prepare();paint();
  greeting();
 });
 function greeting(){
  dismiss.setAttribute('aria-label',t('Закрыть поздравление','Dismiss greeting'));
  message.textContent=t('★ Поздравляю! Ты нашёл суперрежим. Ты крут!','★ Super mode unlocked! You rock!');
 }
 $('#lang').addEventListener('click',greeting);
})();

// A narrow PCB trace follows reading progress beneath the sticky header.
(()=>{
 const line=document.createElement('div');
 line.className='readingTrace';line.setAttribute('aria-hidden','true');
 header.append(line);
 const sections=$$('main section[id]').filter(el=>el.parentElement.tagName==='MAIN');
 let total=0,width=0,frame=0,track,nodes=[];
 function measure(){
  width=header.clientWidth;total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const pts=sections.map(el=>Math.round(width*(el.getBoundingClientRect().top+scrollY-header.offsetHeight)/total))
   .filter(x=>x>20&&x<width-25);
  let d='M0 6';
  for(const x of pts)d+='H'+(x-13)+'l5 -5h16l5 5';
  d+='H'+width;
  line.innerHTML='<svg width="'+width+'" height="10"><path d="'+d+'" opacity=".14"/><path class="traced" d="'+d+'"/>'+pts.map(x=>'<circle cx="'+x+'" cy="2" r="3"/>').join('')+'</svg>';
  track=line.querySelector('.traced');nodes=[...line.querySelectorAll('circle')];draw();
 }
 function draw(){
  frame=0;const pos=width*clamp01(scrollY/total);
  track.style.clipPath='inset(-5px '+(width-pos)+'px -5px 0)';
  nodes.forEach(c=>c.classList.toggle('passed',+c.getAttribute('cx')<=pos));
 }
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(draw)},{passive:true});
 addEventListener('resize',measure);
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(document.body);
 measure();
})();
