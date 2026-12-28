const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const get=k=>{try{return localStorage.getItem('folio-'+k)}catch{return null}};
function save(k,v){try{localStorage.setItem('folio-'+k,v)}catch{}}
let english=get('lang')==='en',dark=get('theme')!=='light',activePart=-1;
const t=(ru,en)=>english?en:ru;
const model=$('.model'),pop=$('#part'),pins=$$('.pin'),modal=$('dialog');
const parts=[
 [['Игровое поле','Game board'],['Под каждой из девяти клеток находится датчик Холла. Он реагирует на магнит в фишке. Сравнив два состояния поля, контроллер определяет, куда сходил игрок.','Each of the nine cells has a Hall sensor that detects the magnet in a piece. The controller compares successive readings to identify the move.']],
 [['Магнитный захват','Magnetic gripper'],['Электромагнит на каретке притягивает фишку через поле и ведёт её к нужной клетке. В точке назначения ток отключается, и фишка остаётся на месте.','An electromagnet on the carriage draws a piece across the board. The controller switches off the current at the target, releasing the piece.']],
 [['Привод CoreXY','CoreXY drive'],['Два неподвижных двигателя тянут ремни, закреплённые на каретке. Меняя направление и скорость вращения каждого двигателя, можно перемещать фишку по обеим осям.','Two fixed motors drive belts attached to the carriage. Their relative speed and direction control the motion along both axes.']]
];
function showPart(i){
  activePart=i;
  if(i>=0)stopAssembly();
  pins.forEach((pin,n)=>pin.setAttribute('aria-expanded',n===i));
  pop.hidden=i<0;
  if(i<0)followScroll();
  if(i>=0){$('#part strong').textContent=t(...parts[i][0]);$('#part p').textContent=t(...parts[i][1])}
}
pins.forEach((pin,i)=>pin.onclick=()=>showPart(i===activePart?-1:i));
$('#part .dismiss').onclick=()=>{pins[activePart]?.focus();showPart(-1)};
const views=$$('.switch button');
function setView(mode){
 model.dataset.mode=mode;
 pins[0].hidden=mode==='mechanism';
 pins[1].hidden=mode==='assembled';
 views.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
}

