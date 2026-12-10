// ============================================================
//  CARTE « LA SCIERIE » — forêt d'automne, front de 1916
//  coordonnées en mètres réels : x → est, z → sud, y ↑ ; le sol est à y=0, les tranchées descendent à -FD
// ============================================================
MODE='m';
const FD=1.75;
const MAPINFO={id:'foret',base:-FD-0.06,
  spawn:{A:{x:0,z:-26.5,yaw:Math.PI,name:'Cabane de chasse'},B:{x:1,z:26.2,yaw:0,name:'Camion forestier'}},
  pg:{x0:-42,z0:-34,w:84,h:68,lv:[0,-FD,-0.9]}, mb:{x0:-42,x1:42,z0:-34,z1:34}, cam:{x:0,z:0,R:30,y:34,ly:-2},
  sun:{x:0,z:0,ext:62,dir:[-42,34,30]}, lvl:['','',''], out:'Sous-bois', tick:null};
// ---------- matériaux de la forêt (photos CC0 ambientCG) ----------
Object.assign(MAT,{
  leaves:M({color:'#b8a58c'}), mud:M({color:'#7c6a58'}), mud2:M({color:'#6d6054',roughness:.6}), dirt:M({color:'#9b8670'}),
  plankW:M({color:'#8e7d6a'}), duck:M({color:'#6e5d4b'}), bark2:M({color:'#a39886'}), roofR:M({color:'#b9a596',roughness:.7,metalness:.35,side:THREE.DoubleSide}),
  burlap:M({color:'#b7a27f'}), rock:M({color:'#9a9a90'}), rust:M({color:'#a08070',roughness:.6,metalness:.4}), concD:M({color:'#8d8a82'}),
  water:new THREE.MeshStandardMaterial({color:'#2f3b33',roughness:.04,metalness:.25,transparent:true,opacity:.82}),
  wireM:M({color:'#5a4535',roughness:.5,metalness:.6}), paperS:M({color:'#e8e0cc'}), rubberT:M({color:'#1c1c1c',roughness:.92}), glow:new THREE.MeshStandardMaterial({color:'#ffcf7a',emissive:'#ffb347',emissiveIntensity:1.3}),
});
OWNUV.add('rockO'); MAT.rockO=MAT.rock; OWNUV.add('barkO'); MAT.barkO=MAT.bark2; OWNUV.add('roofO'); MAT.roofO=MAT.roofR; OWNUV.add('rustO'); MAT.rustO=MAT.rust;
Object.assign(TXS,{leaves:3.2,mud:2.4,mud2:2.2,dirt:2.6,plankW:2.0,duck:1.2,burlap:1.8,rock:2.2,rust:1.6,concD:3,roofR:1.6});
const SURF_EXTRA=({leaves:'grass',mud:'grass',mud2:'mud',dirt:'grass',plankW:'wood',duck:'wood',water:'water',concD:'stone',rock:'stone',burlap:'grass'});
const FPH={leaves:['Ground041',1,1,'#d9c8b0'],mud:['Ground023',1,1,'#a89684'],mud2:['Ground038',1,1,'#b0a598'],dirt:['Ground023',1,1,'#c8b6a0'],
  plankW:['Planks032',1,1,'#d6c2a6'],duck:['Planks032',1,1,'#9c8670'],bark2:['Bark001',2,1,'#bdb2a0'],roofR:['CorrugatedSteel007C',1,1,'#c8b4a4'],
  burlap:['Fabric010',1,1,'#e2cfa6'],rock:['Rock006',1,1,'#b8b8ac'],rust:['Rust004',1,1,'#b89a88'],concD:['Concrete034',1,2,'#9c978c']};
for(const k in FPH){ const [name,au,av,tint]=FPH[k]; photoTex(name,(c,nm)=>{ const mt=MAT[k]; c.repeat.set(au,av); nm.repeat.set(au,av); mt.map=c; mt.normalMap=nm; mt.normalScale=new THREE.Vector2(1,1); mt.color.set(tint); mt.needsUpdate=true; }); }
antiTile(MAT.leaves,0.45); antiTile(MAT.mud2,0.35);
// feuillage d'automne et aiguilles de sapin
function leafTexOf(seed,h0,h1,s0,l0,needle){ const t=canvasTex(512,(g,s)=>{ g.clearRect(0,0,s,s); const r=rng(seed);
  g.strokeStyle='rgba(60,45,30,.9)'; g.lineWidth=3; for(let i=0;i<8;i++){ g.beginPath(); const x=s/2+(r()-.5)*s*.3; g.moveTo(x,s*.95); g.quadraticCurveTo(x+(r()-.5)*s*.5,s*.55,s*(.1+r()*.8),s*(.08+r()*.5)); g.stroke(); }
  const n=needle?1400:480; for(let i=0;i<n;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*s*.46; const x=s/2+Math.cos(a)*d, y=s*.48+Math.sin(a)*d*.95;
    const L=needle?s*(.02+r()*.015):s*(.035+r()*.03), h=h0+r()*(h1-h0), l=l0+r()*20+(y<s*.4?6:0); g.save(); g.translate(x,y); g.rotate(r()*Math.PI*2);
    g.fillStyle=`hsl(${h},${s0+r()*25}%,${l}%)`; g.beginPath(); g.ellipse(0,0,L,needle?L*.16:L*.5,0,0,Math.PI*2); g.fill(); g.restore(); } }); t.colorSpace=THREE.SRGBColorSpace; return t; }
MAT.leafA=new THREE.MeshStandardMaterial({map:leafTexOf(11,18,52,45,30,false),alphaTest:.5,side:THREE.DoubleSide,roughness:.8});
MAT.leafG=new THREE.MeshStandardMaterial({map:leafTexOf(12,60,95,25,22,false),alphaTest:.5,side:THREE.DoubleSide,roughness:.8});
MAT.leafS=new THREE.MeshStandardMaterial({map:leafTexOf(13,95,140,22,14,true),alphaTest:.5,side:THREE.DoubleSide,roughness:.85});
MAT.fern=new THREE.MeshStandardMaterial({map:leafTexOf(14,35,80,35,24,false),alphaTest:.5,side:THREE.DoubleSide,roughness:.85});
OWNUV.add('fern');

