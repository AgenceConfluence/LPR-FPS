// ============================================================
//  CARTE « MÖBLÅ » — grand magasin de meubles suédois (parodie), Atlantis, Saint-Herblain
//  un seul niveau ; coordonnées en mètres : x → est, z → sud (vers le parking), y ↑
// ============================================================
MODE='m'; NOSHADOW.add('glassD');
const MAPINFO={id:'meubla',base:-0.05,
  spawn:{A:{x:-24,z:28.5,yaw:0,name:'Parvis de l’entrée'},B:{x:17,z:-26.5,yaw:Math.PI,name:'Restaurant'}},
  pg:{x0:-41,z0:-31,w:82,h:64,lv:[0]}, mb:{x0:-41,x1:41,z0:-31,z1:33}, cam:{x:0,z:10,R:52,y:16,ly:3},
  sun:{x:0,z:0,ext:70,dir:[-50,80,60]}, lvl:['','',''], out:'Parking', tick:null};
const SURF_EXTRA=({floorS:'lino',floorE:'lino',pave:'stone',asph:'stone',rug:'grass',balls:'grass'});
// ---------- matériaux ----------
const BLEU='#0a58b5', JAUNE='#ffd21a';
const ribTex=canvasTex(256,(g,s)=>{ g.fillStyle='#8a8a8a'; g.fillRect(0,0,s,s); for(let x=0;x<s;x+=32){ const gr=g.createLinearGradient(x,0,x+32,0); gr.addColorStop(0,'#6a6a6a'); gr.addColorStop(.25,'#a8a8a8'); gr.addColorStop(.5,'#8a8a8a'); gr.addColorStop(.8,'#767676'); gr.addColorStop(1,'#6a6a6a'); g.fillStyle=gr; g.fillRect(x,0,32,s); } });
const cardTex=canvasTex(512,(g,s)=>{ g.fillStyle='#c79b62'; g.fillRect(0,0,s,s); const r=rng(31); for(let i=0;i<900;i++){ g.fillStyle=`rgba(${r()<.5?90:230},${r()<.5?60:200},40,${r()*0.08})`; g.fillRect(r()*s,r()*s,2+r()*30,1+r()*3); }
  for(let y=0;y<s;y+=128){ g.fillStyle='rgba(160,120,70,.6)'; g.fillRect(0,y+60,s,10); g.fillStyle='rgba(40,40,40,.75)'; g.font='bold 22px sans-serif'; g.fillText(['FLÄTPÄK','MÖBLÅ','ÖPPEN HÄR','2/3','KLÖNK','⚠ LOURD'][(y/128)%6|0],20+(y%3)*40,y+40); g.strokeStyle='rgba(40,40,40,.6)'; g.strokeRect(300,y+20,120,70); } });
const fabTex=canvasTex(128,(g,s)=>{ g.fillStyle='#808080'; g.fillRect(0,0,s,s); const r=rng(19); for(let y=0;y<s;y+=2){ g.fillStyle=`rgba(0,0,0,${0.06+r()*0.06})`; g.fillRect(0,y,s,1); } for(let x=0;x<s;x+=2){ g.fillStyle=`rgba(255,255,255,${0.04+r()*0.05})`; g.fillRect(x,0,1,s); } });
const fabN=normalFrom(fabTex,1.2);
const FAB=(c)=>{ const m=M({color:c,map:fabTex,roughness:.95}); m.normalMap=fabN; return m; };
Object.assign(MAT,{
  floorS:M({color:'#dcd9d2',roughness:.32}), floorE:M({color:'#c8c5bd',roughness:.3}), blueC:M({color:BLEU,map:ribTex,roughness:.45,metalness:.2}), yellowP:M({color:JAUNE,roughness:.45}),
  rackB:M({color:'#1d5fb0',roughness:.4,metalness:.5}), rackO:M({color:'#ee7a14',roughness:.4,metalness:.4}), card:M({map:cardTex,roughness:.9}),
  f1:FAB('#8e9aa6'), f2:FAB('#c9b79c'), f3:FAB('#5b7c5a'), f4:FAB('#b35d4a'), f5:FAB('#3a4f78'), f6:FAB('#e7e2d6'), f7:FAB('#d8a13a'), rug:FAB('#b9ad98'), rug2:FAB('#6e8a99'),
  p1:M({color:'#e8d4b8'}), p2:M({color:'#a9c2b0'}), p3:M({color:'#d9a99a'}), p4:M({color:'#9fb4cf'}), p5:M({color:'#f0e2a8'}), p6:M({color:'#565e66'}),
  birch:M({color:'#f0dfc2'}), blackL:M({color:'#262626',roughness:.35}), whiteL:M({color:'#f4f4f2',roughness:.3}), chrome:M({color:'#c9ccd0',roughness:.2,metalness:.85}),
  shark:M({color:'#4f7fae',roughness:.9}), belly:M({color:'#f2f0ea',roughness:.9}), counterT:M({color:'#3c3f43',roughness:.3}),
  balls:M({color:'#ffffff',roughness:.4}), glassD:MAT.glass, plantPot:M({color:'#d9d4c8'}), tray:M({color:'#c63b2e',roughness:.4}),
});
Object.assign(TXS,{blueC:2.4,card:1.6,f1:0.3,f2:0.3,f3:0.3,f4:0.3,f5:0.3,f6:0.3,f7:0.3,rug:0.4,rug2:0.4,floorS:3,floorE:3});
photoTex('Concrete034',(c,nm)=>{ for(const k of ['floorS','floorE']){ const mt=MAT[k]; const cc=c.clone(), nn=nm.clone(); cc.repeat.set(1,2); nn.repeat.set(1,2); cc.needsUpdate=nn.needsUpdate=true; mt.map=cc; mt.normalMap=nn; mt.normalScale=new THREE.Vector2(0.4,0.4); mt.color.set(k==='floorS'?'#f2efe8':'#dedbd3'); mt.needsUpdate=true; } });
for(const k of ['birch','p1']){ /* bois clair : texture du lycée */ }
MAT.birch=MAT.wood;
// ---------- panneaux et étiquettes (texte dessiné) ----------
function txtTex(lines,w,h,bg,fg,opt={}){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.fillStyle=bg; g.fillRect(0,0,w,h);
  if(opt.border){ g.strokeStyle=opt.border; g.lineWidth=h*0.05; g.strokeRect(h*0.04,h*0.04,w-h*0.08,h*0.08>0?h-h*0.08:h); }
  g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; const L=lines.length;
  lines.forEach((ln,i)=>{ const [t,sz,wt]=Array.isArray(ln)?ln:[ln,1,'900']; g.font=`${wt} ${Math.round(h/L*0.6*sz)}px "Arial Black",Arial,sans-serif`; g.fillText(t,w/2,h*(i+0.5)/L,w*0.94); });
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function sign(lines,x,y,z,w,h,ry=0,bg=JAUNE,fg='#0a3f86',two=true,emis=0.15){ const tx=txtTex(lines,Math.round(256*w/h),256,bg,fg);
  const m=new THREE.MeshStandardMaterial({map:tx,roughness:.5,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:emis});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); p.position.set(x,y,z); p.rotation.y=ry; scene.add(p);
  if(two){ const q=p.clone(); q.rotation.y=ry+Math.PI; q.position.x-=Math.sin(ry)*0.01; q.position.z-=Math.cos(ry)*0.01; scene.add(q); } return p; }