// The three layers share one orthographic projection and the same origin.
const stage=$('.stage'),header=$('header'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp01=n=>Math.min(1,Math.max(0,n));
function easeBetween(x,from,to){
 const u=clamp01((x-from)/(to-from));
 return u*u*(3-2*u);
}
function assemblyPose(p){
 return [easeBetween(p,0,.78),easeBetween(p,.09,.83),easeBetween(p,.38,1)];
}
let manualView=false, progress=0, destination=0, animation=0, previousTime=0;
function drawAssembly(p){
 const [frame,field,pieces]=assemblyPose(p);
 stage.style.setProperty('--frame',frame);
 stage.style.setProperty('--field',field);
 stage.style.setProperty('--pieces',pieces);
 const mode=p>=.995?'assembled':'layers';
 if(model.dataset.mode!==mode)setView(mode);
 const covered=field>.58;
 if(covered && activePart===1)showPart(-1);
 pins[1].hidden=covered;
}
function advanceAssembly(time){
 const elapsed=Math.max(0,Math.min(64,time-previousTime));
 previousTime=time;
 progress+=(destination-progress)*(1-Math.exp(-elapsed/66));
 if(Math.abs(destination-progress)<.001)progress=destination;
 drawAssembly(progress);
 animation=progress===destination?0:requestAnimationFrame(advanceAssembly);
}
function followScroll(){
 if(reduce.matches)return;
 const rect=stage.getBoundingClientRect();
 // Respect a manual view until the visitor has left the model.
 if(manualView || activePart!==-1){
  if(rect.bottom>0)return;
  manualView=false;
  activePart=-1;
  pop.hidden=true;
  pins.forEach(pin=>pin.setAttribute('aria-expanded',false));
  model.classList.add('auto');
  drawAssembly(progress=destination=1);
  return;
 }
 const clearance=rect.top-header.offsetHeight;
 // On a phone the model follows the headline. Wait until it is in view.
 const end=-rect.height*.095;
 const start=Math.min(rect.top+scrollY-header.offsetHeight,rect.height*.57);
 destination=clamp01((start-clearance)/Math.max(1,start-end));
 if(!animation && progress!==destination){
  previousTime=performance.now();
  animation=requestAnimationFrame(advanceAssembly);
 }
}
function stopAssembly(){
 cancelAnimationFrame(animation);animation=0;
}
function enableAssembly(){
 stopAssembly();
 model.classList.toggle('auto',!reduce.matches);
 if(reduce.matches){setView('layers');return}
 followScroll();
 stopAssembly();
 drawAssembly(progress=destination);
}
views.forEach(button=>button.onclick=()=>{
 stopAssembly();
 manualView=true;
 model.classList.remove('auto');
 showPart(-1);
 setView(button.dataset.mode);
});
reduce.addEventListener('change',()=>{if(!manualView)enableAssembly()});
addEventListener('scroll',followScroll,{passive:true});
addEventListener('resize',followScroll);
enableAssembly();

// Blueprint is temporary. Never replace the saved light/dark preference.
const exitDraft=$('#exitDraft');
function draft(on){
 const entering=on && exitDraft.hidden;
 document.documentElement.classList.toggle('blueprint',on);
 const restoreFocus=document.activeElement===exitDraft;
 exitDraft.hidden=!on;
 if(entering||!on)document.dispatchEvent(new CustomEvent('super-mode',{detail:on}));
 if(!on && restoreFocus)$('header .brand').focus({preventScroll:true});
}
let taps=[],sequence='',lastKey=0;
$$('.brand').forEach(brand=>brand.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
 const now=performance.now();
 taps=taps.filter(at=>now-at<1200);
 taps.push(now);
 if(taps.length===3){
  taps=[];
  draft(exitDraft.hidden);
 }
}));
exitDraft.onclick=()=>draft(false);
document.addEventListener('keydown',event=>{
 if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||document.querySelector("dialog[open]")||
    event.target.closest('input,textarea,select,[contenteditable]'))return;
 if(event.key==='Escape'){draft(false);return}
 const now=performance.now();
 if(now-lastKey>1400)sequence='';
 lastKey=now;
 sequence=(sequence+event.code.replace(/^Key/,'')).slice(-6);
 if(sequence==='COREXY'){sequence='';draft(exitDraft.hidden)}
});
function theme(){
 document.documentElement.classList.toggle('dark',dark);
 $('#theme use').setAttribute('href',dark?'#sun':'#moon');
 $('#theme').setAttribute('aria-label',dark?t('Светлая тема','Light theme'):t('Тёмная тема','Dark theme'));
}
let changingTheme=false;
function toggleTheme(e){
 const apply=()=>{dark=!dark;save('theme',dark?'dark':'light');theme();document.dispatchEvent(new Event('folio-theme'))};
 if(changingTheme)return;
 if(reduce.matches||!document.startViewTransition||!e?.currentTarget){apply();return}
 const box=e.currentTarget.getBoundingClientRect();
 const x=box.left+box.width/2,y=box.top+box.height/2;
 const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
 changingTheme=true;
 const transition=document.startViewTransition(apply);
 transition.ready.then(()=>{
  document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},
    {duration:705,easing:'cubic-bezier(.44,0,.2,1)',pseudoElement:'::view-transition-new(root)'});
 }).catch(()=>{});
 transition.finished.finally(()=>changingTheme=false);
}
$('#theme').onclick=toggleTheme;
$$('[data-en]').forEach(el=>el.dataset.ru=el.textContent);
function translate(){
 const lang=english?'en':'ru';
 document.documentElement.lang=lang;
 document.title=t('Георгий Васильев — проектировщик систем автоматизации','Georgy Vasiliev — Automation systems designer');
 $$('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);
 exitDraft.title=t('Выйти из чертежа','Exit blueprint');
 $('#lang').textContent=t('EN','RU');$('#lang').setAttribute('aria-label',t('Switch to English','Переключить на русский'));
 $('#hamburger').setAttribute('aria-label',t('Меню','Menu'));
 $$('.resume').forEach(a=>a.href='Georgy-CV-'+lang.toUpperCase()+'.pdf');
 $$('.dismiss').forEach(b=>b.setAttribute('aria-label',t('Закрыть','Close')));
 pins.forEach((pin,i)=>pin.setAttribute('aria-label',t(...parts[i][0])));
 $('.board').alt=t('Игровая пластина с магнитными фигурами','Board with magnetic pieces');
 $('.base').setAttribute('aria-label',t('Механизм CoreXY','CoreXY mechanism'));
 showPart(activePart);theme();stripLabels()
}
translate();
$('#lang').onclick=()=>{english=!english;save('lang',english?'en':'ru');translate()};
function menu(open){
 $('#navigation').classList.toggle('open',open);$('#hamburger').setAttribute('aria-expanded',open);
 $('#hamburger use').setAttribute('href',open?'#close':'#menu')
}
$('#hamburger').onclick=()=>menu(!$('#navigation').classList.contains('open'));
document.addEventListener('click',e=>{
 if(!e.target.closest('#hamburger'))menu(false);
 if(!e.target.closest('.pin,#part') && activePart!==-1)showPart(-1)
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);showPart(-1)}});
function updateNav(){
 const links=$$('nav a');
 const current=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<=112).at(-1)||links[0];
 links.forEach(a=>{a.classList.toggle('active',a===current);if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();
$$('.filters button').forEach(b=>b.onclick=()=>{
 $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('.card').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.id!==b.dataset.filter);updateNav()
});
function setupWaveform(){
 const waves=$('.waves'),card=waves.closest('.card');
 for(let i=0;i<100;i++){
  const h=7+62*(.5+.5*Math.sin(i*.27))*(.3+.7*Math.abs(Math.sin(i*1.67)));
  const bar=document.createElementNS('http://www.w3.org/2000/svg','path');
  bar.setAttribute('d','M'+(2+i*4)+' '+(120-h)+'v'+h*2);
  // Match the delay of bars at the same distance from the speaker pair.
  bar.style.animationDelay=Math.abs(i-49.5)*16+'ms';
  waves.append(bar);
 }
 const play=()=>{if(!reduce.matches)waves.classList.add('pulse')};
 const stop=()=>waves.classList.remove('pulse');
 waves.firstElementChild.addEventListener('animationend',stop);
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.intersectionRatio>=.45)play();
   else if(!entry.isIntersecting)stop();
  },{threshold:[0,.45]});
  observer.observe(waves);
 }
 card.addEventListener('pointerenter',play);
 card.addEventListener('focus',play);
 reduce.addEventListener('change',stop);
}
setupWaveform();
const cases={
corexy:{
 status:['Дипломный проект · ВятГУ','Diploma project · Vyatka State University'],
 text:[
 ['Игрок ставит фишку рукой. Девять датчиков Холла позволяют определить ход без камеры. Контроллер выбирает ответ по алгоритму Minimax, а скрытый под полем манипулятор ведёт фишку из зоны хранения в нужную клетку.','A player places a piece by hand. Nine Hall sensors detect the move without a camera. A controller chooses a reply using Minimax, and a manipulator hidden under the board guides a piece from storage to the chosen cell.']
 ]},
room:{
 status:['Домашний проект · Настройка','Home project · Tuning'],
 text:[
 ['Я подключил к компьютеру проводные и Bluetooth-колонки в разных комнатах. Между комнатами слышно обе системы, и один удар барабана может прозвучать дважды.','I connected wired and Bluetooth speakers in different rooms to one computer. Where both are audible, a single drum hit can sound like two.'],
 ['Чтобы выровнять звук в этой точке, я задерживаю более ранний канал в Voicemeeter. Калькулятор ниже показывает, какую поправку внести по результатам замера.','To align the sound at that spot, I delay the earlier channel in Voicemeeter. This calculator uses measured arrival times to show the adjustment.']
 ]},
web:{
 status:['Веб-разработка · Дизайн и код','Web development · Design and code'],
 text:[
 ['Я хотел, чтобы в портфолио можно было сыграть с роботом, разобрать его по слоям и увидеть, как меняется звук при настройке задержки. Для главной страницы выбрал стиль плаката и сделал робота главным героем.','I wanted visitors to play against the robot, explore it layer by layer and see how a delay changes audio timing. The home page is a poster with the robot in the lead role.'],
 ['Геометрия механизма задана в коде. Скрипт на Node.js строит проекции деталей и сохраняет их в WebP. Браузер перемещает готовые слои, поэтому для просмотра не нужен 3D-движок.','The mechanism is defined in code. A Node.js script projects the parts into WebP images. The browser moves those layers without requiring a 3D engine.'],
 ['Сайт адаптируется к экрану, запоминает тему и язык в браузере и подбирает соответствующую версию резюме.','The site adapts to the screen, remembers your theme and language locally, and offers the matching CV.']
 ]}
};
// Browser model of the control loop in Appendix V. Sensor state is separate from marks.
const lines3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function finish(b){
 const line=lines3.find(([i,j,k])=>b[i]&&b[i]===b[j]&&b[i]===b[k]);
 return line?{winner:b[line[0]],line}:b.includes(0)?null:{winner:0,line:[]};
}
function detected(prev,next){
 const added=next.map((s,i)=>s&&!prev[i]?i:-1).filter(i=>i>=0);
 if(prev.some((s,i)=>s&&!next[i])||added.length>1)return -2;
 return added.length?added[0]:-1
}
function searchMove(b,turn=1,depth=-1){
 const end=finish(b);
 if(end)return {score:end.winner*(10-depth),cell:-1};
 let score=-Infinity*turn,cell=-1;
 for(let i=0;i<9;i++){
  if(b[i])continue;
  b[i]=turn;
  const trial=searchMove(b,-turn,depth+1).score;
  b[i]=0;
  if((trial-score)*turn>0){score=trial;cell=i}
 }
 return {score,cell}
}
function setPoint(i){
 const x=i%3*100,y=Math.floor(i/3)*100;
 return {x,y,a:(x+y)*80,b:(x-y)*80}
}
// Coordinates in the top-down game illustration. Storage is below the grid.
// Travel in the lanes BETWEEN rows/columns so a carried ring never sweeps
// through the centre of an occupied cell, even on the last turn.
function deliveryRoute(cell,slot){
 const target=[54+60*(cell%3),52+60*Math.floor(cell/3)];
 const rack=[42+48*slot,245];
 const lane=target[0]===54?84:target[0]===174?144:(rack[0]>114?144:84);
 return [rack,[rack[0],208],[lane,208],[lane,target[1]],target];
}
function robotTable(root){
 const reserve=Array.from({length:4},(_,i)=>'<circle class="stock" cx="'+(42+i*48)+'" cy="245" r="11"/>').join('');

 const roller=(x,y)=>'<g transform="translate('+x+' '+y+')"><circle r="5" fill="#516078" stroke="#c3cddb" stroke-width="1"/><circle r="1.8" fill="#edf2ff"/></g>';
 const wheels=[13,218].map((x,i)=>'<g transform="translate('+x+' 12)"><rect x="-9" y="-10" width="18" height="20" rx="3" fill="#273453" stroke="'+(i?'#ffa959':'#4888ff')+'" stroke-width="2"/><circle r="5" fill="#0b1329"/><g class="axisWheel"><circle cx="2.8" r="1.4" fill="white"/></g><text x="'+(i?-20:20)+'" y="4" fill="var(--ink)" font-size="12" font-weight="bold" text-anchor="middle">'+(i?'B':'A')+'</text></g>').join('');
 const surface=document.createElement('div');
 surface.className='robotTable';
 root.querySelector('.cells').before(surface);
 surface.innerHTML=`
 <svg viewBox="0 0 228 279" class="robotBed" aria-hidden="true">
  <rect x="8" y="8" width="212" height="263" rx="8" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/>
  <path d="M11 12V267H217V12" stroke="#8895ab" stroke-width="3"/>
  <path d="M24 221H204" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="4 3"/>
  ${wheels}
  ${roller(13,266)+roller(215,266)+roller(10,269)+roller(218,269)}
  <g class="gameRail">
   <path d="M12 -5H216M12 5H216" stroke="#465b7c" stroke-width="4"/>
   <path d="M12 -6H216M12 4H216" stroke="#b1cae8" stroke-width="1.5"/>
   <rect x="5" y="-10" width="14" height="20" rx="3" fill="var(--brand)"/>
   <rect x="209" y="-10" width="14" height="20" rx="3" fill="var(--brand)"/>
   <path d="M12 -5v10M216 -5v10" stroke="white" stroke-width="2.5"/>
  </g>
  <g class="movingRollers">${roller(23,-13)+roller(208,-13)+roller(10,13)+roller(215,13)}</g>
  <g class="gameBelts" fill="none" stroke-width="1.9"><path stroke="#4888ff"/><path stroke="#ff9d49"/></g>
  <g class="magnet">
   <rect x="-16" y="-14" width="32" height="28" rx="5" fill="#1d51f8" stroke="#aacaff" stroke-width="1.4"/>
   <circle r="10" fill="#283a59" stroke="#e2ecff" stroke-width="2.5"/>
   <circle r="4.5" class="pole" fill="#9bb6db"/>
   <circle r="17" class="flux" fill="none" stroke="#49eaff" stroke-dasharray="3 3" stroke-width="1.6"/>
  </g>
  <g fill="var(--light)" stroke="var(--line)">${reserve.replaceAll('class="stock"','class="slot"')}</g>
  <path class="route" stroke="var(--blue)" stroke-width="1.7" stroke-dasharray="3 4"/>
  ${reserve}
  <g class="cargo"><circle class="stock" r="11"/></g>
 </svg>`;
 surface.append(root.querySelector('.cells'));
 const caption=document.createElement('p');
 caption.className='driveLegend';
 caption.textContent=t('A и B — два двигателя CoreXY. У каждого ремня свои свободные ролики внизу рамы и на поперечине.','A and B are the two CoreXY motors. Each belt has its own idlers at the bottom of the frame and on the gantry.');
 root.querySelector('.playarea').after(caption);
 const q=s=>surface.querySelector(s),stock=surface.querySelectorAll('.robotBed > .stock');
 const wheelsMoving=surface.querySelectorAll('.axisWheel');
 let pos,frame=0;
 function place(x,y){
  pos=[x,y];
  q('.movingRollers').setAttribute('transform','translate(0 '+y+')');
  const upper=y-8,lower=y+13;
  // Each belt runs from one carriage clamp, around one drive and two return idlers, to the opposite clamp.
  q('.gameBelts path:first-child').setAttribute('d',
   'M'+(x-12)+' '+upper+'H23a5 5 0 0 1-5-5V12a5 5 0 0 0-10 0V266a5 5 0 0 0 5 5H215a5 5 0 0 0 5-5V'+lower+'a5 5 0 0 0-5-5H'+(x+12));
  q('.gameBelts path:last-child').setAttribute('d',
   'M'+(x+12)+' '+upper+'H208a5 5 0 0 0 5-5V12a5 5 0 0 1 10 0V269a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V'+lower+'a5 5 0 0 1 5-5H'+(x-12));
  q('.gameRail').setAttribute('transform','translate(0 '+y+')');
  const transform='translate('+x+' '+y+')';
  q('.magnet').setAttribute('transform',transform);
  q('.cargo').setAttribute('transform',transform);
  wheelsMoving.forEach((g,i)=>g.setAttribute('transform','rotate('+((x-54)+(i?-1:1)*(y-52))*180/(5*Math.PI)+')'));
 }
 function halt(){
  cancelAnimationFrame(frame);frame=0;
  surface.classList.remove('moving','carrying');
  q('.route').removeAttribute('d');
 }
 function reset(){
  halt();place(42,208);
  stock.forEach(ring=>ring.removeAttribute('visibility'));
 }
 function deliver(cell,slot,done){
  const route=deliveryRoute(cell,slot),origin=pos;
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const travel=route.slice(1).map((pt,i)=>length(route[i],pt));
  const approach=260+length(pos,route[0])*1.2;
  const pick=approach+145,release=pick+travel.reduce((a,b)=>a+b)*3.1+320;
  const at=performance.now();
  function between(a,b,u){
   place(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);
  }
  function pickup(){
   if(surface.classList.contains('carrying'))return;
   stock[slot].setAttribute('visibility','hidden');
   root.querySelector('.rackLabel').textContent=t('В запасе','In reserve')+' · '+(3-slot);
   surface.classList.add('carrying');
  }
  function arrive(){
   stock[slot].setAttribute('visibility','hidden');
   place(...route.at(-1));halt();done();
  }
  function tick(now){
   if(!modal.open||!root.contains(surface)){halt();return}
   const time=now-at;
   if(time>=release+130||reduce.matches){arrive();return}
   if(time<approach)between(origin,route[0],easeBetween(time,0,approach));
   else{
    pickup();
    let t=time-pick;
    for(let i=0;i<travel.length;i++){
     const duration=80+travel[i]*3.1;
     if(t<=duration){between(route[i],route[i+1],easeBetween(t,0,duration));break}
     t-=duration;
     if(i===travel.length-1)place(...route.at(-1));
    }
   }
   frame=requestAnimationFrame(tick);
  }
  if(reduce.matches){arrive();return}
  q('.route').setAttribute('d','M'+route.map(pt=>pt.join(' ')).join('L'));
  surface.classList.add('moving');
  frame=requestAnimationFrame(tick);
 }
 modal.addEventListener('close',halt,{once:true});
 return {reset,deliver};
}