// ---------- outils ----------
const FR=rng(1916);
function rgeo(geo,mat,x,y,z,ry=0,rx=0,rz=0){ geo.rotateZ(rz); geo.rotateX(rx); geo.rotateY(ry); geo.translate(x,y,z); addRaw(mat,geo); }
function cylAt(mat,r1,r2,len,x,y,z,ry,rx,rz,seg=10){ rgeo(new THREE.CylinderGeometry(r1,r2,len,seg),mat,x,y,z,ry,rx,rz); }
// tronc couché : cylindre visuel + petits blocs de collision le long de l'axe
function logAt(x,z,len,r,ang,y=0){ const g=new THREE.CylinderGeometry(r,r*0.92,len,12); g.rotateZ(Math.PI/2); g.rotateY(-ang); g.translate(x,y+r,z); addRaw('barkO',g);
  for(const s of [-1,1]){ const e=new THREE.CircleGeometry(r*0.95,12); e.rotateY(Math.PI/2*s); e.translate(s*len/2,0,0); e.rotateY(-ang); e.translate(x,y+r,z); addRaw('duck',e); }
  const n=Math.ceil(len/0.6); for(let i=0;i<=n;i++){ const t=-len/2+len*i/n, cx=x+Math.cos(ang)*t, cz=z+Math.sin(ang)*t; addBox(cx-r*0.75,cx+r*0.75,y,y+r*2,cz-r*0.75,cz+r*0.75,'duck'); } }
function rockAt(x,z,s,seed,sy=0.7){ const g=new THREE.IcosahedronGeometry(s,2); const p=g.attributes.position, r=rng(seed);
  const k1=r()*9, k2=r()*9; for(let i=0;i<p.count;i++){ const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i); const f=1+0.22*Math.sin(vx*2.3/s+k1)*Math.cos(vz*1.9/s+k2)+0.12*(r()-.5); p.setXYZ(i,vx*f,Math.max(vy*f*sy,-s*0.25),vz*f); }
  g.computeVertexNormals(); const uv=new Float32Array(p.count*2); for(let i=0;i<p.count;i++){ uv[i*2]=(p.getX(i)+p.getZ(i))*0.4; uv[i*2+1]=p.getY(i)*0.4; } g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.rotateY(r()*6); g.translate(x,0,z); addRaw('rockO',g); addBox(x-s*0.75,x+s*0.75,-0.2,s*sy*0.9,z-s*0.75,z+s*0.75,'rock'); }
function sandbags(xa,za,xb,zb,rows=2,solid=true){ const L=Math.hypot(xb-xa,zb-za), n=Math.max(1,Math.round(L/0.52)), ang=Math.atan2(zb-za,xb-xa);
  for(let k=0;k<rows;k++) for(let i=0;i<n-(k%2);i++){ const t=(i+0.5+(k%2)*0.5)/n, x=xa+(xb-xa)*t, z=za+(zb-za)*t;
    const g=new RoundedBoxGeometry(0.5,0.17,0.3,2,0.06); g.rotateY(-ang+(FR()-.5)*0.15); g.translate(x,0.085+k*0.16,z); addRaw('burlap',g); }
  if(solid){ const x0=Math.min(xa,xb)-0.15,x1=Math.max(xa,xb)+0.15,z0=Math.min(za,zb)-0.15,z1=Math.max(za,zb)+0.15; addBox(x0,x1,-0.05,rows*0.16+0.02,z0,z1,'burlap'); } }
function crate(x,z,y=0,s=0.6,ang=0){ const g=new THREE.BoxGeometry(s,s*0.7,s*1.3); g.rotateY(ang); g.translate(x,y+s*0.35,z); addRaw('duck',g);
  const l=new THREE.BoxGeometry(s*1.02,s*0.08,s*1.32); l.rotateY(ang); l.translate(x,y+s*0.55,z); addRaw('plankW',l); addBox(x-s*0.6,x+s*0.6,y,y+s*0.7,z-s*0.6,z+s*0.6,'duck'); }
function barrel(x,z,y=0,tip=false){ if(tip){ cylAt('rustO',0.3,0.3,0.88,x,y+0.3,z,FR()*3,0,Math.PI/2,14); addBox(x-.4,x+.4,y,y+.6,z-.4,z+.4,'rust'); }
  else { cylAt('rustO',0.3,0.3,0.88,x,y+0.44,z,0,0,0,14); addBox(x-.3,x+.3,y,y+.88,z-.3,z+.3,'rust'); } }
// chevaux de frise et barbelés
function wireLine(x,z0,z1){ for(let z=z0;z<z1-0.2;z+=1.6){ const zc=z+0.8;
    for(const s of [-1,1]){ const g=new THREE.CylinderGeometry(0.04,0.04,1.7,5); g.rotateX(s*0.75); g.translate(x,0.55,zc); addRaw('duck',g); }
    const g=new THREE.CylinderGeometry(0.05,0.05,1.7,5); g.rotateX(Math.PI/2); g.translate(x,0.55,zc); addRaw('duck',g);
    for(let k=0;k<4;k++){ const t=new THREE.TorusGeometry(0.42,0.008,3,18); t.rotateY(Math.PI/2); t.rotateZ((FR()-.5)*0.5); t.translate(x+(FR()-.5)*0.2,0.5,z+0.2+k*0.4); addRaw('wireM',t); } }
  addBox(x-0.45,x+0.45,0,1.0,z0,z1,'wireM'); }
function fernAt(x,z,s,seed){ addG('fern',leafCards(x,s*0.45,z,s,s*0.45,s,Math.round(5+s*s*14),Math.max(0.35,s*0.7),seed)); }

