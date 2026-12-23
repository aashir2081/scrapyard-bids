// 3D scrapyard for Scrapyard Bids. Every model here is built in code.
import * as THREE from "./three.module.min.js";
const {MathUtils:{lerp,clamp}}=THREE,RARE=["#a9b4b6","#4fa8f0","#ffbf33"];
const TYPE=[{c:"#9c4a26",m:.35,r:.75},{c:"#2f6f86",m:.35,r:.55},{c:"#747c85",m:.85,r:.35}];

// ---------- helpers
const mat=(color,metalness=.1,roughness=.8,o={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...o});
const M={steel:mat("#8d969c",.9,.35),dark:mat("#2a2f33",.7,.5),brass:mat("#c9963b",.95,.28),gold:mat("#f0b840",1,.2),copper:mat("#b5673a",.9,.35),rust:mat("#7d4427",.4,.85),
 rubber:mat("#17191b",0,.95),red:mat("#b43a2b",.3,.5),cream:mat("#e6d9ba",.05,.6),wood:mat("#6b4a2e",0,.9),pcb:mat("#1c6b46",.2,.5),black:mat("#111315",.3,.5),
 yellow:mat("#e0a020",.4,.5),glassy:mat("#ffe2a0",0,.1,{transparent:true,opacity:.35}),flame:mat("#ffb13d",0,.5,{emissive:"#ff8a1c",emissiveIntensity:1.5}),
 teal:mat("#7ff5e6",0,.4,{emissive:"#27d8c4",emissiveIntensity:.9}),ruby:mat("#e02848",.2,.1,{emissive:"#8a0018",emissiveIntensity:.8}),solar:mat("#1d3f8c",.6,.25),white:mat("#dfe3e4",.2,.5)};
function mesh(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o}
const box=(w,h,d,m,...p)=>mesh(new THREE.BoxGeometry(w,h,d),m,...p);
const cyl=(a,b,h,m,x,y,z,rx,ry,rz,s=28)=>mesh(new THREE.CylinderGeometry(a,b,h,s),m,x,y,z,rx,ry,rz);
const tor=(r,t,m,x,y,z,rx,ry,rz,arc=Math.PI*2)=>mesh(new THREE.TorusGeometry(r,t,12,40,arc),m,x,y,z,rx,ry,rz);
const sph=(r,m,x,y,z)=>mesh(new THREE.SphereGeometry(r,24,16),m,x,y,z);
const group=(...k)=>{const g=new THREE.Group();g.add(...k);return g};
const Q=Math.PI/2;
function gear(r,h,teeth,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const s=new THREE.Shape();for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*Math.PI*2,R=i%4<2?r:r*.82;s[i?"lineTo":"moveTo"](Math.cos(a)*R,Math.sin(a)*R)}
  const hole=new THREE.Path();hole.absarc(0,0,r*.28,0,Math.PI*2);s.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:r*.03,bevelThickness:r*.03,bevelSegments:1});g.translate(0,0,-h/2);return mesh(g,m,x,y,z,rx,ry,rz)}
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd();

// ---------- the nine items, index = kind*3+rarity, each about 1.2 units wide and standing on y=0
const ITEMS=[
function gearbox(){const g=group(box(.7,.5,.5,M.steel,0,.32,0),cyl(.36,.27,.3,M.steel,-.48,.34,0,0,0,Q),cyl(.38,.38,.05,M.dark,-.64,.34,0,0,0,Q),box(.5,.08,.36,M.dark,.02,.6,0),cyl(.06,.06,.34,M.copper,.48,.34,0,0,0,Q),cyl(.055,.055,.3,M.copper,.7,.42,0,0,0,Q-.75),gear(.2,.07,12,M.rust,.36,.36,.29),gear(.13,.07,9,M.brass,.09,.27,.29));
  for(const x of[-.26,-.08,.1,.28])g.add(cyl(.03,.03,.05,M.dark,x,.66,.12,0,0,0,6),box(.03,.46,.54,M.steel,x,.32,0));return g},
function rotor(){const g=group(tor(.36,.15,M.steel,0,.52,0),cyl(.27,.27,.16,M.dark,0,.52,0,Q),cyl(.15,.15,.36,M.steel,.42,.78,0),cyl(.2,.2,.05,M.steel,.42,.97,0),cyl(.05,.09,.2,M.brass,0,.52,.16,Q),box(.5,.06,.4,M.dark,0,.03,0));
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2;g.add(box(.2,.025,.12,M.copper,Math.cos(a)*.14,.52+Math.sin(a)*.14,.12,.7,0,a))}return g},
function engine(){const g=group(box(.95,.34,.5,M.dark,0,.3,0),box(.7,.12,.4,M.black,0,.08,0),cyl(.18,.18,.07,M.steel,.53,.34,0,0,0,Q),cyl(.1,.1,.08,M.teal,.56,.34,0,0,0,Q),box(.5,.14,.2,M.gold,0,.78,0));
  for(const s of[-1,1]){g.add(box(.9,.16,.24,M.red,0,.64,s*.27,s*.7));for(let i=0;i<4;i++){const x=-.33+i*.22;g.add(cyl(.08,.08,.3,M.steel,x,.52,s*.19,s*.7),tor(.13,.035,M.gold,x,.36,s*.33,0,Q,0,Math.PI),cyl(.028,.028,.1,M.teal,x,.74,s*.36,s*.7))}}
  g.add(cyl(.11,.13,.14,M.steel,-.2,.9,0),cyl(.11,.13,.14,M.steel,.2,.9,0),cyl(.07,.07,.02,M.teal,-.2,.98,0),cyl(.07,.07,.02,M.teal,.2,.98,0));return g},
