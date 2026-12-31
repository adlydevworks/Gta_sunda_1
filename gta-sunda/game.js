const $=i=>document.getElementById(i),T=THREE,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,innerWidth/innerHeight,.2,700),ren=new T.WebGLRenderer({antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,1));ren.setSize(innerWidth,innerHeight);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;document.body.prepend(ren.domElement);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)};
scene.fog=new T.Fog(0,60,230);scene.background=new T.Color();
const hemi=new T.HemisphereLight(0xdcefff,0x4d5a3a,.7),sun=new T.DirectionalLight(0xffe8c4,.9);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,far:200});sun.shadow.bias=-.001;
scene.add(hemi,sun,sun.target);

// Tekstur dan bentuk
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
const noise=(base,a,b,r)=>tex(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<3500;i++){g.fillStyle=Math.random()<.5?a:b;g.fillRect(R(0,256),R(0,256),2,2)}},r,r);
const M={},mat=c=>c.isMaterial?c:M[c]||(M[c]=new T.MeshLambertMaterial({color:c}));
function mesh(g,c,x,y,z,p=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const G={},geo=(k,f)=>G[k]||(G[k]=f());
const box=(w,h,d,c,x,y,z,p)=>mesh(geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,p);
const cyl=(a,b,h,c,x,y,z,p,n=8)=>mesh(geo('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z,p);
const ball=(r,c,x,y,z,p,sy=1)=>{const m=mesh(geo('s',()=>new T.SphereGeometry(1,10,7)),c,x,y,z,p);m.scale.set(r,r*sy,r);return m};
function prism(pts,depth,c,x,y,z,p){const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(q=>q.length>2?s.quadraticCurveTo(...q):s.lineTo(...q));const g=new T.ExtrudeGeometry(s,{depth,bevelThickness:.18,bevelSize:.16,bevelSegments:3});g.translate(0,0,-depth/2);return mesh(g,c,x,y,z,p)}
const solids=[],solid=(x,z,w,d,h=99)=>solids.push([x,z,w/2,d/2,h]);
const LM={},papan=[];function label(t,x,y,z){const s=new T.Sprite(LM[t]||(LM[t]=new T.SpriteMaterial({map:tex(512,96,g=>{g.fillStyle='#10251edd';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(t,256,64,490)})})));s.position.set(x,y,z);s.scale.set(11,2,1);scene.add(s);papan.push(s)}

// Jalan, gunung, pohon
mesh(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({map:noise('#58744a','#4b6640','#678254',60)}),0,-.06,0).rotation.x=-Math.PI/2;
mesh(new T.PlaneGeometry(362,362),new T.MeshStandardMaterial({map:noise('#3d4045','#33363a','#4a4d52',20),roughness:.95}),0,0,0).rotation.x=-Math.PI/2;
for(let c=-175;c<=175;c+=50)for(let t=-168;t<=168;t+=8){if(Math.abs((t+200)%50-25)<9)continue;box(3,.02,.22,0xe8e4d8,t,.02,c);box(.22,.02,3,0xe8e4d8,c,.02,t)}
for(let i=0;i<14;i++){const a=i/14*6.28,h=R(45,80);cyl(i==11?35:2,R(100,140),h,new T.MeshLambertMaterial({color:pick([0x7fa0a8,0x8aaab0]),fog:false}),Math.cos(a)*400,h/2-4,Math.sin(a)*400,scene,28).castShadow=false}
function tree(x,z){cyl(.18,.3,3,0x6b4a30,x,1.5,z);for(let i=0;i<4;i++)ball(R(1,1.6),pick([0x2f6b34,0x3d7f3a,0x4f8f3f]),x+R(-.9,.9),R(3.2,4.6),z+R(-.9,.9),scene,.8);solid(x,z,.6,.6,3)}

// Bangunan
const lit=[];
const FM={};function facade(col,w,h){const key=col+w+h;if(FM[key])return FM[key];const draw=(g,bg,win)=>{g.fillStyle=bg;g.fillRect(0,0,64,64);g.fillStyle=win;g.fillRect(14,14,36,38);g.fillStyle=bg;g.fillRect(31,14,2,38)};const rx=Math.round(w/3),ry=Math.round(h/3),m=new T.MeshStandardMaterial({map:tex(64,64,g=>draw(g,col,'#41637a'),rx,ry),emissiveMap:tex(64,64,g=>draw(g,'#000','#ffd58a'),rx,ry),emissive:0,roughness:.6});lit.push(m);return FM[key]=m}
function house(x,z,f){const c=pick([0xf0e2c4,0xbfd8cc,0xe9b9a4,0xc4d3ea,0xf4f1e8]);box(8,3.6,7,c,x,1.8,z);const r=prism([[-4.6,0],[0,2.6],[4.6,0]],7.4,pick([0xa8462f,0x8e3b2a,0x6d4c41]),x,3.6,z);box(1.4,2.3,.15,0x5a3a26,x,1.15,z+f*3.55);for(const d of[-2.5,2.5])box(1.6,1.3,.15,0x41637a,x+d,2,z+f*3.55);solid(x,z,8,7)}
function roof(w,h,x,y,z){const m=mesh(geo('r',()=>new T.ConeGeometry(.707,1,4,1,false,Math.PI/4)),0x7a3b2c,x,y+h/2,z);m.scale.set(w,h,w*.7)}
function gedungSate(x,z){const c=0xf3ecd9;box(30,7,11,c,x,3.5,z);solid(x,z,30,11);roof(17,4,x-9,7,z);roof(17,4,x+9,7,z);box(9,11,12,c,x,5.5,z);roof(13,3,x,11,z);box(5,2,5,c,x,14,z);roof(8,2.5,x,15,z);box(3,1.5,3,c,x,17.5,z);roof(5,2,x,18.2,z);cyl(.08,.08,4,0x444444,x,22,z);for(let i=0;i<6;i++)ball(.35-i*.02,0xd9a520,x,20.6+i*.6,z);for(let d=-13;d<=13;d+=2.6){cyl(.3,.3,4,0xffffff,x+d,2,z+5.8);ball(.9,c,x+d,4,z+5.5,scene,.7)}label('Gedung Sate',x,26,z)}
function masjid(x,z){const c=0xe9e2cf;box(18,7,13,c,x,3.5,z-7);solid(x,z-7,18,13);ball(6,0x2e8b73,x,7,z-7,scene,.8);for(const d of[-13,13]){cyl(1.2,1.5,24,c,x+d,12,z-7);cyl(1.8,1.8,.6,0x2e8b73,x+d,21,z-7);ball(1.4,0x2e8b73,x+d,24.5,z-7);solid(x+d,z-7,3,3)}box(26,.1,13,new T.MeshStandardMaterial({map:noise('#3f8a45','#347a3a','#4c9a52',4)}),x,.25,z+8);label('Alun-Alun & Masjid Raya',x,14,z+6)}

// Benda interaktif
const things=[];
function thing(type,x,z,obj){things.push({type,x,z,obj})}
function gerobak(x,z,name,price){const g=new T.Group();g.position.set(x,.2,z);g.userData.diam=1;scene.add(g);box(2.4,1,1.2,0x2b7fb8,0,1,0,g);box(2.2,.7,1,0xcfe9f2,0,1.85,0,g);box(2.7,.15,1.5,0xd8432f,0,2.9,0,g);for(const d of[-1.1,1.1]){cyl(.05,.05,1.4,0x999999,d,2.2,0,g);cyl(.42,.42,.15,0x222222,d,.42,.65,g).rotation.x=1.57}label(name,x,4,z);solid(x,z,2.4,1.2,1.6);things.push({type:'beli',x,z,name,price})}
function bench(x,z){box(2.4,.16,.8,0x9a6a3d,x,.75,z);box(2.4,.7,.12,0x9a6a3d,x,1.25,z-.42);for(const d of[-1,1])box(.14,.6,.7,0x333333,x+d,.4,z);solid(x,z,2.4,.8,.83);thing('duduk',x,z)}

const layout=["kkkOkkk","kMktkkk","kkkkPkk","kHtStMk","tkAkBkt","kkktkkk","kkkMkWk"];
const alas=['#aaa59a','#5f8f4a'].map(c=>new T.MeshLambertMaterial({map:noise(c,'#8d917c','#bcb6a8',5)}));
layout.forEach((row,j)=>[...row].forEach((t,i)=>{const x=(i-3)*50,z=(j-3)*50;
 box(36,.2,36,alas[t=='t'||t=='S'?1:0],x,.1,z);
 if(t=='k')for(const dx of[-9,9])for(const f of[-1,1])house(x+dx,z+f*10,f);
 if(t=='t'){for(let n=0;n<9;n++)tree(x+R(-15,15),z+R(-15,4));bench(x-6,z+11);bench(x+6,z+11);label('Taman',x,9,z)}
 if(t=='S'){gedungSate(x,z-4);for(const d of[-14,-9,9,14])tree(x+d,z+12);bench(x-4,z+14)}
 if(t=='A')masjid(x,z);
 if(t=='B'){for(const dx of[-12,0,12]){const h=pick([9,12]);box(11,h,10,facade(pick(['#e8d9b5','#d9c3a5','#f1ece0']),11,h),x+dx,h/2,z-9);box(11.6,.6,10.6,0x8a5a44,x+dx,h,z-9);box(11,.3,2.5,pick([0x1f5c4a,0x9b2f2f]),x+dx,3.2,z-3);solid(x+dx,z-9,11,10)}for(const d of[-9,9])bench(x+d,z+8);label('Jalan Braga',x,16,z-9)}
 if(t=='P'){for(const dx of[-9,9]){const h=14;box(13,h,12,facade('#c9ccd1',13,h),x+dx,h/2,z-8);solid(x+dx,z-8,13,12)}label('Pasar Baru',x,18,z-8)}
}));
const jajan=[['Bakso',15000,35,10],['Batagor',10000,25,0],['Es Cendol',8000,8,35],['Seblak',12000,30,0],['Es Teh',4000,0,30],['Cireng',5000,12,0],['Nasi Goreng',18000,45,0],['Kopi',5000,0,20]];
for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=-165.5+i*50,z=-165.5+j*50,[n,h,f,w]=jajan[(i*3+j)%8];gerobak(x,z,n,h);Object.assign(things[things.length-1],{f,w});tree(x+32,z+32)}
for(let n=0;n<60;n++){const x=(n%8-3.5)*50+R(-3,3),z=R(-170,170);thing('botol',x,z,cyl(.12,.16,.6,0x58d68d,x,.35,z))}
const bola=ball(.5,0xffffff,5,.5,27),bv={x:0,z:0};thing('bola',5,27,bola);

// Manusia
function orang(shirt){const g=new T.Group(),skin=0xc68a5e,pants=pick([0x2c3e5c,0x333333,0x6b5b45]),hips=new T.Group();g.add(hips);hips.position.y=1.05;
 const torso=new T.Group();hips.add(torso);cyl(.34,.27,.75,shirt,0,.42,0,torso).scale.z=.65;ball(.34,shirt,0,.78,0,torso,.55).scale.z=.22;ball(.28,pants,0,.02,0,torso,.6);
 cyl(.09,.1,.15,skin,0,1.02,0,torso);ball(.25,skin,0,1.27,0,torso,1.12);ball(.27,0x1a1210,0,1.37,-.04,torso,.85);for(const d of[-.09,.09])ball(.028,0x111111,d,1.3,.235,torso);
 const limb=(parent,x,y,r,len,c1,c2)=>{const a=new T.Group(),b=new T.Group();a.position.set(x,y,0);parent.add(a);cyl(r,r*.8,len,c1,0,-len/2,0,a);b.position.y=-len;a.add(b);ball(r*.8,c1,0,0,0,b);cyl(r*.75,r*.55,len,c2,0,-len/2,0,b);return[a,b]};
 const arms=[-.42,.42].map(x=>limb(torso,x,.75,.1,.4,shirt,skin)),legs=[-.16,.16].map(x=>limb(hips,x,0,.14,.5,pants,pants));
 arms.forEach(a=>ball(.08,skin,0,-.44,0,a[1]));legs.forEach(l=>ball(.13,0xeeeeee,0,-.5,.08,l[1],.6).scale.z=.23);
 scene.add(g);return{g,hips,torso,arms,legs,ph:0}}
function pose(o,dt,speed,crouch,air,sit){o.ph+=dt*speed*1.9;const a=Math.min(speed/7,1),s=Math.sin(o.ph);o.hips.position.y=sit?.85:crouch?.72:1.05+Math.abs(Math.cos(o.ph))*.09*a;o.torso.rotation.x=crouch?.55:speed>6?.25:0;
 o.legs.forEach(([h,k],i)=>{const d=i?-1:1;h.rotation.x=sit?-1.55:crouch?-1.1+d*s*.4*a:air?-.6*(i+.3):d*s*.9*a;k.rotation.x=sit?1.55:crouch?1.8:air?1:a*Math.max(0,-d*Math.cos(o.ph))*1.4});
 o.arms.forEach(([u,f],i)=>{const d=i?1:-1;u.rotation.x=air?-2.2:sit?-.4:d*s*.8*a;u.rotation.z=d*.08;f.rotation.x=sit?-.8:-.15-a*.9})}

// Mobil dan warga
const cars=[];for(let n=0;n<30;n++){const g=new T.Group(),c=n%3?pick([0xb8262f,0xeef0f2,0x1d2530,0x8d99a6]):0x2f8f4e;
 prism([[-2.2,.5],[2.2,.5],[2.3,1.25,2.1,1.3],[1,1.45],[.4,2.2,.1,2.2],[-1.3,2.2],[-2,2.1,-2.2,1.3]],1.7,c,0,0,0,g).rotation.y=-Math.PI/2;
 box(2.08,.5,1.7,0x22333f,0,1.78,-.45,g);for(const x of[-.98,.98])for(const z of[-1.4,1.45]){cyl(.5,.5,.3,0x111111,x,.5,z,g,18).rotation.z=1.57;cyl(.24,.24,.32,0xcccccc,x,.5,z,g).rotation.z=1.57}
 for(const x of[-.6,.6]){ball(.16,0xfff6c9,x,1,2.35,g);ball(.13,0xff2a2a,x,1,-2.35,g)}scene.add(g);cars.push({g,ax:n%2,c:-175+50*(n*5%8),d:n%4<2?1:-1,t:R(-170,170),v:R(7,12)})}
const warga=[];for(let n=0;n<70;n++)warga.push({o:orang(pick([0xd94f4f,0xe8b023,0x7a55c7,0xeeeeee,0x17877a])),x:(n%7-3)*50,z:((n/7|0)%7-3)*50,s:R(0,4)});

// Status dan kontrol
const P={x:0,y:0,z:26,vy:0,face:Math.PI,hp:100,st:100,fd:70,wt:70,eat:0,v:0,ride:null,down:0,step:0,kx:0,kz:0,money:50000,sit:false,hurt:0,armor:0,weapons:[]};
const me=orang(0x1668a8);let yaw=Math.PI,pitch=.3,dist=8,run=false,crouch=false,mark=null,hour=9,near=null,toastT;
const keys={};let jx=0,jy=0;
let ptrLocked=false,mobileLookLock=false;
function say(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>e.style.display='none',2200)}
function jump(){if(P.down>0||P.ride)return;if(P.sit)P.sit=false;else if(P.vy==0&&P.st>8){P.vy=8;tone(220,.2,"sine",.08,440);P.st-=8;crouch=false}}
function act(){if(busy||P.down>0)return;if(P.ride)return turun();if(P.sit){P.sit=false;return}if(!near)return say('Tidak ada benda di dekatmu');const n=near;
 X[n.type]?.(n);
 if(n.type=='botol'){P.money+=2000;say('Botol bekas disetor: +Rp2.000');n.x=R(-2,2)+pick([-175,-125,-75,-25,25,75,125,175]);n.z=R(-170,170);n.obj.position.set(n.x,.35,n.z)}
 if(n.type=='duduk'){P.sit=true;P.x=n.x;P.z=n.z+.9;P.y=0;P.face=0;say('Duduk santai, stamina dan kesehatan pulih')}
 if(n.type=='bola'){bv.x=Math.sin(P.face)*18;bv.z=Math.cos(P.face)*18;say('Gol!')}}
const flip=()=>{run=!run;crouch=false},duck=()=>{crouch=!crouch;run=false},view=()=>dist=dist>10?4:dist>6?14:8;
$('act').onclick=act;$('bJump').onpointerdown=jump;$('bRun').onclick=flip;$('bCr').onclick=duck;$('bCam').onclick=view;

// Kursor Lock (PC: Ctrl Kiri, Mobile: Tombol Gembok #bLock)
function updateLockUI(){
 const b=$('bLock');
 if(!b)return;
 const locked=window.platform==='pc'?ptrLocked:mobileLookLock;
 b.textContent=locked?'🔒':'🔓';
 b.classList.toggle('on',locked);
}
function toggleCursorLock(){
 if(window.escOpen||window.inMainMenu||busy)return;
 if(window.platform==='pc'){
  if(document.pointerLockElement===el)document.exitPointerLock?.();
  else el.requestPointerLock?.();
 }else{
  mobileLookLock=!mobileLookLock;
  updateLockUI();
  say(mobileLookLock?'Kamera layar dikunci (geser langsung)':'Kunci kamera layar dilepas');
 }
}
document.addEventListener('pointerlockchange',()=>{
 ptrLocked=document.pointerLockElement===el;
 updateLockUI();
 if(ptrLocked)say('Kursor terkunci: gerakkan mouse saja (Ctrl Kiri untuk lepas)');
});
if($('bLock'))$('bLock').onclick=toggleCursorLock;

onkeydown=e=>{
 if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
 keys[e.code]=1;
 if(e.code==='Escape'&&window.platform==='pc'&&!window.inMainMenu){e.preventDefault();toggleEscMenu();return}
 if(e.repeat||window.escOpen)return;
 if(e.code==='ControlLeft'&&window.platform==='pc'&&!window.inMainMenu&&!busy){e.preventDefault();toggleCursorLock();return}
 ({Space:jump,KeyE:act,KeyC:duck,KeyV:view,KeyM:openMap})[e.code]?.();
};
onkeyup=e=>keys[e.code]=0;
const joy=$('joy');let joyId=null;function stick(e){const r=joy.getBoundingClientRect(),x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45,l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=-y/l;$('knob').style.transform=`translate(${jx*38}px,${-jy*38}px)`}
joy.onpointerdown=e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);stick(e)};joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))stick(e)};joy.onpointerup=joy.onpointercancel=()=>{jx=jy=0;$('knob').style.transform=''};
const el=ren.domElement,pts=new Map();
addEventListener('mousemove',e=>{
 if(!ptrLocked||window.escOpen||window.inMainMenu)return;
 yaw-=e.movementX*.0025;
 pitch=clamp(pitch+e.movementY*.002,-.1,1.3);
});
el.onpointerdown=e=>{
 if(ptrLocked)return;
 el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
};
el.onpointermove=e=>{
 if(ptrLocked)return;
 const p=pts.get(e.pointerId);if(!p)return;
 if(mobileLookLock&&window.platform!=='pc'&&pts.size===1){
  yaw-=(e.clientX-p[0])*.007;
  pitch=clamp(pitch+(e.clientY-p[1])*.005,-.1,1.3);
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  return;
 }
 const gap=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 if(pts.size>1){const g=gap();pts.set(e.pointerId,[e.clientX,e.clientY]);dist=clamp(dist+(g-gap())*.04,3,22)}
 else{yaw-=(e.clientX-p[0])*.007;pitch=clamp(pitch+(e.clientY-p[1])*.005,-.1,1.3);pts.set(e.pointerId,[e.clientX,e.clientY])}
};
el.onpointerup=el.onpointercancel=e=>pts.delete(e.pointerId);
el.onwheel=e=>dist=clamp(dist+e.deltaY*.01,3,22);