function boardDemo(d){
 const name=i=>'ABC'[i%3]+(1+Math.floor(i/3));
 const label=(ru,en)=>t(ru,en);
 d.innerHTML=`
 <div class="gamebar"><h3>${label('Партия с роботом','Play the robot')}</h3><button class="restart">${label('Сначала','Restart')}</button></div>
 <p>${label('Вы играете за крестики. Нажмите на свободную клетку.','You play X. Select an empty cell.')}</p>
 <div class="playarea">
  <div class="cells"></div>
  <div class="readings"><span>${label('Датчики Холла','Hall sensors')}</span>
  <div class="sensorgrid" aria-hidden="true">${'<i>0</i>'.repeat(9)}</div>
  <small>${label('1 — есть фишка','1 — occupied')}</small><small class="rackLabel"></small></div>
 </div>
 <output aria-live="polite"></output>
 <div class="driveinfo"></div>
 <details><summary>${label('Как устроен манипулятор','How the mechanism works')}</summary>
 <p><b>${label('Механика.','Mechanics.')}</b> ${label('Двигатели закреплены на раме, поэтому каретка не несёт их вес. Ремни перемещают её под игровым полем. Электромагнит забирает фишку из зоны хранения и отпускает в нужной клетке.','The motors stay on the frame so that the carriage does not carry their weight. Belts move it below the board. An electromagnet picks up a piece from storage and releases it in the target cell.')}</p>
 <p><b>${label('Электроника.','Electronics.')}</b> ${label('Датчики Холла между двумя листами акрила определяют, какие клетки заняты. Концевые выключатели помогают найти начало координат.','Hall sensors between two acrylic sheets detect which cells are occupied. Limit switches help the system locate its origin.')}</p>
 <p><b>${label('Прошивка.','Firmware.')}</b> ${label('Программа хранит показания датчиков отдельно от символов. Ход засчитывается, только если появилась одна новая фишка и ни одна не исчезла. Minimax перебирает продолжения партии и выбирает лучший ответ.','The program stores sensor readings separately from the marks. A valid move adds exactly one piece and removes none. Minimax evaluates the rest of the game tree to choose a reply.')}</p>
 <button class="jumpmotion">${t('Показать движение каретки','Show carriage motion')}</button></details>
 <details class="kinematics"></details>`;
 const motion=d.querySelector('.kinematics');kinematics(motion);
 d.querySelector('.jumpmotion').onclick=()=>{motion.open=true;motion.scrollIntoView({block:'start',behavior:'instant'})};
 const robot=robotTable(d),grid=d.querySelector('.cells');
 const cells=Array.from({length:9},(_,i)=>{
  let button=document.createElement('button');
  button.onclick=()=>move(i);
  grid.append(button);
  return button
 });
 let board,sensors,end,busy=false,used=0;
 function draw(message,reply){
  end=finish(board);
  if(end?.winner===0){
   if(!exitDraft.hidden)message+=t(' · ★ Достижение «На равных»',' · ★ Achievement: Perfect match');
   save('draw','1');
  }
  grid.setAttribute('aria-busy',busy);
  d.querySelector('.rackLabel').textContent=t('В запасе','In reserve')+' · '+(4-used);
  cells.forEach((c,i)=>{
   c.textContent=board[i]===1?'○':board[i]===-1?'×':'';
   c.className=(board[i]===1?'robot':board[i]===-1?'human':'')+(end?.line.includes(i)?' won':'');
   c.disabled=Boolean(busy||end||board[i]);
   c.setAttribute('aria-label',name(i)+(board[i]===1?' O':board[i]===-1?' X':''));
  });
  $$('.sensorgrid i').forEach((el,i)=>{el.textContent=Number(sensors[i]);el.classList.toggle('on',!!sensors[i])});
  $('#demo output').textContent=message+(end?' · '+(end.winner===1?t('Робот выиграл','Robot wins'):end.winner===-1?t('Вы выиграли','You win'):t('Ничья','Draw')):'');
  const box=$('.driveinfo');
  if(reply==null){box.textContent=t('После хода здесь появятся расчётные позиции двигателей.','The target motor positions will appear after the first move.');return}
  let {x,y,a,b}=setPoint(reply);
  box.innerHTML='<span>'+t('Цель каретки','Carriage target')+' '+name(reply)+' · X '+x+' / Y '+y+t(' мм',' mm')+'</span><b>'+t('Шаги от нуля','Steps from home')+' · A '+a+' / B '+b+'</b>'
 }
 function move(i){
  if(busy||end||board[i])return;
  let next=sensors.slice();next[i]=true;
  let found=detected(sensors,next);
  if(found<0)return;
  sensors=next;board[found]=-1;
  let log=t('Ваш ход','You')+' '+name(found);
  if(finish(board)){draw(log);return}
  const reply=searchMove(board).cell;
  busy=true;
  draw(log+' · '+t('Робот ставит нолик в ','Placing O at ')+name(reply),reply);
  robot.deliver(reply,used,()=>{
   board[reply]=1;sensors[reply]=true;
   used++;busy=false;
   draw(log+' · '+t('Ответ робота','Robot')+' '+name(reply),reply);
  });
 }
 function reset(){robot.reset();busy=false;used=0;board=Array(9).fill(0);sensors=Array(9).fill(false);draw(t('Ваш ход','Your move'))}
 $('.restart').onclick=reset;reset();
}