// ---------- relief : tranchées en zigzag et ruisseau creusés dans le sol ----------
const W2=0.8; const TR=[]; // rectangles creusés [x0,x1,z0,z1]
{ const bays=10, z0=-31, z1=31, L=(z1-z0)/bays; let xPrev=null;
  for(let i=0;i<bays;i++){ const xc=i%2?-22:-26.5, a=z0+i*L, b=a+L; TR.push([xc-W2,xc+W2,a-(i?W2:0),b+(i<bays-1?W2:0)]);
    if(xPrev!==null) TR.push([Math.min(xPrev,xc)-W2,Math.max(xPrev,xc)+W2,a-W2,a+W2]); xPrev=xc; } }
const COMM=[-22-W2,-11.6,1.2,2.8]; TR.push(COMM);           // boyau de communication vers la scierie
const DUG=[-33.4,-27.3,-6.2,-2.6]; TR.push(DUG);           // abri souterrain
const ST=[]; { const segs=[[22.5,25.8,-34,-20],[24,27.3,-20.4,-9],[23,26.3,-9.4,2],[24.5,27.8,1.6,13],[23.5,26.8,12.6,24],[25,28.3,23.6,34]]; for(const s of segs) ST.push(s); }
const PLAY=[-41,41,-33,33];
const ISIN=(r,x,z,m=0)=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m;
for(const r of sub([PLAY],TR.concat(ST))) B('leaves',r[0],r[1],-FD-0.06,0,r[2],r[3]);
// sol de la forêt hors zone de jeu (visuel) + murs invisibles
for(const r of [[-160,-41,-160,160],[41,160,-160,160],[-41,41,-160,-33],[-41,41,33,160]]) B('leaves',r[0],r[1],-0.03,0,r[2],r[3],false);
for(const r of [[-42,-41,-34,34],[41,42,-34,34],[-41,41,-34,-33],[-41,41,33,34]]) addBox(r[0],r[1],-3,12,r[2],r[3],'wall');
// fond des tranchées : boue + caillebotis
for(const r of TR){ B('mud2',r[0],r[1],-FD-0.06,-FD,r[2],r[3]); const alongZ=(r[3]-r[2])>(r[1]-r[0]); if(r===DUG) continue;
  const cx=(r[0]+r[1])/2, cz=(r[2]+r[3])/2;
  if(alongZ){ for(let z=r[2]+0.15;z<r[3]-0.1;z+=0.3) B('duck',cx-0.38,cx+0.38,-FD,-FD+0.04,z,z+0.17,false); B('duck',cx-0.32,cx-0.24,-FD,-FD+0.02,r[2],r[3],false); B('duck',cx+0.24,cx+0.32,-FD,-FD+0.02,r[2],r[3],false); }
  else { for(let x=r[0]+0.15;x<r[1]-0.1;x+=0.3) B('duck',x,x+0.17,-FD,-FD+0.04,cz-0.38,cz+0.38,false); } }
