// Interactive cutaway, with local controls independent of the site theme.
(()=>{
'use strict';
const room=document.createElement('section');
room.className='apartment';
room.id='apartment';
const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function block(x,y,w,d,h,top,front,side){
 const a=w*.445,b=d*.445;
 return group(x,y,`<path fill="${side}" d="M0 0l-${d} -${b}v-${h}l${d} ${b}Z"/>
 <path fill="${front}" d="M0 0l${w} -${a}v-${h}l-${w} ${a}Z"/>
 <path fill="${top}" d="M0 -${h}l${w} -${a} -${d} -${b} -${w} ${a}Z"/>`);
}
const furniture=block(272,387,130,80,6,'#323661','#161530','#14122c')
 +block(272,379,130,80,18,'#607aff','#2042cc','#142882')
 +block(209,351,130,17,62,'#729fff','#3654db','#1f36a1')
 +repeat(2,i=>block(286+i*51,355-i*22.7,50,63,12,'#617eff','#3958e8','#2236a3'))

 +block(388,312,14,80,28,'#849eff','#334ed1','#2537ae')
 +block(237,320,50,15,34,'#749bff','#4161e9','#2c42b7')
 +block(288,297,50,15,34,'#749bff','#4161e9','#2c42b7')
 +block(272,364,14,80,28,'#849eff','#334ed1','#2537ae');
const cinema=block(440,318,40,130,30,'#ecc099','#925651','#583440')
 +block(438,304,42,130,5,'#ffdbb0','#bd8167','#734c4d')
 +block(409,283,8,66,6,'#45517b','#182038','#10152e')
 +[0,1].map(i=>group(298+i*177,238+i*79,
 block(0,0,21,21,88,'#54587e','#191932','#343554')
 +'<g transform="matrix(1 .445 0 1 -21 -97)">'+[16,41,70].map(y=>`<circle cx="10.5" cy="${y}" r="8" fill="#060d20" stroke="#525471" stroke-width="2"/><circle cx="10.5" cy="${y}" r="3" fill="#947776"/>`).join('')+'</g>')).join('');
const curtain=repeat(8,i=>`<rect x="${i*12}" width="13" height="149" fill="url(#folds)"/>`);
const skyline=repeat(14,i=>{
 const y=[49,64,76,58,77,91,92,76,66,83,56,70,44,55][i];
 return group(i*14,y,'<rect width="15" height="80" fill="'+(i%2?'#344072':'#4c517c')+'"/>'+repeat(5,j=>`<path d="M3 ${6+j*8}h3m3 0h3" stroke="${(j+i)%3?'#798bb2':'#ffce94'}" stroke-width="3"/>`));
});
const icon=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
room.innerHTML=`
<div class="living">
<svg class="cutaway" viewBox="0 0 600 472" aria-hidden="true">
<defs>
 <linearGradient id="oak" x2="0" y2="1"><stop stop-color="#f8c898"/><stop offset="1" stop-color="#ae7366"/></linearGradient>
 <linearGradient id="folds"><stop stop-color="#263367"/><stop offset=".35" stop-color="#5166ac"/><stop offset="1" stop-color="#182450"/></linearGradient>
 <linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#3778e7"/><stop offset=".65" stop-color="#ffc995"/><stop offset="1" stop-color="#ff847e"/></linearGradient>
 <linearGradient id="film" x2=".25" y2="1"><stop stop-color="#1b1262"/><stop offset=".55" stop-color="#ba55f0"/><stop offset="1" stop-color="#ff6d99"/></linearGradient>
 <radialGradient id="amber"><stop stop-color="#fff3ac" stop-opacity=".94"/><stop offset="1" stop-color="#ffb053" stop-opacity="0"/></radialGradient>
 <radialGradient id="screenLight"><stop stop-color="#709bff"/><stop offset="1" stop-color="#4253ff" stop-opacity="0"/></radialGradient>
 <clipPath id="windowView"><rect width="190" height="123"/></clipPath>
 <clipPath id="movieFrame"><rect width="176" height="95" rx="2"/></clipPath>
</defs>
<path d="M37 326L300 208 563 326V347L300 464 37 347Z" fill="#1e3065"/>
<path d="M37 326L300 443V464L37 347Z" fill="#344c8d"/>
<g class="walls">
 <path d="M38 135L300 18 562 135V326L300 210 38 326Z" fill="#7787b5"/>
 <path d="M38 135L300 18V210L38 326Z" fill="#afbce4"/>
 <path d="M38 135L300 18 562 135" stroke="#d8e3ff" stroke-width="9"/>
 <path d="M38 135V326M562 135V326" stroke="#8ba1df" stroke-width="9"/>
 <path fill="url(#oak)" d="M38 326L300 209 562 326 300 443Z"/>
 ${repeat(15,i=>`<path d="M${38+i*17.46} ${326-i*7.8}l262 117" stroke="#79474f" stroke-opacity=".3"/>`)}
</g>
<g transform="matrix(1 -.445 0 1 38 135)" data-device="1">
 <g transform="translate(36 29)">
 <rect x="-6" y="-6" width="202" height="135" fill="#1a2450"/>
 <g clip-path="url(#windowView)">
 <rect width="190" height="123" fill="url(#horizon)"/>
 <circle cx="119" cy="49" r="20" fill="#ffefbb"/>
 ${skyline}
 <path d="M62 0V123M128 0V123M0 29H190" stroke="#172448" stroke-width="5"/>
 </g></g>
 <path d="M24 18H239" stroke="#182343" stroke-width="6"/>
 <g transform="translate(32 21)"><g class="drape">${curtain}</g></g>
 <g transform="translate(230 21) scale(-1 1)"><g class="drape">${curtain}</g></g>
</g>
<g transform="matrix(1 .445 0 1 300 18)">
 <ellipse class="tvGlow" cx="118" cy="90" rx="145" ry="113" fill="url(#screenLight)"/>
 <g transform="translate(33 30)" data-device="2">
 <rect x="-5" y="-5" width="186" height="105" rx="5" fill="#0b1021"/>
 <rect width="176" height="95" fill="#141e36"/>
 <path d="M8 0H120L70 95H0Z" fill="#c6d9ff" opacity=".05"/>
 <circle cx="162" cy="97" r="1.6" fill="#ff8877"/>
 <g clip-path="url(#movieFrame)" class="movie">
  <rect width="176" height="95" fill="url(#film)"/>
  <circle cx="115" cy="46" r="26" fill="#ffdb88"/>
  <path d="M0 55L39 26 86 66 138 43 176 69V95H0Z" fill="#783ac5"/>
  <path class="ridge" d="M-50 71L-18 50 31 64 54 46 107 75 157 55 215 26V99H-50Z" fill="#39209b"/>
  <path d="M0 62L34 73 66 70 114 87 176 61V95H0Z" fill="#131854"/>
  <path d="M0 4H176M0 91H176" stroke="#070921" stroke-width="8"/>
 </g></g>
</g>
<g class="interior">
 <path d="M132 317L310 239 468 309 291 389Z" fill="#233061" opacity=".35"/>
 <path d="M135 311L310 233 468 303 293 381Z" fill="#e1cfbe"/>
 <path d="M151 311L310 240 452 303 293 374Z" stroke="#b48f91" stroke-width="2"/>
 ${cinema}
 <g transform="translate(-41 -18)"><ellipse cx="306" cy="335" rx="123" ry="43" fill="#171833" opacity=".28"/>
 ${furniture}</g>
 <g transform="translate(-5 31)">
 <ellipse cx="369" cy="309" rx="46" ry="20" fill="#202350" opacity=".3"/>
 ${block(367,310,16,16,24,'#33324a','#303250','#212038')}
 <ellipse cx="367" cy="281" rx="42" ry="18" fill="#825153"/>
 <ellipse cx="367" cy="276" rx="42" ry="18" fill="#ffdcaa"/>
 ${block(372,282,19,24,4,'#e14646','#ffffcc','#922946')}
 <ellipse cx="387" cy="275" rx="7" ry="3" fill="#192245"/><path d="M381 275V264H393V275" fill="#313a5c"/>
 </g><g transform="translate(105 330)">
 <ellipse rx="32" ry="10" opacity=".2" fill="#111431"/>
 <path d="M-23 -37H23L16 0Q0 6 -16 0Z" fill="#ffe0bf"/>
 <ellipse cy="-37" rx="23" ry="7" fill="#714c46"/>
 ${repeat(7,i=>`<path transform="translate(0 -38) rotate(${(i-3)*22})" d="M0 4Q-23 -25 0 -${i%2?70:52}Q19 -18 0 4" fill="${['#236366','#52aba0','#2f8786'][i%3]}"/>`)}
 </g>
</g>
<ellipse cx="338" cy="292" rx="145" ry="60" class="tvGlow" fill="url(#screenLight)" opacity=".55"/>
<g data-device="0">
 <path d="M173 82V147" stroke="#111731" stroke-width="4"/>
 <g class="lightBeam"><ellipse cx="173" cy="166" rx="94" ry="98" fill="url(#amber)"/>
 <path d="M146 164H200L261 302Q180 340 85 302Z" fill="#ffcb64" opacity=".18"/>
 <ellipse cx="174" cy="300" rx="99" ry="42" fill="url(#amber)" opacity=".46"/></g>
 <path d="M143 165Q147 135 173 135Q199 135 203 165Z" fill="#20315d"/>
 <ellipse cx="173" cy="165" rx="30" ry="6" fill="#536088"/>
 <ellipse class="lightBeam" cx="173" cy="165" rx="29" ry="6" fill="#fff3bf"/>
</g></svg></div>
<div class="remote"><div class="roomTag"></div><h3></h3>
<div class="scenes">${repeat(3,()=>'<button type="button"></button>')}</div>
<div class="devices">${['M9 18H15M10 21H14M9 15C9 13 5 12 5 8A7 7 0 0 1 19 8C19 12 15 13 15 15Z','M2 3H22M4 3V21H9L7 14Q10 10 10 3M20 3V21H15L17 14Q14 10 14 3','M2 4H22V18H2ZM7 21H17M12 18V21'].map(d=>'<button type="button">'+icon(d)+'<span></span><small></small><i></i></button>').join('')}</div>
<p aria-live="polite"></p></div>`;
room.setAttribute('aria-labelledby','hi-tech-house-name apartment-title');
room.querySelector('h3').id='apartment-title';
const shortcut=document.createElement('a');
shortcut.href='#apartment';shortcut.className='tryHome';
$('#hi-tech-house').lastElementChild.append(shortcut);
$('#hi-tech-house').append(room);
const scenes=[...room.querySelectorAll('.scenes button')],devices=[...room.querySelectorAll('.devices button')];
const profiles=[[0,0,0],[1,1,0],[0,1,1]];
let state=profiles[1].slice();
function scene(){
 const current=profiles.findIndex(p=>p.every((bit,i)=>bit===state[i]));
 room.querySelector('.roomTag').textContent=t('Hi-Tech House · Сценарии','Hi-Tech House · Scenes');
 room.querySelector('h3').textContent=t('Умный дом','Smart home');
 shortcut.textContent=t('Умный дом ↓','Smart home ↓');
 const names=t(['Утро','Вечер','Кино'],['Morning','Evening','Cinema']);
 const actions=t(['Свет','Шторы','ТВ'],['Lights','Curtains','TV']);
 const status=t(['Выкл.','Вкл.','Открыты','Закрыты'],['Off','On','Open','Closed']);
 const notes=t(['Открываю шторы и выключаю свет и телевизор.','Закрываю шторы, включаю тёплый свет и выключаю телевизор.','Закрываю шторы, плавно гашу свет и включаю телевизор.','Ручное управление. Выбери сценарий, чтобы вернуться к автоматике.'],
 ['Curtains open. Lights and TV off.','Curtains closed, warm light on and TV off.','Curtains closed, lights fade out and TV turns on.','Manual control. Choose a scene to return to automation.']);
 room.querySelector('p').textContent=notes[current<0?3:current];
 scenes.forEach((b,i)=>{
  b.textContent=names[i];b.setAttribute('aria-pressed',i===current);
  const control=devices[i];
  control.querySelector('span').textContent=actions[i];
  control.querySelector('small').textContent=status[(i===1?2:0)+state[i]];
  control.setAttribute('aria-pressed',!!state[i]);
  room.classList.toggle(['lampOn','shut','tvOn'][i],!!state[i]);
 });
}
scenes.forEach((b,i)=>b.onclick=()=>{state=profiles[i].slice();scene()});
devices.forEach((b,i)=>b.onclick=()=>{state[i]^=1;scene()});
room.querySelectorAll('[data-device]').forEach(part=>part.onclick=()=>devices[+part.dataset.device].click());
$('#lang').addEventListener('click',scene);
scene();
})();