// Run only while a demo is visible. The same control supports reduced motion.
function playback(root,draw,duration,offset=0){
 const button=root.querySelector('.playpause');
 let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=offset,frame=0,last=0;
 const display=()=>button.textContent=playing?t('Пауза','Pause'):t('Пуск','Play');
 function tick(now){
  if(last)elapsed+=Math.min(65,now-last);
  last=now;draw((elapsed%duration)/duration);
  frame=requestAnimationFrame(tick)
 }
 function reschedule(){
  cancelAnimationFrame(frame);last=0;
  if(playing&&modal.open&&!document.hidden&&(!root.matches('details')||root.open))frame=requestAnimationFrame(tick);
  display()
 }
 function toggle(){playing=!playing;reschedule()}
 button.onclick=toggle;
 if(root.matches('details'))root.addEventListener('toggle',reschedule);
 document.addEventListener('visibilitychange',reschedule);
 modal.addEventListener('close',()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',reschedule)},{once:true});
 draw(offset/duration);requestAnimationFrame(reschedule);
 return (pos=0)=>{elapsed=pos*duration;draw(pos);reschedule()}
}
function kinematics(root){
 const marker=(x,y,r=8)=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'" class="wheel"/><circle r="2.6" class="hub"/></g>';
 root.innerHTML=`
 <summary>${t('Кинематика CoreXY и шаги двигателей','CoreXY motion and motor steps')}</summary>
 <p>${t('Выберите направление. Синий и оранжевый ремни работают на разных уровнях. Точки на шкивах показывают вращение.','Select a direction. The blue and orange belts run at different heights. The dots on the pulleys show their rotation.')}</p>
 <div class="simtoolbar"><div class="modes">${['X','Y',t('Диагональ','Diagonal')].map((k,i)=>'<button data-axis="'+i+'" aria-pressed="'+(i===0)+'">'+k+'</button>').join('')}</div><button class="playpause"></button></div>
 <div class="kbox">
 <svg viewBox="0 0 360 298" class="drawing" role="img" aria-label="${t('Вид сверху. Два ремня перемещают каретку по игровому полю','Top view of the two belts moving the carriage across the board')}">
 <rect x="34" y="34" width="292" height="239" rx="8" class="framebar"/>
 <path d="M66 36V269M294 36V269" stroke="var(--line)" stroke-width="6"/>
 <path d="M66 36V269M294 36V269" stroke="#90a1b9" stroke-width="1.5"/>
 ${Array.from({length:9},(_,i)=>'<rect x="'+(80+67*(i%3))+'" y="'+(54+66*Math.floor(i/3))+'" width="65" height="64" rx="4" fill="var(--light)" stroke="var(--line)"/>').join('')}
 <path class="trajectory" stroke="var(--faint)" stroke-dasharray="3 5" stroke-width="2"/>
 <g class="gantry"><path d="M53 -6H307M53 6H307" stroke="#91a2ba" stroke-width="5"/><path d="M53 -7H307M53 5H307" stroke="#dae2ed" stroke-width="2"/>
 ${[48,312].map(x=>'<rect x="'+(x-22)+'" y="-30" width="44" height="60" rx="6" fill="var(--line)" stroke="#8895ad"/>').join('')}
 ${marker(56,-20)+marker(310,-20)+marker(320,20)+marker(34,20)}</g>
 ${marker(40,267)+marker(320,267)+marker(34,273)+marker(326,273)}
 ${[40,326].map((x,i)=>'<g transform="translate('+x+' 33)"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="var(--line)" stroke="#8996af"/><circle r="8" class="wheel"/><circle class="motor" cx="4.8" r="2.1" fill="white"/><text x="'+(i?-35:35)+'" y="6" fill="var(--ink)" font-size="17" font-weight="700">'+(i?'B':'A')+'</text></g>').join('')}
 ${[0,1].map(i=>'<g class="beltpath belt'+i+'"><path stroke-width="4.3"/><path stroke-width="1.4" stroke-dasharray="1 9" stroke="#ffffffb0"/></g>').join('')}
 <g class="head"><rect x="-19" y="-19" width="38" height="38" rx="7" fill="#245bec" stroke="#1b42b0"/><circle r="13" fill="#becfe6" stroke="#152c51" stroke-width="1.8"/><circle r="8" fill="#243043"/><circle r="3" fill="white"/></g>
 </svg>
 <div class="motors"><span class="a"></span><span class="b"></span></div></div>
 <p class="explain"></p>
 <p>${t('Отсчёт идёт от центра клетки A1. В модели на миллиметр приходится 80 шагов. Числа под схемой показывают позиции двигателей относительно нуля.','The centre of A1 is the origin. This model uses 80 steps per millimetre. The numbers below the diagram are motor positions relative to zero.')}</p>
 <p class="formulas">A = (X + Y) × 80<br>B = (X − Y) × 80</p>`;
 const paths=[...root.querySelectorAll('.beltpath')],motors=[...root.querySelectorAll('.motor')],btns=[...root.querySelectorAll('[data-axis]')];
 const explain=[t('По X оба двигателя вращаются в одну сторону. Каретка едет вдоль поперечных направляющих.','For X travel, the motors turn in the same direction. The carriage moves across the gantry.'),t('По Y двигатели вращаются в разные стороны. Вся поперечная балка движется вместе с кареткой.','For Y travel, the motors turn in opposite directions and the whole gantry moves with the carriage.'),t('Когда X и Y растут одинаково, их разность равна нулю. Двигатель B стоит, а двигатель A перемещает каретку по диагонали.','When X and Y change equally, their difference stays at zero. Motor B stays still and A drives the carriage diagonally.')];
 let mode=0;
 const q=s=>root.querySelector(s);
 function pose(phase){
  const u=(1-Math.cos(phase*Math.PI*2))/2,x=mode===1?100:u*200,y=mode===0?100:u*200;
  const X=113+x*.67,Y=86+y*.66;
  q('.gantry').setAttribute('transform','translate(0 '+Y+')');
  q('.head').setAttribute('transform','translate('+X+' '+Y+')');
  // Tangent paths mirror the fixed drives and stacked return pulleys in render.cjs.
  let a='M'+(X-18)+' '+(Y-12)+'H56a8 8 0 0 1-8-8V33a8 8 0 0 0-16 0V267a8 8 0 0 0 8 8H320a8 8 0 0 0 8-8V'+(Y+20)+'a8 8 0 0 0-8-8H'+(X+18);
  let b='M'+(X+18)+' '+(Y-12)+'H310a8 8 0 0 0 8-8V33a8 8 0 0 1 16 0V273a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V'+(Y+20)+'a8 8 0 0 1 8-8H'+(X-18);
  [a,b].forEach((d,i)=>{for(const p of paths[i].children)p.setAttribute('d',d)});
  [x+y,x-y].forEach((v,i)=>{
   motors[i].setAttribute('transform','rotate('+(v*.665*180/(8*Math.PI))+')');
   q(i?'.b':'.a').textContent=(i?'B  ':'A  ')+Math.round(v*80).toLocaleString(english?'en':'ru')+t(' шаг.',' steps')
  })
 }
 function select(i){
  mode=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));q('.explain').textContent=explain[i];
  q('.trajectory').setAttribute('d',['M113 152H247','M180 86V218','M113 86L247 218'][i])
 }
 select(0);const reset=playback(root,pose,5700,550);
 btns.forEach((b,i)=>b.onclick=()=>{select(i);reset(.12)});
 root.addEventListener('toggle',()=>{if(root.open)root.scrollIntoView({block:'start',behavior:'instant'})})
}
// The wave represents the entire measured channel latency, including audio processing.
function soundSchedule(times,compensate){
 const longest=Math.max(...times);
 return times.map(duration=>{
  const start=compensate?longest-duration:0;
  const arrival=compensate?longest:duration;
  return {start,arrival,progress(time){
   if(time<start)return -1;
   if(time>=arrival)return 1;
   return (time-start)/duration
  }}
 })
}
function delayDemo(d){
 const unit=t(' мс',' ms');
 d.innerHTML=`<h3>${t('Компенсация задержки','Delay compensation')}</h3>
 <p>${t('Введите время прихода одного и того же звука от каждой колонки. Для примера указаны два замера.','Enter the arrival times of the same sound from both speakers. The starting values are examples.')}</p>
 <div class="inputs">${['A','B'].map((l,i)=>'<label>'+t('Канал ','Channel ')+l+', '+unit.trim()+'<input type="number" step="any" min="0" value="'+[32,115][i]+'"></label>').join('')}</div>
 <output aria-live="polite"></output>
 <div class="sounddemo"><div class="simtoolbar"><div class="modes"><button aria-pressed="true">${t('До','Before')}</button><button aria-pressed="false">${t('После','After')}</button></div><button class="playpause"></button></div>
 <div class="timing">
 <div class="soundtop"><span>${t('Колонки','Speakers')}</span><span>${t('Слушатель','Listener')}</span></div>
 <svg class="soundstage" viewBox="0 0 480 228" role="img" aria-label="${t('Звук из двух колонок слева доходит до человека справа. Цвет волны соответствует каналу.','Sound travels from the two speakers on the left to the listener on the right. Each wave is colour-coded by channel.')}">
 <defs>
  <linearGradient id="spFront" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#495674"/><stop offset="1" stop-color="#131a28"/></linearGradient>
  <radialGradient id="spCone"><stop stop-color="#101525"/><stop offset=".76" stop-color="#3c465b"/><stop offset="1" stop-color="#131927"/></radialGradient>
  <linearGradient id="jersey"><stop stop-color="#356bff"/><stop offset="1" stop-color="#1b43ac"/></linearGradient>
 </defs>
 <circle cx="406" cy="113" r="67" fill="var(--tint)"/>
 <g stroke-linejoin="round">
 <path fill="#d58c64" d="M398 118h40l1 39-22 20-29-17 10-11Z"/>
 <path fill="#b56645" d="M398 120h29q-5 24-29 28Z"/>
 <path fill="#ffbf92" d="M375 65q-8 9-6 28l-9 13q-2 4 3 5l6 1 1 8 3 10q2 8 11 7l19-4q15-2 24-26l7-31-32-21Z"/>
 <path fill="#1e2b47" d="M370 79q-11-3-7-17 9 2 17-5 17-16 42-7 11 3 13 10 18 2 14 29-1 16-9 35l-19-4-4-15-9-2-4 4-3-18q-10-1-12-14c-6 4-12 5-19 4Z"/>
 <path d="M378 68q26-21 46-9" fill="none" stroke="#384c73" stroke-width="4"/>
 <path fill="#ffbf92" d="M404 99q6-12 15-6c8 7-1 23-10 22l-5-3Z"/>
 <path d="M409 104q0-9 6-7 4 2-1 8l-1 3" fill="none" stroke="#ca7950" stroke-width="2.4"/>
 <path d="M373 88q5-3 10 0" fill="none" stroke="#392c36" stroke-width="3"/>
 <ellipse cx="377" cy="95" rx="2.2" ry="3.1" fill="#222b39"/>
 <path d="M371 118q6 2 11-2" stroke="#a7543b" fill="none" stroke-width="2.2"/>
 <path fill="url(#jersey)" d="M395 148q20 13 44 0l8 9q20 7 24 48l-108 0q1-35 22-48Z"/>
 <path d="M388 155q22 19 58 2" fill="none" stroke="#91b4ff" stroke-width="4"/>
 <path d="M410 205q-1-28 15-29" fill="none" stroke="#2045a8" stroke-width="3"/>
 <path d="M348 206h127" stroke="var(--line)" stroke-width="2"/>
 </g>
 ${['A','B'].map((l,i)=>{
  const sy=i?173:55;
  const route=i?'M94 173 C187 173 250 129 350 115':'M94 55 C187 55 250 90 350 107';
  return `<g class="soundunit belt${i}">
   <g transform="translate(0 ${sy})">
   <ellipse cx="64" cy="42" rx="34" ry="4" fill="var(--line)"/>
   <circle cx="17" cy="-2" r="14" fill="var(--hue)"/><text x="17" y="4" text-anchor="middle" fill="var(--bg)" font-size="17" font-weight="700">${l}</text>
   <path d="M37-39 49-46H90L80-39Z" fill="#738099"/>
   <path d="M79-39 90-46V34L79 41Z" fill="#141b2a" stroke="#495670" stroke-width="1"/>
   <rect x="36" y="-40" width="46" height="81" rx="5" fill="url(#spFront)" stroke="#66758c" stroke-width="1"/>
   <circle cx="59" cy="-23" r="10.6" fill="#080e19"/><circle cx="59" cy="-23" r="8" fill="url(#spCone)"/><circle cx="59" cy="-23" r="3.3" fill="#8794a9"/>
   <g class="woofer"><circle cx="59" cy="11" r="18.8" fill="#101728" stroke="var(--hue)" stroke-width="2"/>
   <circle cx="59" cy="11" r="16" fill="url(#spCone)"/><circle cx="59" cy="11" r="6.8" fill="#111827" stroke="#646f87" stroke-width="1.2"/></g>
   <rect x="53" y="34" width="12" height="2.5" rx="1" fill="var(--hue)"/>
   </g>
   <path d="${route}" class="route" stroke-width="2.2" stroke="var(--hue)" stroke-dasharray="3 7" opacity=".36"/>
   <path d="${route}" class="tail" stroke-width="2.5" stroke="var(--hue)" opacity=".55" pathLength="1"/>
   <g class="wavefront" fill="none" stroke="var(--hue)" stroke-width="4">
   <path d="M-21 -10Q-13 0-21 10" opacity=".42"/><path d="M-13 -17Q1 0-13 17" opacity=".7"/><path d="M-5 -24Q14 0-5 24"/>
   </g>
   <circle class="earwave" cx="412" cy="103" r="${i?22:14}" fill="none" stroke="var(--hue)" stroke-width="3"/>
   </g>`
 }).join('')}
 </svg>
 <div class="arrivalTimes">${['A','B'].map((name,i)=>'<div class="soundrow belt'+i+'"><b>'+name+'</b><strong></strong><span></span><small></small></div>').join('')}</div>
 <div class="difference"></div></div>
 <p class="slow"></p></div>`;
 const q=s=>d.querySelector(s),inputs=[...d.querySelectorAll('input')],rows=[...d.querySelectorAll('.soundrow')],modes=[...d.querySelectorAll('.modes button')];
 let values=[32,115],fixed=false,valid=true,schedule=soundSchedule(values,false);
 const fmt=v=>v.toLocaleString(english?'en':'ru',{maximumFractionDigits:2})+unit;
 const units=[...d.querySelectorAll('.soundunit')].map(g=>{
  const path=g.querySelector('.route');
  return {path,len:path.getTotalLength(),wave:g.querySelector('.wavefront'),tail:g.querySelector('.tail'),ear:g.querySelector('.earwave'),cone:g.querySelector('.woofer')}
 });
 function draw(phase){
  if(!valid)return;
  // A common clock leaves the last part of the loop for the listener rings.
  const time=phase/.78*Math.max(...values);
  rows.forEach((row,i)=>{
   const u=units[i],pct=schedule[i].progress(time);
   const travel=Math.max(0,pct);
   const at=u.len*travel,pt=u.path.getPointAtLength(at);
   const p1=u.path.getPointAtLength(Math.max(0,at-1)),p2=u.path.getPointAtLength(at+1);
   const angle=Math.atan2(p2.y-p1.y,p2.x-p1.x)*180/Math.PI;
   u.wave.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+angle+')');
   u.wave.style.opacity=pct<0||pct>=1?0:Math.min(1,travel*12);
   u.tail.setAttribute('stroke-dasharray',travel+' 2');
   u.cone.setAttribute('transform','translate(59 11) scale('+(pct>=0&&pct<.72?1+.075*Math.sin(pct*45)*(1-pct):1)+') translate(-59 -11)');
   u.ear.style.opacity=pct<1?0:Math.max(.5,1-(time-schedule[i].arrival)/Math.max(1,...values)*2);
   const status=pct<0?t('Ждёт','Waiting'):pct<1?t('В пути','Travelling'):t('Слышно','Heard');
   const label=row.querySelector('span');
   if(label.textContent!==status)label.textContent=status;
   row.classList.toggle('arrived',pct>=1);
  })
 }
 const start=playback(q('.sounddemo'),draw,4000,0);
 function calc(){
  values=inputs.map(el=>Math.round(el.valueAsNumber*100)/100);
  valid=values.every((v,i)=>Number.isFinite(v)&&v>=0&&inputs[i].validity.valid&&v<=1e6);
  q('.sounddemo').hidden=!valid;
  if(!valid){q('output').textContent=t('Введите два значения от 0 до 1 000 000 мс.','Enter two values between 0 and 1,000,000 ms.');return}
  let [a,b]=values,delta=Math.abs(a-b),early=a<b?'A':'B';
  q('output').textContent=!delta?t('Компенсация не нужна.','No compensation needed.'):t('Задержите канал ','Delay channel ')+early+t(' на ',' by ')+fmt(delta)+'.';
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(fixed)));
  schedule=soundSchedule(values,fixed);
  rows.forEach((row,i)=>{
   const {start,arrival}=schedule[i];
   row.querySelector('strong').textContent=fmt(arrival);
   row.querySelector('small').textContent=t('Старт в ','Starts at ')+fmt(start);
  });
  q('.difference').textContent=t('Разница во времени · ','Arrival gap · ')+fmt(fixed?0:delta);
  q('.slow').textContent=(!delta?t('Обе колонки начинают играть одновременно, и звук доходит до слушателя в один момент.','Both speakers start together and the listener hears them at the same time.'):fixed?t('Канал ','Channel ')+early+t(' стартует на ',' starts ')+fmt(delta)+t(' позже. Оба сигнала доходят до слушателя через ',' later. Both signals reach the listener at ')+fmt(Math.max(a,b))+'.':t('Обе колонки начинают играть одновременно. Канал ','Both speakers start together. Channel ')+early+t(' слышен на ',' is heard ')+fmt(delta)+t(' раньше.',' earlier.'))+' '+t('Волны условно показывают всю задержку канала в замедленном времени.','The waves illustrate total channel latency in slow motion.');
  start(0)
 }
 modes.forEach((b,i)=>b.onclick=()=>{fixed=!!i;calc()});
 inputs.forEach(el=>el.oninput=calc);calc()
}