const NOMS=['SÖFFÅ','BÏBLÖTEK','DÖDÖ','PLÅKÅRD','LÜMIÈR','TAPÏ','ASSÏS','BÜRÖ','TABLÅ','KRÜSTÅ','FLÜMP','GLÖMP','SNÖRK','VÅISSEL','KÖSSIN','RIDÖ','PLÅNK','BÖRK','HÄLP','SKRÜVA','DÜVET','MATELÅ','ÉTAGÈR','KÜIZIN','BÄIGNÖR','LÄVABÖ','MIRÖR','SPÄTUL','PLÅID','CHÄIZ'];
const BLAGUES=['montage : 4 h (dans tes rêves)','vis en trop incluses','clé Allèn offerte','existe en 47 gris','vu à la télé de ta tante','garantie 10 ans*','*sauf si tu le montes','livré sans notice','pèse 3 fois ton poids','déjà en rupture'];
let NI=0; function tag(x,z,y,ry){ const n=NOMS[NI%NOMS.length], p=[9,15,29,49,79,129,199,349][(NI*5)%8], b=BLAGUES[(NI*3)%BLAGUES.length]; NI++;
  sign([[n,1.1,'900'],[p+',99 €',1.25,'900'],[b,0.62,'700']],x,y,z,0.42,0.42,ry,'#ffffff','#111111',true,0.05);
  B('blackL',x-0.015,x+0.015,0,y-0.2,z-0.015,z+0.015,false); }
// ---------- repère local pour meubler une alcôve (orientations multiples de 90°) ----------
// F : origine au milieu du fond, u = largeur (vers la droite quand on regarde le fond), v = profondeur (vers l'allée)
function frm(ox,oz,dirV){ const v=dirV==='+x'?[1,0]:dirV==='-x'?[-1,0]:dirV==='+z'?[0,1]:[0,-1]; const u=[-v[1],v[0]]; return {ox,oz,u,v}; }
function fb(F,mat,u0,u1,y0,y1,v0,v1,solid=true){ const xs=[F.ox+F.u[0]*u0+F.v[0]*v0,F.ox+F.u[0]*u1+F.v[0]*v1], zs=[F.oz+F.u[1]*u0+F.v[1]*v0,F.oz+F.u[1]*u1+F.v[1]*v1];
  B(mat,Math.min(...xs),Math.max(...xs),y0,y1,Math.min(...zs),Math.max(...zs),solid); }
function fpos(F,u,v){ return [F.ox+F.u[0]*u+F.v[0]*v, F.oz+F.u[1]*u+F.v[1]*v]; }
function fang(F){ return Math.atan2(F.v[0],F.v[1]); } // rotation Y qui fait regarder un plan vers l'allée
// ---------- meubles ----------
function sofa(F,u,v,w,col,facing=1){ fb(F,'blackL',u-w/2,u+w/2,0,0.12,v,v+0.9); fb(F,col,u-w/2,u+w/2,0.12,0.42,v,v+0.92); fb(F,col,u-w/2,u+w/2,0.42,0.86,v,v+0.22);
  fb(F,col,u-w/2,u-w/2+0.18,0.42,0.62,v,v+0.92,false); fb(F,col,u+w/2-0.18,u+w/2,0.42,0.62,v,v+0.92,false);
  const n=Math.max(2,Math.round(w/0.8)); for(let i=0;i<n;i++){ const a=u-w/2+0.2+i*(w-0.4)/n; fb(F,col,a+0.02,a+(w-0.4)/n-0.02,0.42,0.52,v+0.24,v+0.9,false); fb(F,'f6',a+0.1,a+(w-0.4)/n-0.1,0.5,0.8,v+0.24,v+0.36,false); } }
function armchair(F,u,v,col){ sofa(F,u,v,0.9,col); }
function rug(F,u,v,w,d,mat='rug'){ fb(F,mat,u-w/2,u+w/2,0,0.015,v,v+d,false); }
function ctable(F,u,v,w,d,h=0.42,mat='birch'){ fb(F,mat,u-w/2,u+w/2,h-0.04,h,v,v+d); for(const a of [u-w/2+0.04,u+w/2-0.08]) for(const b of [v+0.04,v+d-0.08]) fb(F,mat,a,a+0.04,0,h-0.04,b,b+0.04,false); }
function shelf(F,u,v,w,h,mat='whiteL'){ fb(F,mat,u-w/2,u+w/2,0,h,v,v+0.04); for(const a of [u-w/2,u+w/2-0.025]) fb(F,mat,a,a+0.025,0,h,v,v+0.32,false);
  for(let y=0.02;y<h;y+=0.38){ fb(F,mat,u-w/2,u+w/2,y,y+0.02,v,v+0.32,false); let a=u-w/2+0.04; const r=rng(Math.round(u*100+y*10+v*7)); while(a<u+w/2-0.08){ const bw=0.025+r()*0.04, bh=0.2+r()*0.12; if(r()<0.85) fb(F,['f4','f5','f3','f7','p6','f2'][(r()*6)|0],a,a+bw,y+0.02,y+0.02+bh,v+0.05,v+0.27,false); a+=bw+0.004; } }
  fb(F,mat,u-w/2,u+w/2,0,h,v,v+0.32,true); }