// parois : planches de coffrage là où la tranchée touche la terre, piquets, sacs de sable sur le parapet
{ const open=(x,z)=>TR.some(t=>ISIN(t,x,z)); const E=0.02;
  const edges=[]; for(const r of TR){
    // 4 côtés : on garde les morceaux qui donnent sur la terre
    const sides=[['x',r[0],-1,r[2],r[3]],['x',r[1],1,r[2],r[3]],['z',r[2],-1,r[0],r[1]],['z',r[3],1,r[0],r[1]]];
    for(const [ax,c,s,a0,a1] of sides){ let run=null; const step=0.1;
      for(let a=a0;a<=a1+1e-6;a+=step){ const px=ax==='x'?c+s*E:a, pz=ax==='x'?a:c+s*E; const solid=!open(px,pz)&&!ST.some(t=>ISIN(t,px,pz));
        if(solid&&run===null) run=a; if((!solid||a+step>a1+1e-6)&&run!==null){ const end=solid?a1:a; if(end-run>0.25) edges.push([ax,c,s,run,end,r]); run=null; } } } }
  for(const [ax,c,s,a,b,r] of edges){ const L=b-a, d=0.05;
    if(ax==='x') B('plankW',s>0?c-d:c,s>0?c:c+d,-FD,-0.08,a,b,false); else B('plankW',a,b,-FD,-0.08,s>0?c-d:c,s>0?c:c+d,false);
    for(let t=a+0.3;t<b-0.2;t+=1.5){ if(ax==='x') B('duck',s>0?c-0.11:c,s>0?c:c+0.11,-FD,0.25,t,t+0.11,false); else B('duck',t,t+0.11,-FD,0.25,s>0?c-0.11:c,s>0?c:c+0.11,false); }
    // parapet de sacs de sable côté est (face à la scierie) et sur les traverses
    if(r!==DUG&&L>0.9&&(s>0||ax==='z')&&FR()<0.85){ const o=0.35*s; if(ax==='x') sandbags(c+o,a+0.2,c+o,b-0.2,2); else sandbags(a+0.2,c+o,b-0.2,c+o,2); }
  }
  // banquettes de tir le long des baies nord-sud (côté est), pour voir par-dessus le parapet
  for(const r of TR){ if(r===DUG||r===COMM) continue; const alongZ=(r[3]-r[2])>(r[1]-r[0]); if(!alongZ) continue;
    const z0=r[2]+1.1, z1=r[3]-1.1; if(z1-z0<1.5) continue; B('dirt',r[1]-0.5,r[1],-FD,-FD+0.72,z0,z1); B('duck',r[1]-0.52,r[1],-FD+0.72,-FD+0.76,z0,z1,false); }
  // marches de sortie : aux deux bouts, au milieu, et à l'arrivée du boyau
  const stepsX=(x0,x1,z0,z1,dir)=>{ for(let k=0;k<5;k++){ const h=-FD+(k+1)*0.35; const a=dir>0?x1-(5-k)*0.32:x0+(5-k)*0.32; if(dir>0) B('dirt',a,x1,-FD,h,z0,z1); else B('dirt',x0,a,-FD,h,z0,z1); } };
  const stepsZ=(x0,x1,z0,z1,dir)=>{ for(let k=0;k<5;k++){ const h=-FD+(k+1)*0.35; const a=dir>0?z1-(5-k)*0.32:z0+(5-k)*0.32; if(dir>0) B('dirt',x0,x1,-FD,h,a,z1); else B('dirt',x0,x1,-FD,h,z0,a); } };
  const f=TR[0]; stepsZ(f[0],f[1],f[2],f[2]+1.6,-1);
  const l=TR.filter(t=>t!==COMM&&t!==DUG&&(t[3]-t[2])>(t[1]-t[0])).pop(); stepsZ(l[0],l[1],l[3]-1.6,l[3],1);
  stepsX(COMM[1]-1.6,COMM[1],COMM[2],COMM[3],1);
  const NS=TR.filter(t=>t!==COMM&&t!==DUG&&(t[3]-t[2])>(t[1]-t[0]));
  for(const r of [NS[2],NS[7]]){ const zc=(r[2]+r[3])/2-0.8; for(let k=0;k<5;k++) B('dirt',r[0],r[0]+0.75,-FD,-FD+(k+1)*0.35,zc+k*0.32,zc+1.6); }
  // abri : toit de rondins et de sacs, lampe tempête, couchette, caisses
  B('duck',DUG[0]-0.2,DUG[1]+0.1,0.02,0.5,DUG[2]-0.2,DUG[3]+0.2); for(let x=DUG[0];x<DUG[1];x+=0.36) cylAt('barkO',0.13,0.13,DUG[3]-DUG[2]+0.5,x+0.18,0.62,(DUG[2]+DUG[3])/2,0,Math.PI/2,0,8);
  
  B('dirt',DUG[0]-1.2,DUG[1]+0.3,0,0.55,DUG[2]-1.0,DUG[3]+1.0,false);
  for(let x=DUG[0]+0.3;x<DUG[1];x+=1.5) B('duck',x,x+0.14,-FD,0.02,DUG[2]+0.05,DUG[2]+0.18,false);
  B('duck',DUG[0]+0.1,DUG[0]+0.9,-FD,-FD+0.45,DUG[2]+0.2,DUG[3]-0.2); B('burlap',DUG[0]+0.12,DUG[0]+0.88,-FD+0.45,-FD+0.55,DUG[2]+0.25,DUG[3]-0.25,false);
  crate(DUG[0]+2.2,DUG[3]-0.55,-FD,0.55,0.3); crate(DUG[0]+2.9,DUG[3]-0.5,-FD,0.5,-0.2);
  B('rust',DUG[0]+1.6,DUG[0]+1.75,-FD+0.9,-FD+1.15,DUG[2]+0.3,DUG[2]+0.45,false); B('glow',DUG[0]+1.62,DUG[0]+1.73,-FD+0.95,-FD+1.08,DUG[2]+0.32,DUG[2]+0.43,false);
}
// ruisseau : lit de vase, eau, pierres pour remonter, passerelle
for(const r of ST){ B('mud2',r[0],r[1],-FD-0.06,-0.92,r[2],r[3]); addBox(r[0],r[1],-0.92,-0.9,r[2],r[3],'water'); }
{ const wg=[]; for(const r of ST){ const g=new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]); g.rotateX(-Math.PI/2); g.translate((r[0]+r[1])/2,-0.74,(r[2]+r[3])/2); wg.push(g); }
  const water=new THREE.Mesh(mergeGeometries(wg,false),MAT.water); water.renderOrder=1; scene.add(water);
  for(const [x,z] of [[23.2,-26],[27,-14],[23.6,-4],[27.4,7],[24.1,18],[27.9,29]]){ rockAt(x,z,0.55,Math.round(x*z),0.9); }
  for(const [x,z] of [[24.6,-15],[26.4,9],[25.3,20]]) B('rock',x-0.4,x+0.4,-0.92,-0.46,z-0.4,z+0.4);
  const bz=0.0; B('duck',22,30,-0.06,0.08,bz-1.0,bz+1.0); for(const x of [22.2,24.3,26.1,28,29.8]) B('duck',x-0.1,x+0.1,-1,0.08,bz-1.05,bz-0.85,false), B('duck',x-0.1,x+0.1,-1,0.08,bz+0.85,bz+1.05,false);
  B('duck',22,30,0.7,0.78,bz-1.0,bz-0.92,false); for(const x of [22.2,26.1,29.8]) B('duck',x-0.05,x+0.05,0.08,0.78,bz-1.0,bz-0.92,false); }

