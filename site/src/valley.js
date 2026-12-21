// Three seeded print layers. Paint only when the canvas size or the light changes.
export function paintValley(night) {
  const box = document.querySelector('.meadow').getBoundingClientRect();
  if (!box.width || !box.height) return;
  const H=430, W=H*box.width/box.height, ratio=Math.min(devicePixelRatio,2)*box.height/H;
  const mobile = box.width < 821;
  const s = Math.min(1.3, W/1500), lightX=mobile?.74:.467;
  const tau=2*Math.PI;
  let ctx,seed=493;
  function rnd(a=0,b=1) {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
  const tone=(day,dark)=>night?dark:day;
  const pick=arr=>arr[Math.floor(rnd(0,arr.length))];
  function layer(name) {
    const can=document.getElementById(name);
    can.width=Math.round(W*ratio);can.height=Math.round(H*ratio);
    ctx=can.getContext('2d');
    ctx.scale(can.width/W,can.height/H);
    ctx.lineCap=ctx.lineJoin='round';
  }
  function grad(start,end,a,b) {
    const g=ctx.createLinearGradient(0,start,0,end);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function oval(x,y,rx,ry,c,rot=0) {
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,tau);ctx.fill();
  }
  function path(d,c,l=0) {
    const p=new Path2D(d);
    if(l){ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke(p)}
    else{ctx.fillStyle=c;ctx.fill(p)}
  }
  function line(x,y,u,v,c,l=1) {
    ctx.lineWidth=l;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  function aura(x,y,r,c) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function shape(f,c,roughness=0) {
    ctx.beginPath();ctx.moveTo(-1,H+4);
    for(let x=0;x<=W+3;x+=1.7)ctx.lineTo(x,f(x/W)+roughness*rnd(-1,1));
    ctx.lineTo(W+3,H+4);ctx.closePath();ctx.fillStyle=c;ctx.fill();
  }
  function ridge(knots,amp) {
    return t=>{
      let j=1;while(j<knots.length-1&&t>knots[j][0])j++;
      const [x0,y0]=knots[j-1],[x1,y1]=knots[j];
      return y0+(y1-y0)*(t-x0)/(x1-x0)+amp*(Math.sin(99*t)+.48*Math.cos(217*t)+.3*Math.sin(t*501)+.23*Math.cos(809*t));
    };
  }
  function tree(x,y,height,colour,sun,slim=.19) {
    const w=height*slim;
    line(x,y,x+w*.09,y-height*.68,colour,Math.max(.5,w*.18));
    oval(x,y-height*.55,w*.82,height*.414,colour);
    for(let i=0;i<38;i++){
      const t=rnd(.08,.95),f=.96*Math.sin(Math.PI*t)**.76;
      const u=x+w*f*rnd(-.86,.86),v=y-height*(.09+.9*t);
      const size=w*rnd(.15,.41);
      oval(u,v,size,size*1.34,colour);
    }
    for(let j=0;j<8;j++)oval(x+w*rnd(.18,.6),y-height*rnd(.43,.79),w*.23,w*.52,sun,.18);
  }
  function hedge(fn,a,b,count,hue,fade,lo,hi) {
    for(let i=0;i<count;i++) {
      const t=rnd(a,b),y=fn(t)+2;
      const h=rnd(lo,hi)*(1+.25*Math.sin(t*98));
      oval(t*W,y-h*.2,h*rnd(.3,1.1),h*.73,hue);
      for(let j=0;j<4;j++)oval(t*W+rnd(-.59,.6)*h,y-rnd(.23,.78)*h,h*.36,h*rnd(.17,.59),pick([hue,fade]));
    }
  }
  function hatch(fn,amount,spread,pigments) {
    for(let i=0;i<amount*s;i++){
      const a=rnd(0,W),t=a/W,b=fn(t)+rnd(2,spread),w=rnd(1,22);
      line(a,b,a+w,b+(fn(t+w/W)-fn(t))*.7,pick(pigments),rnd(.3,1.7));
    }
  }

  layer('valley');
  const center=lightX*W, top=mobile?144:169;
  const r=mobile?56:58;
  aura(center,top,255,tone('#fff2b2bc','#dceaa720'));
  aura(center,top,128,tone('#ffe9998c','#eef0c820'));
  oval(center,top,r,r,grad(top-r,top+r,tone('#ffdc77','#fff4c8'),tone('#ffe794','#f3db9c')));
  if(night) {
    for(let i=0;i<155*s;i++){
      const x=rnd(0,W),y=rnd(20,218);
      if(Math.hypot(x-center,y-top)<r*1.3)continue;
      ctx.globalAlpha=rnd(.1,.85)*Math.min(1,y/120);
      oval(x,y,rnd(.5,1.45),1,'#fff7cc');
    }
    ctx.globalAlpha=1;
    for(let i=0;i<13;i++) {
      const a=rnd(0,tau),w=rnd(.6,6),len=rnd(10,r-6);
      oval(center+Math.cos(a)*len,top+Math.sin(a)*len,w,w,'#85785110');
    }
  }
  for(const [x,y,w] of [[.03,104,.19],[.39,151,.071],[.48,171,.106],[.55,123,.08],[.99,71,.13]]){
    ctx.save();ctx.translate(W*x,y);ctx.scale(W*w/192,.65);
    path('M-86 2Q-69 -2 -43 -3Q-19 -18 -3 -9Q22 -14 32 -4Q71 -5 105 2Q20 5 -86 2',tone('#fffef6ac','#bdc3ad1a'));ctx.restore();
  }
  const skyline=ridge([[0,125],[.04,140],[.083,157],[.103,149],[.207,201],[.265,181],[.302,195],[.343,163],[.37,175],[.386,165],[.438,191],[.46,199],[.505,176],[.522,184],[.599,137],[.612,143],[.73,101],[.825,157],[.95,98],[1,113]],3.15);
  shape(skyline,grad(105,246,tone('#d1dfc8','#455c61'),tone('#fff1c8','#819085')),.7);
  const range=ridge([[0,160],[.037,147],[.081,178],[.118,176],[.153,202],[.256,219],[.34,195],[.396,216],[.45,228],[.50,207],[.59,186],[.65,201],[.756,168],[.86,201],[.966,148],[1,132]],2.4);
  shape(range,grad(128,251,tone('#b6ceb3','#284851'),tone('#e2e8c1','#657976')),.6);
  const far=t=>203+27*Math.sin(6*t-1)+9*Math.cos(21*t-1)-21*Math.cos(11*t);
  hedge(far,0,1,600,tone('#a7c39e','#37575a'),tone('#aecba4','#3b5b60'),2,6);
  shape(far,grad(170,271,tone('#a6c69d','#355356'),tone('#d5df97','#657268')),.65);
  aura(center,top+40,174,tone('#ffe89763','#b9bc831e'));
  const golden=t=>222+44*Math.sin(t*6-1.16)+23*Math.sin(10*t-1.85);
  shape(golden,grad(160,302,tone('#93b771','#2c4c46'),tone('#e1e895','#879268')),.57);
  hatch(golden,530,48,[tone('#ebeda94d','#cde8aa0a'),tone('#39745618','#061e320c')]);
  const field=t=>227+88*Math.sin(t*5.85-.13)+17*Math.cos(t*16+.7);
  const shade=t=>251+47*Math.cos(t*6.1-3.6)+23*Math.sin(t*15.8+.3);
  hedge(shade,0,.30,180,tone('#749c67','#284544'),tone('#82a466','#31504d'),4,18);
  hedge(field,.32,.75,230,tone('#6d966b','#284848'),tone('#759e72','#214245'),3,10);
  shape(field,grad(135,330,tone('#77a363','#2a594d'),tone('#b7cd62','#547152')),.65);
  hatch(field,720,48,[tone('#57893640','#192d292a'),tone('#cee48650','#81ad6632')]);
  shape(shade,grad(210,351,tone('#83ae51','#2c5343'),tone('#d1df72','#7d874b')),1.2);
  hatch(shade,580,84,[tone('#e1e59b78','#f2f7c112'),tone('#295a3721','#112e2920')]);
  for(const [x,h,sw] of [[.028,48,.17],[.073,84,.13],[.084,66,.1],[.119,38,.16],[.369,28,.12],[.38,39,.1],[.39,26,.11],[.507,19,.11],[.516,29,.105],[.524,20,.11],[.53,24,.18],[.546,17,.14],[.921,42,.15],[.938,78,.11],[.954,68,.12],[.962,42,.11],[.975,37,.16]]){
    tree(W*x,Math.min(shade(x),field(x))+4,h,tone('#4e804b','#183f38'),tone('#d0e36242','#94bd8233'),sw);
  }
  const mid=t=>302+34*Math.sin(t*8-1.12)+16*Math.cos(t*19-3.25);
  const darkHill=t=>353+34*Math.sin(t*9-2.42)+23*Math.cos(t*15+1);
  hedge(mid,.04,.25,145,tone('#5c8746','#244935'),tone('#62904b','#204036'),4,23);
  hedge(mid,.68,1,160,tone('#436d3b','#153330'),tone('#537f42','#1c4236'),6,25);
  shape(mid,grad(248,391,tone('#84ad3e','#2e5838'),tone('#558334','#314829')),1.1);
  hatch(mid,740,70,[tone('#cee96255','#c6de9e20'),tone('#253f181a','#10281b22')]);
  for(let i=0;i<2100*s;i++) {
    const x=rnd(0,W),y=mid(x/W)+rnd(1,75);
    const l=rnd(1.4,7);
    line(x,y,x+l*.5,y-l,pick([tone('#324f2030','#18391933'),tone('#ffffa044','#d9fc9e11')]),rnd(.3,1.3));
    if(i%7===0)oval(x,y,rnd(.7,2.1),rnd(.65,1.6),tone(pick(['#fafaac','#fffcdc','#fbc84c']),'#dfd49e77'));
  }
  shape(darkHill,grad(296,408,tone('#44823c','#193c30'),tone('#285939','#0d2926')),3.3);
  // Narrow and broad strokes share the same bend so stems land on their leaves.
  function blade(x,y,h,lean,w,c) {
    const bend=rnd(-.16,.16)*h;
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w*.3,y);
    ctx.quadraticCurveTo(x+lean*.23+bend-w*.86,y-h*.63,x+lean,y-h);
    ctx.quadraticCurveTo(x+lean*.23+bend+w*.67,y-h*.69,x+w*.34,y);ctx.fill();
  }
  function reed(x,y,h,bend,c,seedHead) {
    const tx=x+bend,ty=y-h;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+bend*.08,y-.7*h,tx,ty);
    ctx.lineWidth=Math.max(.7,h/90);ctx.strokeStyle=c;ctx.stroke();
    const angle=Math.atan2(bend*.9,.35*h);
    if(seedHead) {
      ctx.save();ctx.translate(tx,ty);ctx.rotate(angle);
      const len=rnd(.11,.2)*h;
      line(0,-len,0,2,c,1.2);
      for(let i=0;i<13;i++){
        const d=(i%2?1:-1),w=len*(1-i/18);
        oval(2*d,-len*i/13,Math.max(1,w*.065),w*.24,c,d*.44);
      }
      ctx.restore();
    }
  }
  function daisy(x,y,h,bend,r,kind) {
    const stem=tone('#34613a','#2f4d38');
    reed(x,y,h,bend,stem,false);
    const shade=night?.67:1;
    ctx.save();ctx.translate(x+bend,y-h);ctx.rotate(rnd(-.57,.57));ctx.scale(1,rnd(.5,.97));
    ctx.globalAlpha=shade;
    for(let i=0;i<13;i++){
      ctx.rotate(tau/13);
      oval(0,-r*.59,r*rnd(.13,.26),r*rnd(.47,.74),kind?pick(['#ffba33','#ffda57','#ffce40']):pick(['#ffffed','#fffde5','#f7f8d8']));
    }
    oval(0,1,r*.37,r*.36,'#df8f12');oval(.4,-1,r*.32,r*.3,'#ffc222');
    for(let j=0;j<10;j++)oval(r*rnd(-.23,.23),r*rnd(-.26,.18),r*.055,r*.06,'#ffed75');
    ctx.restore();
  }
  function herbs(n,near) {
    const cols=near?tone(['#143b2a','#204b2b','#193d25','#225332','#315d22','#366331','#44732b'],['#081e1a','#0c231c','#163524','#112d22']):tone(['#538836','#699232','#6c9a3d','#43752f','#86ab3a','#376832','#4d893d','#92b641'],['#244f30','#35502c','#1a452f','#3e6135']);
    const base=t=>near?421-Math.pow(Math.abs(t-.5)*2,2)*58+10*Math.sin(t*20):darkHill(t)+43;
    for(let i=0;i<n;i++) {
      const t=rnd(-.03,1.03),x=W*t,weight=Math.pow(Math.abs(t-.5)*2,2);
      const group=.62+.35*Math.sin(47*t)+.15*Math.sin(102*t);
      let h=rnd(13,60)*(1+weight*1.5)*(group+.44);
      if (near && t<.355 && t>.115)h*=.68;
      const y=base(t)+rnd(0,62);
      blade(x,y,h,rnd(-48,60)*(.75+weight),rnd(1.1,near?10:5.2),pick(cols));
    }
    for(let i=0;i<n*.077;i++){
      const t=rnd(),h=rnd(50,115)*(1.12+.39*Math.cos(t*14));
      const y=base(t)+20;
      if(near&&t>.13&&t<.32)continue;
      reed(t*W,y,h,rnd(-54,53),pick(cols),i%3===0);
    }
    for(let i=0;i<n*.113;i++){
      const t=rnd(),y=base(t)+rnd(-42,40);
      const bloom=tone(pick(['#efb426','#fff097','#ffffe0','#eec929']),'#9baf61');
      if(near && t>.156 && t<.36) continue;
      if(Math.sin(t*65)>.17)oval(W*t,y,rnd(1,3.5),rnd(1,3),bloom);
    }
  }
  layer('sway');
  herbs(Math.floor(W*1.69),false);
  for(let i=0;i<54;i++){
    const t=pick([rnd(.01,.12),rnd(.865,1),rnd(.31,.43)]);
    reed(t*W,421,rnd(86,t<.13||t>.9?228:145),rnd(-52,54),tone(pick(['#75922e','#93a13e','#b3af3c','#66963a']),'#416038'),true);
  }
  layer('fringe');
  shape(t=>412-33*Math.cos(t*10)+10*Math.sin(t*39),tone('#163f2c','#0c241c'),4);
  herbs(Math.floor(W*1.17),true);
  for(const [t,h,l,size,gold] of [[.016,149,21,15,0],[.053,102,33,13,1],[.061,185,30,24,0],[.083,134,35,14,0],[.133,100,32,16,0],[.143,62,44,9,1],[.18,67,29,8,0],[.318,92,19,13,0],[.337,78,-22,8,1],[.374,121,-12,18,0],[.385,95,20,10,0],[.409,67,17,9,1],[.51,54,12,7,1],[.619,79,-20,11,0],[.67,59,-24,13,0],[.733,87,-25,7,1],[.78,60,21,10,0],[.807,90,15,10,1],[.863,93,-25,17,0],[.884,126,-11,12,1],[.916,159,-25,18,0],[.948,123,33,14,0],[.975,215,-28,23,0],[.993,141,-21,13,1]]){
    daisy(t*W,H+9,h*(mobile?.81:1),l,size,gold);
  }
  for(let i=0;i<Math.round(W*.23);i++){
    const x=rnd(0,W),y=rnd(428,451),h=rnd(17,60)*(1+.42*Math.cos(x/55));
    blade(x,y,h,rnd(-35,29),rnd(2,8),pick(tone(['#1c4328','#285523','#365c24','#64882d'],['#071c18','#16301a','#1b391d'])));
  }
}