// Peta
const places=[['Gedung Sate',0,0],['Masjid Raya',-50,50],['Braga',50,50],['Pasar Baru',50,-50],['PT Karya Priangan',0,-150],['Kost',-100,0],['Alfamart',100,0],['Alfamart',-100,-100],['Alfamart',0,150],['Cuci Motor',100,150]];
const beam=cyl(1,1,60,new T.MeshBasicMaterial({color:0xff3df0,transparent:true,opacity:.35,fog:false}),0,30,0);beam.castShadow=false;beam.visible=false;
function draw(c,full){const g=c.getContext('2d'),S=c.width,k=full?S/362:S/100,X=x=>(x-(full?0:P.x))*k+S/2,Z=z=>(z-(full?0:P.z))*k+S/2;
 g.fillStyle='#58744a';g.fillRect(0,0,S,S);g.fillStyle='#45484e';for(let v=-175;v<=175;v+=50){g.fillRect(X(v)-6*k,Z(-181),12*k,362*k);g.fillRect(X(-181),Z(v)-6*k,362*k,12*k)}
 const dot=(x,z,col,r)=>{g.fillStyle=col;g.beginPath();g.arc(X(x),Z(z),r,0,7);g.fill()};
 places.forEach(([n,x,z])=>{dot(x,z,'#ffd23f',6);if(full){g.fillStyle='#fff';g.font=`bold ${S/30}px sans-serif`;g.textAlign='center';g.fillText(n,X(x),Z(z)-10)}});
 things.forEach(t=>{if(t.type=='beli')dot(t.x,t.z,'#ff8a3d',5);if(t.type=='naik')dot(t.x,t.z,'#4dd2ff',6)});
 if(mark){const x=full?mark.x:clamp(mark.x,P.x-45,P.x+45),z=full?mark.z:clamp(mark.z,P.z-45,P.z+45);dot(x,z,'#ff3df0',9)}
 g.save();g.translate(X(P.x),Z(P.z));g.rotate(Math.PI-P.face);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-12);g.lineTo(8,9);g.lineTo(-8,9);g.fill();g.restore()}