// ---------- la scierie ----------
{ const X0=-9, X1=11, Z0=-5.5, Z1=5.5, H=3.4, t=0.16, fl=0.12;
  B('concD',X0-0.3,X1+0.3,-0.25,fl,Z0-0.3,Z1+0.3);
  wall('z',X0,Z0,Z1,fl,H,t,'plankW',[D(1.35,2.65,fl,2.3),{a:-4,b:-2.6,lo:1.1,hi:2.1}]);
  wall('z',X1,Z0,Z1,fl,H,t,'plankW',[{a:-3.6,b:0.6,lo:fl,hi:3.0},{a:2.4,b:3.9,lo:1.1,hi:2.1}]);
  wall('x',Z0,X0,X1,fl,H,t,'plankW',[D(5.2,6.6,fl,2.3),{a:-6,b:-4.6,lo:1.1,hi:2.1},{a:0,b:1.4,lo:1.1,hi:2.1},{a:8.5,b:8.9,lo:1.2,hi:1.45}]);
  wall('x',Z1,X0,X1,fl,H,t,'plankW',[D(-4.6,-3.2,fl,2.3),{a:1,b:2.4,lo:1.1,hi:2.1},{a:6,b:7.4,lo:1.1,hi:2.1},{a:-7.6,b:-7.2,lo:1.2,hi:1.45},{a:8.9,b:10.6,lo:fl,hi:1.7}]);
  for(const [a,b] of [[-4,-2.6],[2.4,3.9]]) for(const x of [X0,X1]) B('duck',x-0.12,x+0.12,1.0,1.1,a-0.05,b+0.05,false);
  // soubassement en pierre et poteaux d'angle
  for(const [x0,x1,z0,z1] of [[X0-0.12,X1+0.12,Z0-0.14,Z0+0.1],[X0-0.12,X1+0.12,Z1-0.1,Z1+0.14]]) B('rock',x0,x1,fl,0.5,z0,z1,false);
  for(const x of [X0,X1]) for(const z of [Z0,Z1]) B('duck',x-0.14,x+0.14,0,H+0.05,z-0.14,z+0.14);
  // bureau dans le coin nord-ouest
  wall('x',-1.5,X0,-4,fl,H-0.2,0.1,'plankW',[D(-6.3,-5.3,fl,2.2)]); wall('z',-4,Z0,-1.5,fl,H-0.2,0.1,'plankW',[{a:-4.2,b:-2.8,lo:1.0,hi:2.0}]);
  B('duck',-8.6,-6.8,fl,0.86,-5.1,-4.3); B('plankW',-8.7,-6.7,0.86,0.92,-5.2,-4.2,false); crate(-5,-4.6,fl,0.5,0.4); B('paperS',-8.4,-7.2,0.92,0.93,-4.9,-4.5,false);
  // banc de sciage : table, lame circulaire, bille de bois, moteur
  B('rust',-3,7,fl,0.9,-0.55,0.55); B('plankW',-3.1,7.1,0.9,0.98,-0.65,0.65,false);
  { const g=new THREE.CylinderGeometry(0.75,0.75,0.025,40); g.rotateX(Math.PI/2); g.translate(2,1.05,0); addRaw('steel',g); const h=new THREE.CylinderGeometry(0.12,0.12,0.12,12); h.rotateX(Math.PI/2); h.translate(2,1.05,0); addRaw('rustO',h); }
  { const g=new THREE.CylinderGeometry(0.36,0.33,5.2,14); g.rotateZ(Math.PI/2); g.translate(-0.4,1.35,0); addRaw('barkO',g); addBox(-3,2.2,0.98,1.72,-0.38,0.38,'duck'); }
  B('rust',1.2,2.9,fl,0.95,0.7,1.5); cylAt('rustO',0.22,0.22,0.5,2,0.75,1.75,0,Math.PI/2,0,14);
  // convoyeur à rouleaux
  B('rust',1,9,0.75,0.82,3.2,3.35); B('rust',1,9,0.75,0.82,4.15,4.3); for(let x=1.2;x<9;x+=0.5) cylAt('steel',0.06,0.06,1.0,x,0.86,3.75,0,Math.PI/2,0,8);
  for(const x of [1.2,5,8.8]) for(const z of [3.25,4.2]) B('rust',x-0.05,x+0.05,fl,0.8,z-0.05,z+0.05);
  addBox(1,9,fl,0.92,3.2,4.3,'rust');
  // pile de grumes à l'intérieur, établi, fûts
  for(let k=0;k<3;k++) for(let i=0;i<4-k;i++){ const z=-4.6+i*0.72+k*0.36; cylAt('barkO',0.34,0.34,3.0,9.2,fl+0.34+k*0.6,z,0,0,Math.PI/2,12); } addBox(7.6,10.8,fl,1.8,-5.0,-2.0,'duck');
  B('duck',-8.6,-7,fl,0.9,2.8,5.0); B('plankW',-8.7,-6.9,0.9,0.97,2.7,5.1,false); barrel(-2,4.6,fl); barrel(-1.3,4.9,fl,true); crate(4.3,-4.6,fl,0.6,0.2); crate(4.9,-4.4,fl+0.42,0.5,-0.3);
  // charpente et toit en tôle rouillée (pan nord effondré sur la moitié est)
  for(let x=X0;x<=X1+0.01;x+=2.5) B('duck',x-0.08,x+0.08,H-0.1,H+0.06,Z0,Z1,false); B('duck',X0,X1,4.95,5.1,-0.08,0.08,false);
  const roof=(xa,xb,side,droop=0)=>{ const run=Z1+0.4, rise=5.05-H+0.1, L=Math.hypot(run,rise), ang=Math.atan2(rise,run); const g=new THREE.BoxGeometry(xb-xa,0.03,L);
    const uv=g.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setXY(i,uv.getX(i)*(xb-xa)/1.6,uv.getY(i)*L/1.6); } g.rotateX(side*ang+droop); g.translate((xa+xb)/2,(H-0.1+5.05)/2,side*run/2); addRaw('roofO',g); };
  roof(X0-0.3,X1+0.3,1); roof(X0-0.3,3,-1);
  { const g=new THREE.BoxGeometry(7.8,0.03,5.4); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*4.8,uv.getY(i)*3.3); g.rotateX(-0.62); g.rotateZ(0.08); g.translate(7.2,1.75,-3.3); addRaw('roofO',g); addBox(3.6,10.8,fl,1.05,-4.4,-2.6,'roofR'); }
  // pignons triangulaires
  for(const x of [X0,X1]){ const sh=new THREE.Shape(); sh.moveTo(Z0-0.1,H); sh.lineTo(Z1+0.1,H); sh.lineTo(0,5.05); sh.closePath(); const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false}); g.rotateY(-Math.PI/2); g.translate(x+t/2,0,0); addG('plankW',g); }
  // planches arrachées, gravats
  for(let i=0;i<9;i++){ const g=new THREE.BoxGeometry(0.16,0.03,1.4+FR()*1.6); g.rotateY(FR()*3); g.rotateZ((FR()-.5)*0.3); g.translate(4+FR()*6.5,fl+0.02+FR()*0.1,-4.6+FR()*3); addRaw('plankW',g); }
}
// ---------- cabane de chasse (spawn A) et camion forestier (spawn B) ----------
{ const x0=-2.6, x1=2.6, z0=-32.2, z1=-29.2; B('duck',x0,x1,0,0.36,z0,z1); for(let x=x0+0.15;x<x1;x+=1.2) B('duck',x,x+0.14,-0.4,0.36,z1-0.1,z1+0.04,false);
  wall('z',x0,z0,z1,0.36,2.6,0.12,'plankW',[{a:-31.2,b:-30.2,lo:1.3,hi:1.8}]); wall('z',x1,z0,z1,0.36,2.6,0.12,'plankW'); wall('x',z0,x0,x1,0.36,2.9,0.12,'plankW',[{a:-0.6,b:0.6,lo:1.4,hi:1.9}]);
  for(const x of [x0+0.05,x1-0.05]) B('duck',x-0.08,x+0.08,0.36,2.6,z1-0.08,z1+0.08);
  { const g=new THREE.BoxGeometry(x1-x0+0.6,0.04,3.8); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*3.5,uv.getY(i)*2.4); g.rotateX(0.12); g.translate(0,2.85,(z0+z1)/2+0.2); addRaw('roofO',g); }
  B('duck',-2.3,-0.9,0.36,0.82,z0+0.2,z0+0.7); for(const [a,b] of [[0.3,0.36],[0.7,0.76],[1.1,1.16]]) B('duck',a,b+0.6,0.36,0.42,z1-0.3,z1+0.3,false);
  for(const s of [1,2,3]) B('duck',-0.7,0.7,0,0.12*s,z1+0.55-0.18*s,z1+0.73-0.18*s);
  crate(2,-28,0,0.6,0.5); barrel(-2.2,-27.6,0); sandbags(-4.6,-27,-3,-27.4,2);
}
{ const cx=2.6, cz=29.6; // carcasse rouillée, plateau chargé de grumes
  B('rust',cx-3.6,cx+3.4,0.55,0.75,cz-0.9,cz+0.9); B('rust',cx+1.6,cx+3.4,0.75,2.3,cz-1.0,cz+1.0); B('dark',cx+1.65,cx+3.35,1.45,2.1,cz-1.02,cz+1.02,false);
  B('rust',cx+3.4,cx+4.2,0.6,1.4,cz-0.8,cz+0.8); B('plankW',cx-3.6,cx+1.5,0.75,0.85,cz-1.1,cz+1.1);
  for(const s of [-1,1]) B('plankW',cx-3.6,cx+1.5,0.85,1.35,cz+s*1.1-0.04,cz+s*1.1+0.04,false);
  for(const [x,s] of [[cx-2.6,-1],[cx-2.6,1],[cx+2.6,-1],[cx+2.6,1]]){ cylAt('rubberT',0.48,0.48,0.3,x,0.42,cz+s*0.98,0,Math.PI/2,0,16); }
  for(let k=0;k<2;k++) for(let i=0;i<3-k;i++) cylAt('barkO',0.3,0.3,5.4,cx-1.0,1.15+k*0.52,cz-0.6+i*0.6+k*0.3,0,0,Math.PI/2,12);
  addBox(cx-3.6,cx+4.2,0,2.0,cz-1.2,cz+1.2,'rust');
  crate(-3,27.4,0,0.6,0.2); crate(-3.5,28.2,0,0.55,-0.4); barrel(6.4,27.4,0); barrel(7,27.9,0,true);
}
// ---------- chemin forestier, ornières, flaques ----------
{ for(let z=-33;z<33;z+=3){ const x=15.6+Math.sin(z*0.11)*1.2; B('dirt',x-2.2,x+2.2,0,0.012,z,z+3.05,false); B('mud2',x-1.25,x-0.85,0,0.016,z,z+3.05,false); B('mud2',x+0.85,x+1.25,0,0.016,z,z+3.05,false); }
  const pg=[]; for(const [x,z,r] of [[15.4,-21,1.3],[16.8,-6,0.9],[14.6,8,1.6],[16.3,19,1.1],[-7,-14,1.2],[6,13,1.4],[-13,22,0.9],[33,-6,1.0]]){ const g=new THREE.CircleGeometry(r,20); const p=g.attributes.position; for(let i=1;i<p.count;i++){ const f=0.75+0.3*Math.sin(i*1.7); p.setX(i,p.getX(i)*f); p.setY(i,p.getY(i)*(0.7+0.3*Math.cos(i*1.3))); } g.rotateX(-Math.PI/2); g.translate(x,0.02,z); pg.push(g); }
  const puddles=new THREE.Mesh(mergeGeometries(pg,false),new THREE.MeshStandardMaterial({color:'#2e2a24',roughness:.03,metalness:.4})); puddles.receiveShadow=true; scene.add(puddles); MAPINFO.puddles=puddles.material;
}
// ---------- no man's land : barbelés, trous d'obus, troncs, rochers, caisses ----------
wireLine(-16,-27,-18); wireLine(-16,-12,-5); wireLine(-16,8,15); wireLine(-16,20,28);
for(const [x,z,r] of [[-12,-20,2.0],[-9,12,2.4],[6,-14,1.8],[-4,20,1.6],[9,18,2.0]]){ const ring=new THREE.TorusGeometry(r,0.32,6,22); ring.rotateX(Math.PI/2); ring.scale(1,0.5,1); ring.translate(x,0.02,z); addRaw('dirt',ring);
  const d=new THREE.CircleGeometry(r*0.92,22); d.rotateX(-Math.PI/2); d.translate(x,0.015,z); addRaw('mud2',d); }