function radio(){const g=group(box(1,.62,.32,M.red,0,.36,0),box(.92,.54,.02,M.cream,0,.36,.165),cyl(.2,.2,.03,M.dark,-.22,.34,.18,Q),box(.36,.12,.02,M.black,.25,.5,.18),box(.012,.1,.02,M.flame,.2,.5,.19),cyl(.065,.065,.06,M.brass,.15,.24,.2,Q),cyl(.065,.065,.06,M.brass,.35,.24,.2,Q),cyl(.012,.012,.8,M.steel,.42,.98,-.08,0,0,-.35),sph(.025,M.steel,.56,1.35,-.08));
  for(let i=0;i<5;i++)g.add(box(.34-Math.abs(i-2)*.05,.018,.02,M.steel,-.22,.22+i*.06,.2));
  [[-.02,.6,.5],[.03,.5,-.6],[-.01,.41,.4],[.04,.33,-.5]].forEach(([x,y,r])=>g.add(box(.012,.12,.02,M.black,x,y,.172,0,0,r)));g.rotation.z=.03;return g},
function board(){const b=group(box(1.05,.04,.74,M.pcb)),chip=(x,z,w,d)=>{b.add(box(w,.06,d,M.black,x,.05,z));for(let i=0;i<w/.05-1;i++)for(const s of[-1,1])b.add(box(.018,.03,.04,M.steel,x-w/2+.04+i*.05,.035,z+s*(d/2+.015)))};
  chip(-.18,-.05,.32,.26);chip(.28,.16,.28,.12);chip(.28,-.08,.28,.12);chip(-.3,.26,.24,.1);
  for(let i=0;i<4;i++)b.add(cyl(.04,.04,.12,i%2?M.copper:M.solar,.12+i*.1,.08,-.26));for(let i=0;i<9;i++)b.add(box(.035,.045,.1,M.gold,-.4+i*.05,0,.38));
  for(const[x,m]of[[-.44,M.teal],[-.36,M.flame]])b.add(sph(.03,m,x,.05,-.3));
  b.position.set(0,.5,0);b.rotation.x=1.15;return group(b,box(.7,.05,.4,M.steel,0,.025,-.05),box(.05,.5,.05,M.steel,-.25,.25,-.13,-.35),box(.05,.5,.05,M.steel,.25,.25,-.13,-.35))},
function satellite(){const g=group(cyl(.24,.24,.5,M.gold,0,.62,0,0,0,0,8),cyl(.17,.24,.1,M.steel,0,.92,0,0,0,0,8),cyl(.24,.15,.12,M.steel,0,.31,0,0,0,0,8),tor(.25,.03,M.teal,0,.62,0,Q),cyl(.012,.012,.25,M.steel,0,1.08,0),mesh(new THREE.SphereGeometry(.2,24,10,0,Math.PI*2,0,1.1),M.white,0,1.03,0,Math.PI),sph(.03,M.teal,0,1.22,0),cyl(.12,.2,.25,M.dark,0,.125,0));
  for(const s of[-1,1]){g.add(box(.12,.03,.03,M.steel,s*.29,.62,0));for(let i=0;i<2;i++)g.add(box(.21,.4,.02,M.solar,s*(.46+i*.23),.62,0),box(.21,.012,.026,M.steel,s*(.46+i*.23),.62,0),box(.012,.4,.026,M.steel,s*(.46+i*.23),.62,0))}return g},