function openMap(){const b=$('big');if(b.style.display=='flex'){b.style.display='none';return}b.style.display='flex';const c=$('full'),s=Math.min(innerWidth*.94,innerHeight*.72);c.width=c.height=s;draw(c,true)}
$('mini').onclick=openMap;$('cls').onclick=openMap;
$('full').onpointerdown=e=>{const c=$('full'),r=c.getBoundingClientRect();mark={x:(e.clientX-r.left)/r.width*362-181,z:(e.clientY-r.top)/r.height*362-181};draw(c,true)};
$('clr').onclick=()=>{mark=null;draw($('full'),true)};

const free=(x,z,y)=>Math.abs(x)<180&&Math.abs(z)<180&&!solids.some(s=>y+.3<s[4]&&Math.abs(x-s[0])<s[2]+.4&&Math.abs(z-s[1])<s[3]+.4);
const floor=(x,z)=>solids.reduce((h,s)=>s[4]<=P.y+.3&&Math.abs(x-s[0])<s[2]&&Math.abs(z-s[1])<s[3]?Math.max(h,s[4]):h,Math.abs((x+200)%50-25)>7&&Math.abs((z+200)%50-25)>7&&Math.abs(x)<168&&Math.abs(z)<168?.2:0);
const clock=new T.Clock(),day=new T.Color(0xa9cfe8),dusk=new T.Color(0x0c1430),camP=new T.Vector3();

