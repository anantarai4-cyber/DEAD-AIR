(()=>{
'use strict';
const canvas=document.getElementById('game'),gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});
const $=id=>document.getElementById(id);
if(!gl){$('message').textContent='WebGL is unavailable in this browser. Enable hardware acceleration and reload.';return;}
const vs=`
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute float aKind;
uniform mat4 uVP; uniform vec3 uCamera;
varying vec3 vWorld; varying vec3 vNormal; varying vec3 vColor; varying float vKind; varying float vDistance;
void main(){vWorld=aPos;vNormal=normalize(aNormal);vColor=aColor;vKind=aKind;vDistance=length(aPos-uCamera);gl_Position=uVP*vec4(aPos,1.0);}`;
const fs=`
precision mediump float;
uniform vec3 uCamera; uniform float uTime; uniform vec3 uLamp[4];
varying vec3 vWorld; varying vec3 vNormal; varying vec3 vColor; varying float vKind; varying float vDistance;
void main(){
 vec3 N=normalize(vNormal),V=normalize(uCamera-vWorld),L=normalize(vec3(-.35,.82,-.42));
 float diffuse=max(dot(N,L),0.0); float light=.23+diffuse*.62;
 for(int i=0;i<4;i++){vec3 d=uLamp[i]-vWorld;float dist=length(d);float att=1.0/(1.0+.055*dist+.012*dist*dist);light+=max(dot(N,normalize(d)),0.0)*att*.85;}
 vec3 col=vColor*light;
 if(vKind>.5){float ripple=sin(vWorld.x*2.7+uTime*1.7)*sin(vWorld.z*3.1-uTime*1.25);float spec=pow(max(dot(reflect(-normalize(uLamp[0]-vWorld),N),V),0.0),22.0);col+=vec3(.13,.19,.22)*(0.25+0.2*ripple)+vec3(.2,.28,.3)*spec*.42;}
 if(vKind>1.5){float pulse=.78+.22*sin(uTime*5.0+vWorld.x*3.0+vWorld.y);col+=vColor*pulse*1.25;}
 float fog=clamp((vDistance-34.0)/105.0,0.0,.82);vec3 fogCol=vec3(.035,.055,.068);col=mix(col,fogCol,fog);
 gl_FragColor=vec4(col,1.0);
}`;
function shader(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const loc={pos:gl.getAttribLocation(prog,'aPos'),normal:gl.getAttribLocation(prog,'aNormal'),color:gl.getAttribLocation(prog,'aColor'),kind:gl.getAttribLocation(prog,'aKind'),vp:gl.getUniformLocation(prog,'uVP'),cam:gl.getUniformLocation(prog,'uCamera'),time:gl.getUniformLocation(prog,'uTime'),lamp:gl.getUniformLocation(prog,'uLamp[0]')};
const verts=[];
function tri(a,b,c,n,col,k=0){for(const p of [a,b,c])verts.push(...p,...n,...col,k)}
function quad(a,b,c,d,n,col,k=0){tri(a,b,c,n,col,k);tri(a,c,d,n,col,k)}
function cube(x,y,z,w,h,d,col,k=0){
 const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
 quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col,k);
 quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col,k);
 quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col,k);
 quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col,k);
 quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],col,k);
 quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],col,k);
}
function plane(x0,z0,x1,z1,y,col,k=0){quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],[0,1,0],col,k)}
// Rain-dark asphalt and broad sidewalks.
plane(-90,-150,90,80,.015,[.055,.075,.085],1);
plane(-24,-150,-7,80,.035,[.16,.17,.16]);plane(7,-150,24,80,.035,[.16,.17,.16]);
for(let z=-145;z<75;z+=9){plane(-6.9,z,6.9,z+3,.023,[.075,.095,.105],1)}
// Tall urban blocks, varied heights, lit windows, rooftop machinery.
let seed=83;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let side of [-1,1])for(let z=-140;z<65;z+=18){
 const x=side*(17+rnd()*5),w=13+rnd()*7,d=14+rnd()*5,h=15+rnd()*34;
 cube(x,h/2,z,w,h,d,[.105+rnd()*.045,.13+rnd()*.04,.15+rnd()*.05]);
 cube(x,h+0.45,z,w+.5,.8,d+.5,[.055,.07,.08]);
 // Recessed, individually glowing window panels on street-facing facade.
 const face=x-side*(w/2+.035);
 for(let yy=3;yy<h-2;yy+=3.4)for(let xx=-w/2+1.5;xx<w/2-1;xx+=2.7){
  const on=rnd()>.37;const c=on?(rnd()>.52?[.72,.49,.23]:[.3,.52,.62]):[.025,.045,.055];
  cube(face,yy,z+xx, .10,1.65,1.18,c,2);
 }
 // fire escapes, roof vents and signage blocks
 for(let yy=4;yy<h-2;yy+=7)cube(x-side*(w/2+.18),yy,z, .32,.13,d*.62,[.23,.25,.25]);
 cube(x,h+.9,z,w*.28,.8,d*.24,[.12,.14,.15]);
}
// Side streets, parked cars and rooftop silhouettes.
for(let z=-125;z<55;z+=24){for(let side of [-1,1]){const x=side*(9.5+rnd()*2);cube(x,.72,z,2.2,1.15,4.5,[.075,.105,.12]);cube(x,.5,z-2.27,1.65,.28,.12,[.62,.15,.09],2);cube(x,.5,z+2.27,1.65,.28,.12,[.7,.62,.34],2);}}
function pole(x,z){cube(x,4.3,z,.16,8.6,.16,[.12,.14,.15]);cube(x,8.55,z-.65,.14,.14,1.3,[.16,.17,.16]);cube(x,8.45,z-1.15,.38,.18,.45,[.9,.67,.34],2);cube(x,8.3,z-1.15,.8,.08,.8,[.62,.42,.2],2)}
for(let z=-130;z<65;z+=22){pole(-7.7,z);pole(7.7,z-9)}
// A rain-streaked payphone booth stands beside the empty road.
cube(4.45,1.55,-28,.18,3.1,.18,[.48,.075,.055]);
cube(5.35,1.55,-28,.18,3.1,.18,[.48,.075,.055]);
cube(4.9,3.05,-28,.95,.16,.18,[.58,.09,.06]);
cube(4.9,.12,-28,.95,.2,.18,[.38,.055,.045]);
cube(4.9,1.55,-28,.78,2.7,.045,[.035,.085,.095]);
cube(4.9,1.55,-28.12,.22,.42,.08,[.72,.58,.31],2);
// Street markings and manhole covers.
for(let z=-140;z<70;z+=13){plane(-.13,z, .13,z+5,.028,[.34,.35,.31]);}
for(let z=-135;z<65;z+=27){cube(0,.06,z,1.1,.05,1.1,[.15,.18,.19],1)}
const data=new Float32Array(verts),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const stride=10*4;
for(const [a,size,off] of [[loc.pos,3,0],[loc.normal,3,3],[loc.color,3,6],[loc.kind,1,9]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,stride,off*4)}
const rainCount=1250,rain=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rain[i*3]=(rnd()-.5)*42;rain[i*3+1]=rnd()*24;rain[i*3+2]=-rnd()*90}
const rainVs=`attribute vec3 p;uniform mat4 vp;uniform float t;varying float alpha;void main(){vec3 q=p;q.y=mod(q.y-t*19.0+24.0,24.0);q.z+=mod(t*5.0+q.x*1.7,90.0);gl_Position=vp*vec4(q,1.0);gl_PointSize=1.5;alpha=.3;}`;
const rainFs=`precision mediump float;varying float alpha;void main(){gl_FragColor=vec4(.55,.68,.76,alpha);}`;
function mk(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);return s}
const rp=gl.createProgram();gl.attachShader(rp,mk(gl.VERTEX_SHADER,rainVs));gl.attachShader(rp,mk(gl.FRAGMENT_SHADER,rainFs));gl.linkProgram(rp);const rainLoc={p:gl.getAttribLocation(rp,'p'),vp:gl.getUniformLocation(rp,'vp'),t:gl.getUniformLocation(rp,'t')};const rb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.bufferData(gl.ARRAY_BUFFER,rain,gl.STATIC_DRAW);
function matMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function perspective(fov,aspect,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/aspect;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function view(pos,yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),fx=sy*cp,fy=sp,fz=-cy*cp,rx=cy,rz=sy,ux=-sy*sp,uy=cp,uz=cy*sp;return new Float32Array([rx,ux,-fx,0,0,uy,-fy,0,rz,uz,-fz,0,-(rx*pos[0]+rz*pos[2]),-(ux*pos[0]+uy*pos[1]+uz*pos[2]),fx*pos[0]+fy*pos[1]+fz*pos[2],1])}
let px=0,py=1.72,pz=8,yaw=0,pitch=0,active=false,paused=false,last=0,time=0,keys={},health=100,interacted=false,audio=null,rainGain=null;
function resize(){const d=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);gl.viewport(0,0,canvas.width,canvas.height)}
addEventListener('resize',resize);resize();
function startAudio(){try{if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const n=audio.createBufferSource();n.buffer=b;n.loop=true;const hp=audio.createBiquadFilter();hp.type='highpass';hp.frequency.value=500;const lp=audio.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6500;rainGain=audio.createGain();rainGain.gain.value=.16;n.connect(hp);hp.connect(lp);lp.connect(rainGain);rainGain.connect(audio.destination);n.start();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=43;g.gain.value=.025;o.connect(g);g.connect(audio.destination);o.start();}audio.resume()}catch(e){}}
function thunder(){if(!audio)return;const n=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*2.5,audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){const env=Math.exp(-i/audio.sampleRate*.9);a[i]=(Math.random()*2-1)*env*(.5+.5*Math.sin(i/audio.sampleRate*7))}n.buffer=b;const lp=audio.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;const g=audio.createGain();g.gain.value=.32;n.connect(lp);lp.connect(g);g.connect(audio.destination);n.start()}
function begin(){startAudio();if(('ontouchstart'in window)||navigator.maxTouchPoints>0){$('mobile-controls').classList.remove('hidden');$('touch-interact').classList.remove('hidden')}active=true;paused=false;px=0;pz=8;py=1.72;yaw=0;pitch=0;health=100;$('menu').classList.add('hidden');$('ending').classList.add('hidden');$('pause').classList.add('hidden');$('hud').classList.remove('hidden');$('chapter').textContent='01 / 09 • THE LAST CALL';$('objective').textContent='Explore the rain-soaked streets. Find the telephone booth.';$('message').textContent='BLACKRIDGE — 02:17 AM. THE CITY IS EMPTY.';setTimeout(()=>$('message').textContent='',4500);canvas.requestPointerLock?.()}
$('start').onclick=begin;$('again').onclick=begin;$('resume').onclick=()=>{paused=false;active=true;$('pause').classList.add('hidden');canvas.requestPointerLock?.()};$('restart').onclick=begin;
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&active){paused=!paused;$('pause').classList.toggle('hidden',!paused);if(paused)document.exitPointerLock?.()}if(e.code==='KeyE'&&active&&!paused){interacted=true;$('message').textContent='THE PAYPHONE RINGS. A FAMILIAR VOICE WHISPERS: ETHAN...';setTimeout(()=>$('message').textContent='',5000);if(audio){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=430;g.gain.value=.08;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.8)}}});
document.addEventListener('keyup',e=>keys[e.code]=false);document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&active&&!paused){yaw+=e.movementX*.0022;pitch=Math.max(-1.1,Math.min(1.1,pitch-e.movementY*.0018))}});
canvas.addEventListener('click',()=>{if(active&&!paused&&!('ontouchstart'in window))canvas.requestPointerLock?.()});
let joy={x:0,y:0},lookId=null,lastX=0;const pad=$('move-pad'),knob=$('move-knob');
if(pad){pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);const r=pad.getBoundingClientRect();joy.x=(e.clientX-r.left-r.width/2)/(r.width*.34);joy.y=(e.clientY-r.top-r.height/2)/(r.height*.34);});pad.addEventListener('pointermove',e=>{if(!pad.hasPointerCapture(e.pointerId))return;const r=pad.getBoundingClientRect();joy.x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.34)));joy.y=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height*.34)));knob.style.left=(50+joy.x*34)+'%';knob.style.top=(50+joy.y*34)+'%'});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,()=>{joy={x:0,y:0};knob.style.left='50%';knob.style.top='50%'})}
canvas.addEventListener('pointerdown',e=>{if(('ontouchstart'in window)&&active&&e.clientX>innerWidth*.42){lookId=e.pointerId;lastX=e.clientX}});canvas.addEventListener('pointermove',e=>{if(e.pointerId===lookId){yaw+=(e.clientX-lastX)*.008;lastX=e.clientX}});canvas.addEventListener('pointerup',()=>lookId=null);
$('touch-interact')?.addEventListener('click',()=>{if(active&&!paused){interacted=true;$('message').textContent='THE PAYPHONE RINGS. ETHAN...';setTimeout(()=>$('message').textContent='',4000)}});
const lamps=[[-7.7,8.5,-130],[7.7,8.5,-119],[-7.7,8.5,-86],[7.7,8.5,-75]];
function frame(now){const dt=Math.min(.04,(now-last)/1000||0);last=now;time+=dt;if(active&&!paused){const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,run=keys.ShiftLeft||keys.ShiftRight,spd=run?9:5.2,dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*spd*dt,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*spd*dt;px=Math.max(-5.5,Math.min(5.5,px+dx));pz+=dz;py=1.72+(f||s?Math.sin(time*10)*.035:0);$('clock').textContent='02:'+String(17+Math.floor(time/60)).padStart(2,'0')+' AM';$('status').textContent='YOU ARE ALONE';}
 const P=perspective(1.12,canvas.width/canvas.height,.08,260),V=view([px,py,pz],yaw,pitch),VP=matMul(P,V);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.025,.04,.05,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(prog);gl.uniformMatrix4fv(loc.vp,false,VP);gl.uniform3f(loc.cam,px,py,pz);gl.uniform1f(loc.time,time);gl.uniform3fv(loc.lamp,new Float32Array(lamps.flat()));gl.drawArrays(gl.TRIANGLES,0,data.length/10);
 gl.useProgram(rp);gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.enableVertexAttribArray(rainLoc.p);gl.vertexAttribPointer(rainLoc.p,3,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(rainLoc.vp,false,VP);gl.uniform1f(rainLoc.t,time);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,rainCount);gl.depthMask(true);gl.disable(gl.BLEND);
 // distant thunder is occasional and only after the player starts the game/audio
 if(active&&Math.floor(time/34)!==Math.floor((time-dt)/34)&&Math.random()>.45)thunder();
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();