function lantern(){const g=group(cyl(.3,.34,.12,M.steel,0,.06,0),cyl(.24,.28,.12,M.rust,0,.18,0),mesh(new THREE.SphereGeometry(.24,24,16),M.glassy,0,.48,0),mesh(new THREE.ConeGeometry(.055,.2,14),M.flame,0,.42,0),cyl(.16,.24,.12,M.steel,0,.76,0),cyl(.1,.16,.12,M.rust,0,.87,0),cyl(.13,.13,.03,M.steel,0,.95,0),tor(.32,.016,M.steel,0,.82,0,0,0,0,Math.PI));
  for(let i=0;i<4;i++){const a=i*Q+.78;g.add(cyl(.014,.014,.5,M.steel,Math.cos(a)*.26,.47,Math.sin(a)*.26))}g.children[2].castShadow=false;return g},
function sextant(){const a=group(tor(.62,.035,M.brass,0,0,0,0,0,-Q-.55,1.1),cyl(.022,.022,.62,M.brass,-.16,-.3,0,0,0,-.55),cyl(.022,.022,.62,M.brass,.16,-.3,0,0,0,.55),cyl(.018,.018,.7,M.steel,.04,-.33,.04,0,0,.12),cyl(.07,.07,.08,M.gold,0,0,.02,Q),cyl(.05,.065,.4,M.dark,.2,.02,.1,0,0,Q-.1),cyl(.07,.07,.04,M.brass,.4,.04,.1,0,0,Q-.1),box(.14,.18,.02,M.solar,-.18,-.12,.07,0,.6,0),box(.12,.16,.02,M.steel,0,.09,.07,0,-.4,0),box(.05,.02,.24,M.wood,0,-.36,-.12));
  for(let i=0;i<13;i++){const t=-Q-.5+i*.083;a.add(box(.012,.05,.02,M.dark,Math.cos(t)*.62,Math.sin(t)*.62,.035,0,0,t-Q))}
  a.position.y=.86;a.rotation.x=-.12;return group(a,cyl(.3,.34,.07,M.wood,0,.035,-.03),cyl(.03,.03,.36,M.brass,0,.22,-.06))},
function crown(){const g=group(cyl(.42,.4,.2,M.gold,0,.22,0,0,0,0,40),tor(.42,.035,M.brass,0,.12,0,Q),tor(.43,.03,M.brass,0,.32,0,Q),cyl(.36,.36,.23,M.ruby,0,.21,0),cyl(.5,.52,.07,M.black,0,.035,0));
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*.41,z=Math.sin(a)*.41;g.add(mesh(new THREE.ConeGeometry(.085,i%2?.26:.42,4),M.gold,x,i%2?.45:.53,z,0,-a,0),sph(i%2?.03:.045,i%2?M.teal:M.ruby,x,i%2?.6:.77,z));
    g.add(gear(.1,.03,9,i%2?M.copper:M.steel,Math.cos(a)*.45,.22,Math.sin(a)*.45,0,Q-a,0),sph(.03,i%2?M.ruby:M.teal,Math.cos(a)*.48,.22,Math.sin(a)*.48))}return g}];
export function makeItem(kind,rarity){const g=ITEMS[kind*3+rarity]();g.userData.rarity=rarity;return g}