// === SISTEM HP UHU, ANIMASI SAKU, DAN CHEAT ===
let phoneOpen = false;
let phoneAnim = 0; // 0 = tersimpan, 1 = dipegang di depan

// Model 3D HP kecil di tangan kanan karakter
const phoneMesh = box(0.11, 0.2, 0.025, 0x151b24, 0, -0.44, 0.08, me.arms[1][1]);
phoneMesh.visible = false;

function togglePhone(force) {
  if (window.inMainMenu || window.escOpen) return;
  phoneOpen = typeof force === 'boolean' ? force : !phoneOpen;
  if ($('uhu-phone')) $('uhu-phone').style.display = phoneOpen ? 'flex' : 'none';
  if (phoneOpen) {
    if (document.pointerLockElement) document.exitPointerLock?.();
    showUhuHome();
    tone(520, 0.08, 'sine', 0.06, 760);
  } else {
    tone(420, 0.08, 'sine', 0.05, 260);
  }
}

if ($('bHP')) $('bHP').onclick = () => togglePhone();
if ($('uhu-close')) $('uhu-close').onclick = () => togglePhone(false);
if ($('uhu-back')) $('uhu-back').onclick = showUhuHome;

function showUhuHome() {
  if (!$('uhu-home')) return;
  $('uhu-home').style.display = 'flex';
  $('uhu-app-view').style.display = 'none';
  if ($('uhu-armor-val')) $('uhu-armor-val').textContent = (P.armor | 0) + '%';
  if ($('uhu-wpn-val')) $('uhu-wpn-val').textContent = P.weapons.length ? P.weapons.join(', ') : 'Kosong';
}

function jalankanCheat(raw) {
  const code = (raw || '').trim().toUpperCase();
  if (!code) return;
  if (code === 'SENJATA1') {
    P.weapons = ['Pentungan', 'Pisau', 'Pistol'];
    say('CHEAT AKTIF: Paket Senjata 1 dibuka!');
    tone(660, 0.12, 'square', 0.06, 990);
    showUhuHome();
    return;
  }
  if (code === 'HESOYAM' || code === 'FULLDUIT') {
    P.hp = 100;
    P.armor = 100;
    P.st = 100;
    P.fd = 100;
    P.wt = 100;
    P.money += 250000;
    say('CHEAT AKTIF: Heal + Armor 100% + Rp250.000!');
    tone(880, 0.15, 'triangle', 0.08, 1320);
    showUhuHome();
    return;
  }
  say('Kode cheat tidak dikenal: ' + code);
  tone(180, 0.15, 'sawtooth', 0.06, 120);
}

function openUhuApp(app) {
  $('uhu-home').style.display = 'none';
  $('uhu-app-view').style.display = 'flex';
  const boxEl = $('uhu-app-content');
  boxEl.innerHTML = '';

  if (app === 'wasap') {
    boxEl.innerHTML = `
      <div class="uhu-msg"><b>Ibu</b><br>Nak, udah makan? Jangan lupa mandi sebelum wawancara ya.</div>
      <div class="uhu-msg"><b>Kang Asep</b><br>Punten, kalau bingung cari duit bisa setor botol atau cuci motor heula!</div>
      <div class="uhu-msg"><b>Grup Warga</b><br>Info: Bakso depan taman lagi diskon Rp2rb (bohong).</div>
    `;
  } else if (app === 'utube') {
    boxEl.innerHTML = `
      <div class="uhu-msg"><b>▶ Review Seblak Pedas Level 100</b><br><small>1,2 jt x ditonton • Bandung Vlog</small></div>
      <div class="uhu-msg"><b>▶ Tutorial Lolos Wawancara PT Karya Priangan</b><br><small>85 rb x ditonton • Karir Sunda</small></div>
      <div class="uhu-msg"><b>▶ Drift Angkot di Jalan Braga</b><br><small>3,4 jt x ditonton • Ojol Racing</small></div>
    `;
  } else if (app === 'gulu') {
    boxEl.innerHTML = `
      <input class="uhu-input" id="gulu-q" placeholder="Cari di Gulu-Gulu..." />
      <button class="uhu-btn-act" id="gulu-go">Cari</button>
      <div class="uhu-msg" id="gulu-res">Ketik apa saja, misalnya: <b>cheat</b> atau <b>kerja</b>.</div>
    `;
    const cari = () => {
      const v = $('gulu-q').value.toLowerCase();
      $('gulu-res').innerHTML = v.includes('cheat')
        ? 'Bocoran rahasia: coba ketik <b>SENJATA1</b> atau <b>HESOYAM</b> di app Cheat!'
        : v.includes('kerja')
        ? 'Pergi ke Gedung Sate temui Kang Asep, cetak CV di Alfamart, lalu wawancara.'
        : 'Gulu-Gulu menemukan 0 hasil serius dan 1.000 meme Sunda.';
    };
    $('gulu-go').onclick = cari;
    $('gulu-q').onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') cari();
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); togglePhone(false); }
    };
  } else if (app === 'cheat') {
    boxEl.innerHTML = `
      <div class="uhu-msg">Masukkan kode cheat ala GTA:<br>• <b>SENJATA1</b> (Paket Senjata 1)<br>• <b>HESOYAM</b> (Heal + Armor + Rp250rb)</div>
      <input class="uhu-input" id="cheat-in" placeholder="KETIK CHEAT DI SINI..." autocomplete="off" />
      <button class="uhu-btn-act" id="cheat-go">Aktifkan Cheat</button>
    `;
    const inp = $('cheat-in');
    setTimeout(() => inp.focus(), 50);
    $('cheat-go').onclick = () => jalankanCheat(inp.value);
    inp.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') jalankanCheat(inp.value);
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); togglePhone(false); }
    };
  }
}

document.querySelectorAll('.uhu-app').forEach(btn => {
  btn.onclick = () => openUhuApp(btn.dataset.app);
});

addEventListener('keydown', e => {
  if (e.code === 'Tab') {
    e.preventDefault();
    togglePhone();
  }
});