function siteDemo(d){
 const label=t('Ширина экрана','Screen width');
 d.innerHTML='<h3>'+t('Как меняется вёрстка','Responsive layout')+'</h3>'+
 '<p>'+t('Потяните ползунок. На ширине 760 пикселей меню сворачивается, а робот переезжает под заголовок.','Drag the slider. At 760 pixels the menu collapses and the robot moves below the headline.')+'</p>'+
 '<div class="viewportLab"><div class="mockPage" aria-hidden="true"><div class="mockNav"><b></b><span></span><i></i></div><div class="mockBody"><div class="mockCopy"><div class="mockLines"></div></div><div class="mockRobot"></div></div></div></div>'+
 '<label class="screenLabel">'+label+' <strong></strong><input type="range" min="320" max="1440" step="1" value="1280"></label>'+
 '<div class="sizes">'+[390,768,1280].map((w,i)=>'<button data-w="'+w+'">'+[t('Телефон','Phone'),t('Планшет','Tablet'),t('Монитор','Desktop')][i]+'</button>').join('')+'</div>';
 const find=q=>d.querySelector(q);
 const title=$('h1 .hello.'+(english?'en':'ru')).cloneNode(true);
 find('.mockCopy').prepend(title);
 for(const original of $$('.mini img')){
  const img=new Image();img.src=original.src;img.alt='';find('.mockRobot').append(img);
 }
 const slider=find('input');
 function update(){
  const w=Number(slider.value),page=find('.mockPage');
  page.classList.toggle('compact',w<=760);
  page.style.width=(31+69*(w-320)/1120)+'%';
  find('.screenLabel strong').textContent=w+' px';
  slider.setAttribute('aria-valuetext',w+' px');
  d.querySelectorAll('[data-w]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.w===slider.value));
 }
 slider.oninput=update;
 d.querySelectorAll('[data-w]').forEach(btn=>btn.onclick=()=>{slider.value=btn.dataset.w;update()});
 update();
}
let sourceCard,modalMotion,closing=false;
function morphProject(reverse){
 const a=sourceCard.getBoundingClientRect(),b=modal.getBoundingClientRect();
 const offset=(v,bound)=>Math.max(-bound,Math.min(bound,v));
 const x=offset(a.left+a.width/2-b.left-b.width/2,innerWidth*.3);
 const y=offset(a.top+a.height/2-b.top-b.height/2,innerHeight*.38);
 const scale=Math.min(.87,Math.max(.32,Math.min(a.width/b.width,a.height/b.height)));
 return modal.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')',opacity:0,borderRadius:'30px'},
  {transform:'translate(0,0) scale(1)',opacity:1,borderRadius:'16px'}],
  {duration:reverse?240:440,direction:reverse?'reverse':'normal',easing:reverse?'ease-out':'cubic-bezier(.18,.79,.18,1)'});
}
function closeProject(){
 if(closing||!modal.open)return;
 modalMotion?.cancel();
 if(reduce.matches||!sourceCard){modal.close();return}
 closing=true;
 modalMotion=morphProject(true);
 modalMotion.finished.then(()=>modal.close(),()=>{}).finally(()=>closing=false);
}
$$('.card').forEach(card=>card.onclick=()=>{
 sourceCard=card;
 const id=card.dataset.id,item=cases[id];
 $('#modal-heading').textContent=card.querySelector('strong').textContent;
 $('#status').textContent=t(...item.status);
 $('#details').innerHTML=item.text.map(p=>'<p>'+t(...p)+'</p>').join('');
 ;({corexy:boardDemo,room:delayDemo,web:siteDemo})[id]($('#demo'));
 modal.showModal();modal.scrollTop=0;
 if(!reduce.matches)modalMotion=morphProject(false);
});
$('#closeModal').onclick=closeProject;
modal.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
modal.onclick=e=>{if(e.target===modal)closeProject()};

