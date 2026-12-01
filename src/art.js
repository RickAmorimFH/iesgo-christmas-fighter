'use strict';
CF.art=(()=>{
const ink='#171b29';let c;
const shape=(pts,fill,stroke=ink,w=3)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
const rect=(x,y,w,h,fill,stroke=null,l=2)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.strokeRect(x,y,w,h)}};
const ell=(x,y,rx,ry,fill,stroke=ink,w=3)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
const line=(pts,color,w=3)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
const curve=(d,fill,stroke=ink,w=3)=>{c.beginPath();d(c);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
const text=(t,x,y,size,color='#fff',align='left',font='monospace')=>{c.fillStyle=color;c.font=`bold ${size}px ${font}`;c.textAlign=align;c.fillText(t,x,y)};
const mix=(from,to,amount)=>from+(to-from)*amount;
const unit=value=>CF.clamp(value,0,1);
const smooth=value=>{const p=unit(value);return p*p*(3-2*p)};
function face(id,x,y,s=1,expression='idle',tilt=0,blink=false){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);let n=id==='nath',santa=id==='santa',j=id==='joao',superb=id==='super',skin=n?'#e9b28f':santa?'#f4b99c':'#d9a184',shade=n?'#c68170':'#ad6e60';
 if(n){curve(p=>{p.moveTo(-35,26);p.bezierCurveTo(-65,9,-55,-58,-17,-61);p.bezierCurveTo(30,-81,56,-42,50,-1);p.bezierCurveTo(55,25,71,43,49,53);p.lineTo(10,48);p.lineTo(-39,61);p.bezierCurveTo(-60,58,-63,40,-35,26)},'#382820');line([[-42,-20],[-48,3],[-39,21],[-48,43]],'#6d4837',4);line([[27,-47],[43,-27],[38,-4],[51,23],[45,44]],'#785040',4)}
 ell(-34,0,8,13,skin);ell(33,0,8,13,skin);curve(p=>{p.moveTo(-32,-30);p.bezierCurveTo(-25,-55,23,-56,34,-29);p.lineTo(35,8);p.bezierCurveTo(31,32,16,43,0,45);p.bezierCurveTo(-17,43,-33,29,-34,8);p.closePath()},skin);
 curve(p=>{p.moveTo(23,-35);p.quadraticCurveTo(36,-8,29,17);p.quadraticCurveTo(19,38,0,42);p.quadraticCurveTo(24,42,33,22);p.lineTo(35,-17)},shade,null);
 if(n){curve(p=>{p.moveTo(-34,-9);p.bezierCurveTo(-48,-42,-24,-67,6,-57);p.bezierCurveTo(34,-61,48,-39,37,-16);p.bezierCurveTo(22,-46,11,-44,-1,-36);p.bezierCurveTo(-18,-38,-26,-25,-34,-9)},'#392921');line([[-29,-36],[-19,-47],[-5,-48]],'#81533e',3);line([[9,-48],[22,-45],[31,-34]],'#81533e',3)}
 if(j){shape([[-34,-12],[-41,-35],[-29,-55],[-12,-66],[8,-62],[29,-65],[38,-45],[33,-14],[22,-36],[-9,-32],[-28,-26]],'#2f2929');line([[-25,-49],[-8,-57],[18,-54]],'#534341',4)}
 if(santa){curve(p=>{p.moveTo(-39,-25);p.quadraticCurveTo(-56,-73,4,-83);p.quadraticCurveTo(51,-79,55,-26);p.lineTo(33,-34);p.quadraticCurveTo(25,-48,-3,-42)},'#d7293b');ell(56,-28,12,12,'#fff5e7');curve(p=>{p.moveTo(-42,-29);p.quadraticCurveTo(-2,-45,40,-29);p.lineTo(37,-12);p.quadraticCurveTo(0,-25,-39,-11)},'#fff8ef');curve(p=>{p.moveTo(-34,8);p.quadraticCurveTo(-47,28,-26,47);p.quadraticCurveTo(0,75,28,45);p.quadraticCurveTo(48,27,33,8);p.quadraticCurveTo(12,25,0,17);p.quadraticCurveTo(-15,25,-34,8)},'#fff9ed');line([[-24,28],[-11,44],[0,52],[11,44],[23,28]],'#c9d4e2',2)}
 if(!n&&!j&&!santa){ell(-12,-32,16,7,'#f3c4a6',null);line([[-26,-29],[-17,-38],[-5,-40]],'#f2c1a2',3)}
 const brow=santa?'#fff':'#463026', eye=superb?'#f949b3':'#382b2b';
 const determined=expression==='attack'||expression==='wind'||expression==='guard';
 const surprised=expression==='air'||expression==='distracted';
 const hurt=expression==='hit'||expression==='defeat';
 const tired=expression==='tired';
 const aperture=blink||expression==='defeat'?0:hurt?1.4:tired?2.15:determined?3:surprised?6:4;
 const inner=determined?-2:hurt?-12:-9;
 const outer=surprised?-13:hurt?-4:-8;
 line([[-24,expression==='idle'?-7:outer],[-8,inner]],brow,santa?5:4);
 line([[9,inner],[25,expression==='distracted'?-8:outer]],brow,santa?5:4);
 if(aperture){
  const look=expression==='distracted'?0:3;
  ell(-16,1,7,aperture,'#fff9ef',null);ell(17,1,7,aperture,'#fff9ef',null);
  ell(-16+look,1,3,aperture,eye,null);ell(17+look,1,3,aperture,eye,null);
 }else{line([[-22,1],[-10,2]],brow,2);line([[11,2],[23,1]],brow,2)}
 line([[4,1],[8,12],[2,14]],shade,2);
 if(n){c.strokeStyle='#f3e7d8';c.lineWidth=3;c.beginPath();c.roundRect(-33,-8,30,21,7);c.roundRect(3,-8,31,21,7);c.moveTo(-3,1);c.lineTo(3,1);c.stroke();line([[-28,-5],[-22,-5]],'#fff',2);line([[8,-5],[14,-5]],'#fff',2);ell(11,12,2,2,'#e7e7e7',null)}
 if(j||santa){curve(p=>{p.moveTo(0,16);p.bezierCurveTo(-12,5,-27,11,-36,23);p.quadraticCurveTo(-22,32,0,23);p.quadraticCurveTo(23,32,36,23);p.bezierCurveTo(25,8,11,6,0,16)},santa?'#fff':'#352720',ink,2)}
 if(expression==='victory'||expression==='taunt'||(!n&&!j&&!santa&&expression==='idle')){
  const y=santa?32:24;
  curve(p=>{p.moveTo(-12,y);p.quadraticCurveTo(0,y+6,16,y-2);p.quadraticCurveTo(8,y+15,-12,y)},'#fff4e7','#824d43',2);
 }else if(santa&&expression==='idle'){
  ell(0,32,9,5,'#8b3035',null);
 }else if(santa||hurt||tired||surprised||expression==='attack'){
  const y=santa?32:28;
  ell(2,y,hurt||santa?9:6,hurt||surprised?5:3,'#8b3035',null);
  if(hurt)line([[-4,y-2],[7,y-2]],'#fff4e7',2);
 }else line([[-9,27],[3,28],[13,25]],'#854b43',2);
 c.restore();
}
function limb(a,b,d,width,main,accent,hand,foot=false){line([a,b,d],ink,width+6);line([a,b,d],main,width);line([a,b],accent,Math.max(3,width*.22));if(foot){ell(d[0]+7,d[1],width*.75,width*.38,hand);line([[d[0]-6,d[1]+5],[d[0]+16,d[1]+5]],ink,3)}else{ell(d[0],d[1],width*.53,width*.52,hand);line([[d[0]-4,d[1]-3],[d[0]+4,d[1]-3]],'#ffffff55',2)}}
function motion(f,t,defeated=false){
 const tired=f.hp/f.max<.27;
 const airborne=f.y<CF.cfg.floor-4;
 const bob=Math.sin(t*(tired?9:5))*(tired?5:3);
 const win=f.victory;
 const lost=f.hp<=0||defeated;
 const walk=f.moving&& !airborne?Math.sin(t*13):0;
 const m={
  walk, step:f.moving?1:0, bob, duck:f.crouch?30:0, landing:0,
  tilt:f.dodge>0?.17:f.moving?.04:0, shift:f.dodge>0?18:walk*4, fall:0,
  rearKx:-30-walk*10, rearKy:-49, frontKx:34+walk*10, frontKy:-50,
  backHx:-35, backHy:-153, frontHx:56, frontHy:-157,
  backEx:-55, backEy:-141, frontEx:43, frontEy:-126,
  headTilt:0, lift:0, drive:0, extend:0, expression:tired?'tired':'idle', device:0
 };
 if(airborne){
  m.lift=unit((CF.cfg.floor-f.y)/38);
  m.tilt=f.vy<0?.06:-.08;
  m.rearKx-=14*m.lift;
  m.frontKx+=14*m.lift;
  m.expression='air';
 }
 if(f.block){
  Object.assign(m,{backHx:17,backHy:-205,frontHx:43,frontHy:-187,frontEx:33,frontEy:-143,tilt:-.12,shift:-8,expression:'guard'});
 }
 if(f.attack){
  const {kind,move,t:age}=f.attack;
  const wind=unit(age/move.wind);
  const charge=age<move.wind?Math.sin(Math.PI*wind)*(.45+wind*.55):0;
  const phase=age-move.wind;
  const burst=phase>=0?1-smooth((phase-move.active*.40)/(move.active*.60+move.rec)):0;
  const power=kind==='heavy'?1:kind==='rush'?.88:.7;
  let reach=burst;
  m.expression=age<move.wind?'wind':burst>.1?'attack':m.expression;
  m.extend=burst;
  switch(kind){
   case 'jab':
   case 'heavy':
   case 'rush':
    m.shift+=reach*(kind==='rush'?28:19*power)-charge*14;
    m.tilt+=reach*.18*power-charge*.18;
    m.frontEx+=reach*(40*power)-charge*20;
    m.frontEy-=reach*31;
    m.frontHx+=reach*(kind==='jab'?57:78)-charge*29;
    m.frontHy-=reach*(kind==='heavy'?8:16)-charge*16;
    m.backHx+=reach*9-charge*13;
    m.frontKx+=reach*15;
    break;
   case 'kick':
   case 'air':
    m.shift-=reach*12+charge*9;
    m.tilt-=reach*.22+charge*.07;
    m.frontKx+=reach*40+charge*10;
    m.frontKy-=reach*45+charge*32;
    m.drive=reach;
    m.backHx-=reach*28;
    m.frontHx-=reach*17;
    m.frontHy-=charge*23+reach*12;
    break;
   case 'grab':
    m.shift+=reach*22;
    m.tilt+=reach*.16-charge*.11;
    m.frontHx+=reach*51;
    m.frontHy-=reach*22;
    m.backHx+=reach*86;
    m.backHy-=reach*32;
    m.frontEx+=reach*27;
    m.backEx+=reach*34;
    break;
   case 'ultimate': {
    const beat=Math.min(2,Math.floor(Math.max(0,phase)/.20));
    reach=beat<2?burst*(1-smooth((phase-beat*.20)/.20)*.78):burst;
    m.shift+=reach*(beat===2?27:15)-charge*16;
    m.tilt+=reach*.25-charge*.19;
    m.frontHx+=reach*(beat===1?-33:85)-charge*19;
    m.frontHy-=reach*(beat===2?57:17)+charge*22;
    m.backHx+=reach*(beat===1?135:13)-charge*23;
    m.backHy-=reach*(beat===1?37:24)+charge*17;
    m.frontEx+=reach*34;
    m.frontEy-=reach*31;
    m.drive=beat===2?reach*.47:0;
    m.frontKy-=m.drive*83;
    break;
   }
   default:
    m.shift+=reach*10-charge*9;
    m.tilt+=reach*.17-charge*.16;
    if(f.id==='santa'){
     m.backHx-=charge*27-reach*60;
     m.backHy-=charge*56+reach*51;
     m.frontHx+=reach*55-charge*13;
     m.frontHy-=charge*63+reach*27;
    }else{
     m.backHx-=charge*30+reach*7;
     m.backHy-=charge*19+reach*22;
     m.frontHx+=reach*66-charge*28;
     m.frontHy-=reach*(f.id==='joao'?48:33)+charge*20;
    }
    m.frontEx+=reach*36;
    m.frontEy-=reach*29;
  }
 }
 if(f.vulnerable>0){
  const take=smooth((4-f.vulnerable-.11)/.55);
  const hide=smooth((.50-f.vulnerable)/.42);
  m.device=take*(1-hide);
  m.tilt-=m.device*.10;
  m.headTilt=m.device*(-.14+Math.sin(t*6)*.045);
  m.frontHx=mix(24,33,m.device);
  m.frontHy=mix(-111,-191,m.device);
  m.frontEx=mix(43,65,m.device);
  m.frontEy=mix(-126,-143,m.device);
  m.backHx=-58;
  m.backHy=-116;
  m.expression='distracted';
 }
 if(f.stun>0&&!lost){
  const recoil=unit(f.stun/.22);
  m.tilt-=recoil*.19;
  m.shift-=recoil*16;
  m.headTilt+=recoil*.14;
  m.expression=f.block?'guard':'hit';
 }
 if(win){
  const cheer=Math.sin(t*8)*7;
  Object.assign(m,{backHx:-54,backHy:-248+cheer,frontHx:60,frontHy:-249-cheer,backEx:-64,backEy:-202,frontEx:66,frontEy:-196,tilt:-.04,expression:'victory'});
 }else if(lost){
  Object.assign(m,{backHx:-60,backHy:-126,frontHx:59,frontHy:-153,tilt:0,fall:1,bob:0,expression:'defeat'});
 }else if(!f.attack&&!f.block&&!airborne&&!f.moving&&!f.stun&&!f.vulnerable&&!tired&&f.id!=='nath'&&t%6>5.5){
  m.expression='taunt';
  m.headTilt=-.13;
 }
 return m;
}
function fighter(ctx,f,t,scale=1,pose=motion(f,t),x=f.x,y=f.y,reduced=false){
 c=ctx;
 const id=f.id,n=id==='nath',s=id==='santa',j=id==='joao',sup=id==='super',big=!n&&!j;
 const body=n?'#26272e':s?'#d7293b':j?'#243946':'#252b40',accent=n?'#ed364d':s?'#fff6e7':sup?'#bb6cff':'#2e9ff0';
 const skin=n?'#e9b28f':s?'#f4b99c':'#d9a184',boot=n?skin:'#1b202d';
 const {bob,walk,shift,drive,lift,headTilt,fall,device}=pose,duck=pose.duck+pose.landing*16;
 const stance=big?48:35, leg=big?35:26, arm=big?31:22, w=big?56:j?40:37;
 c.save();c.translate(x,y-13*fall);c.scale(f.face*scale,scale);
 c.rotate(-1.25*fall);
 if(f.dodge>0)c.globalAlpha*=reduced?.8:.65;
 const hipY=-98+duck+lift*9;
 const shoulderY=-175+duck+bob-(big?7:0),headY=-223+duck+bob-(big?10:0);
 const hips=[shift*.45,hipY];
 if(!reduced&&drive>.25){
  c.save();c.globalAlpha*=drive*.25;
  c.strokeStyle=id==='super'?'#d790ff':'#ffdc9a';c.lineWidth=7*drive;
  c.beginPath();c.ellipse(58,-71,34+drive*64,29+drive*37,-.46,-.8,1.02);c.stroke();
  c.restore();
 }
 limb(hips,[pose.rearKx,pose.rearKy+duck*.3-lift*13],[-stance+walk*24,-5-lift*20-Math.max(0,walk)*19*pose.step],leg,body,accent,boot,true);
 limb(hips,[pose.frontKx,pose.frontKy+duck*.4-lift*10],[stance-walk*24+drive*86,-5-lift*30-drive*105-Math.max(0,-walk)*19*pose.step],leg+2,body,accent,boot,true);
 c.save();c.translate(hips[0],hipY);c.rotate(pose.tilt);c.translate(-hips[0],-hipY);
 c.translate(shift*.45,0);
 const frontHand=[pose.frontHx,pose.frontHy+duck+bob];
 if(!reduced&&pose.extend>.25&&!drive&&f.attack?.kind!=='grab'){
  c.save();c.globalAlpha*=pose.extend*.36;
  const trail=f.attack?.kind==='heavy'?37:24;
  line([[frontHand[0]-trail,frontHand[1]+7],[frontHand[0]-11,frontHand[1]+2]],'#ffeec9',5*pose.extend);
  c.restore();
 }
 limb([-23,shoulderY],[pose.backEx,pose.backEy+duck],[pose.backHx,pose.backHy+duck+bob],arm,body,accent,n?'#292931':skin);
 curve(p=>{p.moveTo(-w,shoulderY+5);p.quadraticCurveTo(0,shoulderY-20,w,shoulderY+5);p.lineTo(w-12,hipY+13);p.quadraticCurveTo(0,hipY+23,-w+12,hipY+13)},body);
 shape([[-w+7,shoulderY+5],[-10,hipY-13],[-2,hipY+8],[-w+11,hipY+8]],'#ffffff10',null);
 if(n){
  line([[-24,shoulderY],[2,hipY-4],[27,shoulderY]],accent,8);
  line([[-29,hipY+6],[29,hipY+6]],'#12131a',10);
  line([[0,hipY+7],[-12,hipY+25]],'#12131a',6);
 }else if(s){
  line([[2,shoulderY],[2,hipY+8]],'#fff5e7',13);
  line([[-w+9,hipY-3],[w-9,hipY-3]],'#222430',16);
  rect(-12,hipY-13,24,22,'#eab749',ink,3);rect(-6,hipY-7,12,10,'#25252d');
 }else{
  line([[-w+6,shoulderY+6],[-16,hipY+7]],accent,5);
  line([[w-6,shoulderY+6],[16,hipY+7]],accent,5);
  text(j?'>_':'SQL',0,shoulderY+35,19,'#e4edff','center');
  for(let i=0;i<4;i++)rect(-14+i*8,hipY-12+(i%2)*6,4,4,accent);
 }
 const blink=(t+(n?3.2:1.9))%4.2<.095;
 face(id,4,headY,big?1.12:1,pose.expression,headTilt,blink);
 limb([24,shoulderY],[pose.frontEx,pose.frontEy+duck],frontHand,arm+2,body,accent,n?'#282831':skin);
 if(f.vulnerable>0&&device>.025){
  const tipX=mix(frontHand[0]-11,24,device),tipY=mix(frontHand[1]+2,headY+27,device);
  c.save();c.translate(tipX,tipY);c.rotate((1-device)*.64);
  rect(0,0,27,8,'#dba93f',ink);rect(19,1,9,6,'#f5e6bb');rect(3,1,6,5,'#fff0a7');
  c.restore();
  const count=reduced?3:7;
  for(let i=0;i<count&&device>.6;i++){
   const a=(t*.9+i/count)%1;
   c.save();c.globalAlpha=.38*(1-a)*device;
   ell(tipX+27+a*42,tipY-a*91,6+a*16,4+a*10,'#4fcdff',null);
   if(i%2&&!reduced)rect(tipX+24+a*55,tipY-a*110,4+a*5,3,'#baf4ff');
   c.restore();
  }
 }
 if(f.attack&&f.attack.t<f.attack.move.wind){
  const charge=unit(f.attack.t/f.attack.move.wind);
  c.save();c.globalAlpha=.5;
  ell(frontHand[0],frontHand[1],19+8*charge,19+8*charge,'#ffc54950','#ffd16e',2);
  c.restore();
 }
 if(sup&&!fall){
  c.save();c.globalAlpha=.62;
  line([[-65,-50],[-80,-110],[-63,-160],[-82,-200]],'#b46dff',4);
  line([[65,-60],[87,-120],[64,-170],[82,-223]],'#4fe2ff',4);
  c.restore();
 }
 c.restore();c.restore();
}
function gift(x,y,w,h,col){rect(x,y,w,h,col,ink,3);rect(x+w*.43,y,w*.14,h,'#f8d05b');rect(x-3,y,w+6,9,col,ink,2);line([[x+w*.5,y],[x+w*.25,y-10],[x+w*.5,y],[x+w*.76,y-10],[x+w*.5,y]],'#f8d05b',4)}
function background(ctx,arena,t,staticOnly=false){c=ctx;let a=arena;let g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,a===0?'#316b7d':a===1?'#182d4e':a===3?'#20183f':'#15263e');g.addColorStop(1,a===0?'#e4b67c':'#334159');rect(0,0,1280,720,g);
 if(a===0){rect(0,195,1280,350,'#415e53');for(let i=0;i<9;i++){let x=i*165-50;rect(x,120,95,350,'#55766c');shape([[x-48,171],[x+48,48],[x+140,171]],'#345d4d',null)}rect(330,130,620,375,'#b64b3d',ink,5);for(let y=145;y<510;y+=28)for(let x=335+(y%56?20:0);x<945;x+=65){line([[x,y],[Math.min(x+61,945),y]],'#833b35',2);line([[x,y],[x,y+28]],'#833b35',2)}rect(397,214,486,290,'#3c3d42',ink,6);rect(419,235,442,270,'#5f8f82');for(let i=0;i<7;i++)rect(425+i*67,238,6,266,'#344f51');text('IESGO',640,195,43,'#ffdf9a','center','Arial Black');text('FESTIVAL DE NATAL',640,280,20,'#f7e6c3','center');for(let k=0;k<2;k++){let x=k?1120:170;rect(x-15,300,30,218,'#65433a',ink);for(let i=0;i<4;i++)shape([[x,145+i*61],[x-77-i*19,275+i*52],[x+77+i*19,275+i*52]],i%2?'#285f4c':'#327c57',ink,3);star(x,144,21,'#ffdc62');gift(x-80,480,60,43,'#bc4052');gift(x+35,460,70,63,'#348b88')}
 line(Array.from({length:22},(_,i)=>[i*62,105+Math.sin(i*.31)*40]),'#252f33',3);for(let i=0;i<7;i++){let x=293+i*112;ell(x,373,17,21,['#d8a48a','#9b6d56','#e1b596'][i%3],ink,2);curve(p=>{p.moveTo(x-29,455);p.lineTo(x-23,409);p.quadraticCurveTo(x,388,x+23,409);p.lineTo(x+29,455)},['#9a3449','#31596f','#cc9a42'][i%3],ink,2)}
 }else if(a===1){for(let i=0;i<9;i++){rect(i*155,130,139,235,'#263d57',ink,4);rect(i*155+8,140,123,215,'#38617c');for(let j=0;j<5;j++)line([[i*155+8,150+j*42],[i*155+131,150+j*42]],'#4b7895',2)}for(let i=0;i<2;i++)rect(90+i*680,95,430,14,'#d6e5ff');rect(0,420,1280,38,'#526c85',ink,4);for(let i=0;i<7;i++){let x=40+i*180;rect(x,310,145,92,'#111d2c',ink,5);rect(x+8,318,129,76,'#0a293d');for(let j=0;j<5;j++){rect(x+15,330+j*10,22+((i*17+j*23)%83),3,j%2?'#5fc5d8':'#8ce59d')}rect(x+64,402,17,18,'#243247');rect(x+22,426,105,8,'#141f2f');rect(x+12,457,10,70,'#29384e');rect(x+120,457,10,70,'#29384e')}text('LAB 02  //  SISTEMAS DE INFORMAÇÃO',640,185,30,'#d8f6ff','center');text('> compilando...  [ OK ]',640,223,20,'#72e6b7','center')
 }else{let col=a===3?'#b36aff':'#36bfff';for(let i=0;i<10;i++){let x=i*130;rect(x,125,112,385,'#111b30','#35476b',4);for(let j=0;j<12;j++){rect(x+8,138+j*30,96,23,'#25334d');rect(x+13,143+j*30,55,3,'#43546a')}}rect(420,158,440,210,'#152a43',col,3);text(a===3?'ROOT ACCESS / OVERCLOCK':'DATABASE CONTROL CENTER',640,191,23,col,'center');['SELECT * FROM fighters;','WHERE hp > 0;','COMMIT TRANSACTION;'].forEach((l,i)=>text(l,446,234+i*33,20,'#a9d9ef'));for(let i=0;i<6;i++){let x=145+i*200;rect(x,108,95,5,i%2?'#f35672':col)}}
 rect(0,515,1280,205,a===0?'#9c8072':'#3a465b');for(let y=525;y<721;y+=Math.round(22+(y-520)*.15))line([[0,y],[1280,y]],a===0?'#c9ab96':'#53647c',2);for(let i=-7;i<14;i++)line([[640+i*62,515],[640+i*208,720]],a===0?'#c9ab96':'#53647c',2);rect(0,512,1280,8,'#1e2630');let shade=c.createLinearGradient(0,515,0,720);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#0b15264d');rect(0,515,1280,205,shade);
 if(!staticOnly)ambient(a,t);
}
const arenaCache=new Map();
function ambient(arena,t){
 if(arena===0){
  for(const x of [170,1120])for(let i=0;i<24;i++){
   const y=210+(i%6)*44;
   ell(x+Math.sin(i*9.4)*(y-142)*.32,y,5,5,Math.sin(t*2+i)>0?'#ffe17a':'#ec5967',null);
  }
  for(let i=0;i<22;i++)ell(i*62,112+Math.sin(i*.31)*40,5,7,Math.sin(t*3+i)>-.2?'#ffe9a5':'#b9975d',null);
  for(let i=0;i<7;i++){
   const x=293+i*112;
   line([[x-15,413],[x-30,396+Math.sin(t*3+i)*12]],'#c69a7c',9);
  }
  for(let i=0;i<28;i++)ell((i*71+t*13)%1280,(i*53+t*(14+i%5))%520,2,2,'#ffffff99',null);
 }else if(arena!==1){
  const col=arena===3?'#b36aff':'#36bfff';
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
   const x=i*130+91,y=149+j*30;
   if(x<420||x>860||y<158||y>368)ell(x,y,3,3,Math.sin(t*3+i+j)>0?col:'#f45567',null);
  }
  text(Math.sin(t*2)>0?'STATUS: ONLINE':'STATUS: PROCESSING',446,333,20,'#a9d9ef');
 }
}
function drawArena(ctx,arena,t){
 if(!arenaCache.has(arena)){
  const canvas=document.createElement('canvas');
  canvas.width=1280;canvas.height=720;
  background(canvas.getContext('2d'),arena,0,true);
  arenaCache.set(arena,canvas);
 }
 c=ctx;
 c.drawImage(arenaCache.get(arena),0,0);
 ambient(arena,t);
}
function star(x,y,r,col){let pts=[];for(let i=0;i<16;i++){let a=i*Math.PI/8,rr=i%2?r*.35:r;pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}shape(pts,col,ink,2)}
function portrait(id){let cv=document.createElement('canvas');cv.width=cv.height=128;let old=c;c=cv.getContext('2d');rect(0,0,128,128,id==='santa'?'#713044':'#263f61');for(let i=0;i<10;i++)line([[0,i*16],[128,i*16-45]],'#ffffff14',6);face(id,64,64,.95);let url=cv.toDataURL();c=old;return url}
const themes={
 nath:{edge:'#66dfff',highlight:'#fff2ac',symbol:['✦','✧','+']},
 santa:{edge:'#ff7a83',highlight:'#fff5ce',symbol:['❄','✦','·']},
 joao:{edge:'#56cfff',highlight:'#d8f2ff',symbol:['0','1',':(']},
 sandir:{edge:'#53d9ff',highlight:'#c5f6ff',symbol:['SQL','DROP','>_']},
 super:{edge:'#c576ff',highlight:'#d2f5ff',symbol:['SQL','ROOT','//']}
};
const hitStyles={
 jab:{col:'#ffe49a',power:.65,count:6,stop:.035},
 heavy:{col:'#ff9d64',power:1,count:11,stop:.060},
 kick:{col:'#ffd17a',power:.85,count:9,stop:.045},
 air:{col:'#e9c4ff',power:.8,count:8,stop:.04},
 grab:{col:'#ffcf98',power:.9,count:9,stop:.045},
 rush:{col:'#ffb47f',power:.9,count:9,stop:.045},
 guard:{col:'#85e7ff',power:.55,count:5,stop:.025},
 special:{power:1,count:12,stop:.05},
 wave:{power:.92,count:11,stop:.05},
 overload:{power:1,count:12,stop:.05},
 ultimate:{power:1.12,count:14,stop:.055}
};
const presentations=new WeakMap();
function presentation(g){
 if(!presentations.has(g)){
  presentations.set(g,{time:0,slowTime:0,stop:0,shake:0,frozen:null,poses:{},impacts:[],scene:null,device:null});
 }
 return presentations.get(g);
}
function rememberImpact(state,event){
 if(state.impacts.length>=16)state.impacts.shift();
 state.impacts.push({...event,born:state.time,seed:state.time*180+state.impacts.length*3});
}
function freeze(fighter,t){
 const {x,y,id,face,dodge,vulnerable,attack,dodgeDir}=fighter;
 const model={x,y,id,face,dodge,vulnerable,dodgeDir,attack:attack?{...attack}:null};
 return {x,y,model,pose:motion(fighter,t)};
}
function impact(g,{x,y,kind,blocked,attacker,beat,word}){
 const state=presentation(g);
 const style=hitStyles[blocked?'guard':kind]||hitStyles.jab;
 const finisher=kind==='ultimate'&&beat===3;
 const power=style.power*(finisher?1.35:1);
 const color=style.col||themes[attacker.id].edge;
 rememberImpact(state,{x,y,kind,blocked,color,power,count:style.count,face:attacker.face,word,duration:finisher?.56:.38});
 if(g.reducedEffects)return;
 state.shake=Math.max(state.shake,power*5);
 state.stop=Math.max(state.stop,finisher?.085:style.stop);
 state.frozen={p:freeze(g.p,state.slowTime),e:freeze(g.e,state.slowTime)};
}
function special(g,fighter,kind,label){
 const state=presentation(g);
 const duration=kind==='ultimate'?1.42:Math.max(.69,Math.min(1.16,fighter.attack.total+.14));
 if(state.scene&&state.scene.fighter!==fighter&&state.scene.kind==='ultimate'&&state.time-state.scene.born<state.scene.duration)return;
 state.scene={fighter,kind,label,born:state.time,duration,theme:themes[fighter.id]};
}
function pendrive(g,fighter){
 const state=presentation(g);
 state.device={fighter,born:state.time};
}
function update(g,dt){
 const state=presentation(g);
 state.time+=dt;
 state.slowTime+=dt*(state.scene&&!g.reducedEffects ? .48 : 1);
 state.shake=Math.max(0,state.shake-dt*35);
 state.stop=Math.max(0,state.stop-dt);
 if(!state.stop||g.reducedEffects)state.frozen=null;
 if(state.scene&&state.time-state.scene.born>=state.scene.duration)state.scene=null;
 if(state.device&&state.device.fighter.vulnerable<=0)state.device=null;
 for(let i=state.impacts.length-1;i>=0;i--)if(state.time-state.impacts[i].born>=state.impacts[i].duration)state.impacts.splice(i,1);
 for(const role of ['p','e']){
  const fighter=g[role];
  const defeated=g.done&&(g.done==='win')!==(role==='p');
  const target=motion(fighter,state.slowTime,defeated);
  const visual=state.poses[role];
  const airborne=fighter.y<CF.cfg.floor-2;
  if(!visual){
   state.poses[role]={pose:target,airborne};
   continue;
  }
  const pose=visual.pose;
  target.landing=visual.airborne&&!airborne?1:Math.max(0,pose.landing-dt*5.5);
  visual.airborne=airborne;
  const blend=1-Math.exp(-dt*(fighter.attack?60:17));
  for(const key in pose)pose[key]=key==='expression'||key==='landing'?target[key]:mix(pose[key],target[key],blend);
 }
}
function drawImpact(event,age,reduced){
 const {x,y,face,color,power}=event;
 const progress=unit(age/event.duration);
 const radius=13+age*(105+power*105);
 c.save();
 c.globalAlpha=(1-progress)*.75;
 if(event.blocked){
  c.strokeStyle=color;c.lineWidth=6*(1-progress)+1;c.beginPath();
  c.ellipse(x,y,18+radius*.42,50+radius*.40,.15*face,0,Math.PI*2);c.stroke();
 }else{
  c.lineWidth=2+power*3*(1-progress);
  c.strokeStyle=color;
  c.beginPath();
  c.ellipse(x,y,radius,radius*(event.kind==='kick'?.56:.78),-.33*face,0,Math.PI*2);
  c.stroke();
  if(event.kind==='kick'||event.kind==='air'){
   c.beginPath();c.ellipse(x+face*11,y+13,radius*1.32,radius*.58,-.42*face,.05,Math.PI*1.22);c.stroke();
  }
 }
 if(age<.095&&!reduced){
  c.globalAlpha=(1-age/.095)*.82;
  star(x,y,(14+power*25)*(1-age*4),'#fff2cf');
 }
 const count=reduced?Math.min(4,event.count):event.count;
 for(let i=0;i<count;i++){
  const angle=i/count*Math.PI*2+event.seed;
  const speed=75+((i*37)%131);
  const px=x+Math.cos(angle)*speed*age*power,py=y+Math.sin(angle)*speed*age*power+age*age*195;
  c.globalAlpha=(1-progress)*.8;
  if(event.kind==='special'||event.kind==='wave'||event.kind==='overload'){
   rect(px,py,4+power*2,3+power,color);
  }else line([[px,py],[px-Math.cos(angle)*(5+power*11),py-Math.sin(angle)*(5+power*11)]],color,2+power*2);
 }
 if(event.word){
  c.globalAlpha=1-progress*.95;
  label(event.word,x,y-54-47*progress,23,color);
 }
 c.restore();
}
function projectile(p,reduced){
 const id=p.owner.id;
 const color=themes[id].edge;
 if(!reduced){
  const dir=Math.sign(p.vx);
  c.save();
  for(let i=3;i>0;i--){
   c.globalAlpha=.28/i;
   ell(p.x-dir*i*15,p.y,p.r-i*2,p.r*.6,color,null);
  }
  c.restore();
 }
 if(p.kind==='special'&&id==='santa')gift(p.x-19,p.y-16,38,32,'#e33c50');
 else if(id==='joao'){
  rect(p.x-23,p.y-19,46,38,'#114eac','#a7e4ff',3);text(':(',p.x,p.y+6,22,'#fff','center');
 }else if(id==='sandir'||id==='super'){
  rect(p.x-23,p.y-18,46,36,'#17213f',color,3);ell(p.x,p.y-14,22,8,color,ink,2);
  line([[p.x-20,p.y],[p.x,p.y+5],[p.x+20,p.y]],color,2);text('SQL',p.x,p.y+13,12,'#fff','center');
 }else{
  ell(p.x,p.y,p.r+7,p.r+7,'#83e7ff33',null);ell(p.x,p.y,p.r,p.r,color,'#e5fdff',3);
  line([[p.x-12,p.y],[p.x+12,p.y]],'#fff',3);
 }
}
function envelope(scene,now){
 const age=now-scene.born;
 return smooth(age/.16)*smooth((scene.duration-age)/.24);
}
function sceneLabel(g){
 const state=presentations.get(g);
 return state?.scene&&envelope(state.scene,state.time)>.30?state.scene.label:'';
}
function label(value,x,y,size,color){
 c.font='bold '+size+'px Impact, sans-serif';c.textAlign='center';
 c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#14192d';c.strokeText(value,x,y);
 c.fillStyle=color;c.fillText(value,x,y);
}
function energy(scene,t,amount,reduced){
 const {fighter,theme}=scene;
 const x=fighter.x,y=fighter.y-126;
 c.save();
 c.globalAlpha=amount*.32;
 ell(x,y,90+amount*60,105+amount*35,theme.edge,null);
 c.globalAlpha=amount*.46;
 c.beginPath();c.ellipse(x,y+112,60+amount*90,18+amount*9,0,0,Math.PI*2);
 c.strokeStyle=theme.edge;c.lineWidth=3;c.stroke();
 const count=reduced?4:12;
 for(let i=0;i<count;i++){
  const turn=t*1.6+i/count*Math.PI*2;
  const px=x+Math.cos(turn)*(87+amount*51);
  const py=y+Math.sin(turn)*(52+amount*45)+(i%3)*25;
  c.globalAlpha=(.35+i%4*.10)*amount;
  if(fighter.id==='santa'&&i%5===0&&!reduced)gift(px,py,20,16,'#d7293b');
  else text(theme.symbol[i%3],px,py,13+i%3*3,theme.highlight,'center');
 }
 if((fighter.id==='joao'||fighter.id==='super')&&!reduced){
  for(let i=0;i<5;i++){
   c.globalAlpha=.14*amount;
   rect(x-130+Math.sin(t*65+i*3)*38,y+i*24,240,3,theme.edge);
  }
 }
 c.restore();
}
function drawDevice(event,t,reduced){
 const {fighter,born}=event;
 const age=t-born;
 const amount=smooth(age/.16)*smooth(fighter.vulnerable/.35);
 c.save();c.globalAlpha=amount*.67;
 c.strokeStyle='#8bdcff';c.lineWidth=2;c.beginPath();
 c.ellipse(fighter.x,fighter.y+4,64+Math.sin(t*8)*7,14,0,0,Math.PI*2);c.stroke();
 if(!reduced)for(let i=0;i<5;i++){
  const phase=(age*1.1+i*.23)%1;
  const x=fighter.x+fighter.face*(42+i*6)+Math.sin(i*23)*20;
  c.globalAlpha=(1-phase)*amount*.58;
  rect(x,fighter.y-215-phase*65,5,4,'#79dfff');
 }
 c.restore();
}
function render(ctx,g,now,alpha=1){
 c=ctx;
 const state=presentations.get(g), t=state?.time??now, reduced=g.reducedEffects;
 const scene=state?.scene, amount=scene?envelope(scene,t):0;
 const zoom=1+(!reduced ? amount*(scene?.kind==='ultimate' ? .11 : .07) : 0);
 const center=scene?CF.clamp(mix(640,scene.fighter.x,.53),310,970):640;
 ctx.save();
 ctx.translate(center,455);ctx.scale(zoom,zoom);ctx.translate(-center,-455);
 drawArena(ctx,g.arena??0,reduced?0:t);
 if(amount&&!reduced){
  ctx.globalAlpha=amount*.4;rect(0,0,1280,720,'#101326');ctx.globalAlpha=1;
 }
 if(!reduced&&state?.shake>0)ctx.translate(Math.sin(t*115)*state.shake,Math.cos(t*106)*state.shake*.48);
 if(scene)energy(scene,t,amount,reduced);
 if(state?.device)drawDevice(state.device,t,reduced);
 for(const role of ['p','e']){
  const f=g[role],last=g.previous?.[role],frozen=state?.frozen?.[role];
  const x=frozen?.x??(last?mix(last.x,f.x,alpha):f.x);
  const y=frozen?.y??(last?mix(last.y,f.y,alpha):f.y);
  ell(x,CF.cfg.floor+5,f.id==='santa'?68:51,12,'#141a2c75',null);
  if(f.dodge>0&&!reduced){
   ctx.save();ctx.globalAlpha=.24;
   fighter(ctx,f,state?.slowTime??t,1,state?.poses[role]?.pose,x-f.dodgeDir*29,y,reduced);
   ctx.restore();
  }
  fighter(ctx,frozen?.model??f,state?.slowTime??t,1,frozen?.pose??state?.poses[role]?.pose,x,y,reduced);
 }
 for(const p of g.projectiles)projectile(p,reduced);
 for(const event of state?.impacts??[])drawImpact(event,t-event.born,reduced);
 for(const particle of g.particles){
  ctx.globalAlpha=unit(particle.life/particle.max);
  if(particle.type==='word')label(particle.text,particle.x,particle.y-32,24,particle.col);
  else if(!reduced)star(particle.x,particle.y,particle.r,particle.col);
 }
 ctx.restore();
 if(scene&&amount){
  ctx.save();ctx.globalAlpha=amount;
  if(!reduced)rect(0,720-24*amount,1280,24*amount,'#080b14');
  const width=Math.min(560,Math.max(280,scene.label.length*22));
  rect(640-width/2,574,width,48,'#14192ddf');
  rect(640-width/2,621,width,2,scene.theme.edge);
  label(scene.label,640,608,31,scene.theme.highlight);
  ctx.restore();
 }
}
return {render,portrait,background,fighter,update,impact,special,pendrive,sceneLabel};})();