function loop(){
 requestAnimationFrame(loop);
 if(window.escOpen){ren.render(scene,cam);return}
 const dt=Math.min(clock.getDelta(),.05);
 let ix=jx+(keys.KeyD?1:0)-(keys.KeyA?1:0),iy=jy+(keys.KeyW?1:0)-(keys.KeyS?1:0),l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l;l=1}
 if(busy||P.down>0)ix=iy=l=0;if(l>.1)P.sit=false;
 const fast=(run||keys.ShiftLeft)&&P.st>1&&!crouch&&!P.ride&&l>.1,sp=P.sit||P.ride?0:l*(crouch?2:fast?9:4);
 P.st=clamp(P.st+dt*(fast?-12:P.sit?25:8),0,100);if(!busy){P.fd=Math.max(0,P.fd-dt*.3);P.wt=Math.max(0,P.wt-dt*.4)}P.hp=clamp(P.hp+dt*(P.sit?4:P.fd&&P.wt?0:-2),0,100);P.hurt-=dt;
 if(sp>.1){const dx=Math.sin(yaw)*iy-Math.cos(yaw)*ix,dz=Math.cos(yaw)*iy+Math.sin(yaw)*ix,n=Math.hypot(dx,dz);P.face=Math.atan2(dx,dz);const nx=P.x+dx/n*sp*dt,nz=P.z+dz/n*sp*dt;if(free(nx,P.z,P.y))P.x=nx;if(free(P.x,nz,P.y))P.z=nz}
 P.vy-=20*dt;P.y+=P.vy*dt;const f=floor(P.x,P.z);if(P.y<=f){P.y=f;P.vy=0}
 me.g.position.set(P.x,P.sit?.1:P.y,P.z-(P.sit?.85:0));me.g.rotation.y=P.face;pose(me,dt,sp,crouch,P.vy!=0,P.sit);P.eat-=dt;food.visible=P.eat>0;if(P.eat>0){me.arms[1][0].rotation.x=-1;me.arms[1][1].rotation.x=-1.9+Math.sin(P.eat*9)*.3}
 phoneAnim+=((phoneOpen?1:0)-phoneAnim)*Math.min(1,dt*10);
 phoneMesh.visible=phoneAnim>.08;
 if(phoneAnim>.01){me.arms[1][0].rotation.x=-1.2*phoneAnim;me.arms[1][0].rotation.z=-.25*phoneAnim;me.arms[1][1].rotation.x=-1.6*phoneAnim}
 if(phoneOpen&&$('uhu-clock'))$('uhu-clock').textContent=String(hour|0).padStart(2,'0')+':'+String(hour%1*60|0).padStart(2,'0');
 let nd=99;for(const c of cars){const fx=c.ax?0:c.d,fz=c.ax?c.d:0,x=c.ax?c.c+c.off*c.d:c.t,z=c.ax?c.t:c.c-c.off*c.d,dx=P.x-x,dz=P.z-z,ah=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx),jr=Math.hypot(dx,dz);nd=Math.min(nd,jr);
  c.w=side<1.8&&ah>0&&ah<10&&(ah>5||c.w);c.stop-=dt;
  if(!c.w&&!(c.stop>0)){c.t+=c.d*c.v*dt;if(Math.abs(c.t)>178)c.t=-178*c.d}
  if(Math.abs(ah)<c.len&&side<c.wid&&P.y<1.8&&P.hurt<0&&!busy)P.ride?senggol(c,fx,fz):hit(c,fx,fz);
  c.g.visible=jr<100;c.g.position.set(x,0,z);c.g.rotation.y=Math.atan2(fx,fz)}
 if(engG)engG.gain.value=Math.max(0,1-nd/22)*.12;
 for(const w of warga){w.stop-=dt;if(!(w.stop>0))w.s=(w.s+dt*.045)%4;const k=w.s|0,u=(w.s%1)*34-17,q=[[u,-17],[17,u],[-u,17],[-17,-u]][k];w.o.g.position.set(w.x+q[0],.2,w.z+q[1]);w.o.g.rotation.y=[1.57,0,-1.57,3.14][k];w.o.g.visible=Math.hypot(P.x-w.x-q[0],P.z-w.z-q[1])<60;if(w.stop>0)w.o.g.rotation.y=Math.atan2(P.x-w.x-q[0],P.z-w.z-q[1]);if(w.o.g.visible)pose(w.o,dt,w.stop>0?0:1.6)}
 fall(dt);drive(dt,ix,iy);if(sp>0&&P.vy==0&&(P.step-=dt*sp)<0){P.step=2.2;hiss(.07,.12,700)}
 if(P.hp<=0){me.g.visible=true;Object.assign(P,{ride:null,x:0,z:26,y:0,hp:100,fd:80,money:Math.max(0,P.money-20000)});say('Kamu dirawat di RS. Biaya Rp20.000')}
 const nb=bola.position.x+bv.x*dt,nz=bola.position.z+bv.z*dt;if(free(nb,bola.position.z,.5))bola.position.x=nb;else bv.x*=-.7;if(free(bola.position.x,nz,.5))bola.position.z=nz;else bv.z*=-.7;bv.x*=1-dt;bv.z*=1-dt;
 const bt=things.find(t=>t.type=='bola');bt.x=bola.position.x;bt.z=bola.position.z;
 near=things.find(t=>Math.hypot(t.x-P.x,t.z-P.z)<2.4);
 if(!near){const w=warga.find(w=>Math.hypot(w.o.g.position.x-P.x,w.o.g.position.z-P.z)<2.2);if(w)near={type:"sapa",name:"Sapa warga",w}}
 $('act').textContent=P.ride?'Turun':P.sit?'Berdiri':!near?'Aksi':{beli:`Beli ${near.name} Rp${near.price/1000}rb`,botol:'Ambil botol',duduk:'Duduk',bola:'Tendang bola'}[near.type]||near.name;
 if(q==4&&Math.hypot(rute[k][0]-P.x,rute[k][1]-P.z)<4){k++;say('Berkas terkirim '+k+'/3');k<3?goal('Antar berkas '+(k+1)+'/3',...rute[k]):(q=5,goal('Kembali ke kantor, ambil gaji',0,-148))}
 hour=(hour+dt/25)%24;const d=clamp(Math.sin((hour-6)/12*Math.PI)*2,0,1);scene.background.copy(dusk).lerp(day,d);scene.fog.color.copy(scene.background);hemi.intensity=.25+.45*d;sun.intensity=.1+.8*d;lit.forEach(m=>m.emissive.setScalar(1-d));
 sun.position.set(P.x+35,60,P.z+25);sun.target.position.set(P.x,0,P.z);sky.position.set(P.x,0,P.z);sky.material.color.copy(scene.background).lerp(white,d*.6);
 $('hp').style.width=P.hp+'%';$('st').style.width=P.st+'%';$('fd').style.width=P.fd+'%';$('wt').style.width=P.wt+'%';$('money').textContent='Rp '+P.money.toLocaleString('id-ID');
 $('info').textContent=String(hour|0).padStart(2,'0')+':'+String(hour%1*60|0).padStart(2,'0')+(mark?`, tanda ${Math.hypot(mark.x-P.x,mark.z-P.z)|0} m`:'');
 $('bRun').classList.toggle('on',run);$('bCr').classList.toggle('on',crouch);
 beam.visible=!!mark;if(mark)beam.position.set(mark.x,30,mark.z);
 const h=P.y+(crouch?1.4:2.2),ox=-Math.sin(yaw)*Math.cos(pitch),oy=Math.sin(pitch),oz=-Math.cos(yaw)*Math.cos(pitch);let r=1;
 while(r<dist&&free(P.x+ox*(r+.5),P.z+oz*(r+.5),h+oy*(r+.5)))r+=.5;
 cam.position.lerp(camP.set(P.x+ox*r,Math.max(.6,h+oy*r),P.z+oz*r),Math.min(1,dt*14));if(P.down>3)cam.position.x+=R(-.25,.25);cam.lookAt(P.x,h,P.z);
 if(++tick%4==0){draw($('mini'));const jauh=(v,r)=>Math.hypot(v.x-P.x,v.z-P.z)-r;for(const c of potongan){const b=c.geometry.boundingSphere;c.visible=jauh(b.center,b.radius)<220}for(const p of pedagang){const d=Math.hypot(p.position.x-P.x,p.position.z-P.z);p.visible=d<60;p.rotation.y=d<7?Math.atan2(P.x-p.position.x,P.z-p.position.z):0}for(const l of papan)l.visible=jauh(l.position,0)<80}
 if(tick==300&&performance.now()-mulai>11000){sun.castShadow=false;ren.setPixelRatio(.75);ren.setSize(innerWidth,innerHeight)}
 ren.render(scene,cam)
}
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.25;sun.shadow.mapSize.set(1024,1024);
const white=new T.Color(0xffffff),sky=new T.Mesh(new T.SphereGeometry(600,32,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:tex(1024,512,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#5f8fe0');l.addColorStop(1,'#eef6ff');g.fillStyle=l;g.fillRect(0,0,1024,512);g.fillStyle='#fff3';for(let i=0;i<260;i++){g.beginPath();g.ellipse((i%20)*52+R(-30,30),110+(i%3)*40+R(-14,14),R(14,45),R(5,13),0,0,7);g.fill()}})}));scene.add(sky);
let busy=false,q=0,k=0;
const rute=[[0,15],[50,60],[50,-46]],bag={};
function menu(text,opts){busy=true;const m=$('menu');m.style.display='block';m.textContent=text;const dlg=/^(Kang|HRD|Bandung|Semalam|Uang tinggal)/.test(text);m.classList.toggle('dlg',dlg);if(dlg)speak(text);for(const[l,f]of opts){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{busy=false;m.style.display='none';f&&f()};m.append(b)}}
function goal(t,x,z){$('goal').textContent='Misi: '+t;mark={x,z}}
const food=ball(.12,0xe8a33d,0,-.52,.05,me.arms[1][1]);
function eat(n,f,w,h=0){[0,250,500].forEach(t=>setTimeout(()=>hiss(.12,.2,1800),t));P.eat=3;P.fd=clamp(P.fd+f,0,100);P.wt=clamp(P.wt+w,0,100);P.hp=clamp(P.hp+h+(f>0?8:0),0,100);say('Menikmati '+n)}
function pay(h){if(P.money<h){say('Uang tidak cukup. Cari botol bekas atau cuci motor.');return false}P.money-=h;tone(880,.12,'square',.05,1320);return true}
const barang=[['Air mineral',4000,0,40,0],['Roti',6000,22,0,0],['Mie cup',7000,30,5,0],['Obat',10000,0,0,40]];
function toko(){const o=barang.map(([n,h])=>[n+' Rp'+h.toLocaleString('id-ID'),()=>{if(pay(h)){bag[n]=(bag[n]||0)+1;say(n+' masuk tas')}toko()}]);
 if(q==1)o.unshift(['Cetak CV dan map lamaran Rp10.000',()=>{if(pay(10000)){q=2;goal('Mandi dulu di kost',-100,6)}}]);menu('Alfamart\nMau belanja apa?',[...o,['Keluar']])}
$('bBag').onclick=()=>{if(busy)return;const o=barang.filter(b=>bag[b[0]]).map(([n,h,f,w,hp])=>[n+' x'+bag[n],()=>{bag[n]--;eat(n,f,w,hp)}]);menu(o.length?'Isi tas':'Tas kosong. Belanja di Alfamart.',[...o,['Tutup']])};
function wawancara(i,skor){const soal=[['Kenapa ingin bekerja di sini?','Saya ingin belajar dan berkontribusi','Karena dekat tukang bakso'],['Kalau bakal terlambat, apa yang kamu lakukan?','Mengabari atasan lebih dulu','Diam saja, semoga tidak ketahuan'],['Apa kelebihanmu?','Mau belajar dan bertanggung jawab','Kuat tidur siang']];
 if(i==3){if(skor<2)return menu('HRD: Maaf, belum cocok. Silakan coba lagi.',[['Baik']]);q=4;k=0;return menu('HRD: Selamat, kamu diterima! Tugas pertama: antar 3 berkas.',[['Siap',()=>goal('Antar berkas 1/3',...rute[0])]])}
 const[t,ya,no]=soal[i],o=[[ya,()=>wawancara(i+1,skor+1)],[no,()=>wawancara(i+1,skor)]];if(Math.random()<.5)o.reverse();menu('HRD: '+t,o)}
const X={
 beli:n=>{if(pay(n.price)){eat(n.name,n.f,n.w);talk('Raka: Beli '+n.name+' satu, ya.','Pedagang: Siap, A! Mangga, selamat menikmati.')}},
 asep:()=>{if(q)return menu('Kang Asep: Semangat! Ikuti misimu, ya.',[['Siap']]);menu('Kang Asep: Lagi cari kerja? PT Karya Priangan sedang buka lowongan. Siapkan CV, rapikan diri, lalu datang ke sana.',[['Hatur nuhun, Kang',()=>{q=1;goal('Cetak CV di Alfamart',100,.5)}]])},
 toko,
 kost:()=>menu('Kamar kost',[['Mandi',()=>{say('Segar! Sudah rapi');if(q==2){q=3;goal('Wawancara di PT Karya Priangan',0,-148)}}],['Tidur sebentar',()=>{P.hp=P.st=100;say('Badan segar kembali')}],['Keluar']]),
 kantor:()=>{if(q<3)return say('Lengkapi CV dan rapikan diri dulu');if(q==3){if(P.fd<30||P.wt<30)return say('Makan dan minum dulu sebelum wawancara');return menu('Ruang wawancara PT Karya Priangan',[['Mulai',()=>wawancara(0,0)]])}
  if(q==4)return say('Selesaikan pengantaran dulu');if(q==5){q=6;P.money+=150000;$('goal').textContent='Sudah bekerja. Ambil shift lagi di kantor.';mark=null;return menu('Gaji pertama Rp150.000 cair. Kamu resmi bukan pengangguran!',[['Alhamdulillah']])}q=4;k=0;goal('Antar berkas 1/3',...rute[0])},
 ibadah:()=>{P.st=100;P.hp=clamp(P.hp+15,0,100);say('Selesai beribadah, hati tenang')},
 cuci:()=>{if(P.st<40)return say('Terlalu lelah, istirahat dulu');P.st-=40;P.money+=15000;say('Satu motor bersih: +Rp15.000')}};
const titik=(type,name,x,z)=>things.push({type,name,x,z});
function gedung(n,x,z,w,h,m){box(w,h,10,m,x,h/2,z);box(w+.6,.5,10.6,0x6d7378,x,h,z);box(3,2.8,.2,0x23404f,x,1.4,z+5.05);solid(x,z,w,10);label(n,x,h+1.5,z+5)}
for(const[x,z]of[[100,0],[-100,-100],[0,150]]){gedung('Alfamart',x,z-6,16,5,0xf2f2ee);titik('toko','Belanja',x,z+.5)}
gedung('Kost Bu Haji',-100,-6,14,7,facade('#e6cfa8',14,7));titik('kost','Masuk kost',-100,.5);
gedung('PT Karya Priangan',0,-156,22,24,facade('#b8c4cc',22,24));titik('kantor','Masuk kantor',0,-149);
gedung('Cuci Motor',100,144,12,4,0x2b7fb8);titik('cuci','Cuci motor',100,150.5);
titik('ibadah','Beribadah',-50,52);
const asep=orang(0x2f6b4f);asep.g.position.set(4,.2,15);label('Kang Asep',4,4,15);titik('asep','Ngobrol',4,15);
const cerita=['Bandung, 2026.\nNamamu Raka, 23 tahun. Sudah 8 bulan lulus, tapi belum juga dapat kerja.','Semalam Ibu menelepon: "Sudah ada panggilan, Nak?"\nKamu cuma bisa menjawab, "Doakan saja, Bu."','Uang tinggal Rp50.000. Pagi ini tekadmu bulat: berhenti jadi pengangguran.'];
function intro(i){menu(cerita[i],[[i<2?'Lanjut':'Mulai',()=>i<2?intro(i+1):goal('Temui Kang Asep di Gedung Sate',4,15)]])}
let ac,master,engG,mute=false,beat=0,subT;
function audioOn(){if(ac){ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);const o=ac.createOscillator(),f=ac.createBiquadFilter();engG=ac.createGain();engG.gain.value=0;o.type='sawtooth';o.frequency.value=65;f.frequency.value=280;o.connect(f).connect(engG).connect(master);o.start();setInterval(musik,380)}
addEventListener('pointerdown',audioOn);addEventListener('keydown',audioOn);
function tone(f,d,type,v,to){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
function hiss(d,v,hz){if(!ac)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const x=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();x.buffer=b;f.frequency.value=hz;g.gain.value=v;x.connect(f).connect(g).connect(master);x.start()}
function musik(){beat++;if((hour>18.5||hour<5.5)&&beat%3==0)tone(4300,.07,'sine',.012)}
function speak(t){if(!window.speechSynthesis||mute)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/^[^:\n]+:/,''));u.lang='id-ID';speechSynthesis.speak(u)}
function talk(...baris){clearTimeout(subT);const e=$('sub'),next=i=>{if(i>=baris.length){e.style.display='none';return}e.style.display='block';e.textContent=baris[i];speak(baris[i]);subT=setTimeout(()=>next(i+1),1600+baris[i].length*60)};next(0)}
$('bSnd').onclick=()=>{mute=!mute;if(master)master.gain.value=mute?0:1;if(mute&&window.speechSynthesis)speechSynthesis.cancel();say(mute?'Suara mati':'Suara nyala')};
X.sapa=n=>{n.w.stop=6;talk(...pick([['Raka: Punten, Kang.','Warga: Mangga, A. Mau ke mana?'],['Raka: Ada info lowongan, Teh?','Warga: Coba ke PT Karya Priangan, di utara.'],['Warga: Panas-panas begini enaknya es cendol.','Raka: Betul, Bu.']]))};
me.g.rotation.order='YXZ';
function hit(c,fx,fz){P.down=3.5;P.hurt=5;P.hp-=c.dmg;P.sit=false;P.vy=6;P.kx=fx*c.v*.8;P.kz=fz*c.v*.8;P.face=Math.atan2(-fx,-fz);c.stop=4;hiss(.5,.9,1200);tone(140,.4,'sawtooth',.25,40);setTimeout(()=>tone(390,.6,'square',.07),300);talk('Pengendara: Astaga! Maaf, kamu tidak apa-apa?','Raka: Aduh... lain kali hati-hati, ya.')}
function fall(dt){if(!(P.down>0)){me.g.rotation.x=0;return}P.down-=dt;const nx=P.x+P.kx*dt,nz=P.z+P.kz*dt;if(free(nx,P.z,P.y))P.x=nx;if(free(P.x,nz,P.y))P.z=nz;P.kx*=1-dt*3;P.kz*=1-dt*3;
 const a=clamp(Math.min((3.5-P.down)*3,P.down),0,1);me.g.position.set(P.x,P.y+.25*a,P.z);me.g.rotation.set(-1.55*a,P.face,0);me.arms.forEach(([u],i)=>u.rotation.z=(i?1:-1)*(.08+1.1*a));me.legs.forEach(([h,k],i)=>{h.rotation.x=-.6*a*i;k.rotation.x=1.1*a*i})}
for(let n=0;n<30;n++){const g=new T.Group(),col=pick([0xb8262f,0x1d4f9c,0x222222,0x118a4e]);for(const z of[-.85,.85])cyl(.42,.42,.18,0x111111,0,.42,z,g,18).rotation.z=1.57;box(.45,.45,1.5,col,0,.75,0,g);box(.35,.18,.8,0x111111,0,1.05,-.3,g);box(1,.1,.1,0x222222,0,1.45,.65,g);ball(.14,0xfff6c9,0,1.15,.85,g);
 const o=orang(pick([0x118a4e,0x333a44,0x7a3b2c]));g.add(o.g);o.g.position.set(0,.2,-.35);pose(o,0,0,false,false,true);ball(.31,col,0,1.37,0,o.torso,.9);g.traverse(m=>m.castShadow=false);scene.add(g);cars.push({g,ax:n%2,c:-175+50*(n*3%8),d:n%4<2?1:-1,t:R(-170,170),off:5.8,dmg:15,len:1.4,wid:.8})}
cars.forEach(c=>{c.off||Object.assign(c,{off:3.5,dmg:25,len:2.6,wid:1.4});c.v=8+((c.c+175)/50+c.ax*3+(c.d>0))%5});
warga.forEach(w=>w.o.g.traverse(m=>m.castShadow=false));
// Gabungkan mesh diam per bahan agar draw call jauh lebih sedikit
let tick=0;const mulai=performance.now(),potongan=[];
function gabung(root,list){const per=new Map(),v=new T.Vector3();scene.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
 for(const m of list){let k=m.material.uuid;if(root===scene){m.getWorldPosition(v);k+=Math.round(v.x/100)+','+Math.round(v.z/100)}per.has(k)?per.get(k).push(m):per.set(k,[m])}
 for(const isi of per.values()){const a={position:[],normal:[],uv:[]};for(const m of isi){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld));for(const n in a)for(const x of g.attributes[n].array)a[n].push(x);g.dispose();m.parent.remove(m)}
  const g=new T.BufferGeometry();for(const n in a)g.setAttribute(n,new T.Float32BufferAttribute(a[n],n=='uv'?2:3));g.computeBoundingSphere();const m=new T.Mesh(g,isi[0].material);m.receiveShadow=true;m.castShadow=root===scene;root.add(m);if(root===scene)potongan.push(m)}}
