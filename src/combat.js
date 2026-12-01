'use strict';
CF.Fighter=class{constructor(id,x,hp=1000,max=1000){Object.assign(this,{id,x,y:CF.cfg.floor,vy:0,hp,max,energy:id==='nath'?45:30,face:id==='nath'?1:-1,attack:null,stun:0,dodge:0,dodgeCD:0,block:false,crouch:false,moving:false,vulnerable:0,thresholds:new Set(),combo:0,comboTime:0,decision:0,aiMove:0,victory:false,buffer:null})}};
CF.Combat=class{
constructor(stage,hp=1000,seed=Math.random){this.stage=stage;this.arena=stage;this.def=CF.roster[stage];this.p=new CF.Fighter('nath',330,hp);this.e=new CF.Fighter(this.def.id,950,this.def.hp,this.def.hp);this.time=CF.cfg.round;this.elapsed=0;this.ready=1.6;this.done=null;this.score=0;this.combos=0;this.projectiles=[];this.particles=[];this.notice='';this.noticeTime=0;this.history=[];this.rng=seed;this.keys=new Set();this.lastTap={};this.hits=0;this.damage=0;this.started=false}
announce(s,t=1.4){this.notice=s;this.noticeTime=t}
can(f){return !f.attack&&f.stun<=0&&f.dodge<=0&&f.vulnerable<=0&&f.hp>0}
start(f,kind){
  if(!this.can(f)){
    // The original late-active and recovery window and one-slot buffer remain.
    const attack=f.attack;
    if(f===this.p&&attack&&attack.t>attack.move.wind+attack.move.active*.6&&f.buffer!==kind)f.buffer=kind;
    return false;
  }
  let move=CF.moves[kind];
  if(!move||f.energy<move.cost){
    if(f===this.p)this.announce('ENERGIA INSUFICIENTE',.7);
    return false;
  }
  if(f===this.e&&this.stage>=2){
    move={...move,wind:move.wind*(this.stage===3?.83:.91),rec:move.rec*(this.stage===3?.76:.86)};
  }
  f.energy-=move.cost;
  f.block=false;
  f.attack={kind,move,t:0,total:move.wind+move.active+move.rec,hit:false,hits:0};
  if(f===this.p){
    this.history.push({kind,t:this.elapsed});
    if(this.history.length>24)this.history.shift();
  }
  if(kind==='special'||kind==='ultimate'||kind==='wave'||kind==='overload'){
    const label=f===this.p?(kind==='ultimate'?'FÚRIA ACADÊMICA!!!':'RAJADA ACADÊMICA'):this.def.special;
    this.announce(label,1.25);
    CF.art?.special?.(this,f,kind,label);
    CF.audio.fx('special',f.id);
    CF.audio.say(label,{id:f.id,priority:'special'});
  }else if(f===this.p&&(kind==='heavy'||kind==='kick'||kind==='air'||kind==='grab')){
    CF.audio.vocal?.(f.id,'effort');
  }
  return true;
}
clearInput(){
  this.keys.clear();
  this.lastTap={};
  this.p.buffer=null;
}
key(k,crouch=this.keys.has('KeyS')){
  if(this.done||this.ready>0)return;
  const p=this.p, airborne=p.y<CF.cfg.floor-20;
  if(k==='KeyA'||k==='KeyD'){
    if(this.elapsed-(this.lastTap[k]??-100)<.26&&this.can(p)&&p.dodgeCD<=0){
      p.dodge=.24;
      p.dodgeCD=.8;
      p.dodgeDir=k==='KeyA'?-1:1;
      this.announce('ESQUIVA',.55);
    }
    this.lastTap[k]=this.elapsed;
  }
  if(k==='KeyW'&&p.y>=CF.cfg.floor-.5&&this.can(p)){
    p.vy=-760;
    p.block=false;
  }
  if(k==='KeyJ')this.start(p,airborne?'air':crouch?'heavy':'jab');
  if(k==='KeyK')this.start(p,airborne?'air':'kick');
  if(k==='KeyU')this.start(p,'grab');
  if(k==='KeyL')this.start(p,crouch?'ultimate':'special');
}
spawn(x,y,col,word,draw=true){
  // Effects and AI shared this stream in v0.1. Keep the same draws for replay parity.
  for(let i=0;i<15;i++){
    const a=this.rng()*Math.PI*2, sp=80+this.rng()*260, life=.32+this.rng()*.23, r=4+this.rng()*13;
    if(draw)this.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life,max:.55,col,r});
  }
  if(word)this.particles.push({x,y:y-30,vx:0,vy:-55,life:.65,max:.65,col:'#ffe481',type:'word',text:word});
}
strike(f,o,m,kind){
  if(o.hp<=0||o.dodge>0)return false;
  const blocking=o.block&&!m.unblock&&o.vulnerable<=0;
  const mult=f===this.e?[.79,.93,1.32,1.44][this.stage]:1;
  const comboMult=f.combo>=3?Math.max(.65,1-(f.combo-2)*.08):1;
  const dmg=Math.round(m.damage*mult*comboMult*(blocking?.17:1));
  o.hp=Math.max(0,o.hp-dmg);
  o.energy=CF.clamp(o.energy+(blocking?8:11),0,100);
  f.energy=CF.clamp(f.energy+(blocking?5:kind==='ultimate'?0:12),0,100);
  if(blocking){
    o.stun=Math.max(o.stun,.07);
    o.x=CF.clamp(o.x+f.face*9,65,1215);
  }else{
    o.stun=Math.max(o.stun,m.stun);
    o.attack=null;
    o.buffer=null;
    o.block=false;
    f.combo=f.comboTime>0?f.combo+1:1;
    f.comboTime=1.35;
    o.combo=0;
    o.comboTime=0;
    if(f===this.p){
      this.hits++;
      this.damage+=dmg;
      this.score+=dmg*2;
      if(f.combo===2)this.combos++;
      if(f.combo>1)this.score+=f.combo*20;
    }
    if(m.unblock){
      o.x=CF.clamp(f.x+f.face*178,65,1215);
      o.vy=-330;
    }else o.x=CF.clamp(o.x+f.face*(kind==='heavy'||kind==='ultimate'?45:20),65,1215);
  }
  const x=(f.x+o.x)/2,y=o.y-140,beat=f.attack?.hits??0;
  const word=blocking?'BLOCK':kind==='grab'?'THROW!':kind==='ultimate'?'CRITICAL!':'';
  CF.art?.impact?.(this,{x,y,kind,blocked:blocking,attacker:f,target:o,beat,word});
  const drawLegacyParticles=!CF.art?.impact;
  this.spawn(x,y,blocking?'#6bdaff':'#ffd151',drawLegacyParticles?word:'',drawLegacyParticles);
  const sound=kind==='ultimate'&&beat===3?'ultimate-impact':
    kind==='special'||kind==='wave'||kind==='overload'||kind==='ultimate'?'energy-hit':kind;
  CF.audio.fx(blocking?'block':sound,f.id);
  if(!blocking&&(kind==='heavy'||kind==='grab'||kind==='ultimate'||o.hp===0))CF.audio.vocal?.(o.id,'hurt');
  return true;
}
attackTick(f,o,dt){let a=f.attack;if(!a)return;a.t+=dt;let m=a.move;if(a.kind==='rush'&&a.t>=m.wind&&a.t<=m.wind+m.active)f.x+=f.face*360*dt;if(a.kind==='ultimate'&&a.t>=m.wind&&a.t<=m.wind+m.active){let beat=Math.min(3,Math.floor((a.t-m.wind)/.20)+1);if(beat>a.hits){a.hits=beat;let dist=Math.abs(o.x-f.x);if(dist<=m.reach&&Math.abs(o.y-f.y)<130&&(o.x-f.x)*f.face>=-15){if(beat<3)f.x+=f.face*Math.min(36,Math.max(0,dist-95));this.strike(f,o,{...m,damage:beat===3?144:88,stun:beat===3?.70:.28},a.kind);this.spawn(o.x,o.y-190,'#74ddff',['PROVA!','CÓDIGO!','APROVADA!'][beat-1],!CF.art?.impact)}}}else if(a.kind==='overload'&&a.t>=m.wind&&a.t<=m.wind+m.active){let beat=Math.min(3,Math.floor((a.t-m.wind)/.20)+1);if(beat>a.hits){a.hits=beat;this.projectiles.push({owner:f,x:f.x+f.face*70,y:f.y-(beat===2?210:142),vx:f.face*(510+beat*70),r:22,kind:a.kind,move:m,life:2})}}else if(a.kind!=='ultimate'&&a.kind!=='overload'&&!a.hit&&a.t>=m.wind&&a.t<=m.wind+m.active){if(m.projectile){a.hit=true;this.projectiles.push({owner:f,x:f.x+f.face*70,y:f.y-142,vx:f.face*(a.kind==='wave'?620:500),r:a.kind==='wave'?27:18,kind:a.kind,move:m,life:2})}else{let distance=Math.abs(o.x-f.x),dy=Math.abs(o.y-f.y),front=(o.x-f.x)*f.face>=-15;if(front&&distance<=m.reach&&dy< (a.kind==='air'?150:100)){a.hit=this.strike(f,o,m,a.kind)}}}if(a.t>=a.total){f.attack=null;let next=f.buffer;f.buffer=null;if(next)this.start(f,next)}}
ai(dt){let e=this.e,p=this.p,dist=Math.abs(e.x-p.x),dir=Math.sign(p.x-e.x)||1;if(e.vulnerable>0){e.block=false;e.moving=false;return}if(this.stage>=2){let thresholds=this.stage===2?[.63,.30]:[.48];for(let v of thresholds){if(e.hp/e.max<=v&&!e.thresholds.has(v)&&!e.attack&&e.stun<=0){e.thresholds.add(v);e.vulnerable=4;e.block=false;e.aiMove=0;this.announce('SANDIR VULNERÁVEL — ATAQUE AGORA!!!',4);CF.art?.pendrive?.(this,e);CF.audio.fx('pendrive',e.id);CF.audio.say('Erro de conexão. Aguarde.',{id:e.id,priority:'special'});return}}}if(!this.can(e)){if(!e.block)e.moving=false;return}e.decision-=dt;let phase=e.hp/e.max<.45?1:0;let history=this.history.filter(v=>this.elapsed-v.t<8),weak=history.filter(v=>v.kind==='jab').length,spec=history.filter(v=>v.kind==='special'||v.kind==='ultimate').length;if(e.decision<=0){e.decision=[.40,.25,.20,.14][this.stage]*(.72+this.rng()*.66)*(phase?.78:1);let r=this.rng();e.block=false;e.aiMove=0;let advancing=history.filter(v=>v.kind==='kick'||v.kind==='heavy').length;let guard=[.09,.17,.31,.34][this.stage]+(this.stage>=2&&weak>=3?.27:0)+(this.stage>=2&&advancing>=4?.13:0);if(this.stage===3&&dist>155&&e.energy>=20&&r<.24){this.start(e,'overload')}else if(dist<165&&r<guard){e.block=true}else if(this.stage>=2&&spec>=3&&dist<165&&r<guard+.14){this.start(e,'jab')}else if(dist>245){if(this.stage>=1&&r<(.36+phase*.17)){this.start(e,e.energy>=35?'special':this.stage>=2?'wave':'rush')}else e.aiMove=dir}else if(dist>150){if(r<.30)this.start(e,'rush');else e.aiMove=dir}else if(r<.20&&e.energy>=35)this.start(e,'special');else if(r<.35&&this.stage>=1)this.start(e,'grab');else if(r<.61)this.start(e,'heavy');else if(r<.85)this.start(e,'kick');else this.start(e,'jab');if(this.stage===1&&dist<105&&!e.attack&&!e.block)e.aiMove=-dir}if(!e.attack&&!e.block&&e.aiMove){e.x+=e.aiMove*this.def.speed*(phase?1.15:1)*dt;e.moving=true}else e.moving=false}
update(dt){if(this.done)return;this.elapsed+=dt;this.noticeTime=Math.max(0,this.noticeTime-dt);if(this.ready>0){this.ready=Math.max(0,this.ready-dt);if(!this.ready){this.announce('FIGHT!',.8);this.started=true}return}this.time=Math.max(0,this.time-dt);let p=this.p,e=this.e;for(let f of [p,e]){f.stun=Math.max(0,f.stun-dt);f.dodge=Math.max(0,f.dodge-dt);f.dodgeCD=Math.max(0,f.dodgeCD-dt);f.comboTime=Math.max(0,f.comboTime-dt);if(!f.comboTime)f.combo=0;f.vulnerable=Math.max(0,f.vulnerable-dt);f.energy=CF.clamp(f.energy+dt*1.4,0,100);if(f.y<CF.cfg.floor||f.vy<0){f.y+=f.vy*dt;f.vy+=CF.cfg.gravity*dt;if(f.y>=CF.cfg.floor){f.y=CF.cfg.floor;f.vy=0}}}if(!p.attack)p.face=Math.sign(e.x-p.x)||p.face;if(!e.attack)e.face=Math.sign(p.x-e.x)||e.face;p.crouch=this.keys.has('KeyS')&&!p.attack&&p.y>=CF.cfg.floor;p.block=this.keys.has('Space')&&this.can(p)&&p.y>=CF.cfg.floor;p.moving=false;if(p.dodge>0){p.x+=p.dodgeDir*590*dt;p.moving=true}else if(this.can(p)&&!p.block&&!p.crouch){let dx=Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA'));p.x+=dx*290*dt;p.moving=!!dx}this.ai(dt);this.attackTick(p,e,dt);if(e.hp>0)this.attackTick(e,p,dt);for(let f of [p,e])f.x=CF.clamp(f.x,65,1215);if(Math.abs(p.y-e.y)<95&&Math.abs(p.x-e.x)<83){let d=Math.sign(e.x-p.x)||1,over=(83-Math.abs(e.x-p.x))/2;p.x=CF.clamp(p.x-d*over,65,1215);e.x=CF.clamp(e.x+d*over,65,1215)}for(let q of this.projectiles){q.x+=q.vx*dt;q.life-=dt;let target=q.owner===p?e:p;if(Math.abs(q.x-target.x)<q.r+37&&Math.abs(q.y-(target.y-135))<83){this.strike(q.owner,target,q.move,q.kind);q.life=0}}for(let i=this.projectiles.length-1;i>=0;i--){const q=this.projectiles[i];if(q.life<=0||q.x<=-60||q.x>=1340)this.projectiles.splice(i,1);}for(let q of this.particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.type!=='word')q.vy+=dt*160}for(let i=this.particles.length-1;i>=0;i--)if(this.particles[i].life<=0)this.particles.splice(i,1);if(p.hp<=0||e.hp<=0||this.time<=0){this.done=p.hp/p.max>e.hp/e.max?'win':'loss';if(e.hp<=0&&p.hp>0)this.done='win';if(p.hp<=0)this.done='loss';p.victory=this.done==='win';e.victory=!p.victory;p.attack=e.attack=null;p.block=e.block=false;this.announce(this.time<=0?'TIME UP!':'K.O.!',3);if(this.done==='win')this.score+=Math.round(this.time*10+p.hp);CF.audio.fx(this.done==='win'?'win':'hit')}}
};