// The blueprint mascot drives a magnetic carriage in the bonus workshop.
(()=>{
'use strict';
const bot=document.createElement('button');
bot.className='helperBot';bot.hidden=true;
bot.innerHTML='<img width="66" height="66" src="bot.svg" alt=""><span>PLAY</span>';
const arcade=document.createElement('dialog');
arcade.className='arcade';arcade.setAttribute('aria-labelledby','gameTitle');
arcade.innerHTML=`<div class="cabinet">
 <div class="gameTop"><div><small>GV / ARCADE &nbsp; 01</small><h2 id="gameTitle"></h2></div>
 <button class="leaveGame" type="button">×</button></div>
 <div class="scoreRow"><span></span><b></b><span></span></div>
 <div class="playfield"><canvas width="320" height="176"></canvas><div class="gamePrompt" role="status"></div></div>
 <div class="pad"><button>◀</button><button></button><button>▶</button></div>
 <p></p></div>`;
document.body.append(bot,arcade);
const find=q=>arcade.querySelector(q);
const sprite=bot.querySelector('img'),screen=find('canvas'),ctx=screen.getContext('2d');
const [left,action,right]=arcade.querySelectorAll('.pad button');
const [scoreLabel,hearts,recordLabel]=arcade.querySelector('.scoreRow').children;
const prompt=find('.gamePrompt');
ctx.imageSmoothingEnabled=false;
const range=x=>Math.min(301,Math.max(19,x));

let frame=0,last=0,mode='intro',points,lives,x,aim,direction,phase,time,hook,cargo,items,streak,particles,flash,serial,paused;
let best=Number(get('magnetBest'))||0;
function text(){
 bot.title=t('Сыграть с роботом','Play with the robot');
 bot.setAttribute('aria-label',bot.title);
 bot.querySelector('span').textContent=t('ИГРАТЬ','PLAY');
 find('.leaveGame').setAttribute('aria-label',t('Закрыть','Close'));
 find('h2').textContent=t('Магнитный захват','Magnetic grab');
 left.setAttribute('aria-label',t('Влево','Left'));right.setAttribute('aria-label',t('Вправо','Right'));
 find('p').textContent=t('Лови голубые чипы, избегай красных шипов. Промах стоит жизни. Нажми над лентой или используй ← → и пробел.','Catch cyan chips and avoid red spikes. A miss costs a life. Tap above the belt or use ← → and Space.');
}
text();$('#lang').addEventListener('click',text);
document.addEventListener('super-mode',e=>{
 bot.hidden=!e.detail;
 if(!e.detail&&arcade.open)arcade.close();
});
// Follow distant pointer motion only. Keep the target still within reach.
document.addEventListener('pointermove',e=>{
 if(bot.hidden||arcade.open||e.pointerType!=='mouse'||reduce.matches||innerWidth<760)return;
 if(e.clientY>innerHeight-180||bot.matches('.flee,.onJob'))return;
 const distance=(1-e.clientX/innerWidth)*Math.min(220,innerWidth*.22);
 bot.style.transform='translateX(-'+Math.round(distance)+'px)';
},{passive:true});
function update(){
 scoreLabel.textContent=t('Счёт ','Score ')+points;
 recordLabel.textContent=t('Рекорд ','Best ')+best;
 hearts.textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
 hearts.setAttribute('aria-label',t('Жизни ','Lives ')+lives);
 prompt.hidden=mode==='play'&&!paused;
 prompt.textContent=paused?t('Пауза','Paused'):mode==='end'?t('Смена окончена · ','Shift over · ')+points:t('Чипы на ленте!','Chips incoming!');
 action.textContent=paused?t('Продолжить','Resume'):mode==='intro'?t('Начать','Start'):mode==='end'?t('Ещё раз','Play again'):t('Захват','Grab');
 left.disabled=right.disabled=mode!=='play'||paused;
}
function item(pos){
 const n=serial++;
 return {x:pos,bad:n%4===1||n%7===5};
}
function reset(next){
 mode=next;paused=false;points=streak=time=flash=direction=serial=0;lives=3;
 x=160;hook=58;phase='idle';aim=cargo=null;particles=[];
 items=[18,78,138,198,258,318].map(item);
 last=0;update();draw();
}
function launch(){
 if(paused){paused=false;last=0;update();frame=requestAnimationFrame(loop);return}
 if(mode!=='play'){reset('play');frame=requestAnimationFrame(loop);return}
 if(phase==='idle'){direction=0;phase='down'}
}
function release(){direction=0}
function steer(dir){
 if(phase!=='idle'||mode!=='play'||paused)return;
 direction=dir;aim=null;x=range(x+dir*6);
}
[left,right].forEach((b,i)=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);steer(i?1:-1)};
 b.onlostpointercapture=release;
 b.onclick=e=>{if(e.detail===0&&phase==='idle')x=range(x+(i?20:-20))};
});
action.onclick=launch;
screen.onpointerdown=e=>{
 if(mode!=='play'||paused){launch();return}
 if(phase!=='idle')return;
 const box=screen.getBoundingClientRect();
 aim=range((e.clientX-box.left)*320/box.width);
 direction=0;phase='seek';
};
arcade.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.stopPropagation();return}
 if(!['ArrowLeft','ArrowRight','Space'].includes(e.code))return;
 e.preventDefault();e.stopPropagation();
 if(e.repeat)return;
 if(e.code==='Space')launch();else steer(e.code==='ArrowRight'?1:-1);
});
arcade.addEventListener('keyup',e=>{if(e.code.startsWith('Arrow'))release()});
function pause(){
 release();
 if(!arcade.open||mode!=='play')return;
 paused=true;cancelAnimationFrame(frame);update();
}
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
bot.onclick=()=>{
 arcade.showModal();reset('intro');action.focus({preventScroll:true});
};
find('.leaveGame').onclick=()=>arcade.close();
arcade.onclick=e=>{if(e.target===arcade)arcade.close()};
arcade.addEventListener('close',()=>{cancelAnimationFrame(frame);release()});
function catchPart(){
 const target=items.find(a=>Math.abs(a.x-x)<15);
 if(target)items.splice(items.indexOf(target),1);
 cargo=target;
 const hit=target&&!target.bad;
 if(hit){
  streak++;points+=10*Math.min(4,streak);
  if(points>best){best=points;save('magnetBest',String(best))}
 }else{streak=0;lives--}
 flash=.55;
 if(!reduce.matches)for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;
  particles.push({x,y:121,dx:Math.cos(angle)*62,dy:Math.sin(angle)*46-34});
 }
 update();
}
function step(dt){
 const speed=34+Math.min(points/8,56);
 time+=dt*speed;
 flash=Math.max(0,flash-dt);
 for(const a of items)a.x+=speed*dt;
 items=items.filter(a=>a.x<340);
 if(!items.length||items[0].x>=40)items.unshift(item(-20));
 for(const a of particles){a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=135*dt}
 if(!flash)particles=[];
 if(phase==='idle')x=range(x+direction*164*dt);
 if(phase==='seek'){
  const dx=aim-x;
  if(Math.abs(dx)<=dt*450){x=aim;phase='down'}
  else x+=Math.sign(dx)*dt*450;
 }else if(phase==='down'){
  hook=Math.min(114,hook+dt*240);
  if(hook===114){catchPart();phase='up'}
 }else if(phase==='up'){
  hook=Math.max(58,hook-dt*178);
  if(hook===58){
   phase='idle';cargo=null;
   if(!lives){mode='end';update()}
  }
 }
}
const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
const cyan='#52f5fb',blue='#2664ff',red='#ff5a78',night='#061329';
function part(cx,y,bad){
 if(bad){
  for(let i=0;i<4;i++){box(cx-10+i*5,y-3,4,10,red);box(cx-9+i*5,y-7,2,4,red)}
  box(cx-11,y+2,22,6,'#a8265c');box(cx-9,y+3,18,2,red);
 }else{
  for(let i=-6;i<=6;i+=4){box(cx+i,y-9,2,18,'#c7fcff');box(cx-10,y+i,20,2,'#c7fcff')}
  box(cx-8,y-7,16,15,blue);box(cx-7,y-7,14,13,cyan);
  box(cx-5,y-5,10,9,'#1752a2');box(cx-3,y-3,6,5,'#c5fdff');
 }
}
function draw(){
 box(0,0,320,176,night);
 for(let i=0;i<20;i++){
  const h=12+i*37%55;
  box(16*i,132-h,16,h,i%2?'#10295a':'#0e2247');
  for(let j=0;j<h-9;j+=9)box(i*16+4,136-h+j,4,3,(j+i)%3?'#285291':'#356ab0');
 }
 for(let i=0;i<6;i++)box(9+i*60,13,5,121,'#091830');
 for(let i=0;i<23;i++)box(i*67%320,21+i*37%47,2,2,'#4173b6');
 box(0,9,320,7,'#2f528d');box(0,10,320,2,'#81a8dd');
 box(0,135,320,19,'#193d79');box(0,135,320,3,'#77afff');
 box(0,152,320,3,'#2064ec');
 for(let i=-1;i<20;i++){
  const xpos=18*i+time%18;
  box(xpos,141,12,8,night);box(xpos+4,143,4,4,'#487acd');
 }
 for(let i=0;i<12;i++)box(i*30,161,19,3,'#173875');
 for(const a of items)part(a.x,125,a.bad);
 for(let i=hook+9;i<131;i+=6)box(x-1,i,2,3,'#5096b6');
 box(x-1,33,3,hook-32,'#b4d7ff');
 box(x-14,4,28,15,blue);box(x-11,6,22,4,'#629fff');
 if(sprite.naturalWidth)ctx.drawImage(sprite,Math.floor(x)-16,13,32,32);
 box(x-10,hook-5,20,7,'#80b2fa');box(x-8,hook-7,16,2,blue);
 box(x-10,hook+2,20,3,phase==='up'?cyan:'#3165fe');
 if(cargo)part(x,hook+13,cargo.bad);
 for(const p of particles)box(p.x,p.y,3,3,streak?cyan:red);
 if(flash>0){
  ctx.fillStyle=streak?cyan:red;ctx.font='bold 12px monospace';ctx.textAlign='center';
  ctx.fillText(streak?'+'+10*Math.min(4,streak):'−1',Math.max(21,Math.min(x,299)),92+flash*26);
 }
}
function loop(now){
 if(!arcade.open||paused)return;
 step(last?Math.min(.045,(now-last)/1000):0);last=now;
 draw();if(mode==='play')frame=requestAnimationFrame(loop);
}
})();