const semua=r=>{const l=[];r.traverse(m=>m.isMesh&&l.push(m));return l};
const bebas=new Set([bola,...things.filter(t=>t.obj).map(t=>t.obj)]),diam=[];
for(const o of scene.children){if(o.isMesh)diam.push(o);else if(o.userData.diam)diam.push(...semua(o))}
gabung(scene,diam.filter(m=>m.castShadow&&m.geometry.type!='PlaneGeometry'&&!bebas.has(m)));
cars.forEach(c=>gabung(c.g,semua(c.g)));
// Kendaraan parkir yang bisa dinaiki
function motorku(col){const g=new T.Group();for(const z of[-.85,.85])cyl(.42,.42,.18,0x111111,0,.42,z,g,16).rotation.z=1.57;box(.45,.45,1.5,col,0,.75,0,g);box(.35,.18,.8,0x111111,0,1.05,-.3,g);box(1,.1,.1,0x222222,0,1.45,.65,g);box(.14,.8,.14,0x999999,0,1.05,.7,g);ball(.14,0xfff6c9,0,1.15,.85,g);scene.add(g);gabung(g,semua(g));return g}
[[-8,16],[11,16],[-92,8],[108,6],[-92,-94],[8,156],[8,-140],[-42,62],[50,64],[50,-40]].forEach(([x,z],i)=>{const mobil=i%2==1,g=mobil?cars[i].g.clone():motorku(i%4?0x1d4f9c:0xb8262f);if(mobil)scene.add(g);g.visible=true;g.position.set(x,.2,z);g.rotation.set(0,Math.PI/2,0);things.push({type:'naik',name:mobil?'Naik mobil':'Naik motor',x,z,g,mobil})});
X.naik=n=>{P.ride=n;P.x=n.x;P.z=n.z;P.face=n.g.rotation.y;P.v=0;P.sit=run=crouch=false;tone(90,.6,'sawtooth',.15,220);say('Joystick atas untuk gas, bawah untuk mundur')};
function turun(paksa){if(!paksa&&Math.abs(P.v)>4)return say('Pelankan dulu sebelum turun');const d=P.ride.mobil?2.2:1.3,cx=Math.cos(P.face)*d,cz=-Math.sin(P.face)*d,k=free(P.x+cx,P.z+cz,P.y)?1:-1;if(free(P.x+cx*k,P.z+cz*k,P.y)){P.x+=cx*k;P.z+=cz*k}P.ride=null;P.v=0;me.g.visible=true}
function senggol(c,fx,fz){if(!P.ride.mobil){turun(true);return hit(c,fx,fz)}P.v*=-.4;P.hp-=5;P.hurt=2;c.stop=3;hiss(.4,.8,1000);say('Tabrakan! Hati-hati menyetir')}
function drive(dt,ix,iy){const v=P.ride;if(!v||P.down>0)return;
 P.v+=((iy<0?iy*.35:iy)*(v.mobil?20:17)-P.v)*Math.min(1,dt*1.2);P.face-=ix*2*dt*clamp(P.v/6,-1,1);
 const sx=Math.sin(P.face),sz=Math.cos(P.face),L=(v.mobil?2.2:1.1)*Math.sign(P.v),nx=P.x+sx*P.v*dt,nz=P.z+sz*P.v*dt;
 if(free(nx+sx*L,nz+sz*L,P.y)){P.x=nx;P.z=nz}else{if(Math.abs(P.v)>8){hiss(.3,.6,900);P.hp-=4}P.v*=-.2}
 v.g.position.set(P.x,P.y,P.z);v.g.rotation.y=P.face;v.x=P.x;v.z=P.z;me.g.visible=!v.mobil;
 if(!v.mobil){me.g.position.set(P.x-sx*.35,P.y+.2,P.z-sz*.35);me.g.rotation.y=P.face;pose(me,0,0,false,false,true);me.arms.forEach(([u,f])=>{u.rotation.x=-1;f.rotation.x=-.4})}
 if(!pts.size&&P.v>2)yaw+=Math.atan2(Math.sin(P.face-yaw),Math.cos(P.face-yaw))*dt*2.5;
 if(engG)engG.gain.value=.05+Math.abs(P.v)*.006}