// ---------- container with working doors
function container(){
  const root=new THREE.Group(),L=6.1,H=2.5,D=2.44,skin=mat("#9c4a26",.35,.7),frame=mat("#6d3019",.4,.7),inside=mat("#241b17",.2,.95);
  root.add(box(L,.1,D,inside,0,.05,0),box(L,.06,D,skin,0,H-.03,0),box(L,H,.04,skin,0,H/2,-D/2+.05),box(L,H,.04,skin,0,H/2,D/2-.05),box(.05,H,D,skin,-L/2+.05,H/2,0));
  const rib=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,H-.3,.07),skin,44),t=new THREE.Matrix4();rib.castShadow=rib.receiveShadow=true;
  for(let i=0;i<22;i++)for(const s of[0,1])rib.setMatrixAt(i*2+s,t.makeTranslation(-L/2+.24+i*.268,H/2,(s?1:-1)*(D/2-.01)));root.add(rib);
  for(const x of[-L/2,L/2])for(const z of[-D/2,D/2])root.add(box(.16,H,.16,frame,x,H/2,z));
  for(const y of[.07,H-.07]){for(const z of[-D/2,D/2])root.add(box(L,.14,.14,frame,0,y,z));for(const x of[-L/2,L/2])root.add(box(.14,.14,D,frame,x,y,0))}
  for(const x of[-L/2,L/2])for(const z of[-D/2,D/2])for(const y of[.08,H-.08])root.add(box(.22,.2,.22,M.dark,x,y,z));
  const doors=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(L/2+.03,0,s*(D/2-.08));const w=D/2-.1;
    p.add(box(.06,H-.26,w,skin,0,H/2,-s*w/2));for(const k of[.3,.7])p.add(cyl(.03,.03,H-.3,M.steel,.07,H/2,-s*w*k,0,0,0,10),box(.06,.05,.24,M.steel,.11,1.05,-s*w*k+s*.1));
    for(const y of[.5,1.25,2])p.add(box(.04,.07,w-.04,frame,.04,y,-s*w/2));root.add(p);return p});
  const vault=new THREE.Group();for(const x of[-2.2,0,2.2])vault.add(box(.16,H+.08,D+.16,M.dark,x,H/2,0));vault.add(tor(.3,.045,M.gold,L/2+.22,1.45,0,0,Q,0),box(.05,.56,.05,M.gold,L/2+.22,1.45,0),box(.05,.05,.56,M.gold,L/2+.22,1.45,0));root.add(vault);
  const label=new THREE.Mesh(new THREE.PlaneGeometry(3,.98),new THREE.MeshStandardMaterial({roughness:.9}));label.position.set(0,1.35,D/2+.09);root.add(label);
  const glow=new THREE.PointLight("#ffc766",0,14,1.6);glow.position.set(1.6,1.2,0);root.add(glow);
  let last="";
  return{root,doors,glow,vault,H,set(type,text){const k=type+text;if(k===last)return;last=k;const T=TYPE[type];
    const wear=canvasTex(256,256,(c,w,h)=>{c.fillStyle="#fff";c.fillRect(0,0,w,h);seed=11+type;for(let i=0;i<240;i++){c.fillStyle=`rgba(${type?90:70},${type?60:30},${type?45:15},${R(.03,.22)})`;const s=R(2,type===2?12:28);c.beginPath();c.ellipse(R(0,w),R(0,h),s*.5,s,0,0,7);c.fill()}});
    skin.color.set(T.c);skin.metalness=T.m;skin.roughness=T.r;skin.map=wear;skin.needsUpdate=true;frame.color.set(T.c).multiplyScalar(.6);vault.visible=type===2;
    label.material.map=canvasTex(768,250,(c,w,h)=>{c.fillStyle="#efe4c9";c.fillRect(0,0,w,h);c.strokeStyle="#26221d";c.lineWidth=10;c.strokeRect(18,18,w-36,h-36);c.fillStyle="#26221d";c.textAlign="center";c.textBaseline="middle";let f=120;do c.font=`${f-=4}px Impact,"Arial Narrow",sans-serif`;while(c.measureText(text).width>w-100);c.fillText(text,w/2,h/2+6);seed=text.length*97+3;c.fillStyle="#efe4c9";for(let i=0;i<130;i++)c.fillRect(R(0,w),R(0,h),R(1,9),R(1,3))});label.material.needsUpdate=true}}}