function lampF(F,u,v,h=1.6){ const [x,z]=fpos(F,u,v); cylAt('blackL',0.14,0.14,0.03,x,0.015,z); cylAt('blackL',0.012,0.012,h,x,h/2,z,0,0,0,6); cylAt('f6',0.16,0.22,0.28,x,h,z,0,0,0,16); }
function bed(F,u,v,w,col){ fb(F,'birch',u-w/2-0.05,u+w/2+0.05,0,0.3,v,v+2.1); fb(F,'f6',u-w/2,u+w/2,0.3,0.52,v+0.02,v+2.05); fb(F,col,u-w/2-0.02,u+w/2+0.02,0.48,0.58,v+0.55,v+2.08,false);
  fb(F,'birch',u-w/2-0.05,u+w/2+0.05,0.3,1.05,v-0.06,v+0.04); for(const s of [-1,1]) fb(F,'f6',u+s*w/4-0.3,u+s*w/4+0.3,0.52,0.66,v+0.08,v+0.5,false); }
function wardrobe(F,u,v,w,mat='whiteL'){ fb(F,mat,u-w/2,u+w/2,0,2.2,v,v+0.6); fb(F,'chrome',u-0.06,u-0.04,1.0,1.3,v+0.6,v+0.62,false); fb(F,'chrome',u+0.04,u+0.06,1.0,1.3,v+0.6,v+0.62,false); }
function kitchen(F,u0,u1,v){ fb(F,'whiteL',u0,u1,0.1,0.88,v,v+0.6); fb(F,'blackL',u0,u1,0,0.1,v+0.05,v+0.55,false); fb(F,'birch',u0-0.02,u1+0.02,0.88,0.92,v,v+0.64,false);
  fb(F,'whiteL',u0,u1,1.45,2.15,v,v+0.35,false); for(let a=u0+0.3;a<u1;a+=0.6) fb(F,'chrome',a-0.15,a+0.15,0.8,0.82,v+0.6,v+0.62,false);
  fb(F,'chrome',(u0+u1)/2-0.3,(u0+u1)/2+0.3,0.92,0.94,v+0.1,v+0.5,false); fb(F,'whiteL',u1+0.05,u1+0.7,0,2.0,v,v+0.65); }
function chairM(F,u,v,col='birch',back=1){ fb(F,col,u-0.21,u+0.21,0.44,0.48,v-0.21,v+0.21,false); for(const a of [-0.18,0.15]) for(const b of [-0.18,0.15]) fb(F,col,u+a,u+a+0.03,0,0.44,v+b,v+b+0.03,false);
  const bv=back>0?v-0.21:v+0.18; fb(F,col,u-0.21,u+0.21,0.48,0.92,bv,bv+0.03,false); }
function dtable(F,u,v,w,d){ ctable(F,u,v,w,d,0.75,'birch'); for(let i=0;i<Math.round(w/0.65);i++){ const a=u-w/2+0.33+i*0.65; chairM(F,a,v-0.35,'birch',-1); chairM(F,a,v+d+0.35,'birch',1); } }
function shark(x,y,z,ry,s=1){ const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.SphereGeometry(0.5,18,12),MAT.shark); body.scale.set(1,0.32,0.3); g.add(body);
  const bel=new THREE.Mesh(new THREE.SphereGeometry(0.5,18,12),MAT.belly); bel.scale.set(0.92,0.26,0.27); bel.position.y=-0.035; g.add(bel);
  const fin=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.22,4),MAT.shark); fin.position.set(0.02,0.18,0); fin.rotation.z=-0.3; g.add(fin);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.3,4),MAT.shark); tail.position.set(-0.58,0.05,0); tail.rotation.z=Math.PI/2+0.4; tail.scale.z=0.3; g.add(tail);
  for(const s2 of [-1,1]){ const e=new THREE.Mesh(new THREE.SphereGeometry(0.022,8,6),MAT.blackL); e.position.set(0.36,0.05,s2*0.1); g.add(e); const pf=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.18,4),MAT.shark); pf.position.set(0.1,-0.08,s2*0.14); pf.rotation.x=s2*1.2; g.add(pf); }
  g.position.set(x,y+0.15*s,z); g.rotation.y=ry; g.scale.setScalar(s); g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); scene.add(g); }