logAt(8,-19,6.5,0.42,0.4); logAt(-7,15.5,7,0.45,-0.3); logAt(20.2,10,5,0.38,1.25); logAt(33,-21,7,0.5,0.3); logAt(34,17,6,0.45,-0.8); logAt(-37,12,6,0.4,1.4); logAt(6.5,-26,5,0.36,0.1);
for(let k=0;k<2;k++) for(let i=0;i<4-k;i++) cylAt('barkO',0.33,0.33,4,11.3,0.33+k*0.58,-8.4+i*0.68+k*0.34,0,0,Math.PI/2,12); addBox(9.3,13.3,0,1.2,-8.8,-5.9,'duck');
for(let k=0;k<2;k++) for(let i=0;i<3-k;i++) cylAt('barkO',0.3,0.3,3.6,-5,0.3+k*0.52,-10.8+i*0.62+k*0.31,Math.PI/2,Math.PI/2,0,12); addBox(-6.8,-3.2,0,1.3,-11.2,-9.4,'duck');
for(const [x,z,s] of [[31,-12,1.5],[33,-10.4,0.9],[36,4,1.6],[19,-27,1.2],[30,24,1.4],[35.5,26,0.8],[-38,-24,1.4],[-36,24,1.3],[12,24,1.1],[-12,-30,1.0],[20.5,-2.5,0.8],[37,-30,1.2]]) rockAt(x,z,s,Math.round(x*7+z*13));
for(const [x,z,a] of [[-14,-1.5,0.3],[-14.6,-0.6,0],[17.8,-13,0.8],[-19.5,-24,0.2],[-19.5,24.5,-0.3],[7.5,7.5,0.4]]) crate(x,z,0,0.6,a);
for(const [x,z,tip] of [[-13.2,4.2,false],[-12.6,4.8,true],[12.5,-1.8,false],[29.5,-31,true]]) barrel(x,z,0,tip);
// charrette abandonnée au bord du chemin
{ const cx=19.2, cz=-12; B('plankW',cx-1.1,cx+1.1,0.55,0.65,cz-0.75,cz+0.75); for(const s of [-1,1]) B('plankW',cx-1.1,cx+1.1,0.65,1.0,cz+s*0.75-0.03,cz+s*0.75+0.03,false);
  cylAt('duck',0.55,0.55,0.08,cx-0.1,0.55,cz-0.85,0,Math.PI/2,0,16); { const g=new THREE.CylinderGeometry(0.55,0.55,0.08,16); g.rotateX(Math.PI/2); g.rotateZ(1.1); g.translate(cx+0.3,0.12,cz+1.3); addRaw('duck',g); }
  cylAt('duck',0.04,0.04,2.4,cx-2.1,0.45,cz-0.35,0,0,Math.PI/2-0.2,6); cylAt('duck',0.04,0.04,2.4,cx-2.1,0.45,cz+0.35,0,0,Math.PI/2-0.2,6); addBox(cx-1.1,cx+1.1,0,1.0,cz-0.8,cz+0.8,'duck'); }