// Local vector marks stay visible in the standalone file.
function stripLabels(){
 const paused=$('#toolstrip').classList.contains('paused'),all=$('#toolstrip').classList.contains('expanded');
 $('#still').textContent=paused?t('Пуск','Play'):t('Пауза','Pause');
 $('#still').hidden=all;
 $('#seeall').textContent=all?t('Лентой','Scroll'):t('Показать все','Show all');
 $('#seeall').setAttribute('aria-expanded',all)
}
function makeStrip(){
 const icons=[
 ['КОМПАС-3D','KOMPAS-3D','<path fill="#0072db" d="M4 19 29 2l7 3-17 16 17 15H24L4 23Z"/><path fill="#58b9f4" d="m4 19 11 2L36 5 18 27l-14-4Z"/><path fill="#04498a" d="m15 21 9 15h12Z"/>'],
 ['AutoCAD','AutoCAD','<path fill="#da1743" d="M15 4 2 36h9L21 8V4Z"/><path fill="#ff4968" d="M15 4h11l12 32H27Z"/><path fill="#96102d" d="m8 25 15-3 3 8-20 1Z"/>'],
 ['Fusion 360','Fusion 360','<path fill="#f8850c" d="M6 7 28 2l7 5v8H17v8h12v7H17v8L6 34Z"/><path fill="#ffc34c" d="M6 7l12 5 17-5-7-5Zm12 5v26l-6-3V10Z"/><path fill="#b94a0c" d="m18 23 11-2v9H18Z"/>'],
 ['MATLAB','MATLAB','<path fill="#28a2cd" d="M1 22 12 16l7-1 5 6-10 10Z"/><path fill="#155197" d="m1 22 15-3 7 3-9 9Z"/><path fill="#d94217" d="M12 16c10 2 12-15 16-14s5 18 11 28l-13-6-12 7c5-7 5-15-2-15Z"/><path fill="#ff982f" d="M12 16C22 18 24 1 28 2c-4 5 2 13-14 29 5-8 5-14-2-15Z"/><path fill="#992936" d="m39 30-13-6-12 7c9-3 11-13 25-1Z"/>'],
 ['Altium Designer','Altium Designer','<rect x="1" y="1" width="38" height="38" rx="6" fill="#262b31"/><g fill="#f3bc47"><path d="M6 17h8v8H6zM17 7h8v8h-8zm10 0h7v8h-7zM17 17h8v16h-8zM27 17h7v16h-7z"/></g>'],
 ['CODESYS','CODESYS','<path fill="#df2830" d="M3 19 20 2h13L16 19l17 18H20Z"/><path fill="#a2aab5" d="M21 19 36 4v30Z"/><path fill="#ad1521" d="M3 19h13l17 18H20Z"/>'],
 ['Ekahau','Ekahau','<rect x="1" y="1" width="38" height="38" rx="10" fill="#ffe12c"/><g fill="none" stroke="#181a20" stroke-width="3.3"><path d="M7 15q13-12 26 0M11 20q9-8.5 18 0M15 25q5-5 10 0"/></g><circle cx="20" cy="30" r="2.5" fill="#181a20"/>'],
 ['OrcaSlicer','OrcaSlicer','<circle cx="20" cy="20" r="19" fill="#19b89f"/><path fill="#122d42" d="M4 23q4-8 13-9l2-9q6 2 7 10l5 4 5-2-2 5 2 5-7-2Q15 35 4 23Z"/><path fill="white" d="M5 24q9 3 19-2l5 2Q17 33 5 24Zm7-5q3-4 7-2-3 4-7 2Z"/>'],
 ['Arduino IDE','Arduino IDE','<path d="M20 20C14 9 3 10 3 20s11 11 17 0 17-10 17 0-11 11-17 0Z" fill="none" stroke="#009da8" stroke-width="4"/><path stroke="#009da8" stroke-width="2.3" d="M7.5 20h6m13 0h6m-3-3v6"/>'],
 ['Klipper','Klipper','<g stroke="#35a977" stroke-width="4.8"><path d="M8 5v30M31 5 14 20l17 15" fill="none"/><path d="m31 15-6 5 6 5" fill="none" stroke="#80c89d"/></g>'],
 ['Voicemeeter','Voicemeeter','<rect x="1" y="1" width="38" height="38" rx="8" fill="#252c38"/><path d="M8 13l8 15 8-15" stroke="#ff6d36" stroke-width="4" fill="none"/><path d="M25 25v4m5-9v9m4-15v15" stroke="#8fd663" stroke-width="2.3"/>'],
 ['HTML','HTML','<path fill="#e44d26" d="M3 2h34l-3 32-14 4-14-4Z"/><path fill="#f16529" d="M20 5h14l-2.5 27L20 35Z"/><path fill="white" d="M9 9h22l-.4 4H14l.4 4h16L29 29l-9 2.5L11 29l-.5-6h4l.3 3 5.2 1.4 5.2-1.4.5-5H10Z"/>'],
 ['CSS','CSS','<path fill="#1769b6" d="M3 2h34l-3 32-14 4-14-4Z"/><path fill="#299bdd" d="M20 5h14l-2.5 27L20 35Z"/><path fill="white" d="M9 9h22l-2 20-9 2.5L11 29l-.5-6h4l.3 3 5.2 1.4 5.2-1.4.5-5H14l-.4-4H26l.4-4H9.4Z"/>'],
 ['JavaScript','JavaScript','<rect x="1" y="1" width="38" height="38" rx="3" fill="#f7df1e"/><text x="9" y="34" fill="#171717" font-family="Arial,sans-serif" font-size="21" font-weight="700">JS</text>'],
 ['Node.js','Node.js','<path fill="#429643" d="M20 1 37 10v20L20 39 3 30V10Z"/><path fill="#73b953" d="M20 1 37 10 20 39 3 30Z"/><path fill="#558e36" d="M20 1 3 10l17 29Z"/><text x="9.5" y="25.5" font-size="16" font-family="Arial,sans-serif" fill="#fff" font-weight="700">JS</text>'],
 ['ChatGPT','ChatGPT','<g stroke="currentColor" fill="none" stroke-width="2.4" stroke-linejoin="round">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 20 20)" d="M14 23.45V10.6C14 2.2 25.2.3 29 8.3L30 10.1M14 13l8.4-4.85"/>').join('')+'</g>']
 ];
 const strip=$('#toolstrip'),track=strip.querySelector('.track');
 const group=document.createElement('div');group.className='toolgroup';
 for(const [ru,en,icon] of icons){
  const item=document.createElement('div');
  item.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40" stroke="none">'+icon+'</svg><span data-ru="'+ru+'" data-en="'+en+'">'+t(ru,en)+'</span>';group.append(item)
 }
 const ghost=group.cloneNode(true);ghost.setAttribute('aria-hidden','true');
 track.append(group,ghost);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){strip.classList.add('paused','expanded')}
 $('#still').onclick=()=>{strip.classList.toggle('paused');stripLabels()};
 $('#seeall').onclick=()=>{strip.classList.toggle('expanded');stripLabels()};
 stripLabels()
}
makeStrip()
