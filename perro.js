// Perro y conejito dibujados mechón por mechón. Todo sale de p (0 a 1), así el scroll va y vuelve.
// Uso: const e=Perro.montar(canvas); e.poner(p,{animal:'perro'|'conejo',nombre})
window.Perro=(()=>{
const T=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// x,y,rx,ry,giro, n mechones, l largo, w ancho, g grupo (0 cuerpo, 1 cabeza, 2 flequillo, 3 cola), caida propia
const PARTES={
perro:[
 [668,760,34,86,.75,46,62,21,3,.1,-.05],
 [500,650,150,205,0,190,66,25,0,.35,-.24],
 [368,804,80,76,.2,70,50,23,0,.4,-.17],[632,804,80,76,-.2,70,50,23,0,.4,-.17],
 [346,874,54,26,0,34,20,17,0,.1,-.06],[654,874,54,26,0,34,20,17,0,.1,-.06],
 [437,752,37,120,.02,84,34,20,0,.5,.13],[563,752,37,120,-.02,84,34,20,0,.5,.13],
 [431,874,47,29,0,46,20,17,0,.1,.28],[569,874,47,29,0,46,20,17,0,.1,.28],
 [500,556,130,100,0,110,64,25,0,.7,.04],
 [500,322,142,132,0,150,50,24,1,.1],
 [500,226,92,56,0,70,58,25,1,-.15],
 [366,366,46,112,.2,96,62,23,1,.85,-.2],[634,366,46,112,-.2,96,62,23,1,.85,-.2],
 [500,398,80,52,0,96,38,19,1,.45,.24],
 [500,262,86,22,0,54,60,21,2,.8]],
conejo:[
 [640,850,52,48,0,46,40,20,3,0],
 [500,722,165,165,0,210,66,25,0,.3,-.2],
 [376,846,82,58,0,60,46,22,0,.3],[624,846,82,58,0,60,46,22,0,.3],
 [500,640,108,78,0,76,60,24,0,.7],
 [446,862,44,40,0,46,20,17,0,.1,.25],[554,862,44,40,0,46,20,17,0,.1,.25],
 [430,270,34,132,-.16,70,34,18,1,.0],[570,270,34,132,.16,70,34,18,1,.0],
 [500,480,126,112,0,150,48,23,1,.15],
 [404,540,52,48,0,54,50,21,1,.6],[596,540,52,48,0,54,50,21,1,.6],
 [500,540,54,36,0,50,26,16,1,.4],
 [500,408,74,20,0,46,52,20,2,.75]]};
const INFO={perro:{ojo:[58,322,21],nariz:[500,376],cuello:496,piv:470,tonos:['#A9713F','#CD9A62','#E7BF8C','#F7DDB4','#FFF1D8'],largo:1.5},
 conejo:{ojo:[64,468,20],nariz:[500,520],cuello:634,piv:590,tonos:['#A592A0','#C9B9C2','#E4DADD','#F6F0EE','#FFFFFF'],largo:1.25}};
const LODO=rgb('#7A4A2B'),MOJADO=rgb('#8C6244');
function nacer(animal){
 const r=azar(animal==='perro'?11:29);
 return PARTES[animal].map(([x,y,rx,ry,a,n,l,w,g,c,to=0])=>{
  const M=[],ca=Math.cos(a),sa=Math.sin(a);
  for(let i=0;i<n;i++){
   const borde=i<n*.45,q=borde?.86+r()*.14:Math.sqrt(r())*.86,t=borde?(i+r()*.7)/(n*.45)*T:r()*T;
   const ux=Math.cos(t)*q*rx,uy=Math.sin(t)*q*ry,ox=Math.cos(t)/rx,oy=Math.sin(t)/ry,m=Math.hypot(ox,oy);
   const dx=(ox*ca-oy*sa)/m,dy=(ox*sa+oy*ca)/m;
   M.push({x:x+ux*ca-uy*sa,y:y+ux*sa+uy*ca,dx,dy,q,l:l*(.65+r()*.6)*mix(.75,1,q),w:w*(.8+r()*.45),
    ru:r()*T,rk:r(),luz:.62+to-dy*q*.34-dx*q*.16,az:(r()-.5)*.34,cur:(r()-.5)*1.5,lodo:r(),px:0,py:0});
  }
  M.sort((a,b)=>b.y-a.y);
  return{x,y,rx,ry,a,g,c,to,M};
 });
}
function montar(cv){
 const c=cv.getContext('2d'),cria={},quieto=matchMedia('(prefers-reduced-motion: reduce)');
 let W=0,H=0,D=1,p=0,meta={animal:'perro',nombre:''},visible=true,pide=0,ult=0,cal=1,suma=0,cuenta=0,ptr=null,espera=0;
 const poner=(q,o)=>{const n=cl(+q||0);if(n!==p||o&&(o.animal!==meta.animal||o.nombre!==meta.nombre)){p=n;if(o)meta={animal:o.animal==='conejo'?'conejo':'perro',nombre:(o.nombre||'').trim().slice(0,10)};sucio=true}ya()};
 let sucio=true;
 const ya=()=>{if(!pide&&visible)pide=requestAnimationFrame(vuelta)};
 function vuelta(t){
  pide=0;
  if(sucio||(!quieto.matches&&t-ult>32)){const a=performance.now();sucio=false;ult=t;pintar(quieto.matches?0:t/1000);
   suma+=performance.now()-a;if(++cuenta===12){const m=suma/12;cal=cl(cal*(m>11?.85:m<5?1.08:1),.5,1);suma=cuenta=0}}
  if(!quieto.matches)ya();
 }
 function medir(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;D=Math.min(devicePixelRatio||1,w<700?2:1.5);W=w;H=h;cv.width=w*D;cv.height=h*D;sucio=true;ya()}
 new ResizeObserver(medir).observe(cv);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;ya()}).observe(cv);
 let caja={s:1,x:0,y:0};
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left-caja.x)/caja.s,y=(e.clientY-b.top-caja.y)/caja.s;
  if(ptr&&e.timeStamp-ptr.t<120)ptr={x,y,vx:cl(x-ptr.x,-40,40),vy:cl(y-ptr.y,-40,40),t:e.timeStamp};else ptr={x,y,vx:0,vy:0,t:e.timeStamp};ya()},{passive:true});
 cv.addEventListener('pointerleave',()=>ptr=null);
 document.fonts&&document.fonts.load('40px "Bagel Fat One"').then(()=>{sucio=true;ya()},()=>{});

 const elipse=(x,y,a,b,g=0)=>{c.beginPath();c.ellipse(x,y,a,b,g,0,T);c.fill()};
 function pintar(t){
  if(!W)return;
  const an=meta.animal,I=INFO[an],P=cria[an]||(cria[an]=nacer(an));
  const movil=W<760,s=movil?Math.min(H*.67/860,W/640):Math.min(H*.9/860,W*.56/700);
  caja={s,x:(movil?W*.5:W*.64)-500*s,y:H-1000*s};
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
  // estado del pelo
  const agua=ss(.24,.30,p)*(1-ss(.44,.56,p)),seco=ss(.45,.58,p),estilo=ss(.83,.9,p),lodo=1-ss(.25,.36,p);
  const nudo=1-ss(.24,.32,p),tina=ss(.2,.25,p)*(1-ss(.4,.45,p)),espuma=ss(.25,.31,p)*(1-ss(.34,.39,p));
  const ducha=ss(.325,.345,p)*(1-ss(.385,.40,p)),aire=ss(.44,.47,p)*(1-ss(.59,.625,p)),tij=ss(.625,.65,p)*(1-ss(.8,.825,p));
  const corteP=cl((p-.645)/.15),tijY=mix(I.piv-330,905,corteP),feliz=ss(.46,.6,p);
  const sacude=ss(.392,.402,p)*(1-ss(.425,.44,p))*Math.sin(t*34)*.1;
  // mesa
  c.fillStyle='#17413F';c.fillRect(0,caja.y+930*s,W,H);
  c.fillStyle='#63CBCB';c.fillRect(0,caja.y+894*s,W,38*s);
  c.fillStyle='#A5E5E2';c.fillRect(0,caja.y+894*s,W,8*s);
  c.setTransform(D*s,0,0,D*s,D*caja.x,D*caja.y);
  c.fillStyle='#17413F33';elipse(500,908,an==='perro'?235:215,14);
  const baja=(1-tina)*420;
  if(tina>.01){c.save();recorte();c.fillStyle='#1E8C8E';elipse(500,724+baja,300,44);c.restore()}
  // brisa y respiración
  const resp=Math.sin(t*1.9)*2.2,ladeo=Math.sin(t*.8)*.018*(1-tij)+sacude+feliz*Math.sin(t*1.3)*.022;
  const boqY=mix(330,760,ss(.46,.6,p))+Math.sin(t*1.1)*8,boqX=Math.min(880,(W-caja.x)/s-128)+(1-aire)*420;
  const lar=I.largo,tonos=I.tonos.map(h=>rgb(h));
  const pal=tonos.map(k=>'rgb('+k.map((v,i)=>Math.round(mix(v,MOJADO[i],agua*.42)))+')');
  const palL=tonos.map((k,j)=>'rgb('+k.map((v,i)=>Math.round(mix(v,LODO[i]+j*14,lodo*.72)))+')');
  const punta=ptr&&performance.now()-ptr.t<90?ptr:null;
  function pieza(o){
   const fl=mix(1,.86,agua),f=o.g===2?0:1;
   if(f){c.fillStyle=pal[o.to<-.15?0:1];elipse(o.x,o.y+(1-fl)*o.ry*.3,o.rx*fl*.97,o.ry*mix(1,.96,agua)*.97,o.a)}
   for(const m of o.M){
    if(m.rk>cal&&m.q<.86)continue;
    const cort=cl((tijY+90*corteP-m.y)/70)*(p>.64?1:0);
    let L=m.l*mix(mix(lar*1.12,lar*.95,agua),lar*1.18,seco);L=mix(L,m.l*(o.g===2?.42:.46),cort);
    const c0=cl(o.c+mix(.28*nudo,.85,agua)*(1-seco)-seco*.3*(1-cort));
    const viento=aire*cl(1.25-Math.abs(m.y-boqY)/300,.15,1)*1.25;
    const ruido=nudo*1.15+.16+viento*.35,gi=Math.sin(m.ru*3+ (nudo+viento)*Math.sin(t*(2+m.rk*2)+m.ru)*.25)*ruido;
    let vx=m.dx*(1-c0)*(1-agua*.45)-viento,vy=m.dy*(1-c0)+c0-viento*.12;
    const k=Math.hypot(vx,vy)||1;vx/=k;vy/=k;const co=Math.cos(gi),se=Math.sin(gi);[vx,vy]=[vx*co-vy*se,vx*se+vy*co];
    if(punta){const d=Math.hypot(m.x-punta.x,m.y-punta.y);if(d<120){const z=(1-d/120)*.05;m.px+=punta.vx*z;m.py+=punta.vy*z}}
    m.px*=.9;m.py*=.9;vx+=m.px;vy+=m.py;
    const x=o.x+(m.x-o.x)*fl,y=m.y,w=m.w*mix(mix(1,.72,agua),1.12,seco)*mix(1,.98,cort)*.5;
    const cu=m.cur*(nudo*1.1+.45*(1-agua)),nx=-vy,ny=vx,co2=mix(.55,.86,cort),an2=mix(1.25,1.5,cort),mx=x+vx*L*co2+nx*cu*L*.34,my=y+vy*L*co2+ny*cu*L*.34,ex=x+vx*L-nx*cu*L*.12,ey=y+vy*L-ny*cu*L*.12;
    const to=cl((m.luz+m.az*mix(1,.5,cort))*5|0,0,4);c.fillStyle=m.lodo<lodo*.34?palL[to]:pal[to];
    c.beginPath();c.moveTo(x-nx*w-vx*w,y-ny*w-vy*w);
    c.quadraticCurveTo(mx-nx*w*an2,my-ny*w*an2,ex,ey);c.quadraticCurveTo(mx+nx*w*an2,my+ny*w*an2,x+nx*w-vx*w,y+ny*w-vy*w);c.fill();
   }
  }
  c.save();c.beginPath();c.rect(-4000,-4000,9000,4000+(tina>.6?890:914));c.clip();c.translate(0,resp*.5);
  for(const o of P)if(o.g===3){c.save();c.translate(o.x-30,o.y+60);c.rotate(Math.sin(t*(4+feliz*7))*(.05+feliz*.16));c.translate(30-o.x,-o.y-60);pieza(o);c.restore()}
  const perro=an==='perro',X0=perro?[437,563]:[446,554];let k0=0;
  for(const o of P)if(o.g===0){
   if(perro&&++k0===6){sombra(500,800,62,120,.42);sombra(405,800,34,90,.3);sombra(595,800,34,90,.3)}
   pieza(o);
  }
  sombra(500,I.cuello-6,132,62,.4*ss(.8,.84,p));
  const pe=ss(.8,.84,p);if(pe>0){c.globalAlpha=pe*.7;c.strokeStyle=tonos0(I);c.lineWidth=5;c.lineCap='round';for(const X of X0)for(const d of[-15,15]){c.beginPath();c.moveTo(X+d,876);c.quadraticCurveTo(X+d*1.25,888,X+d*1.1,902);c.stroke()}c.globalAlpha=1}
  if(estilo>0)panuelo(I.cuello,estilo,t);
  c.save();c.translate(500,I.piv);c.rotate(ladeo);c.translate(-500,-I.piv+resp);
  for(const o of P)if(o.g===1){pieza(o);if(an==='conejo'&&o.ry>120){c.fillStyle='#F0A6A0';c.globalAlpha=.75;elipse(o.x,o.y+4,13,92,o.a);c.globalAlpha=1}}
  cara(t,I,an,feliz,nudo);
  for(const o of P)if(o.g===2)pieza(o);
  if(lodo>0){c.globalAlpha=lodo;hoja(I.piv>500?600:592,I.piv-215,.6);hoja(385,I.piv-30,-.9);c.globalAlpha=1}
  c.restore();
  if(lodo>0){c.globalAlpha=lodo;hoja(585,I.piv+190,2.2);hoja(400,I.piv+265,.2);c.globalAlpha=1}
  c.restore();
  if(tina>.01)banera(baja,t);
  if(espuma>0)burbujas(espuma,t,I);
  if(ducha>0)regadera(ducha,t,I);
  if(Math.abs(sacude)>.001)gotas(t,I);
  if(aire>.01)secadora(boqX,boqY,aire,t);
  if(p>.645)recortes(corteP);
  if(tij>.01)tijera(tijY,tij,t,corteP);
  if(estilo>0)brillos(estilo,t,I);
 }
 const sombra=(x,y,a,b,f)=>{c.save();c.translate(x,y);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(88,48,34,${f})`);g.addColorStop(1,'rgba(88,48,34,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,T);c.fill();c.restore()};
 const tonos0=I=>I.tonos[0];
 const recorte=()=>{c.beginPath();c.rect(-4000,-4000,9000,4898);c.clip()};
 function cara(t,I,an,feliz,nudo){
  const [ox,oy,r]=I.ojo,par=Math.sin(t*.9+1)>.985||(t%4.3)<.13?.12:1;
  for(const d of[-1,1]){
   c.fillStyle='#2A1B16';elipse(500+d*ox,oy,r,r*1.12*par);
   if(par===1){c.fillStyle='#fff';elipse(500+d*ox-6,oy-8,r*.34,r*.37);c.globalAlpha=.6;elipse(500+d*ox+6,oy+7,2.8,2.8);c.globalAlpha=1}
   c.strokeStyle='#6B4430';c.lineWidth=6;c.lineCap='round';c.globalAlpha=.55*(1-feliz);
   c.beginPath();c.moveTo(500+d*(ox+20),oy-24+8);c.lineTo(500+d*(ox-10),oy-36);c.stroke();c.globalAlpha=1;
  }
  c.fillStyle='#FF7C66';c.globalAlpha=.26*feliz;for(const d of[-1,1])elipse(500+d*(ox+(an==='perro'?2:20)),oy+(an==='perro'?46:40),17,11);c.globalAlpha=1;
  const [nx,ny]=I.nariz,k=an==='perro'?1:.52;
  c.strokeStyle='#2A1B16';c.lineWidth=an==='perro'?6:5;
  const by=ny+34*k+4,ab=mix(-9,13,feliz);
  if(feliz>.2&&an==='perro'){const le=mix(0,34,ss(.2,1,feliz))+Math.sin(t*5)*2;c.fillStyle='#7A2A2A';c.beginPath();c.moveTo(476,by+6);c.quadraticCurveTo(500,by+44*feliz+4,524,by+6);c.fill();c.fillStyle='#FF7C86';c.beginPath();c.roundRect(487,by+8,26,le,13);c.fill()}
  c.beginPath();c.moveTo(nx,ny+10*k);c.lineTo(nx,by);c.moveTo(nx-34*k-4,by-ab*.3+(ab<0?9:0));c.quadraticCurveTo(nx-18*k,by+ab,nx,by);c.quadraticCurveTo(nx+18*k,by+ab,nx+34*k+4,by-ab*.3+(ab<0?9:0));c.stroke();
  if(an==='conejo'){c.fillStyle='#fff';c.strokeStyle='#B9A9AC';c.lineWidth=2;c.beginPath();c.roundRect(490,by+3,20,17,4);c.fill();c.stroke()}
  const ol=an==='conejo'?Math.sin(t*9)*1.4:0;
  c.fillStyle=an==='perro'?'#2A1B16':'#E88B88';c.beginPath();c.moveTo(nx-28*k,ny-14*k+ol);c.quadraticCurveTo(nx,ny-26*k+ol,nx+28*k,ny-14*k+ol);c.quadraticCurveTo(nx+26*k,ny+8*k,nx,ny+17*k);c.quadraticCurveTo(nx-26*k,ny+8*k,nx-28*k,ny-14*k+ol);c.fill();
  c.fillStyle='#ffffff88';elipse(nx-8*k,ny-12*k+ol,8*k,3.6*k,-.2);
 }
 function hoja(x,y,g){c.save();c.translate(x,y);c.rotate(g);c.fillStyle='#4F7F3A';c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(0,-22,28,0);c.quadraticCurveTo(0,22,-26,0);c.fill();c.strokeStyle='#2F5524';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-34,0);c.lineTo(20,0);c.stroke();c.restore()}
 // Rodea el cuello: las puntas se pierden bajo las orejas y la tela cae curva sobre el pecho
 function panuelo(y,e,t){
  const v=Math.sin(t*1.3)*3,ar=()=>{c.moveTo(-134,-58);c.quadraticCurveTo(0,30,134,-58)};
  const tela=()=>{c.beginPath();ar();c.quadraticCurveTo(104,74,14+v,160);c.quadraticCurveTo(v,173,-14+v,160);c.quadraticCurveTo(-104,74,-134,-58);c.closePath()};
  c.save();c.translate(500,y);const an=meta.animal==='conejo'?.82:.93;c.scale(mix(.86,1,e)*an,mix(.15,1,e));c.globalAlpha=cl(e*3);
  c.save();c.translate(5,11);c.fillStyle='rgba(88,48,34,.3)';tela();c.fill();c.restore();
  c.save();tela();c.clip();
  c.fillStyle='#22A3A4';c.fillRect(-150,-70,300,260);
  let g=c.createLinearGradient(-125,0,125,0);g.addColorStop(0,'rgba(8,60,62,.5)');g.addColorStop(.3,'rgba(8,60,62,0)');g.addColorStop(.62,'rgba(8,60,62,0)');g.addColorStop(1,'rgba(8,60,62,.6)');c.fillStyle=g;c.fillRect(-150,-70,300,260);
  c.strokeStyle='#FFF8EC';c.lineWidth=17;tela();c.stroke();
  // pliegues que salen del cuello
  c.fillStyle='rgba(8,60,62,.26)';for(const[a,b,x,z]of[[-112,-30,-70,62],[-86,-18,-58,34],[112,-30,70,62],[86,-18,58,34]]){c.beginPath();c.moveTo(a-7,b);c.quadraticCurveTo(a*.93,z*.4,x,z);c.quadraticCurveTo(a*.8,z*.3,a+7,b);c.fill()}
  c.restore();
  // vuelta enrollada del cuello
  c.lineCap='round';for(const[k,w,d]of[['rgba(8,60,62,.35)',30,7],['#17898B',28,0],['#35B8B7',9,-5]]){c.strokeStyle=k;c.lineWidth=w;c.save();c.translate(0,d);c.beginPath();ar();c.stroke();c.restore()}
  c.strokeStyle='rgba(8,60,62,.4)';c.lineWidth=3;for(const x of[-92,-58,-22,18,55,90]){const yy=-14-44*(x/134)**2;c.beginPath();c.moveTo(x-7,yy-9);c.quadraticCurveTo(x+2,yy,x+4,yy+10);c.stroke()}
  // el nombre sigue la curva de la tela
  c.fillStyle='#FFF8EC';c.textAlign='center';c.textBaseline='middle';const n=meta.nombre||'Wuaupa';let z=48;
  do{c.font=z+'px "Bagel Fat One",sans-serif'}while(c.measureText(n).width>138&&(z-=2)>18);
  const L=[...n],tot=c.measureText(n).width;let pre='';
  for(const l of L){const a=c.measureText(pre).width;pre+=l;const x=(a+c.measureText(pre).width)/2-tot/2;c.save();c.translate(x,44-x*x*.0022);c.rotate(-x*.0044);c.fillText(l,0,0);c.restore()}
  c.save();c.translate(v*.6,100);huella(0,0,.6);c.restore();c.restore();c.globalAlpha=1;
 }
 function huella(x,y,k){elipse(x,y+8*k,19*k,15*k);for(const[a,b]of[[-24,-8],[-9,-21],[9,-21],[24,-8]])elipse(x+a*k,y+b*k,8*k,10*k)}
 function banera(b,t){
  c.save();recorte();c.translate(0,b);
  c.fillStyle='#FFF8EC';c.beginPath();c.moveTo(200,722);c.quadraticCurveTo(500,808,800,722);c.lineTo(752,872);c.quadraticCurveTo(742,902,704,902);c.lineTo(296,902);c.quadraticCurveTo(258,902,248,872);c.fill();
  c.fillStyle='#17413F18';c.beginPath();c.moveTo(640,772);c.quadraticCurveTo(730,752,800,722);c.lineTo(752,872);c.quadraticCurveTo(742,902,704,902);c.lineTo(610,902);c.fill();
  c.strokeStyle='#63CBCB';c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(200,722);c.quadraticCurveTo(500,808,800,722);c.stroke();
  c.fillStyle='#FF6F4D';huella(500,846,1.25);c.restore();
 }
 function burbujas(e,t,I){
  const r=azar(5);
  for(let i=0;i<64;i++){
   const a=r()*T,q=.55+r()*.55,z=(14+r()*30)*cl(e*1.6-r()*.6),alto=i<26;
   const x=alto?500+Math.cos(a)*q*(meta.animal==='perro'?105:92):220+r()*560,y=(alto?I.piv-(meta.animal==='perro'?265:225)+Math.sin(a)*q*30:738+Math.sin((x-200)/600*Math.PI)*38-r()*34)+Math.sin(t*1.6+i)*3;
   if(z<1)continue;c.fillStyle=i%3?'#FFFFFF':'#E3F7F6';elipse(x,y,z,z);c.fillStyle='#A5E5E2';c.globalAlpha=.55;c.beginPath();c.arc(x+z*.1,y+z*.12,z*.72,.3,1.7);c.arc(x,y,z*.62,1.6,.4,true);c.fill();c.globalAlpha=1;
  }
  for(let i=0;i<12;i++){const f=(t*(.09+r()*.07)+r())%1,x=230+r()*540+Math.sin(t+i)*18,z=(7+r()*15)*e*(1-f*.4);c.strokeStyle='#fff';c.lineWidth=3;c.globalAlpha=.9*(1-f)*e;c.beginPath();c.arc(x,700-f*520,z,0,T);c.stroke();c.fillStyle='#ffffff44';c.fill();c.globalAlpha=1}
 }
 function regadera(e,t,I){
  const x=500,y=mix(-500,I.piv-(meta.animal==='perro'?405:535),e);c.strokeStyle='#D8F3F1';c.lineWidth=7;c.lineCap='round';const r=azar(8);
  for(let i=0;i<30;i++){const f=(t*1.7+r())%1,d=(r()-.5)*2,X=x+d*mix(80,205,f),Y=y+40+f*430;c.globalAlpha=e*(1-f*.6);c.beginPath();c.moveTo(X,Y);c.lineTo(X+d*9,Y+30);c.stroke()}
  c.globalAlpha=1;c.fillStyle='#17413F';c.beginPath();c.roundRect(x-11,y-52,2000,20,10);c.fill();c.fillRect(x-11,y-42,22,30);c.beginPath();c.moveTo(x-34,y-30);c.lineTo(x+34,y-30);c.lineTo(x+92,y+24);c.lineTo(x-92,y+24);c.fill();c.fillStyle='#FFF8EC';c.beginPath();c.roundRect(x-98,y+18,196,18,9);c.fill();
 }
 function gotas(t,I){const r=azar(4);c.fillStyle='#E3F7F6';for(let i=0;i<34;i++){const f=(t*2.1+r())%1,a=r()*T,d=150+f*230;c.globalAlpha=1-f;elipse(500+Math.cos(a)*d,I.piv-110+Math.sin(a)*d*.8+f*f*70,8*(1-f*.5),8*(1-f*.5))}c.globalAlpha=1}
 function secadora(x,y,e,t){
  c.strokeStyle='#FFF8EC';c.lineWidth=9;c.lineCap='round';
  for(let i=0;i<6;i++){const f=(t*1.15+i/6)%1,Y=y+(i-2.5)*(20+f*13);c.globalAlpha=e*Math.sin(f*Math.PI)*.95;c.beginPath();const X=x-100-f*250;c.moveTo(X,Y);c.quadraticCurveTo(X-28,Y-12,X-56,Y);c.quadraticCurveTo(X-80,Y+10,X-104,Y);c.stroke()}
  c.globalAlpha=1;c.save();c.translate(x,y);c.rotate(-.06);
  c.fillStyle='#17413F';c.beginPath();c.roundRect(28,20,58,190,24);c.fill();c.fillStyle='#FFF8EC';c.beginPath();c.roundRect(-92,-34,60,68,10);c.fill();
  c.fillStyle='#1F9A9C';c.beginPath();c.moveTo(-50,-46);c.lineTo(40,-74);c.arc(48,0,74,-Math.PI/2,Math.PI/2);c.lineTo(-50,46);c.fill();
  c.fillStyle='#FFF8EC';elipse(52,0,38,38);c.fillStyle='#FF6F4D';huella(52,2,.85);c.restore();
 }
 function recortes(q){
  const r=azar(17),k=INFO[meta.animal],yo=k.piv-330,to=k.tonos;
  for(let i=0;i<90;i++){
   const y0=yo+r()*(850-yo),d=r()<.5?-1:1,x0=500+d*(110+r()*120),n=(y0-yo)/(905-yo),f=(q-n)*3.2,rr=r(),r2=r(),z=.75+r2*.6;
   if(f<=0)continue;const suelo=890+rr*24,y=Math.min(suelo,y0+f*f*900),caer=y>=suelo?1:0,x=x0+d*Math.min(f,.95)*(50+rr*90);
   c.save();c.globalAlpha=1-ss(.9,.96,p);c.translate(x,y);c.rotate(caer?rr*.6-.3:rr*6+f*5);c.scale(z,z);c.fillStyle=to[1+(i%4)];
   c.beginPath();c.moveTo(-22,6);c.quadraticCurveTo(-4,-22,24,-6);c.quadraticCurveTo(6,0,2,10);c.quadraticCurveTo(-8,14,-22,6);c.fill();c.restore();
  }
 }
 const s_=()=>caja.s;
 function tijera(y,e,t,q){
  const d=Math.sin(q*Math.PI*5),x=500+Math.cos(q*Math.PI*5)*Math.min(235,(W-caja.x)/s_()-665)+(1-e)*500,ab=.16+.2*Math.abs(Math.sin(q*60+t*2));
  c.save();c.translate(x,y);c.scale(x<500?-1.15:1.15,1.15);c.rotate(.12*d);
  for(const k of[-1,1]){c.save();c.rotate(k*ab);c.fillStyle=k<0?'#DDE9E8':'#FFFFFF';c.beginPath();c.moveTo(-150,k*-1);c.quadraticCurveTo(-60,k*-17,14,k*-11);c.lineTo(14,k*7);c.lineTo(-150,k*2);c.fill();
   c.strokeStyle='#17413F';c.lineWidth=17;c.beginPath();c.moveTo(8,0);c.lineTo(62,k*22);c.stroke();c.beginPath();c.ellipse(100,k*36,40,30,k*.35,0,T);c.stroke();c.restore()}
  c.fillStyle='#FF6F4D';elipse(0,0,9,9);c.restore();
 }
 function brillos(e,t,I){
  c.fillStyle='#FFF8EC';const S=[[250,I.piv-190,34],[762,I.piv-130,44],[215,I.piv+120,24],[790,I.piv+130,26],[690,I.piv-300,22]];
  S.forEach(([x,y,z],i)=>{z*=e*(.72+.28*Math.sin(t*2.4+i*1.7));c.save();c.translate(x,y);c.beginPath();for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.lineTo(0,-z);c.quadraticCurveTo(z*.12,-z*.12,z,0)}c.fill();c.restore()});
 }
 medir();
 return{poner,get calidad(){return cal}};
}
return{montar};
})();