// ---------- zones (HUD + mini-carte) ----------
const ZF=(name,x0,x1,z0,z1,c)=>zones.push({name,lvl:0,x0,x1,z0,z1,c,type:'f'});
ZF('Sous-bois',-41,41,-33,33,'#4f6a3c'); ZF('Chemin forestier',13.2,18.2,-33,33,'#a08a68'); ZF('Ruisseau',22.5,28.3,-33,33,'#4b7a9a');
for(const r of TR) ZF(r===DUG?'Abri souterrain':r===COMM?'Boyau vers la scierie':'Tranchées',r[0],r[1],r[2],r[3],r===DUG?'#3c2f22':'#6b5034');
ZF('Scierie',-9,11,-5.5,5.5,'#9a958a'); ZF('Bureau de la scierie',-9,-4,-5.5,-1.5,'#b5b0a4'); ZF('Cabane de chasse',-2.6,2.6,-32.2,-29.2,'#8a6e4f'); ZF('Camion forestier',-1,7,28,31.5,'#8a5a3c');


// ---------- arbres : feuillus d'automne et sapins ----------
{ const r=rng(7);
  function decid(seed){ const rr=rng(seed); const wood=[], leaves=[]; const th=5+rr()*2.5;
    const t=new THREE.CylinderGeometry(0.16,0.32,th,9,6,false); t.translate(0,th/2,0); { const p=t.attributes.position; for(let k=0;k<p.count;k++){ const y=p.getY(k); p.setX(k,p.getX(k)+Math.sin(y*0.7+seed)*0.16); } } t.computeVertexNormals(); wood.push(t);
    const nb=5+Math.floor(rr()*3);
    for(let i=0;i<nb;i++){ const a=i/nb*Math.PI*2+rr()*0.8, tilt=0.5+rr()*0.5, len=2.2+rr()*1.8, y0=th*(0.5+rr()*0.45);
      const bg=new THREE.CylinderGeometry(0.05,0.12,len,6); bg.translate(0,len/2,0); bg.rotateZ(-tilt); bg.rotateY(a); bg.translate(0,y0,0); wood.push(bg);
      const ex=Math.sin(tilt)*len*Math.cos(a), ez=-Math.sin(tilt)*len*Math.sin(a), ey=y0+Math.cos(tilt)*len; const cr=1.5+rr()*0.8; leaves.push(leafCards(ex,ey+0.3,ez,cr,cr*0.8,cr,30,1.35,seed*10+i)); }
    leaves.push(leafCards(0,th+1.4,0,2.2,1.7,2.2,44,1.45,seed*10+9)); return [mergeGeometries(wood,false),mergeGeometries(leaves,false)]; }
  function spruce(seed){ const rr=rng(seed); const wood=[], leaves=[]; const th=10+rr()*4;
    const t=new THREE.CylinderGeometry(0.08,0.3,th,8,4,false); t.translate(0,th/2,0); wood.push(t);
    const tiers=7; for(let k=0;k<tiers;k++){ const f=k/(tiers-1), y=2.2+f*(th-2.6), rad=2.6*(1-f)+0.45; leaves.push(leafCards(0,y,0,rad,0.55+0.25*(1-f),rad,Math.round(10+rad*14),1.0+0.6*(1-f),seed*20+k)); }
    return [mergeGeometries(wood,false),mergeGeometries(leaves,false)]; }
  const VAR=[[decid(3),'leafA'],[decid(8),'leafA'],[decid(15),'leafG'],[spruce(4),'leafS'],[spruce(9),'leafS']];
  const blocked=(x,z,m)=>TR.some(t=>ISIN(t,x,z,m))||ST.some(t=>ISIN(t,x,z,m*0.6))||ISIN([-9,11,-5.5,5.5],x,z,m+1.5)||ISIN([12.8,18.6,-34,34],x,z,0)||Math.hypot(x-0,z+28)<8.5||Math.hypot(x-2,z-28)<8.5||ISIN([-17,-15,-29,29],x,z,0.4);
  const inside=[]; let tries=0; while(inside.length<46&&tries<4000){ tries++; const x=-39+r()*78, z=-31+r()*62; if(blocked(x,z,1.6)) continue; if(inside.some(p=>Math.hypot(p[0]-x,p[1]-z)<4.2)) continue; inside.push([x,z,0.85+r()*0.45]); }
  const outside=[]; tries=0; while(outside.length<340&&tries<20000){ tries++; const x=-90+r()*180, z=-80+r()*160; if(Math.abs(x)<42&&Math.abs(z)<34) continue; if(outside.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.6)) continue; outside.push([x,z,0.9+r()*0.6]); }
  const all=inside.map(p=>p.concat([true])).concat(outside.map(p=>p.concat([false])));
  const parts=VAR.map(()=>[]); all.forEach((p,i)=>parts[(i+((Math.abs(p[0])*3)|0))%VAR.length].push(p));
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), col=new THREE.Color();
  VAR.forEach(([[wg,lg],lm],vi)=>{ const L=parts[vi]; if(!L.length) return; const mat=MAT[lm].clone(); const tm=new THREE.InstancedMesh(wg,MAT.bark2,L.length), cm=new THREE.InstancedMesh(lg,mat,L.length);
    L.forEach(([x,z,s,solid],i)=>{ q.setFromAxisAngle(new THREE.Vector3(0,1,0),r()*6); m4.compose(new THREE.Vector3(x,0,z),q,new THREE.Vector3(s,s*(0.9+r()*0.3),s)); tm.setMatrixAt(i,m4); cm.setMatrixAt(i,m4);
      if(lm==='leafS') col.setHSL(0.3,0.15,0.75+r()*0.2); else col.setHSL(0.06+r()*0.08,0.35+r()*0.3,0.7+r()*0.2); cm.setColorAt(i,col);
      if(solid) addBox(x-0.35*s,x+0.35*s,0,4,z-0.35*s,z+0.35*s,'duck'); });
    tm.castShadow=cm.castShadow=true; cm.receiveShadow=true; tm.receiveShadow=true; scene.add(tm,cm); });
  // fougères et ronces
  let nf=0; tries=0; while(nf<70&&tries<3000){ tries++; const x=-40+r()*80, z=-32+r()*64; if(blocked(x,z,0.6)) continue; fernAt(x,z,0.5+r()*0.7,1000+nf); nf++; }
  for(const p of inside) if(r()<0.5) fernAt(p[0]+1.2,p[1]+0.6,0.7,2000+((p[0]*10)|0));
}
// ---------- brume au ras du sol et feuilles qui tombent ----------
{ const mt=canvasTex(256,(g,s)=>{ g.clearRect(0,0,s,s); const r=rng(5); for(let i=0;i<60;i++){ const x=s*(.2+r()*.6), y=s*(.35+r()*.3), rad=s*(.08+r()*.18); const gr=g.createRadialGradient(x,y,0,x,y,rad); gr.addColorStop(0,'rgba(255,255,255,.22)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,s,s); } });
  const mm=new THREE.SpriteMaterial({map:mt,color:'#d8d6cc',transparent:true,depthWrite:false,opacity:0.5,fog:true}); const sp=[];
  for(let i=0;i<34;i++){ const s=new THREE.Sprite(mm); s.position.set(-40+FR()*80,0.6+FR()*1.2,-32+FR()*64); s.scale.set(9+FR()*8,3+FR()*2,1); s.renderOrder=4; scene.add(s); sp.push(s); }
  const N=160, lg=new THREE.PlaneGeometry(0.09,0.07), lm=new THREE.MeshStandardMaterial({color:'#c46a2a',side:THREE.DoubleSide,roughness:.8}); const fall=new THREE.InstancedMesh(lg,lm,N);
  const LF=[]; const c=new THREE.Color(); for(let i=0;i<N;i++){ LF.push({x:0,y:-1,z:0,vx:0,ph:FR()*6,sp:0.5+FR()*0.6}); c.setHSL(0.04+FR()*0.1,0.6+FR()*0.3,0.35+FR()*0.2); fall.setColorAt(i,c); } scene.add(fall);
  const mo=new THREE.Object3D(); let t=0;
  MAPINFO.tick=(dt,cam)=>{ t+=dt; for(let i=0;i<N;i++){ const f=LF[i]; if(f.y<0.02||Math.hypot(f.x-cam.x,f.z-cam.z)>26){ const a=FR()*6.28, d=2+FR()*22; f.x=cam.x+Math.cos(a)*d; f.z=cam.z+Math.sin(a)*d; f.y=5+FR()*7; }
      f.y-=f.sp*dt; f.x+=Math.sin(t*1.3+f.ph)*dt*0.6+dt*0.25; f.z+=Math.cos(t*0.9+f.ph)*dt*0.4;
      mo.position.set(f.x,f.y,f.z); mo.rotation.set(t*2+f.ph,t*1.6+f.ph*2,t+f.ph); mo.updateMatrix(); fall.setMatrixAt(i,mo.matrix); }
    fall.instanceMatrix.needsUpdate=true; for(const s of sp){ s.position.x+=dt*0.15; if(s.position.x>42) s.position.x=-42; } };
}
// ---------- ambiance : automne humide, soleil voilé, brume ----------
MAPINFO.lights=()=>{ hemi.color.set('#d9dccb'); hemi.groundColor.set('#4b3e2e'); hemi.intensity=0.85; amb.intensity=0.32; sun.color.set('#ffd8a0'); sun.intensity=1.55;
  scene.fog.color.set('#bab8ac'); scene.fog.near=4; scene.fog.far=88; skyU.haze.value=0.9; skyU.hazeC.value.set('#bab8ac').convertLinearToSRGB(); };
MODE='lay';
