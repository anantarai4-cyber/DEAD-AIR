(()=>{
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const $=id=>document.getElementById(id);
let W=960,H=540,low=document.createElement('canvas'),g=low.getContext('2d'),zbuf=[],running=false,paused=false,ended=false;
const TILE=64,FOV=Math.PI/3,TAU=Math.PI*2;
let particles=[];let map=[],player={x:2.5,y:5.5,a:-Math.PI/2,hp:100,battery:100,stamina:100,crouch:false},keys={},sprites=[],items=[],enemy=null,flags={},objective='',worldTime=0,elapsed=0,last=0,flash=true,noise=0,stepTimer=0,shake=0,damage=0,chapter=0,dialogueTimer=0,subtitleTimer=0,interactTarget=null,doorOpen=false,gameOverTimer=0,audio=null;
const maps=[
["####################","#..................#","#..####............#","#..#..#............#","#..#..#.....####...#","#..#..#.....#..#...#","#..#..#.....#..#...#","#..####.....#..#...#","#............#..#..#","#....####....#..#..#","#....#..#....####..#","#....#..#..........#","#....####..........#","#..................#","####################"],
["####################","#..................#","#..#####...........#","#..#...#...........#","#..#...#...#####...#","#..#####...#...#...#","#..........#...#...#","#..####....#...#...#","#..#..#....#####...#","#..#..#............#","#..####....####....#","#...........#.#....#","#...........#.#....#","#...........###....#","####################"],
["####################","#..................#","#.######...........#","#.#....#...######..#","#.#....#...#....#..#","#.######...#....#..#","#..........#....#..#","#..#####...######..#","#..#...#............#","#..#...#...####.....#","#..#####...#..#.....#","#..........#..#.....#","#..........####.....#","#..................#","####################"]
];
const walls={1:'#303a39',2:'#242c2d',3:'#3c3732',4:'#292a2b'};
function resize(){const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);W=canvas.width;H=canvas.height;low.width=Math.max(400,Math.floor(W/2));low.height=Math.max(225,Math.floor(H/2));g=low.getContext('2d',{alpha:false})}
addEventListener('resize',resize);resize();
function audioStart(){try{audio=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
function tone(f=90,d=.12,type='sine',vol=.04){if(!audio)return;const o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function noiseSound(d=.2,vol=.035){if(!audio)return;let n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*d,audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,2);n.buffer=b;let v=audio.createGain();v.gain.value=vol;n.connect(v);v.connect(audio.destination);n.start()}
function say(text,d=3){$('subtitle').textContent=text;subtitleTimer=d}
function note(text,d=3){$('message').textContent=text;dialogueTimer=d}
function setObjective(t){objective=t;$('objective').textContent=t}
function makeWorld(level=0){
 map=maps[level].map(r=>r.split(''));sprites=[];items=[];flags={fuse:false,key:false,power:false,phone:false,escaped:false};doorOpen=false;enemy=null;
 const add=(x,y,type,name,extra={})=>items.push({x,y,type,name,used:false,...extra});
 if(level===0){
  add(4.5,10.5,'fuse','Spare fuse');add(15.5,3.5,'phone','Desk telephone');add(10.5,8.5,'switch','Generator switch');add(2.5,12.5,'exit','Rear exit');add(8.5,8.5,'note','Water-stained note');
  sprites.push({x:10.5,y:4.5,type:'pump',scale:1.5});
  setObjective('Find a spare fuse in the back storage room.');
 }else if(level===1){
  add(9.5,2.5,'key','Storage key');add(17.5,11.5,'phone','Wall telephone');add(17.5,2.5,'exit','Street door');
  sprites.push({x:10.5,y:7.5,type:'shadow'});
  setObjective('Search the silent district for the house key.');
 }else{
  add(17.5,2.5,'exit','Tunnel exit');add(4.5,11.5,'note','Project Echo file');
  sprites.push({x:10.5,y:7.5,type:'shadow'});
  setObjective('Reach the service tunnel exit.');
 }
 player.x=level===0?2.5:2.5;player.y=level===0?5.5:7.5;player.a=level===0?0:0;player.hp=100;player.battery=100;player.stamina=100;player.crouch=false;flash=true;
}
function wallAt(x,y){let mx=Math.floor(x),my=Math.floor(y);return !map[my]||map[my][mx]===undefined||map[my][mx]==='#'}
function solid(x,y,r=.2){return wallAt(x-r,y-r)||wallAt(x+r,y-r)||wallAt(x-r,y+r)||wallAt(x+r,y+r)}
function move(dx,dy){if(!solid(player.x+dx,player.y,.22))player.x+=dx;if(!solid(player.x,player.y+dy,.22))player.y+=dy}
function cast(angle){let sin=Math.sin(angle),cos=Math.cos(angle);let dist=0,hitX=0,hitY=0,side=0;for(let i=0;i<900;i++){dist+=.035;let x=player.x+cos*dist,y=player.y+sin*dist;if(wallAt(x,y)){hitX=x;hitY=y;side=(Math.abs(x-Math.floor(x)-.5)>Math.abs(y-Math.floor(y)-.5))?0:1;break}}return{dist,hitX,hitY,side,offset:side===0?hitY-Math.floor(hitY):hitX-Math.floor(hitX)}}
function canSee(x,y){let dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),steps=Math.ceil(d*12);for(let i=1;i<steps;i++){let t=i/steps;if(wallAt(player.x+dx*t,player.y+dy*t))return false}return Math.abs(angleDiff(a,player.a))<.75}
function angleDiff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
function projectSprite(s){let dx=s.x-player.x,dy=s.y-player.y,dist=Math.hypot(dx,dy),ang=angleDiff(Math.atan2(dy,dx),player.a);if(Math.abs(ang)>FOV*.8||dist<.15)return null;let sx=(.5+Math.tan(ang)/(2*Math.tan(FOV/2)))*low.width,scale=low.height/(dist*Math.cos(ang));return{x:sx,y:low.height/2,scale,dist}}
function drawSprite(s){
 let p=projectSprite(s);if(!p)return;let size=Math.min(low.height*1.3,p.scale*(s.scale||.85)),x=p.x,y=p.y;
 if(x<0||x>=low.width||p.dist>zbuf[Math.floor(x)])return;
 const isHuman=s.type==='shadow'||s.type==='enemy',hh=size*(isHuman?1.4:.75),ww=size*(isHuman?.42:.44);
 // Wet-floor planar reflection approximation: mirrored silhouette fades into the floor.
 if(isHuman&&y+hh*.5<low.height){g.save();g.globalAlpha=.13*Math.max(0,1-p.dist/10);g.translate(x,low.height*.99);g.scale(1,-.34);g.fillStyle='#8b9994';g.shadowColor='#8ca9a2';g.shadowBlur=12;g.beginPath();g.ellipse(0,-hh*.37,ww*.48,hh*.12,0,0,TAU);g.fill();g.fillRect(-ww*.35,-hh*.3,ww*.7,hh*.7);g.restore()}
 g.save();g.translate(x,low.height/2);
 if(isHuman){
  let pulse=.85+Math.sin(elapsed*4)*.08,bodyH=size*1.4*pulse,bodyW=size*.42;
  // Dark layered geometry, specular edge and red eye glints.
  g.shadowColor='#b8d5ca';g.shadowBlur=7;g.fillStyle='#050708';g.beginPath();g.ellipse(0,-bodyH*.37,bodyW*.48,bodyH*.12,0,0,TAU);g.fill();
  g.fillStyle='#101515';g.fillRect(-bodyW*.35,-bodyH*.3,bodyW*.7,bodyH*.7);
  g.beginPath();g.moveTo(-bodyW*.3,bodyH*.36);g.lineTo(-bodyW*.55,bodyH*.7);g.lineTo(-bodyW*.1,bodyH*.7);g.lineTo(0,bodyH*.35);g.lineTo(bodyW*.1,bodyH*.7);g.lineTo(bodyW*.55,bodyH*.7);g.lineTo(bodyW*.3,bodyH*.36);g.fill();
  // Rim lighting separates the figure from the fog.
  g.strokeStyle=s.type==='enemy'?'#a33b36':'#718d82';g.lineWidth=Math.max(1,size*.018);g.shadowColor=g.strokeStyle;g.shadowBlur=16;g.beginPath();g.ellipse(0,-bodyH*.37,bodyW*.49,bodyH*.125,0,Math.PI,TAU);g.stroke();g.beginPath();g.moveTo(-bodyW*.35,-bodyH*.28);g.lineTo(-bodyW*.35,bodyH*.28);g.moveTo(bodyW*.35,-bodyH*.28);g.lineTo(bodyW*.35,bodyH*.28);g.stroke();
  g.shadowBlur=8;g.fillStyle='#c13b31';g.fillRect(-bodyW*.17,-bodyH*.4,bodyW*.09,bodyH*.025);g.fillRect(bodyW*.08,-bodyH*.4,bodyW*.09,bodyH*.025);
 }else if(s.type==='pump'){
  // Multi-part gas pump with painted metal, glass display and hard highlights.
  g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#101616';g.fillRect(-size*.24,-size*.38,size*.48,size*.76);
  g.fillStyle='#762727';g.fillRect(-size*.22,-size*.36,size*.44,size*.1);
  g.fillStyle='#8f9e98';g.fillRect(-size*.15,-size*.2,size*.3,size*.13);
  g.fillStyle='#192525';g.fillRect(-size*.12,-size*.18,size*.24,size*.09);
  g.fillStyle='#c6d0c7';g.fillRect(-size*.1,-size*.17,size*.2,size*.012);
  g.strokeStyle='#8d9992';g.lineWidth=Math.max(1,size*.018);g.beginPath();g.moveTo(size*.22,-size*.2);g.quadraticCurveTo(size*.62,0,size*.25,size*.35);g.stroke();
  g.strokeStyle='#d1d9ce';g.beginPath();g.moveTo(-size*.2,-size*.34);g.lineTo(-size*.2,size*.32);g.stroke();
 }
 g.restore();
}
function render(){
 const w=low.width,h=low.height;
 let sky=g.createLinearGradient(0,0,0,h/2);sky.addColorStop(0,'#030609');sky.addColorStop(.7,'#101718');sky.addColorStop(1,'#202624');g.fillStyle=sky;g.fillRect(0,0,w,h/2);
 let floor=g.createLinearGradient(0,h/2,0,h);floor.addColorStop(0,'#303936');floor.addColorStop(.28,'#171e1d');floor.addColorStop(1,'#030505');g.fillStyle=floor;g.fillRect(0,h/2,w,h/2);
 // Wet concrete floor: perspective seams, puddle bands and broken specular streaks.
 for(let row=0;row<12;row++){let yy=h/2+Math.pow(row/12,1.7)*h/2;g.strokeStyle='rgba(140,160,150,'+(0.035+row*.003)+')';g.lineWidth=1;g.beginPath();g.moveTo(0,yy);g.lineTo(w,yy);g.stroke()}
 for(let x=0;x<w;x+=Math.max(14,w/36)){g.strokeStyle='rgba(125,145,136,.035)';g.beginPath();g.moveTo(w/2+(x-w/2)*.03,h/2);g.lineTo(x,h);g.stroke()}
 for(let x=0;x<w;x++){
  let a=player.a+(x/w-.5)*FOV,r=cast(a),d=Math.max(.01,r.dist*Math.cos(a-player.a));zbuf[x]=d;
  let wallH=Math.min(h*2,h/d*.78),top=(h-wallH)/2,tex=Math.floor(r.offset*8)%2;
  let base=tex?'#35403e':'#2b3432';if(d<3)base=r.side?'#41433d':'#4a4b43';
  // PBR-inspired material response: albedo, directional diffuse, roughness and a narrow wet specular glint.
  let lightDir=.48+.52*Math.max(0,Math.cos(a-player.a-.42)),diffuse=(r.side?.66:1)*lightDir;
  let roughness=.78,wet=1-roughness,spec=Math.pow(Math.max(0,Math.cos(a-player.a-.42)),22)*wet*.32;
  let shade=Math.max(.1,1-d/13)*diffuse;
  g.fillStyle=base;g.globalAlpha=shade;g.fillRect(x,top,1,wallH);g.globalAlpha=1;
  let band=Math.floor(r.offset*32)%32;
  if(band===0||band===31){g.fillStyle='#0b1110';g.fillRect(x,top,1,wallH)}
  // Surface variation: vertical water streaks, chipped plaster and concrete pores.
  let grain=(Math.sin(r.hitX*37+r.hitY*19)*.5+.5);
  if(grain>.76){g.fillStyle='rgba(5,9,8,.28)';g.fillRect(x,top+wallH*grain*.45,1,wallH*.16)}
  if((Math.floor(r.offset*120)+Math.floor(d*7))%37===0){g.fillStyle='rgba(160,171,157,.15)';g.fillRect(x,top+wallH*.2,1,wallH*.38)}
  if(spec>.015){g.fillStyle='rgba(190,210,198,'+spec+')';g.fillRect(x,top,1,wallH)}
  if(flash&&player.battery>0){let center=Math.abs(x/w-.5),beam=Math.max(0,1-center*2.4),fall=Math.max(.12,1-d/9);g.fillStyle='#dce8d8';g.globalAlpha=beam*.24*fall;g.fillRect(x,top,1,wallH);g.globalAlpha=1}
 }
 sprites.sort((a,b)=>Math.hypot(b.x-player.x,b.y-player.y)-Math.hypot(a.x-player.x,a.y-player.y)).forEach(drawSprite);
 // Volumetric flashlight cone and atmospheric shafts, layered behind the floating dust.
 if(flash&&player.battery>0){
  let cone=g.createRadialGradient(w/2,h*.48,2,w/2,h*.48,h*.72);cone.addColorStop(0,'rgba(190,214,195,.14)');cone.addColorStop(.3,'rgba(155,190,173,.065)');cone.addColorStop(1,'rgba(130,170,155,0)');g.fillStyle=cone;g.fillRect(0,0,w,h);
  g.save();g.globalCompositeOperation='screen';for(let k=0;k<5;k++){let xx=w/2+(k-2)*w*.105;g.fillStyle='rgba(160,190,174,.018)';g.beginPath();g.moveTo(w/2,h*.45);g.lineTo(xx-w*.055,h);g.lineTo(xx+w*.055,h);g.closePath();g.fill()}g.restore();
 }
 // Dust motes drifting through the light volume.
 for(const p of particles){let sx=p.x*w,sy=p.y*h;g.globalAlpha=Math.max(0,p.life)*.35;g.fillStyle=p.color;g.beginPath();g.arc(sx,sy,p.size,0,TAU);g.fill()}g.globalAlpha=1;
 let vg=g.createRadialGradient(w/2,h/2,10,w/2,h/2,h*.65);vg.addColorStop(0,flash&&player.battery>0?'#d7e1cf10':'#00000000');vg.addColorStop(1,'#000000bb');g.fillStyle=vg;g.fillRect(0,0,w,h);
 if(enemy){let dist=Math.hypot(enemy.x-player.x,enemy.y-player.y);if(dist<5){g.fillStyle='#5b0000';g.globalAlpha=(5-dist)/18;g.fillRect(0,0,w,h);g.globalAlpha=1}}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,W,H);
}
function burst(x,y,count=18,color='#d9c7a1'){for(let i=0;i<count;i++)particles.push({x:.5+(Math.random()-.5)*.12,y:.5+(Math.random()-.5)*.12,vx:(Math.random()-.5)*.55,vy:(Math.random()-.5)*.65,life:.5+Math.random()*.8,size:1+Math.random()*2,color})}
function updateParticles(dt){for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.18*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);if(particles.length>180)particles.splice(0,particles.length-180)}
function update(dt){
 elapsed+=dt;updateParticles(dt);worldTime+=dt;
 if(dialogueTimer>0){dialogueTimer-=dt;if(dialogueTimer<=0)$('message').textContent=''}
 if(subtitleTimer>0){subtitleTimer-=dt;if(subtitleTimer<=0)$('subtitle').textContent=''}
 if(!running||paused||ended)return;
 const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),strafe=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 let speed=keys.ShiftLeft&&player.stamina>0?2.8:1.65;if(keys.ShiftLeft&&forward){player.stamina=Math.max(0,player.stamina-dt*24);noise=.8}else player.stamina=Math.min(100,player.stamina+dt*13);
 if(keys.ControlLeft||keys.ControlRight)player.crouch=true;else player.crouch=false;
 if(forward||strafe){let len=Math.hypot(forward,strafe),f=forward/len*speed*dt,s=strafe/len*speed*dt;move(Math.cos(player.a)*f-Math.sin(player.a)*s,Math.sin(player.a)*f+Math.cos(player.a)*s);stepTimer-=dt;if(stepTimer<=0){tone(player.crouch?48:68,.045,'triangle',.012);stepTimer=player.crouch?.55:.36}}
 noise=Math.max(0,noise-dt*.55);
 if(flash&&player.battery>0)player.battery=Math.max(0,player.battery-dt*.48);
 if(enemy){
  let d=Math.hypot(player.x-enemy.x,player.y-enemy.y),sees=canSee(enemy.x,enemy.y)&&d<8&&!player.crouch;
  if(sees||noise>.4){enemy.alert=true;enemy.lastX=player.x;enemy.lastY=player.y}
  if(enemy.alert){let a=Math.atan2((enemy.lastY||player.y)-enemy.y,(enemy.lastX||player.x)-enemy.x);let sp=d<2?1.55:1.12;let nx=enemy.x+Math.cos(a)*sp*dt,ny=enemy.y+Math.sin(a)*sp*dt;if(!wallAt(nx,enemy.y))enemy.x=nx;if(!wallAt(enemy.x,ny))enemy.y=ny;if(d<.62){player.hp-=dt*35;damage=1;shake=.18;burst(.5,.52,26,'#a63b32');tone(38,.08,'sawtooth',.06);if(player.hp<=0){finish(false);return}}}
 }
 damage=Math.max(0,damage-dt*1.6);$('damage').style.opacity=damage*.7;
 $('battery').textContent=Math.ceil(player.battery)+'%';$('batterybar').style.width=player.battery+'%';
 $('status').textContent=player.hp<40?'INJURED':enemy?.alert?'SOMETHING IS CLOSE':'YOU ARE ALONE';
 $('clock').textContent='02:'+String(17+Math.floor(elapsed/60)).padStart(2,'0')+' AM';
 interactTarget=findTarget();$('prompt').textContent=interactTarget?'[ E ]  '+interactTarget.name.toUpperCase():'';
 $('prompt').style.display=interactTarget?'block':'none';
 if(player.hp<100&&player.hp>0)player.hp=Math.min(100,player.hp+dt*.8);
}
function findTarget(){let best=null,bd=1.7;for(let it of items){if(it.used)continue;let d=Math.hypot(it.x-player.x,it.y-player.y),a=Math.abs(angleDiff(Math.atan2(it.y-player.y,it.x-player.x),player.a));if(d<bd&&a<.75&&!lineBlocked(it.x,it.y)){best=it;bd=d}}return best}
function lineBlocked(x,y){let dx=x-player.x,dy=y-player.y,n=Math.ceil(Math.hypot(dx,dy)*10);for(let i=1;i<n;i++)if(wallAt(player.x+dx*i/n,player.y+dy*i/n))return true;return false}
function interact(){if(!interactTarget)return;let it=interactTarget;tone(420,.07,'sine',.03);
 if(it.type==='fuse'){burst(.5,.58,10,'#b8c2b3');flags.fuse=true;it.used=true;note('A spare fuse. Someone left in a hurry.');setObjective('Find the generator and restore the power.')}
 else if(it.type==='switch'){if(!flags.fuse){note('The fuse box is dead. It needs a replacement.');return}flags.power=true;burst(.5,.48,32,'#e3b56a');it.used=true;note('POWER RESTORED. The lights flicker awake.');say('...hello? Is anyone there?',3);sprites.push({x:13.5,y:6.5,type:'shadow'});setTimeout(()=>{if(running&&!ended){enemy={x:13.5,y:6.5,alert:false,lastX:player.x,lastY:player.y};note('A shape moves beyond the shelves.');setObjective('Find the telephone. Someone is trying to reach you.');tone(32,.7,'sawtooth',.1)}},1700)}
 else if(it.type==='phone'){if(!flags.power&&chapter===0){note('The line is dead. No power.');return}flags.phone=true;it.used=true;say('ETHAN... don’t let it hear you breathing.',4);note('LILY: "You came back. You should not have come back."');setObjective('Get out through the rear exit. Do not let it catch you.');if(!enemy)enemy={x:13.5,y:6.5,alert:true,lastX:player.x,lastY:player.y};else enemy.alert=true;noise=1}
 else if(it.type==='exit'){if(!flags.phone&&chapter===0){note('Not yet. The phone keeps ringing.');return}if(chapter===1&&!flags.key){note('The door is locked. Find the brass key.');return}it.used=true;if(chapter===0){chapter=1;note('BLACKRIDGE — THE SILENT DISTRICT');say('The voice came from somewhere in town.',4);makeWorld(1)}else if(chapter===1){chapter=2;note('SERVICE TUNNELS — PROJECT ECHO');makeWorld(2)}else finish(true)}
 else if(it.type==='key'){flags.key=true;it.used=true;note('A brass key. The tag reads 04.');setObjective('Find the telephone and follow the voice.')}
 else if(it.type==='note'){it.used=true;note('“PROJECT ECHO — VOICE RESPONSE TRIALS. DO NOT USE LIVE SUBJECT RECORDINGS.”');}
}
function finish(won){ended=true;running=false;$('hud').classList.add('hidden');$('ending').classList.remove('hidden');$('ending-title').textContent=won?'THE SIGNAL CONTINUES':'IT FOUND YOU';$('ending-copy').textContent=won?'You escaped the first night. But beneath Blackridge, the phones are still ringing. The truth is waiting in the dark.':'The last thing you hear is your sister calling your name. The line goes quiet.';tone(won?220:42,1,'sine',.08)}
function start(){particles=[];audioStart();if(audio?.state==='suspended')audio.resume();makeWorld(0);elapsed=0;chapter=0;running=true;paused=false;ended=false;$('menu').classList.add('hidden');$('ending').classList.add('hidden');$('pause').classList.add('hidden');$('hud').classList.remove('hidden');note('BLACKRIDGE, PENNSYLVANIA. 2:17 AM.');say('The storm knocked out the road lights. Find shelter.',4);canvas.requestPointerLock?.()}
$('start').onclick=start;$('again').onclick=start;$('resume').onclick=()=>{paused=false;running=true;$('pause').classList.add('hidden');canvas.requestPointerLock?.()};$('restart').onclick=start;
$('touch-interact').onclick=interact;
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&running&&!paused)interact();if(e.code==='KeyF'&&running&&!paused){flash=!flash;tone(flash?600:180,.05,'square',.025);if(player.battery<=0){flash=false;note('The flashlight battery is empty.')}}if(e.code==='Escape'&&running&&!ended){paused=!paused;$('pause').classList.toggle('hidden',!paused);if(paused){document.exitPointerLock?.()}else canvas.requestPointerLock?.()}});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&running&&!paused){player.a=(player.a+e.movementX*.0022+TAU)%TAU}});
canvas.addEventListener('click',()=>{if(running&&!paused&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.()});
let touchStart=null;canvas.addEventListener('touchstart',e=>{if(!running)return;touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});canvas.addEventListener('touchmove',e=>{if(!touchStart)return;let t=e.touches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;player.a+=dx*.006;keys.KeyW=dy<-10;keys.KeyS=dy>10;keys.KeyA=dx<-20;keys.KeyD=dx>20;touchStart={x:t.clientX,y:t.clientY}},{passive:true});canvas.addEventListener('touchend',()=>{touchStart=null;keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false});
let interactBtn=$('touch-interact');function loop(t){let dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);render();if(running&&interactTarget&&('ontouchstart'in window))interactBtn.classList.remove('hidden');else interactBtn.classList.add('hidden');requestAnimationFrame(loop)}requestAnimationFrame(loop);
})();