// Pedagang di samping setiap gerobak, lengkap dengan celemek dan caping
const pedagang=things.filter(t=>t.type=='beli').map(t=>{const o=orang(pick([0xc0392b,0x2874a6,0x1e8449,0x7d3c98,0xd68910]));box(.46,.75,.08,0xf4f1e8,0,.25,.24,o.torso);cyl(.06,.44,.22,0xc9a15a,0,1.56,0,o.torso);pose(o,0,0);gabung(o.g,semua(o.g));o.g.position.set(t.x+1.8,.2,t.z-.3);return o.g});

window.platform = null;
window.inMainMenu = true;
window.escOpen = false;

const menuItems = [...document.querySelectorAll('.gta-item')];
menuItems.forEach(el => {
  el.addEventListener('pointerenter', () => {
    menuItems.forEach(x => x.classList.remove('active'));
    el.classList.add('active');
  });
});

$('pickPC').onclick = () => {
  window.platform = 'pc';
  document.body.classList.add('mode-pc');
  $('platform-pick').style.display = 'none';
};

$('pickMobile').onclick = () => {
  window.platform = 'mobile';
  document.body.classList.remove('mode-pc');
  $('platform-pick').style.display = 'none';
};

$('btnStart').onclick = () => {
  audioOn();
  window.inMainMenu = false;
  $('gta-menu').style.display = 'none';
  intro(0);
};