// ---------- the world
function world(scene){
  const ground=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle="#4a3d33";c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=R(-22,26);c.fillStyle=`rgba(${87+v},${73+v},${61+v},.5)`;c.beginPath();c.ellipse(R(0,w),R(0,h),R(1,9),R(1,6),R(0,3),0,7);c.fill()}
    c.strokeStyle="rgba(24,20,18,.13)";c.lineWidth=20;for(let i=0;i<7;i++){const y=R(0,h),k=R(-90,90);for(const o of[0,62]){c.beginPath();c.moveTo(0,y+o);c.bezierCurveTo(w*.3,y+o+k,w*.7,y+o-k,w,y+o);c.stroke()}}});
  ground.wrapS=ground.wrapT=THREE.RepeatWrapping;ground.repeat.set(9,9);
  const floor=mesh(new THREE.PlaneGeometry(220,220),mat("#ffffff",0,1,{map:ground}),0,0,0,-Q);floor.castShadow=false;scene.add(floor);
  // sky
  const sky=new THREE.Mesh(new THREE.SphereGeometry(130,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,map:canvasTex(8,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,"#12303f"],[.3,"#27596a"],[.4,"#5f8583"],[.46,"#c79a6a"],[.495,"#f29a4a"],[.52,"#c9733f"],[1,"#4a3528"]].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h)})}));scene.add(sky);
  // gantry crane
  const lattice=(len,horizontal)=>{const g=new THREE.Group(),n=Math.round(len/1.1);for(const a of[-.4,.4])for(const b of[-.4,.4])g.add(box(len,.12,.12,M.yellow,0,a,b));for(let i=0;i<n;i++){const x=-len/2+(i+.5)*len/n;for(const z of[-.4,.4])g.add(box(1.3,.07,.07,M.yellow,x,0,z,0,0,i%2?.66:-.66))}if(!horizontal)g.rotation.z=Q;return g};
  const beam=lattice(19,true);beam.position.set(0,9.2,0);scene.add(beam);
  for(const x of[-9,9]){const l=lattice(9,false);l.position.set(x,4.5,0);scene.add(l,box(1.6,.5,3.4,M.dark,x,.25,0));for(const z of[-1.3,1.3])scene.add(cyl(.34,.34,.3,M.rubber,x,.34,z,Q))}
  scene.add(box(1.5,1.3,1.5,M.red,7.2,7.9,.9),box(1.3,.7,.05,mat("#9fd0dc",.2,.1,{emissive:"#ffce7a",emissiveIntensity:.25}),7.2,8,1.68));
  // stacked containers in the distance
  const cols=["#5f3a2c","#35505a","#4b5340","#6b5836","#50555a","#523238"];seed=5;
  for(const[x,z,n,r]of[[-15,-13,3,.1],[-7.5,-16,2,0],[0,-17.5,3,-.05],[8,-16,2,.06],[15.5,-13,3,-.15],[-21,-4,2,1.4],[22,-5,2,1.7]])for(let i=0;i<n;i++){const c=mat(cols[Math.floor(R(0,6))],.35,.75),g=new THREE.Group();g.add(box(6.1,2.5,2.4,c,0,1.25,0));for(let k=0;k<15;k++)g.add(box(.14,2.2,.1,c,-2.8+k*.4,1.25,1.22));g.position.set(x+R(-.4,.4),i*2.52,z);g.rotation.y=r+R(-.05,.05);scene.add(g)}
  // scrap heaps
  const geos=[new THREE.BoxGeometry(1,.5,.7),new THREE.CylinderGeometry(.3,.3,1.1,12),new THREE.TorusGeometry(.42,.16,10,20),new THREE.BoxGeometry(1.6,.08,1.1),new THREE.CylinderGeometry(.09,.09,2.2,8)],ms=[mat("#ffffff",.6,.6),mat("#ffffff",.6,.6),M.rubber,mat("#ffffff",.6,.6),M.steel],heaps=[[-12.5,-4.5,2.9],[12.8,-5.5,3.2],[-7,-9.5,2.4],[6.5,-10,2.5],[-13.5,4,1.9],[13.5,4.5,1.7]];
  geos.forEach((geo,gi)=>{const n=[150,90,80,90,60][gi],im=new THREE.InstancedMesh(geo,ms[gi],n),o=new THREE.Object3D(),col=new THREE.Color();im.castShadow=im.receiveShadow=true;
    for(let i=0;i<n;i++){const[hx,hz,s]=heaps[Math.floor(R(0,6))],a=R(0,6.28),d=Math.sqrt(rnd());o.position.set(hx+Math.cos(a)*d*s,(1-d)*s*.85+.15,hz+Math.sin(a)*d*s);o.rotation.set(R(-.9,.9),R(0,6),R(-.9,.9));o.scale.setScalar(R(.55,1.1));o.updateMatrix();im.setMatrixAt(i,o.matrix);if(gi!==2&&gi!==4)im.setColorAt(i,col.set(["#8a4a2a","#6f7a80","#a35a30","#44606b","#a48a42","#5a3b2c"][Math.floor(R(0,6))]))}scene.add(im)});
  // wrecked cars
  for(const[x,z,r,c]of[[-9.3,1.8,.7,"#6c8f8a"],[10.2,.6,-2.3,"#a8452f"]]){const p=mat(c,.5,.55),g=group(box(3.4,.6,1.6,p,0,.7,0),box(1.7,.55,1.4,p,-.15,1.25,0),box(1.72,.36,1.42,M.black,-.15,1.27,0),box(.05,.16,1.2,M.steel,1.72,.6,0),cyl(.12,.12,.06,M.cream,1.72,.8,.5,0,0,Q),cyl(.12,.12,.06,M.cream,1.72,.8,-.5,0,0,Q));for(const a of[-1.1,1.1])for(const b of[-.75,.75])if(!(a>0&&b>0))g.add(cyl(.36,.36,.24,M.rubber,a,.36,b,Q),cyl(.18,.18,.26,M.steel,a,.36,b,Q));g.position.set(x,0,z);g.rotation.set(0,r,.03);scene.add(g)}
  // drums, tyres, landing pad
  for(const[x,z,m]of[[-5.2,3.2,M.red],[-5.9,2.6,M.solar],[6.3,-3,M.rust]])scene.add(cyl(.38,.38,1.1,m,x,.55,z),tor(.385,.025,m,x,.75,z,Q),tor(.385,.025,m,x,.4,z,Q));
  for(let i=0;i<4;i++)scene.add(tor(.42,.17,M.rubber,7.4+R(-.06,.06),.18+i*.32,-2.6,Q));
  scene.add(box(7.4,.12,3.7,mat("#4c4f50",.3,.85),0,.06,0));
  const stripe=canvasTex(512,32,(c,w,h)=>{c.fillStyle="#e0a020";c.fillRect(0,0,w,h);c.fillStyle="#1a1a1a";for(let i=-1;i<18;i++){c.beginPath();c.moveTo(i*32,h);c.lineTo(i*32+16,h);c.lineTo(i*32+40,0);c.lineTo(i*32+24,0);c.fill()}});for(const z of[-1.75,1.75])scene.add(box(7.4,.02,.2,mat("#ffffff",.1,.8,{map:stripe}),0,.13,z));
  // burning drum
  const fire=new THREE.PointLight("#ff8a35",14,12,1.8);fire.position.set(-4.4,1.8,-2.6);scene.add(cyl(.38,.38,1.05,M.rust,-4.4,.52,-2.6),fire);const flames=[0,1,2].map(i=>{const f=mesh(new THREE.ConeGeometry(.2-.03*i,.7,10),M.flame,-4.4+(i-1)*.15,1.25,-2.6+(i%2)*.1);f.castShadow=false;scene.add(f);return f});
  return{fire,flames}}