function plantPot(x,z,s=0.6){ cylAt('plantPot',0.22*s/0.6,0.17*s/0.6,0.4*s/0.6,x,0.2*s/0.6,z,0,0,0,14); addG('leaf',leafCards(x,0.4*s/0.6+s*0.7,z,s*0.55,s*0.8,s*0.55,Math.round(10+s*s*20),Math.max(0.3,s*0.6),Math.round(x*31+z*17))); addBox(x-0.25,x+0.25,0,0.5,z-0.25,z+0.25,'plantPot'); }
function frameArt(F,u,y,v,w,h,col){ fb(F,'blackL',u-w/2,u+w/2,y,y+h,v,v+0.03,false); fb(F,col,u-w/2+0.05,u+w/2-0.05,y+0.05,y+h-0.05,v+0.03,v+0.035,false); }
OWNUV.add('rockO');
// ---------- l'enveloppe du magasin ----------
const MX0=-35, MX1=35, MZ0=-30, MZ1=22, MHW=9;
B('floorS',MX0,MX1,-0.12,0,MZ0,MZ1); B('slab',MX0-0.3,MX1+0.3,MHW,MHW+0.4,MZ0-0.3,MZ1+0.3);
wall('x',MZ0,MX0,MX1,0,MHW,0.3,'blueC'); wall('z',MX0,MZ0,MZ1,0,MHW,0.3,'blueC'); wall('z',MX1,MZ0,MZ1,0,MHW,0.3,'blueC');
wall('x',MZ1,MX0,MX1,0,MHW,0.3,'blueC',[{a:-28,b:-20,lo:0,hi:3.4},{a:16,b:24,lo:0,hi:3.4}]);
// doublage intérieur blanc, bandeau jaune, enseigne
B('white',MX0+0.15,MX0+0.2,0,MHW,MZ0,MZ1,false); B('white',MX1-0.2,MX1-0.15,0,MHW,MZ0,MZ1,false); B('white',MX0,MX1,0,MHW,MZ0+0.15,MZ0+0.2,false);
for(const [a,b] of [[MX0,-28],[-20,16],[24,MX1]]) B('white',a,b,0,MHW,MZ1-0.2,MZ1-0.15,false); B('white',-28,-20,3.4,MHW,MZ1-0.2,MZ1-0.15,false); B('white',16,24,3.4,MHW,MZ1-0.2,MZ1-0.15,false);
B('yellowP',MX0-0.32,MX1+0.32,MHW-1.6,MHW+0.4,MZ1+0.15,MZ1+0.32,false); B('yellowP',MX0-0.32,MX0-0.15,MHW-1.6,MHW+0.4,MZ0,MZ1+0.3,false); B('yellowP',MX1+0.15,MX1+0.32,MHW-1.6,MHW+0.4,MZ0,MZ1+0.3,false);
sign([['MÖBLÅ',1,'900']],-3,5.2,MZ1+0.34,14,3.2,0,BLEU,JAUNE,false,0.25);
sign([['Monte-le toi-même (si tu survis)',1,'700']],-3,3.0,MZ1+0.34,9,0.7,0,BLEU,'#ffffff',false,0.2);
sign([['ENTRÉE',1,'900']],-24,3.9,MZ1+0.33,4,0.8,0,JAUNE,BLEU,false,0.2); sign([['SORTIE',1,'900']],20,3.9,MZ1+0.33,4,0.8,0,JAUNE,BLEU,false,0.2);
// auvents vitrés au-dessus des portes, portes vitrées ouvertes
for(const cx of [-24,20]){ B('chrome',cx-5,cx+5,3.55,3.7,MZ1,MZ1+3.2,false); B('glassD',cx-5,cx+5,3.7,3.72,MZ1,MZ1+3.2,false); for(const s of [-1,1]) B('chrome',cx+s*4.8-0.06,cx+s*4.8+0.06,0,3.6,MZ1+3.0,MZ1+3.12);
  for(const s of [-1,1]) B('glassD',cx+s*3.2-0.9,cx+s*3.2+0.9,0,2.6,MZ1-0.05,MZ1+0.05,false); }
// éclairage : rangées de luminaires
lamps(MX0+1,MX1-1,MZ0+1,MZ1-1,MHW-0.6,5.5);
// ---------- parvis (10 m devant l'entrée) et parking en toile de fond ----------
B('pave',-40,40,-0.12,0,MZ1,32);
B('asph',-160,160,-0.14,-0.02,32,170,false); B('asph',-160,MX0-0.3,-0.14,-0.02,-120,32,false); B('asph',MX1+0.3,160,-0.14,-0.02,-120,32,false); B('asph',MX0,MX1,-0.14,-0.02,-120,MZ0,false);
for(let x=-150;x<150;x+=2.6) for(const z of [36,48,58,70,80,92]) B('white',x,x+0.12,-0.02,-0.01,z,z+5,false);
for(const r of [[-41,-40,-31,33],[40,41,-31,33],[-41,41,32,33]]) addBox(r[0],r[1],-1,12,r[2],r[3],'wall');
{ const r=rng(77); const CC=['#b9bcc0','#2f3236','#7a1f22','#f2f2ef','#284a78','#5f6668','#c9b26a','#3e5d3a'];
  CC.forEach((c,i)=>{ MAT['car'+i]=M({color:c,roughness:.3,metalness:.5}); }); MAT.carWin=M({color:'#20262c',roughness:.1,metalness:.6}); OWNUV.add('carWin'); for(let i=0;i<8;i++) OWNUV.add('car'+i);
  for(let i=0;i<130;i++){ const row=[36,48,58,70,80,92][i%6], x=-150+((i*7.3+r()*3)%296); if(r()<0.25) continue; const z=row+(r()<.5?0.2:2.6)+2.3, ci=(r()*CC.length)|0, flip=r()<.5?0:Math.PI, cx=x+1.1;
    const add=(geo,mat,px,py,pz)=>{ geo.translate(px,py,pz); geo.rotateY(flip); geo.translate(cx,0,z); addRaw(mat,geo); };
    add(new RoundedBoxGeometry(1.8,0.7,4.2,2,0.18),'car'+ci,0,0.62,0); add(new RoundedBoxGeometry(1.6,0.55,2.2,2,0.2),'carWin',0,1.18,-0.2);
    for(const a of [-1.3,1.3]) for(const s2 of [-0.85,0.85]){ const w=new THREE.CylinderGeometry(0.33,0.33,0.24,12); w.rotateZ(Math.PI/2); add(w,'blackL',s2,0.33,a); } }
  // lampadaires, galerie Atlantis au loin
  for(let x=-120;x<=120;x+=30) for(const z of [53,86]){ cylAt('chrome',0.09,0.12,9,x,4.5,z,0,0,0,8); B('blackL',x-0.15,x+1.2,8.8,9.0,z-0.2,z+0.2,false); }
  B('white',-90,90,0,14,118,150,false); B('p6',-90,90,14,15,118,150,false); B('glassD',-20,20,0,9,117.9,118,false);
  sign([['ATLANTIS',1,'900']],0,11.5,117.8,22,3,Math.PI,'#ffffff','#2b2b2b',false,0.2); }