// Illustrative PCB and enclosure. Both views use the same board geometry.
(()=>{
'use strict';
const job=$('#irz');
const demo=document.createElement('section');
demo.id='circuit-demo';
demo.className='apartment bench';
demo.setAttribute('aria-labelledby','irz-name bench-title');
const sign=document.createElement('a');
sign.href='#circuit-demo';sign.className='tryHome';
job.lastElementChild.append(sign);
const mini=document.createElement('button');
mini.className='demoArt homeSwitch boardSwitch';
mini.innerHTML=`<svg class="machine" viewBox="0 0 160 112" aria-hidden="true">
<path fill="#465675" d="M37 33H151V96L145 103H37Z"/>
<rect x="34" y="12" width="117" height="84" rx="8" fill="#317679"/>
<rect x="40" y="18" width="105" height="72" rx="6" fill="#195457"/>
<path stroke="#79cfc4" d="M56 60H85L106 81H127M54 46H70L93 23H125M57 53H99"/>
<path stroke="#172138" stroke-width="11" d="M0 53H41"/>
<rect x="19" y="35" width="27" height="37" rx="4" fill="#e1e9fa"/>
<rect x="38" y="31" width="17" height="45" fill="#7284ae"/>
<path stroke="#e9b46b" stroke-dasharray="4 3" stroke-width="8" d="M28 42V67M79 33H114M79 74H114"/>
<rect x="76" y="35" width="41" height="37" rx="4" fill="#152440"/>
<path stroke="#42628e" d="M82 42H111V66H82Z"/>
<path stroke="#fff" stroke-width="3" d="M92 49H105M89 54H102M87 59H100"/>
<g fill="#78ffd2"><circle cx="132" cy="36" r="5"/><circle cx="132" cy="53" r="5"/><circle cx="132" cy="70" r="5"/></g>
</svg><span class="switchLight"></span>`;
job.firstElementChild.classList.add('currentJob','boardJob');
job.firstElementChild.prepend(mini);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const screw=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="12" fill="#061827"/><circle r="9" fill="url(#chromeRim)"/><path d="M-5 -3H5M0 -8V2" transform="translate(0 3) rotate(32)" stroke="#22344c" stroke-width="3"/></g>`;
const corners=[[165,79],[535,79],[535,365],[165,365]].map(p=>screw(...p)).join('');
const leads=['#76f1c7','#ffbd6d','#81b6ff'];
const routes=['M203 202H246L301 147H459','M203 222H459','M203 242H246L301 297H459'];
const channels=repeat(3,i=>{
 const y=147+i*75;
 return `<g class="net" data-channel="${i}" color="${leads[i]}">
  <path d="${routes[i]}" stroke="#042c37" stroke-width="15"/>
  <path d="${routes[i]}" class="trackLine" stroke-width="7"/>
  <path d="${routes[i]}" class="movingSignal" pathLength="100" stroke="#fff" stroke-width="4" stroke-dasharray="5 95"/>
  <g transform="translate(355 ${y})">
   <rect x="-28" y="-13" width="56" height="26" rx="4" fill="url(#chromeRim)"/>
   <rect x="-17" y="-14" width="34" height="28" rx="2" fill="#142035"/>
   <path d="M-8 -7H8M-8 0H8M-8 7H8" stroke="#64748c" stroke-width="2"/>
   <text x="0" y="-23" fill="#b9dbdf">R${i+1}</text></g>
  <g transform="translate(459 ${y})">
   <circle r="23" fill="#071f2d" stroke="#81b7b9" stroke-width="2"/>
   <circle r="15" class="led"/>
   <circle r="39" class="halo" fill="url(#signalBloom)"/>
   <circle cx="-4" cy="-5" r="5" fill="#fff" opacity=".38"/>
   <text x="38" y="-11" fill="currentColor">${i+1}</text>
  </g></g>`;
});
const parts=`<defs>
 <linearGradient id="chromeRim" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="#f8fcff"/><stop offset=".45" stop-color="#9bb3ca"/><stop offset="1" stop-color="#466078"/></linearGradient>
 <linearGradient id="pcbMask" x1="0" x2=".65" y1="0" y2="1"><stop stop-color="#126463"/><stop offset="1" stop-color="#07414c"/></linearGradient>
 <linearGradient id="coverShade" x2=".2" y2="1"><stop stop-color="#556880"/><stop offset="1" stop-color="#20364d"/></linearGradient>
 <radialGradient id="signalBloom"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#aaffea" stop-opacity=".28"/><stop offset="1" stop-color="#aaffea" stop-opacity="0"/></radialGradient>
</defs>`;
const base=`
<rect x="129" y="46" width="443" height="369" rx="29" fill="#071728"/>
<rect x="129" y="40" width="443" height="365" rx="29" fill="url(#chromeRim)"/>
<rect x="140" y="52" width="420" height="341" rx="19" fill="#102234"/>
`;
const board=`<rect x="147" y="60" width="406" height="324" rx="16" fill="url(#pcbMask)" stroke="#4a9083" stroke-width="2"/>
<g stroke="#409187" stroke-width="3" opacity=".76">
 ${repeat(5,i=>`<path d="M${187+i*14} 70V${117-i*6}L${212+i*14} ${142-i*6}H${239+i*5}M${187+i*14} 374V${327+i*6}L${212+i*14} ${302+i*6}H${239+i*5}"/>`)}
 <path d="M180 153H215L260 198H388L404 182H496L515 163V118M180 292H216L266 243H392L411 262H509V334H440M483 90H314L296 108H256M493 353H315L297 335H256"/>
</g>
${repeat(2,j=>`<g transform="translate(0 ${j?349:95})">
 ${repeat(6,i=>`<rect x="${302+i*21}" y="-14" width="12" height="28" rx="2" fill="url(#chromeRim)"/><rect x="${302+i*21}" y="-8" width="12" height="16" fill="#c09763"/>`)}
 ${repeat(5,i=>`<circle cx="${450+i*15}" r="4" fill="#132f3d" stroke="#ceb378" stroke-width="2"/>`)}
</g>`)}
${corners}
<path d="M459 147H520V297H459M459 222H520M520 296V322M506 322H534M510 328H530M515 334H525" stroke="#71a7a5" stroke-width="4"/>
${channels}
<rect x="122" y="174" width="91" height="96" rx="5" fill="#101d32" stroke="#91b4ca" stroke-width="3"/>
<rect x="131" y="182" width="49" height="80" fill="#334963"/>
<text x="179" y="163" fill="#c8e3dd">X1</text>
${repeat(3,i=>`<path stroke="#f6c571" stroke-width="7" d="M119 ${202+i*20}H195"/><circle cx="202" cy="${202+i*20}" r="5" fill="#efcf83"/>`)}
`;
const cover=`<rect x="128" y="38" width="445" height="366" rx="28" fill="url(#coverShade)" stroke="#a2b8ca" stroke-width="4"/>
 <rect x="153" y="68" width="394" height="306" rx="15" stroke="#182d42" stroke-width="3"/>
 ${corners}
 ${repeat(2,j=>repeat(9,i=>`<rect x="${211+i*32}" y="${j?304:105}" width="16" height="39" rx="7" fill="#0c1d32"/>`))}
 <path fill="#c0d8ec" transform="translate(316 190) scale(1.7)" d="M10 4h31l-5 8H5zm-6 13h29l-5 8H0zm0 13h31l-5 8H0z"/>
 <rect x="128" y="180" width="13" height="84" fill="#18283e"/>
 ${repeat(3,i=>`<circle cx="488" cy="${188+i*34}" r="9" class="portLamp" color="${leads[i]}"/>`)}
`;

const casing=document.createElement('section');
casing.id='enclosure';casing.className='apartment fabric';
casing.setAttribute('aria-labelledby','irz-name housing-title');
const caseLink=document.createElement('a');
caseLink.href='#enclosure';caseLink.className='tryHome';sign.after(caseLink);
job.append(demo,casing);
const schematic=repeat(3,i=>`<g transform="translate(0 ${140+i*83})" stroke="${leads[i]}" stroke-width="4">
 <circle cx="158" r="8"/><path d="M166 0H253M333 0H410M445 0H525V${308-83*i-140}"/>
 <rect x="253" y="-13" width="80" height="26"/>
 <path d="M410 -18V18L445 0Z M445 -18V18 M429 -24l18 -18m-10 0h10v10M451 -20l16 -16m-10 0h10v10"/>
 <g stroke="none" fill="#e1fff6"><text x="158" y="-25">X1.${i+1}</text><text x="293" y="-25">R${i+1}</text><text x="428" y="36">HL${i+1}</text></g></g>`);
const iso=(y,content)=>`<g transform="translate(300 ${y}) matrix(.77 .32 -.67 .37 0 0) translate(-350 -222)">${content}</g>`;
const shell=repeat(15,i=>iso(355-i*3,'<rect x="129" y="40" width="443" height="365" rx="29" fill="#405477"/>'))+iso(310,base);
const top=repeat(5,i=>iso(174-i*3,'<rect x="129" y="40" width="443" height="365" rx="29" fill="#536381"/>'))+iso(159,cover);
const clips=[
 `${parts}<g class="diagram">${schematic}<path d="M525 306V352M501 352H549M510 362H540M519 372H531" stroke="#bae5e6" stroke-width="4"/></g>
 <g class="design">${board}</g>`,
 `<g class="dims" stroke="#f8c584" stroke-dasharray="6 6" stroke-width="2">
 <path d="M10 222L280 70 586 197 320 351ZM10 222V340M586 197V319M280 70V180M320 351V464"/>
 <path d="M17 183L280 35 581 160M17 170V196M581 147V173M280 22V48" stroke-dasharray="none"/></g>
 <g class="shell">${shell}</g>
 <g class="insert">${iso(233,board)}</g>
 <g class="roof">${top}</g>`
];
const cards=[demo,casing];
const steps=[0,0],timers=[null,null];
function render(i){
 const card=cards[i],n=steps[i];
 const labels=i?t(['Размеры','Установка','Сборка'],['Sizing','Mounting','Assembly']):t(['Схема','Размещение','Трассировка'],['Schematic','Placement','Routing']);
 const notes=i?t(['По габаритам платы определяю размеры корпуса и место для разъёма.','Совмещаю монтажные отверстия платы со стойками основания.','Закрываю корпус и фиксирую крышку четырьмя винтами.'],['Size the enclosure around the PCB and connector.','Align the mounting holes with the standoffs.','Fit the lid and secure it with four screws.']):
 t(['Определяю связи между разъёмом, резисторами и светодиодами.','Размещаю компоненты на плате и оставляю место под крепёж.','Провожу дорожки от контактов разъёма через резисторы к светодиодам.'],['Define connections between the connector, resistors and LEDs.','Place the components and leave room for fasteners.','Route traces from the connector through the resistors to the LEDs.']);
 card.dataset.step=n;
 card.querySelector('.roomTag').textContent=t('ИРЗ · Пример 0','IRZ · Example 0')+(i+1);
 card.querySelector('h3').textContent=i?t('Разработка корпуса','Enclosure design'):t('Трассировка платы','PCB routing');
 card.querySelectorAll('.scenes button').forEach((b,k)=>{b.textContent=labels[k];b.setAttribute('aria-pressed',k===n)});
 card.querySelector('.replay').textContent=timers[i]?t('Ⅱ Пауза','Ⅱ Pause'):n===2?t('↻ Повторить','↻ Replay'):t('▶ Запустить','▶ Play');
 card.querySelector('p').textContent=notes[n];
}
function stageAt(i,n,play=false){
 clearTimeout(timers[i]);timers[i]=null;
 steps[i]=n;
 if(play&&n<2)timers[i]=setTimeout(()=>stageAt(i,n+1,true),n===0?2150:2600);
 render(i);
}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const e of entries)if(e.intersectionRatio>=.38){
  observer.unobserve(e.target);if(!reduce.matches)stageAt(cards.indexOf(e.target),0,true);
 }
},{threshold:.38}):null;
cards.forEach((card,i)=>{
 card.innerHTML=`<div class="living"><svg viewBox="${i?'0 0 600 490':'88 30 524 378'}" class="assemblyView" aria-hidden="true">${clips[i]}</svg></div>
 <div class="remote"><div class="roomTag"></div><h3 id="${i?'housing-title':'bench-title'}"></h3>
 <div class="scenes">${repeat(3,()=>'<button type="button"></button>')}</div>
 <button class="replay" type="button"></button><p role="status"></p></div>`;
 card.querySelectorAll('.scenes button').forEach((b,k)=>b.onclick=()=>{observer?.unobserve(card);stageAt(i,k)});
 card.querySelector('.replay').onclick=()=>{observer?.unobserve(card);stageAt(i,steps[i]===2?0:steps[i],!timers[i])};
 observer?.observe(card);
});
function labels(){
 sign.textContent=t('Плата ↓','PCB ↓');caseLink.textContent=t('Корпус ↓','Enclosure ↓');
 mini.title=mini.lastElementChild.textContent=t('От схемы до сборки','Design to assembly');
 render(0);render(1);
}
mini.onclick=()=>{sign.click();cards.forEach((card,i)=>{observer?.unobserve(card);stageAt(i,0,true)})};
labels();$('#lang').addEventListener('click',labels);

})();

// Plan view with all sound paths and individual speaker cues.
// Optional audio is a stereo cue, not a discrete multichannel output.
(()=>{
'use strict';
const cinema=document.createElement('section');
cinema.id='cinema';cinema.className='apartment theater';
cinema.setAttribute('aria-labelledby','hi-tech-house-name cinema-title');
$('#hi-tech-house').append(cinema);
const link=document.createElement('a');
link.href='#cinema';link.className='tryHome';
$('#hi-tech-house .tryHome').after(link);
const positions={
 L:[149,53,-.85,'Левая фронтальная','Front left'],
 C:[220,53,0,'Центральная','Center'],
 R:[291,53,.85,'Правая фронтальная','Front right'],
 SW:[68,55,0,'Сабвуфер','Subwoofer'],
 SL:[58,171,-1,'Левая боковая','Left surround'],
 SR:[382,171,1,'Правая боковая','Right surround'],
 BL:[146,251,-.7,'Левая тыловая','Back left'],
 BR:[294,251,.7,'Правая тыловая','Back right'],
 SW2:[372,55,0,'Второй сабвуфер','Second subwoofer'],
 TL:[134,158,-.62,'Левая потолочная','Top left'],TR:[306,158,.62,'Правая потолочная','Top right'],
 TFL:[136,111,-.62,'Левая потолочная спереди','Top front left'],TFR:[304,111,.62,'Правая потолочная спереди','Top front right'],
 TBL:[136,198,-.62,'Левая потолочная сзади','Top back left'],TBR:[304,198,.62,'Правая потолочная сзади','Top back right']
};
const layouts=[['L','R','SW'],['L','C','R','SR','SL','SW'],['L','C','R','SR','BR','BL','SL','SW']];
layouts.push([...layouts[1],'TL','TR'],[...layouts[2],'TFL','TFR','TBL','TBR']);
const names=['2.1','5.1','7.1','5.1.2','7.1.4'];
const channels=Object.keys(positions);
cinema.innerHTML=`
<div class="living">
<div class="floorPlan">
<svg viewBox="0 0 440 286" aria-hidden="true">
<defs>
 <linearGradient id="seatTrim" x2="0" y2="1"><stop stop-color="#b79bff"/><stop offset="1" stop-color="#6240c9"/></linearGradient>
 <linearGradient id="projector" x2="0" y2="1"><stop stop-color="#cc92ff" stop-opacity=".46"/><stop offset="1" stop-color="#835bf6" stop-opacity="0"/></linearGradient>
 <linearGradient id="screenEdge"><stop stop-color="#8458ff"/><stop offset=".5" stop-color="#ffe4fd"/><stop offset="1" stop-color="#8458ff"/></linearGradient>
</defs>
<rect x="17" y="6" width="406" height="273" rx="19" fill="#141931" stroke="#514672" stroke-width="3"/>
<rect x="26" y="15" width="388" height="255" rx="14" fill="#222344" stroke="#423969"/>
<path d="M92 21H348L398 166H42Z" fill="url(#projector)"/>
<path d="M91 18Q220 29 349 18" stroke="url(#screenEdge)" stroke-width="8" stroke-linecap="round"/>
<g fill="#4a4774">${[20,412].map(x=>[55,105,155,205].map(y=>`<rect x="${x}" y="${y}" width="8" height="33" rx="4"/>`).join('')).join('')}</g>
<ellipse cx="220" cy="168" rx="122" ry="81" stroke="#66628a" stroke-dasharray="4 6"/>
<g class="soundRays"></g>
<g transform="translate(220 164)">
 <rect x="-42" y="-25" width="84" height="69" rx="20" fill="#0b1027"/>
 <rect x="-32" y="-28" width="64" height="58" rx="14" fill="#7956d4" stroke="#bca7ff" stroke-width="2"/>
 <rect x="-43" y="-19" width="13" height="47" rx="6" fill="url(#seatTrim)"/>
 <rect x="30" y="-19" width="13" height="47" rx="6" fill="url(#seatTrim)"/>
 <path d="M-25 27V12Q-24 -2 0 -2Q24 -2 25 12V27" fill="#272455"/>
 <rect x="-37" y="21" width="74" height="17" rx="8" fill="url(#seatTrim)"/>
 <circle r="16" fill="#11162f" stroke="#f1deff" stroke-width="3"/>
 <path d="M-7 -23L0 -29 7 -23" stroke="#eddbff" stroke-width="3"/>
</g></svg>
${channels.map(id=>'<button type="button" class="speaker">'+id+'</button>').join('')}
</div></div>
<div class="remote"><div class="cinemaTag"><div class="roomTag"></div><button class="extraSub" type="button"></button></div><h3 id="cinema-title"></h3>
<div class="scenes">${names.map(name=>'<button type="button">'+name+'</button>').join('')}</div>
<p role="status"></p></div>`;
for(const card of document.querySelectorAll('.experience > .apartment')){
 card.querySelector('.scenes').before(card.querySelector('.living'));
}
const select=q=>cinema.querySelector(q);
const speakers=Array.from(cinema.querySelectorAll('.speaker')),buttons=Array.from(cinema.querySelectorAll('.scenes button'));
let layout=0,solo=null,audio,dual=false;
const sub=select('.extraSub');
sub.onclick=()=>{dual=!dual;solo=null;display()};
function display(){
 const active=dual?[...layouts[layout],'SW2']:layouts[layout];
 const bass=active.filter(id=>id.startsWith('SW'));
 sub.textContent=t('Сабвуферы · ','Subs · ')+bass.length;
 sub.setAttribute('aria-pressed',dual);
 sub.title=t('Переключить один или два сабвуфера','Switch between one and two subs');
 link.textContent=t('Кинотеатр ↓','Cinema ↓');
 select('.roomTag').textContent=layout>2?'Dolby Atmos · '+names[layout].replace('.1.',dual?'.2.':'.1.'):t('Hi-Tech House · Акустика','Hi-Tech House · Audio');
 select('h3').textContent=t('Домашний кинотеатр','Home cinema');
 buttons.forEach((b,i)=>{b.textContent=names[i].replace('.1',dual?'.2':'.1');b.setAttribute('aria-pressed',layout===i)});
 let rays='';
 speakers.forEach((b,i)=>{
  const id=channels[i];
  b.hidden=!active.includes(id);
  if(b.hidden)return;
  const [x,y,,ru,en]=positions[id],v=(layout===1||layout===3)&&['SL','SR'].includes(id)?224:y;
  b.style.left=(x/4.4)+'%';b.style.top=(v/2.86)+'%';
  b.classList.toggle('overhead',id.startsWith('T'));b.textContent=id==='SW'&&dual?'SW1':id;b.title=t(ru,en);b.setAttribute('aria-label',b.textContent+' · '+b.title);
  b.setAttribute('aria-pressed',solo===id);
  {
   const angle=Math.atan2(164-v,220-x)*180/Math.PI;
   rays+=`<g transform="translate(${x} ${v}) rotate(${angle})">
    <path d="M0 0H${Math.hypot(220-x,164-v)}" stroke="#bea7ff" stroke-width="2" stroke-dasharray="4 6"/>
    ${[33,46,59].map((r,j)=>`<path class="waveArc w${j}" d="M${r} -${r*.32}q${r*.21} ${r*.32} 0 ${r*.64}" stroke="#ffdf92" stroke-linecap="round" stroke-width="4"/>`).join('')}</g>`;
  }
 });
 select('.soundRays').innerHTML=rays;
 select('p').textContent=solo?solo+' · '+t(positions[solo][3],positions[solo][4]):
 (layout>2?t('Бирюзовым отмечены потолочные колонки. ','Teal speakers are overhead. '):'')+t('Нажми на колонку для короткой стереопробы.','Tap a speaker for a short stereo cue.');
}
buttons.forEach((b,i)=>b.onclick=()=>{layout=i;solo=null;display()});
speakers.forEach((b,i)=>b.onclick=async()=>{
 solo=channels[i];display();
 if(!solo)return;
 const id=solo;
 try{
  audio??=new AudioContext();await audio.resume();
  if(id!==solo)return;
  const time=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain(),pan=audio.createStereoPanner();
  pan.pan.value=positions[id][2];osc.frequency.value=id.startsWith('SW')?115:490;
  gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.065,time+.022);
  gain.gain.exponentialRampToValueAtTime(.0001,time+.35);
  osc.connect(gain).connect(pan).connect(audio.destination);osc.start(time);osc.stop(time+.37);
 }catch{select('p').textContent=t('Стереопроба недоступна.','Stereo cue unavailable.')}
});
$('#lang').addEventListener('click',display);
display();
})();

// Idle behavior stays inside the secret mode. Repair a real visible UI detail,
// then return to the play button without affecting the page layout.
(()=>{
 const bot=$('.helperBot'),mark=$('header .brand .bands');
 const face=document.createElement('i');face.setAttribute('aria-hidden','true');face.className='sleepFace';
 bot.append(face);
 const fx=document.createElement('div');fx.className='workBot';fx.hidden=true;fx.setAttribute('aria-hidden','true');
 fx.innerHTML='<img src="bot.svg" width="56" height="56" alt=""><b>⚒</b><i>✦</i>';
 document.body.append(fx);
 
 const paper=document.createElement('div');
 paper.className='botPaper';paper.setAttribute('aria-hidden','true');
 paper.innerHTML='<svg viewBox="0 0 64 36" fill="none" stroke="currentColor"><path d="M3 18H36M19 3V33M40 8H60M40 13H56M40 29H60M48 22H60"/><circle cx="19" cy="18" r="11"/><circle cx="19" cy="18" r="6"/><path stroke-width="3" d="M42 20V28M46 20V28"/></svg>';
 bot.append(paper);
 const battery=document.createElement('em');fx.append(battery);
 let sleepTimer,visit,flight,flash,busy=false,last=0,activity=0,near=0,previous=0,travel=0,rest=0,returnHome;
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||bot.hidden||reduce.matches||busy||bot.matches(':focus-visible,.flee')||e.buttons)return;
  const now=performance.now(),b=bot.getBoundingClientRect();
  if(now<rest||Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>115||now-previous>500){
   near=now;travel=0;
  }else{
   travel+=Math.hypot(e.movementX,e.movementY);
   if(now-near>1800&&travel>230&&allowed()){
    stop();rest=now+10500;
    const dx=b.left>innerWidth/2?-Math.min(245,b.left-14):Math.min(245,innerWidth-b.right-14);
    bot.style.setProperty('--escape',dx+'px');bot.classList.add('flee');
    returnHome=setTimeout(()=>bot.classList.remove('flee'),3400);
   }
  }
  previous=now;
 },{passive:true});

 function allowed(){return !bot.hidden&&!document.hidden&&!document.querySelector('dialog[open]')}
 function wake(){
  if(!allowed())return;
  const now=performance.now();
  if(last&&now-last<450&&!bot.classList.contains('asleep'))return;
  last=now;clearTimeout(sleepTimer);bot.classList.remove('asleep');
  sleepTimer=setTimeout(()=>{if(allowed())bot.classList.add('asleep')},30000);
 }
 function stop(){
  bot.classList.remove('reading');fx.classList.remove('charging');busy=false;flight?.cancel();flash?.cancel();fx.hidden=true;bot.classList.remove('onJob');
 }
 function schedule(){
  clearTimeout(visit);
  if(!bot.hidden&&!reduce.matches)visit=setTimeout(repair,16500+Math.random()*6000);
 }
 function repair(){
  schedule();
  if(!allowed()||reduce.matches||busy||bot.matches(':hover,:focus-visible,.flee')||bot.classList.contains('asleep')||performance.now()-last<900){if(allowed()&&!reduce.matches&&!bot.classList.contains('asleep')){clearTimeout(visit);visit=setTimeout(repair,3800)}return}
  const job=activity++%3;
  if(job===0){
   busy=true;bot.classList.add('reading');
   flight=paper.animate([{opacity:0,transform:'translateY(12px) scaleY(.1)'},{opacity:1,transform:'none',offset:.12},{opacity:1,transform:'none',offset:.88},{opacity:0,transform:'translateY(12px) scaleY(.1)'}],{duration:4200});
   flight.onfinish=stop;return;
  }
  const targets=[mark,...$$('.demoArt,.pin,.speaker,.up svg')].filter(el=>{
   if(!el||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')return false;
   const box=el.getBoundingClientRect();
   return box.width>0&&box.left>4&&box.right<innerWidth-75&&box.top>=(el===mark?0:header.offsetHeight)&&box.bottom<innerHeight-100;
  });
  if(!targets.length)return;
  const target=job===1&&targets.includes(mark)?mark:targets[Math.floor(Math.random()*targets.length)],dest=target.getBoundingClientRect(),src=bot.querySelector('img').getBoundingClientRect();
  const at=(x,y)=>'translate('+x+'px,'+y+'px)';
  const home=at(src.left,src.top),work=at(dest.right+4,dest.top+dest.height/2-23);
  fx.classList.toggle('charging',job===1);busy=true;fx.hidden=false;bot.classList.add('onJob');
  flight=fx.animate([{transform:home},{transform:work,offset:.29},{transform:work,offset:.71},{transform:home}],
    {duration:3200,easing:'ease-in-out'});
  flash=target.animate([{filter:'brightness(1)'},{filter:'brightness(1.7) drop-shadow(0 0 7px #65edff)'},{filter:'brightness(1)'}],
    {duration:420,delay:1040,iterations:3});
  flight.onfinish=stop;
 }
 for(const evt of ['pointermove','pointerdown','keydown','scroll','touchstart'])document.addEventListener(evt,wake,{passive:true});
 for(const evt of ['resize','scroll','pointerdown','keydown'])window.addEventListener(evt,()=>{if(busy)stop()},{passive:true});
 function reset(){
  stop();clearTimeout(returnHome);bot.classList.remove('flee');near=previous=travel=0;clearTimeout(sleepTimer);clearTimeout(visit);last=0;bot.classList.remove('asleep');
  if(allowed()){wake();schedule()}else if(bot.hidden)activity=0
 }
 document.addEventListener('super-mode',reset);
 document.addEventListener('visibilitychange',reset);
 reduce.addEventListener('change',reset);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',reset));
})();

// Sheet dimensions and collectible component symbols.
(()=>{
 const items=[
 ['.intro','Шестерня','Gear',26,'<path d="M10 2h4v3l2 1 3-2 2 3-2 3 3 1v3l-3 1 2 3-3 3-3-2-1 3h-4l-1-3-3 2-3-3 2-3-3-1v-4l3-1-2-3 3-2 3 2z"/><circle cx="12" cy="12" r="3"/>'],
 ['#projects','Микросхема','Chip',72,'<path d="M5 5h14v14H5zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>'],
 ['#skills .block','Резистор','Resistor',19,'<path d="M1 12h4m14 0h4M5 8h14v8H5zM8 8v8m4-8v8m4-8v8"/>'],
 ['#about','Подшипник','Bearing',67,'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path stroke-width="3" d="M12 4v2m0 12v2M4 12h2m12 0h2"/>']
 ];
 const stamp=document.createElement('div'),count=document.createElement('output');
 stamp.className='wrap cadStamp';count.className='partCount';
 $('footer').before(stamp);$('.helperBot').append(count);
 const key='gv.parts.v1';
 let mask=0;
 try{mask=Number(localStorage.getItem(key))&15}catch{}
 const rows=items.map(([selector,ru,en,pos,path],i)=>{
  const parent=$(selector),row=document.createElement('div');
  row.className='cadRule';
  row.innerHTML='<span>0'+(i+1)+'</span><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg></button><b></b>';
  parent.append(row);
  const btn=row.querySelector('button');
  btn.style.left=pos+'%';
  new ResizeObserver(()=>row.querySelector('b').textContent=row.offsetWidth+' px').observe(row);
  btn.onclick=()=>{
   mask|=1<<i;
   try{localStorage.setItem(key,String(mask))}catch{}
   update();
   if(!reduce.matches)count.animate([{scale:1},{scale:1.35},{scale:1}],{duration:480});
  };
  return btn;
 });
 function update(){
  let n=0;
  rows.forEach((b,i)=>{
   const found=!!(mask&(1<<i));if(found)n++;
   b.title=t(items[i][1],items[i][2])+(found?' ✓':'');
   b.setAttribute('aria-label',b.title);b.disabled=found;
  });
  const status=n===4?t('Комплект собран','Set complete'):t('Детали','Parts');
  count.textContent=(n===4?'✓ ':'⚙ ')+n+'/4';count.title=status;
  stamp.innerHTML='<b>GV • 01</b><span>'+t('Георгий Васильев','Georgy Vasiliev')+'</span><span>'+status+' '+n+'/4</span><span>1:1</span>';
 }
 $('#lang').addEventListener('click',update);update();
 const xy=document.createElement('div');xy.className='cadXY';xy.setAttribute('aria-hidden','true');document.body.append(xy);
 document.addEventListener('pointermove',e=>{
  if(!exitDraft.hidden&&e.pointerType==='mouse')xy.textContent='X '+e.clientX.toFixed(0)+'   Y '+e.clientY.toFixed(0);
 },{passive:true});
})();