$('btnOpt').onclick = () => {
  $('optSnd').textContent = 'Suara: ' + (mute ? 'Pareum' : 'Hurung');
  $('gta-opt').style.display = 'flex';
};

$('optSnd').onclick = () => {
  $('bSnd').click();
  $('optSnd').textContent = 'Suara: ' + (mute ? 'Pareum' : 'Hurung');
};

$('optClose').onclick = () => {
  $('gta-opt').style.display = 'none';
};

$('btnQuit').onclick = () => {
  say('Hatur nuhun geus ulin ka Bandung!');
  setTimeout(() => { window.close(); }, 600);
};

function showEscPanel(text) {
  const p = $('esc-panel');
  if (p.style.display === 'block' && p.textContent === text) {
    p.style.display = 'none';
    return;
  }
  p.textContent = text;
  p.style.display = 'block';
}

function toggleEscMenu() {
  window.escOpen = !window.escOpen;
  $('esc-menu').style.display = window.escOpen ? 'flex' : 'none';
  $('esc-panel').style.display = 'none';
  resetInput(); // saat jeda maupun lanjut, tidak ada input lama terbawa
  if (!window.escOpen) $('menu').style.visibility = '';
}

// Lepaskan semua input pemain: keyboard, joystick, sentuhan, lari, jongkok, kunci kursor, HP
function resetInput() {
  for (const k in keys) keys[k] = 0;
  jx = jy = 0;
  $('knob').style.transform = '';
  if (joyId !== null && joy.hasPointerCapture(joyId)) joy.releasePointerCapture(joyId);
  joyId = null;
  for (const id of pts.keys()) if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
  pts.clear();
  run = crouch = false;
  $('bRun').classList.remove('on');
  $('bCr').classList.remove('on');
  if (document.pointerLockElement) document.exitPointerLock?.();
  mobileLookLock = false;
  updateLockUI();
  if (phoneOpen) togglePhone(false);
  document.activeElement?.blur?.(); // Spasi/Enter tidak menekan tombol yang masih fokus
}

// Tab/aplikasi ditinggalkan: buka menu jeda (BUKAN Menu Utama)
function jedaOtomatis() {
  resetInput();
  if (window.inMainMenu) return;
  P.v = 0;
  if (engG) engG.gain.value = 0;
  $('big').style.display = 'none';
  $('menu').style.visibility = 'hidden'; // dialog disimpan sampai dilanjutkan
  if (!window.escOpen) {
    window.escOpen = true;
    $('esc-menu').style.display = 'flex';
    $('esc-panel').style.display = 'none';
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') jedaOtomatis();
});
addEventListener('blur', jedaOtomatis);
addEventListener('pagehide', jedaOtomatis);

$('escResume').onclick = () => {
  if (window.escOpen) toggleEscMenu();
};

$('escSetting').onclick = () => {
  const infoKontrolPC =
    'PANGATURAN & KONTROL PC\n' +
    '• W A S D : Leumpang / Nyetir maju-mundur-belok\n' +
    '• Shift Kénca : Lumpat tarik (Sprint)\n' +
    '• Ctrl Kénca : Kunci / lepas kursor kaméra\n' +
    '• TAB : Buka / tutup HP UHU\n' +
    '• Spasi : Luncat / Nangtung\n' +
    '• C : Cingogo\n' +
    '• E : Aksi (balanja, naék/turun, nyapa, jsb.)\n' +
    '• V : Ganti jarak kaméra\n' +
    '• M : Buka / tutup peta\n' +
    '• Drag Mouse / Scroll : Putar kaméra / Zoom\n' +
    '• ESC : Buka / tutup ménu reureuh\n\n' +
    'Status sora ayeuna: ' + (mute ? 'Pareum' : 'Hurung') + '\n' +
    '(Pencét tombol "Suara" di pojok pikeun ngarobah)';
  showEscPanel(infoKontrolPC);
};

$('escQuit').onclick = () => {
  window.escOpen = false;
  window.inMainMenu = true;
  resetInput();
  $('menu').style.visibility = '';
  $('esc-menu').style.display = 'none';
  $('esc-panel').style.display = 'none';
  $('gta-menu').style.display = 'flex';
  say('Geus balik ka Ménu Utama');
};

loop();