// mobilier du parvis : chariots, mâts, bacs à sacs, bornes, jardinières, abri vélos
for(const [x,z] of [[-36,24],[-12,24],[30,24]]){ for(let i=0;i<4;i++) B('chrome',x+i*0.05,x+i*0.05+0.9,0,1.0,z+i*0.55,z+i*0.55+0.06,false); B('chrome',x-0.1,x+1.1,0,1.1,z-0.1,z+2.4,false); addBox(x-0.1,x+1.1,0,1.1,z-0.1,z+2.4,'wall'); }
for(const x of [-34,-31,-28]){ cylAt('chrome',0.05,0.06,10,x,5,30.5,0,0,0,8); sign([['MÖBLÅ',1,'900']],x+0.75,8.6,30.5,1.4,0.9,0,BLEU,JAUNE,true,0.1); }
for(const x of [-18,-15,-9,-6,6,9,12]) cylAt('yellowP',0.11,0.11,0.9,x,0.45,23.4,0,0,0,10), addBox(x-0.12,x+0.12,0,0.9,23.28,23.52,'wall');
for(const [x,z] of [[-2,26],[2,26],[-2,30],[2,30],[34,29]]){ B('p6',x-0.8,x+0.8,0,0.55,z-0.8,z+0.8); addG('leaf',leafCards(x,1.0,z,0.8,0.5,0.8,26,0.6,Math.round(x*13+z))); }
B('blackL',14,26,0,0.04,28.5,30.5,false); for(let x=14.5;x<26;x+=1.2) B('chrome',x,x+0.06,0,0.9,28.8,30.2,false); addBox(14,26,0,0.9,28.8,30.2,'wall');
B('yellowP',-10,-8.6,0,1.1,28,29); sign([['Sacs',1,'900'],['jaunes',1,'900']],-9.3,1.35,29.02,1.0,0.5,0,'#ffffff',BLEU,false,0.1);
// ---------- zones (mini-carte + HUD) ----------
const ZM=(name,x0,x1,z0,z1,c)=>zones.push({name,lvl:0,x0,x1,z0,z1,c,type:'m'});
ZM('Parking',-41,41,-31,33,'#5c6166'); ZM('Parvis',-41,41,22,33,'#a9a69c'); ZM('Hall d’entrée',MX0,-12,13,MZ1,'#e8d48a'); ZM('Petit Lånd',-20,-12.2,18.3,MZ1,'#f29ac0');
ZM('Exposition',MX0,0,MZ0,13,'#dcd6c8'); ZM('Restaurant',0,MX1,MZ0,-15,'#f2b36a'); ZM('Marché',0,MX1,-15,-1,'#b8d6a4'); ZM('Libre-service',0,MX1,-1,14,'#c9a46e');
ZM('Caisses',-12,14,13,MZ1,'#9ec3e6'); ZM('Bistro',14,MX1,13,MZ1,'#f08c7a');
// ---------- hall d'entrée : sacs, crayons, plan, aire de jeux à balles ----------
wall('x',13,MX0,0,0,3.2,0.12,'white',[{a:-34.5,b:-29.5,lo:0,hi:3.2}]); B('yellowP',MX0,0,3.2,3.4,12.94,13.06,false);
wall('z',-12,13,MZ1,0,3.2,0.12,'white',[{a:17.2,b:19.4,lo:0,hi:3.2}]); sign([['RACCOURCI ➜ CAISSES',1,'900']],-12.08,2.5,18.3,2.2,0.4,-Math.PI/2,JAUNE,BLEU,false,0.1);
for(const x of [-26.5,-22.5]){ B('yellowP',x-0.5,x+0.5,0,0.9,17,17.7); for(let i=0;i<5;i++) B('yellowP',x-0.45,x+0.45,0.9+i*0.03,0.92+i*0.03,17.05,17.65,false); }
B('whiteL',-31,-29.6,0,1.1,16.4,17.6); sign([['Crayons, mètres',1,'800'],['et listes',1,'800']],-30.3,1.5,17.65,1.3,0.55,0,'#ffffff',BLEU,false,0.05);
B('blueC',MX0+0.2,MX0+0.4,0,2.6,15.5,20.5); sign([['PLAN DU MAGASIN',0.8,'900'],['vous êtes ici (perdu)',0.55,'700'],['sortie : bonne chance',0.55,'700']],MX0+0.42,1.6,18,3.6,1.8,Math.PI/2,'#ffffff',BLEU,false,0.1);
sign([['➜ EXPOSITION',1,'900']],-32,2.8,13.08,4,0.6,0,JAUNE,BLEU,false,0.15);
{ // Petit Lånd : bac à balles derrière une barrière
  const PX0=-20, PX1=-12.2, PZ0=18.3, PZ1=MZ1-0.2;
  B('yellowP',PX0,PX1,0,1.0,PZ0,PZ0+0.15); B('yellowP',PX0,PX0+0.15,0,1.0,PZ0,PZ1); B('p5',PX0,PX1,0,0.04,PZ0+0.15,PZ1,false);
  const N=1400, g=new THREE.SphereGeometry(0.05,8,6), im=new THREE.InstancedMesh(g,MAT.balls,N); const r=rng(42), m4=new THREE.Matrix4(), c=new THREE.Color();
  for(let i=0;i<N;i++){ m4.makeTranslation(PX0+0.3+r()*(PX1-PX0-0.5),0.06+r()*0.32,PZ0+0.3+r()*(PZ1-PZ0-0.5)); im.setMatrixAt(i,m4); c.set(['#e63946','#ffd21a','#1d6fd1','#2fb36a','#ff8c1a'][(r()*5)|0]); im.setColorAt(i,c); } scene.add(im);
  addBox(PX0,PX1,0,0.3,PZ0,PZ1,'balls'); sign([['PETIT LÅND',1,'900'],['enfants oubliés : accueil',0.55,'700']],(PX0+PX1)/2,2.2,PZ0-0.02,4,1.1,Math.PI,'#f29ac0','#ffffff',true,0.1);
  shark(-17,0.35,20,0.6,1.2); shark(-14.5,0.35,21,2.2,1.0); }