function rack(scene,x,market){ // shelves that hold real items
  const g=new THREE.Group(),wall=market?mat("#33505a",.3,.8):mat("#4a3b30",.2,.9);g.position.set(x,0,0);
  g.add(box(12,7,.2,wall,0,3.5,-1.3),box(12,.1,8,mat("#6a5e52",0,.95),0,.05,2));for(let i=0;i<30;i++)g.add(box(.12,7,.08,wall,-5.8+i*.4,3.5,-1.18));
  for(const y of[.75,2.25,3.75])g.add(box(6.6,.12,1.2,market?M.steel:M.wood,0,y,-.3));for(const px of[-3.35,3.35])g.add(box(.14,4.7,1.2,market?M.dark:M.steel,px,2.35,-.3));
  if(market)for(let i=0;i<12;i++)g.add(box(.6,.06,1.9,i%2?M.red:M.cream,-3.3+i*.6,4.72,.35,.32));else g.add(box(1.4,.9,.7,M.red,4.6,.55,-.4),box(1.42,.04,.72,M.dark,4.6,.6,-.4),tor(.42,.17,M.rubber,-4.6,.6,-.7,-.3),cyl(.38,.38,1.1,M.solar,-4.7,.6,.4));
  const lamp=new THREE.PointLight("#ffdca8",42,14,1.7);lamp.position.set(0,5.2,3.6);g.add(lamp);
  const slots=new THREE.Group();g.add(slots);scene.add(g);let key="";
  return{g,slots,set(list){const k=JSON.stringify(list);if(k===key)return;key=k;slots.clear();list.slice(0,12).forEach((it,i)=>{const m=makeItem(it.kind,it.rarity);m.scale.setScalar(.98);m.position.set(-2.4+(i%4)*1.6,[2.31,3.81,.81][Math.floor(i/4)],-.25);m.userData.id=it.id;
    const pad=cyl(.56,.6,.05,mat(it.rarity?RARE[it.rarity]:"#59646a",0,.9,{emissive:RARE[it.rarity],emissiveIntensity:it.rarity?.25:0}),0,-.0,0);m.add(pad);slots.add(m)})}}}