// ---------- exposition : serpentin de pièces témoins ----------
{ const PH=3.0;
  const parts=[[-28,-26.5,13,[[-9,-6.5],[-1,1.2]]],[-21,-30,10,[[-9.5,-7]]],[-14,-26.5,13,[[-1,1.2]]],[-7,-30,10,[[-9.5,-7]]]];
  for(const [x,za,zb,gaps] of parts){ wall('z',x,za,zb,0,PH,0.12,'white',gaps.map(([a,b])=>({a,b,lo:0,hi:PH}))); B('yellowP',x-0.07,x+0.07,PH,PH+0.12,za,zb,false); for(const [a,b] of gaps) sign([['RACCOURCI',1,'900']],x,2.6,(a+b)/2,1.6,0.38,Math.PI/2,JAUNE,BLEU,true,0.15); }
  wall('z',0,MZ0,13,0,PH,0.12,'white',[{a:-29.9,b:-25.5,lo:0,hi:PH},{a:-9,b:-6.5,lo:0,hi:PH}]); sign([['RACCOURCI ➜ MARCHÉ',1,'900']],0,2.6,-7.75,2.2,0.38,Math.PI/2,JAUNE,BLEU,true,0.15);
  // alcôves (pièces témoins) en alternance de chaque côté de l'allée
  const strips=[[MX0+0.2,-28],[-28,-21],[-21,-14],[-14,-7],[-7,0]]; const kinds=['salon','cuisine','chambre','enfants','manger','bureau','sdb','salon2','chambre2'];
  let K=0; const DP=2.3, LEN=4.6;
  const GAPS={'-28':[[-9,-6.5],[-1,1.2]],'-21':[[-9.5,-7]],'-14':[[-1,1.2]],'-7':[[-9.5,-7]],'0':[[-29.9,-25.5],[-9,-6.5]]};
  strips.forEach(([xa,xb],si)=>{ for(const west of [true,false]) for(let z=west?-26.3:-26.3+LEN/2+0.4;z+LEN<9.5;z+=LEN+0.9){
      const za=z, zb=z+LEN; const gp=GAPS[String(Math.round(west?xa:xb))]||[]; if(gp.some(([a,b])=>za<b+0.4&&zb>a-0.4)) continue;
      // cloisons de l'alcôve
      const x0=west?xa:xb-DP, x1=west?xa+DP:xb;
      B('white',x0,x1,0,PH,za,za+0.1); B('white',x0,x1,0,PH,zb-0.1,zb);
      const F=frm(west?xa+0.07:xb-0.07,(za+zb)/2,west?'+x':'-x'); room(kinds[K++%kinds.length],F,LEN,DP,west); } });
  // flèches au sol le long du parcours
  const arrowT=txtTex([['➜',1,'900']],256,256,'#00000000','#9c9a93'); const am=new THREE.MeshStandardMaterial({map:arrowT,transparent:true,depthWrite:false,roughness:.5});
  const arrow=(x,z,dir)=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),am); p.rotation.x=-Math.PI/2; p.rotation.z=dir; p.position.set(x,0.012,z); scene.add(p); };
  strips.forEach(([xa,xb],si)=>{ const cx=(xa+xb)/2, up=si%2===0; for(let z=8;z>-27;z-=6) arrow(cx,z,up?Math.PI/2:-Math.PI/2); });
  for(const [t,x,z] of [['SALONS',-31.5,-12],['CUISINES',-24.5,-12],['CHAMBRES',-17.5,-12],['ENFANTS',-10.5,-12],['BUREAUX',-3.5,-12]]){ sign([[t,1,'900']],x,4.2,z,3.2,0.7,0,JAUNE,BLEU,true,0.2); B('blackL',x-0.01,x+0.01,4.55,MHW,z-0.01,z+0.01,false); }
}
function room(kind,F,LEN,DP,west){ const W=LEN-0.3, uL=-W/2, uR=W/2; const accent=['p1','p2','p3','p4','p5','p6'][(NI+LEN*3|0)%6];
  fb(F,accent,uL,uR,0,2.98,0,0.02,false);
  const art=()=>{ frameArt(F,uL+0.9,1.4,0.02,0.7,0.9,'f'+(1+NI%7)); frameArt(F,uR-1.1,1.6,0.02,0.9,0.6,'f'+(1+(NI+3)%7)); };
  if(kind==='salon'||kind==='salon2'){ rug(F,0,0.6,2.6,1.8,kind==='salon'?'rug':'rug2'); sofa(F,0,0.08,2.2,kind==='salon'?'f1':'f5'); ctable(F,0,1.3,1.1,0.6); armchair(F,uR-0.6,1.2,'f7'); lampF(F,uL+0.4,0.4); shelf(F,uL+0.9,0.05,0.8,1.9); art(); tag(...fpos(F,1.1,1.95),0.9,fang(F)); }
  else if(kind==='cuisine'){ kitchen(F,uL+0.1,uR-0.9,0.05); fb(F,'whiteL',-0.8,0.8,0,0.9,1.25,1.95); fb(F,'birch',-0.85,0.85,0.9,0.94,1.2,2.0,false); chairM(F,-0.4,2.25,'blackL',1); chairM(F,0.4,2.25,'blackL',1); tag(...fpos(F,1.2,2.3),0.9,fang(F)); }
  else if(kind==='chambre'||kind==='chambre2'){ bed(F,0,0.1,1.5,kind==='chambre'?'f4':'f3'); for(const s of [-1,1]){ fb(F,'birch',s*1.15-0.22,s*1.15+0.22,0,0.5,0.05,0.45); cylAt('f6',0.1,0.14,0.18,...(()=>{ const [x,z]=fpos(F,s*1.15,0.25); return [x,0.65,z]; })()); }
    wardrobe(F,uR-0.55,0.05,1.0); rug(F,-0.6,2.25,1.4,0.4); art(); tag(...fpos(F,-1.6,2.4),0.9,fang(F)); }
  else if(kind==='enfants'){ fb(F,'birch',uL+0.1,uL+1.1,0,1.6,0.05,2.0); fb(F,'f7',uL+0.15,uL+1.05,0.3,0.45,0.1,1.95,false); fb(F,'f4',uL+0.15,uL+1.05,1.4,1.55,0.1,1.95,false);
    const [x,z]=fpos(F,0.6,1.0); shark(x,0,z,fang(F)+0.4,1.4); const [x2,z2]=fpos(F,uR-0.8,1.4); shark(x2,0.0,z2,fang(F)-1.0,0.9);
    { const [cx,cz]=fpos(F,uR-0.7,0.6); rgeo(new THREE.ConeGeometry(0.75,1.5,6,1,true),'f7',cx,0.75,cz); addBox(cx-0.5,cx+0.5,0,1.3,cz-0.5,cz+0.5,'f7'); }
    for(let i=0;i<4;i++) fb(F,['f4','f7','f3','f5'][i],-0.6+i*0.32,-0.34+i*0.32,0,0.26,0.1,0.38,false); rug(F,0.3,1.0,1.6,1.4,'rug2'); tag(...fpos(F,1.4,2.3),0.9,fang(F)); }
  else if(kind==='manger'){ rug(F,0,0.5,2.6,1.9); dtable(F,0,0.9,1.9,0.9); fb(F,'birch',uL+0.1,uR-0.1,0,0.75,0.05,0.4); { const [x,z]=fpos(F,0,1.35); cylAt('blackL',0.006,0.006,1.4,x,2.3,z,0,0,0,4); cylAt('f6',0.05,0.32,0.3,x,1.55,z,0,0,0,18); } art(); tag(...fpos(F,1.6,2.4),0.9,fang(F)); }
  else if(kind==='bureau'){ fb(F,'birch',-1.1,1.1,0.72,0.75,0.1,0.85); for(const a of [-1.05,1.0]) fb(F,'blackL',a,a+0.05,0,0.72,0.12,0.8,false); fb(F,'blackL',-0.35,0.35,0.78,1.2,0.25,0.28,false); fb(F,'blackL',-0.08,0.08,0.75,0.78,0.3,0.45,false);
    const [x,z]=fpos(F,0,1.35); cylAt('blackL',0.3,0.3,0.06,x,0.06,z,0,0,0,10); cylAt('chrome',0.03,0.03,0.4,x,0.28,z,0,0,0,6); fb(F,'f5',-0.25,0.25,0.46,0.54,1.1,1.6,false); fb(F,'f5',-0.25,0.25,0.54,1.05,1.6,1.66,false); addBox(x-0.3,x+0.3,0,1.0,z-0.3,z+0.3,'f5');
    shelf(F,uR-0.55,0.05,0.9,1.9,'birch'); plantPot(...fpos(F,uL+0.45,0.5),0.5); art(); tag(...fpos(F,1.5,2.3),0.9,fang(F)); }
  else if(kind==='sdb'){ fb(F,'whiteL',uL+0.1,uL+1.8,0,0.55,0.05,0.85); fb(F,'p4',uL+0.18,uL+1.72,0.45,0.5,0.12,0.78,false); fb(F,'whiteL',0.4,1.4,0.5,0.85,0.05,0.5); fb(F,'birch',0.4,1.4,0,0.5,0.05,0.48);
    fb(F,'chrome',0.5,1.3,1.0,1.9,0.02,0.04,false); fb(F,'f6',uR-0.5,uR-0.1,0.9,1.4,0.05,0.12,false); tag(...fpos(F,1.6,2.3),0.9,fang(F)); }
}
// ---------- restaurant ----------
{ wall('x',-15,0,MX1,0,3.0,0.12,'white',[{a:3,b:7,lo:0,hi:3.0},{a:22,b:27,lo:0,hi:3.0}]);
  B('counterT',3,24,0,1.0,-29.6,-28.6); B('chrome',3,24,1.0,1.04,-28.6,-28.2,false); for(let x=4;x<24;x+=2.2) B('glassD',x,x+1.8,1.04,1.5,-29.2,-28.8,false);
  sign([['RESTAURANT',1,'900']],13,4.6,-29.8,8,1.2,0,BLEU,JAUNE,false,0.25); sign([['BÖULETTES',1,'900'],['3,95 € · sauce airelles',0.6,'700']],8,2.6,-29.8,3.2,1.3,0,'#ffffff',BLEU,false,0.15);
  sign([['SÅUMON',1,'900'],['ou presque',0.6,'700']],18,2.6,-29.8,3.0,1.3,0,'#ffffff',BLEU,false,0.15);
  B('whiteL',26,28,0,1.6,-29.6,-28.4); for(let i=0;i<4;i++) B('chrome',26.2+i*0.42,26.5+i*0.42,1.0,1.3,-28.4,-28.3,false);
  B('tray',0.6,2.2,0,1.0,-27,-24.5); for(let i=0;i<8;i++) B('tray',0.55,2.25,1.0+i*0.03,1.02+i*0.03,-27,-24.5,false);
  for(let x=4;x<34;x+=3.4) for(let z=-25.5;z<-16;z+=3.2){ if(x>14&&x<20&&z<-24) continue; const F=frm(x,z,'+z'); ctable(F,0,-0.45,0.8,0.9,0.75,'whiteL'); chairM(F,-0.25,-0.8,'birch',-1); chairM(F,0.25,-0.8,'birch',-1); chairM(F,-0.25,0.8,'birch',1); chairM(F,0.25,0.8,'birch',1); }
  for(const [x,z] of [[33.5,-28.5],[1.5,-17],[33.5,-16.5]]) plantPot(x,z,0.8);
}
// ---------- marché ----------
{ wall('x',-1,0,MX1,0,3.0,0.12,'white',[{a:2,b:6,lo:0,hi:3.0},{a:14,b:18,lo:0,hi:3.0},{a:28,b:32,lo:0,hi:3.0}]);
  const r=rng(9); let i=0;
  for(let x=4;x<33;x+=4.2) for(let z=-12.5;z<-3;z+=3.6){ i++; if(i%5===0) continue; B('birch',x-0.8,x+0.8,0,0.75,z-0.6,z+0.6); const col=['f4','f7','f3','f5','f1','p3'][i%6];
    for(let k=0;k<10;k++) B(col,x-0.75+r()*1.2,x-0.75+r()*1.2+0.28,0.75,0.75+0.1+r()*0.2,z-0.55+r()*0.8,z-0.55+r()*0.8+0.28,false);
    if(i%4===1){ shark(x,0.85,z,r()*3,0.7); shark(x+0.3,1.0,z-0.2,r()*3,0.6); }
    tag(x+0.85,z+0.62,1.0,0); }
  sign([['MARCHÉ',1,'900'],['tout ce que tu n’étais pas venu acheter',0.45,'700']],18,4.3,-8,8,1.4,0,JAUNE,BLEU,true,0.2); B('blackL',17.99,18.01,5,MHW,-8.01,-7.99,false);
  for(let x=6;x<33;x+=6) for(const z of [-13.5,-6.5]){ cylAt('blackL',0.006,0.006,3,x,6.5,z,0,0,0,4); cylAt(['f7','f4','f6'][((x+z)|0)%3],0.04,0.35,0.35,x,4.9,z,0,0,0,16); }
  for(const [x,z] of [[2,-13.5],[2,-3],[33.5,-13],[33.5,-3]]) plantPot(x,z,0.9);
}
// ---------- libre-service : racks à palettes de cartons plats ----------
{ const rows=[1.2,5.6,10.0]; const segs=[[2,11],[14.5,23.5],[27,33.8]]; let aisle=11;
  for(const zc of rows) for(const [xa,xb] of segs){ const z0=zc-0.55, z1=zc+0.55;
      for(let x=xa;x<=xb+0.01;x+=(xb-xa)/3) for(const z of [z0,z1-0.09]) B('rackB',x-0.05,x+0.05,0,7.2,z,z+0.09,false);
      for(const y of [2.3,4.6]){ for(const z of [z0,z1-0.12]) B('rackO',xa,xb,y-0.14,y,z,z+0.12,false); B('rackB',xa,xb,y-0.02,y,z0,z1,false); }
      const r=rng(Math.round(xa*31+zc*7));
      for(const y of [0,2.3,4.6]){ let x=xa+0.1; while(x<xb-0.3){ const w=0.5+r()*1.0; const h=0.08+r()*0.12; const n=1+((r()*(y===0?7:5))|0); for(let k=0;k<n;k++) B('card',x,Math.min(xb-0.1,x+w),y+k*h,y+(k+1)*h-0.004,z0+0.06+r()*0.08,z1-0.06-r()*0.08,false); x+=w+0.08; } }
      addBox(xa-0.05,xb+0.05,0,7.2,z0,z1,'card');
      sign([['ALLÉE '+(aisle++),1,'900']],(xa+xb)/2,7.6,zc,2.2,0.6,0,JAUNE,'#111111',true,0.2); }
  for(const [x,z] of [[12.8,3.4],[25.3,7.8],[6,12.8],[30,-0.2],[19,12.9]]){ B('rackB',x-0.6,x+0.6,0,0.14,z-0.4,z+0.4); for(let k=0;k<4;k++) B('card',x-0.55,x+0.55,0.14+k*0.2,0.33+k*0.2,z-0.38,z+0.38,false); addBox(x-0.6,x+0.6,0,0.94,z-0.4,z+0.4,'card'); }
  sign([['LIBRE-SERVICE',1,'900'],['note bien ton numéro d’allée (tu vas l’oublier)',0.42,'700']],18,8.3,-0.6,10,1.4,0,BLEU,JAUNE,true,0.2);
}
// ---------- caisses, bistro, sortie ----------
{ for(let i=0;i<7;i++){ const x=-9+i*3.4; B('counterT',x,x+0.9,0,0.9,15,18); B('blackL',x+0.05,x+0.85,0.9,0.93,15.1,17.2,false); B('chrome',x+0.1,x+0.8,0.9,1.25,17.4,17.7,false);
    B('blackL',x+0.3,x+0.6,1.25,1.6,17.5,17.55,false); B('yellowP',x+0.25,x+0.65,2.2,2.5,16.5,16.55,false); sign([[''+(i+1),1,'900']],x+0.45,2.35,16.49,0.38,0.28,Math.PI,JAUNE,BLEU,true,0.2); cylAt('blackL',0.012,0.012,0.6,x+0.45,2.7,16.52,0,0,0,4); }
  sign([['CAISSES',1,'900'],['payer, c’est la partie facile',0.5,'700']],2,4.3,13.6,8,1.4,0,JAUNE,BLEU,true,0.2);
  B('counterT',27,34.6,0,1.05,15,16.4); B('chrome',28,30,1.05,1.5,15.2,16.1); B('whiteL',31,33,1.05,1.7,15.2,16.0);
  sign([['BISTRO',1,'900']],30.8,3.6,14.95,4,0.9,Math.PI,BLEU,JAUNE,true,0.25); sign([['HÖTDÖG 1 €',1,'900'],['refills illimités de moutarde',0.5,'700']],30.8,2.4,14.93,3.6,0.9,Math.PI,'#ffffff',BLEU,true,0.12);
  for(const [x,z] of [[26,19],[29,19.5],[32,18.8]]){ cylAt('chrome',0.04,0.04,1.05,x,0.52,z,0,0,0,6); cylAt('whiteL',0.35,0.35,0.04,x,1.07,z,0,0,0,18); addBox(x-0.35,x+0.35,0,1.1,z-0.35,z+0.35,'wall'); }
  sign([['Clé Allèn perdue ? Tu en as 47 dans un tiroir.',1,'700']],24,3.0,21.8,6,0.35,Math.PI,'#ffffff',BLEU,true,0.1);
}
MAPINFO.lights=()=>{ amb.intensity+=0.12; hemi.intensity+=0.1; };
MODE='lay';