// ---------- stage
export function create(host,{onPick,reduced}){
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;host.append(renderer.domElement);
  // small studio used for reflections and thumbnails
  const env=new THREE.Scene();env.background=new THREE.Color("#3a4348");for(const[c,i,x,y,z,s]of[["#ffd9a8",9,5,4,3,3],["#9cc7e0",5,-5,3,2,3],["#ffffff",7,0,7,0,4],["#ff9a4d",3,0,1,-6,4]]){const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);env.add(m)}
  const pm=new THREE.PMREMGenerator(renderer),envTex=pm.fromScene(env,.04).texture;
  const scene=new THREE.Scene();scene.environment=envTex;scene.fog=new THREE.Fog("#a8744c",19,80);
  for(const m of Object.values(M))m.envMapIntensity=.9;
  scene.add(new THREE.HemisphereLight("#b9d4dd","#5c402c",.5));
  const sun=new THREE.DirectionalLight("#ffc98c",3.2);sun.position.set(9,13,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;const sc=sun.shadow.camera;sc.left=-17;sc.right=17;sc.top=16;sc.bottom=-12;sc.far=50;scene.add(sun,sun.target);
  const {fire,flames}=world(scene),garage=rack(scene,-60,false),market=rack(scene,60,true);
  // hanging load
  const load=new THREE.Group(),box3=container();load.add(box3.root);scene.add(load);box3.set(0,"NO LABEL");
  const trolley=group(box(1.6,.5,1.3,M.dark,0,8.55,0),cyl(.3,.3,1.1,M.steel,0,8.5,0,Q));scene.add(trolley);
  const cable=cyl(.035,.035,1,M.dark,0,0,0,0,0,0,8);scene.add(cable);
  const scaleC=document.createElement("canvas");scaleC.width=256;scaleC.height=128;const scaleT=new THREE.CanvasTexture(scaleC);scaleT.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.62),new THREE.MeshBasicMaterial({map:scaleT}));face.position.set(0,4.2,.24);const head=group(box(1.45,.82,.44,M.yellow,0,4.2,0),face,tor(.16,.05,M.steel,0,4.72,0));load.add(head);
  for(const x of[-2.9,2.9])for(const z of[-1.1,1.1]){const a=new THREE.Vector3(0,3.8,0),b=new THREE.Vector3(x,2.5,z),c=cyl(.025,.025,a.distanceTo(b),M.dark,0,0,0,0,0,0,6);c.position.copy(a).lerp(b,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());load.add(c)}
  function scaleText(t){const c=scaleC.getContext("2d");c.fillStyle="#120f0c";c.fillRect(0,0,256,128);c.fillStyle="#ff6a2a";c.font='bold 74px "Courier New",monospace';c.textAlign="center";c.textBaseline="middle";c.fillText(t,128,68);scaleT.needsUpdate=true}scaleText("--");
  // look: a soft contact shadow and a warm key light keep the container the brightest thing in the yard
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(9,5),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:"#000",alphaMap:canvasTex(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,4,w/2,w/2,w/2);g.addColorStop(0,"#fff");g.addColorStop(1,"#000");c.fillStyle=g;c.fillRect(0,0,w,w)})}));blob.rotation.x=-Q;blob.position.y=.15;scene.add(blob);
  const key1=new THREE.SpotLight("#ffd9ab",260,30,.34,.7,2);key1.position.set(3,9,13);key1.target.position.set(0,2,0);scene.add(key1,key1.target);
  // dust
  const dn=260,dp=new Float32Array(dn*3);for(let i=0;i<dn;i++){dp[i*3]=R(-14,14);dp[i*3+1]=R(.2,8);dp[i*3+2]=R(-8,9)}const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute("position",new THREE.BufferAttribute(dp,3)),new THREE.PointsMaterial({color:"#ffdca6",size:.045,transparent:true,opacity:.55,depthWrite:false}));scene.add(dust);

  const cam=new THREE.PerspectiveCamera(38,1,.1,300),look=new THREE.Vector3(0,2.6,0),tp=new THREE.Vector3(),tl=new THREE.Vector3();
  let view="yard",narrow=false,mx=0,my=0,w=1,h=1,hover=1.1,drop=reduced?0:9,key="",open=0,opening=false,loot=[],t=0,picked=null,snap=true,sold=false,hasLot=false;
  function target(){
        if(loot.length){const f=clamp(1.75/((narrow?w:w-400)/h),1,1.75);tp.set(4.7+4.2*f,1.9+.9*f,1.4+5*f);tl.set(4,narrow?1.95:1.35,.9)}
    else if(view==="yard"){const k=narrow?clamp(1.5/(w/h),1,1.55):clamp(1.55/((w-400)/h),1,1.6);tp.set(5.8*k,3.1+k*.8,11.8*k);tl.set(0,3.15,0)}
    else{const k=narrow?clamp(1.35/(w/h),1,1.7):clamp(1.2/((w-400)/h),1,1.7);tp.set((view==="garage"?-60:60)+.6,3.5,9.2*k);tl.set(view==="garage"?-60:60,narrow?3.7:2.95,-.3)}}
  function size(){w=host.clientWidth||1;h=host.clientHeight||1;narrow=innerWidth<=860;renderer.setSize(w,h,false);cam.aspect=w/h;if(narrow)cam.clearViewOffset();else cam.setViewOffset(w,h,200,0,w,h);cam.updateProjectionMatrix();snap=true}
  new ResizeObserver(size).observe(host);size();
  const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
  function hit(e){const b=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pt,cam);const s=view==="garage"?garage:view==="market"?market:null;if(!s||loot.length)return null;let o=ray.intersectObjects(s.slots.children,true)[0]?.object;while(o&&o.userData.id===undefined)o=o.parent;return o||null}
  host.addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;host.style.cursor=hit(e)?"pointer":""});
  host.addEventListener("click",e=>{const o=hit(e);if(o){picked=o.userData.id;onPick(o.userData.id)}});
  const ease=x=>1-Math.pow(1-clamp(x,0,1),3);
  function step(dt){t+=dt;
    const ph=reduced?0:t;target();if(!reduced){tp.x+=mx*1.1;tp.y-=my*.5}const k=snap||reduced?1:1-Math.exp(-dt*3.2);if(cam.position.distanceTo(tp)>30){cam.position.copy(tp);look.copy(tl)}cam.position.lerp(tp,k);look.lerp(tl,k);cam.lookAt(look);snap=false;
    drop=Math.max(0,drop-dt*(1.2+drop*1.1));hover=lerp(hover,sold||loot.length||!hasLot?.12:1.1,1-Math.exp(-dt*2));load.position.y=hover+drop+(sold?0:Math.sin(ph*1.1)*.05);
    const sway=sold||loot.length?0:Math.sin(ph*.8)*.012*(1+drop);load.rotation.z=sway;load.rotation.y=sold||loot.length?0:Math.sin(ph*.35)*.05;
    const top=8.4,bot=load.position.y+4.85;cable.visible=top>bot;cable.scale.y=Math.max(.01,top-bot);cable.position.y=(top+bot)/2;blob.material.opacity=.62*clamp(1-load.position.y/5,0,1);head.visible=load.position.y<3.7&&!loot.length;
    open=clamp(open+(opening?dt/1.1:-dt*2),0,1);const e=ease(open);box3.doors[0].rotation.y=e*2.1;box3.doors[1].rotation.y=-e*2.1;box3.glow.intensity=e*70;
    loot.forEach((o,i)=>{o.userData.t+=dt;const p=ease((o.userData.t-1-i*.55)/1.1),n=loot.length;o.visible=p>0;o.position.set(lerp(1.5,5.2+(i-(n-1)/2)*1.05,p),lerp(.6,1.35,p)+Math.sin(p*Math.PI)*.9+Math.sin(ph*1.6+i)*.04*p,lerp(0,1.7-(i-(n-1)/2)*1.25,p));o.rotation.y=.7+Math.sin(ph*.7+i)*.55;o.scale.setScalar(lerp(.2,.95,p))});
    fire.intensity=13+(reduced?0:Math.sin(t*17)*2+Math.sin(t*7.3)*2);flames.forEach((f,i)=>f.scale.set(1,1+(reduced?0:Math.sin(t*11+i*2)*.22),1));
    if(!reduced){const a=dust.geometry.attributes.position;for(let i=0;i<dn;i++){let x=a.getX(i)+dt*.22;if(x>14)x=-14;a.setX(i,x)}a.needsUpdate=true}
    for(const s of[garage,market])for(const o of s.slots.children)o.rotation.y=o.userData.id===picked?o.rotation.y+dt*1.3:lerp(o.rotation.y%(2*Math.PI),.35,.08)}
  let prev=performance.now();function loop(now){if(!api.paused){const dt=Math.min(.05,(now-prev)/1000);step(dt);renderer.render(scene,cam)}prev=now}
  const thumbs={};
  const api={paused:false,
    setView(v){view=v},
    setLot(type,text,weight,isSold,id){hasLot=true;if(loot.length)return;const k=String(id);if(k!==key){if(key&&!reduced)drop=9;key=k;open=0;opening=false}box3.set(type,text);scaleText(weight+"kg");sold=isSold},
    setItems(a,b){garage.set(a);market.set(b)},pick(id){picked=id},
    reveal(type,text,items){api.clearLoot();view="yard";box3.set(type,text);key="reveal";drop=0;opening=true;loot=items.map(i=>{const o=makeItem(i.kind,i.rarity);o.userData.t=reduced?9:0;o.visible=false;const l=new THREE.PointLight(RARE[i.rarity],i.rarity?9:3,3.5);l.position.set(.6,.8,.9);o.add(l);scene.add(o);return o})},
    clearLoot(){for(const o of loot)scene.remove(o);loot=[];opening=false;key=key==="reveal"?"":key},
    thumb(kind,rarity){const k=kind*3+rarity;if(thumbs[k])return thumbs[k];const s=new THREE.Scene();s.environment=envTex;s.background=new THREE.Color(["#30383c","#203a50","#4a3814"][rarity]);const o=makeItem(kind,rarity);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;s.add(o,new THREE.HemisphereLight("#ffffff","#665544",1));const d=new THREE.DirectionalLight("#ffe2b8",4.5);d.position.set(3,5,4);s.add(d);
      const cc=new THREE.PerspectiveCamera(31,4/3,.1,50);cc.position.set(c.x+r*1.5,c.y+r*1,c.z+r*3);cc.lookAt(c);
      // draw through the visible canvas so tone mapping matches the scene
      const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(400,300,false);renderer.render(s,cc);thumbs[k]=renderer.domElement.toDataURL("image/jpeg",.88);renderer.setPixelRatio(pr);size();snap=false;step(0);renderer.render(scene,cam);return thumbs[k]},
    advance(s){for(let i=0;i<s*30;i++)step(1/30);renderer.render(scene,cam)}};
  renderer.setAnimationLoop(loop);return api}
