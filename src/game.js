'use strict';
(()=>{const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d'),screen=$('screen'),hud=$('hud');let mode='menu',g=null,stage=0,checkpoint=1000,paused=false,run=null,finalDelay=0,last=performance.now(),name='NATH PLAYER',isBonus=false,menuPreview={arena:0,p:new CF.Fighter('nath',780),e:new CF.Fighter('santa',1080),projectiles:[],particles:[]},portrait={};for(let id of ['nath','santa','joao','sandir','super'])portrait[id]=CF.art.portrait(id);let seen=CF.storage.get('seen',[]);if(!Array.isArray(seen))seen=[];let unlocked=CF.storage.get('unlocked',false)===true;
const STEP=1/60, MAX_FRAME=.1;
const commands=new Set(['KeyA','KeyD','KeyW','KeyJ','KeyK','KeyL','KeyU']);
const gameplayKeys=new Set([...commands,'KeyS','Space']);
const pending=[];
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let reducedEffects=CF.storage.get('reducedEffects',preference.matches)===true;
let accumulator=0;
const hudNodes=Object.fromEntries(
  ['hpP','hpE','enP','enE','lifeP','lifeE','clock','combo','notice','round','score'].map(id=>[id,$(id)])
);
function clearInput(){
  pending.length=0;
  accumulator=0;
  g?.clearInput();
}
function updateReducedEffects(value){
  reducedEffects=value;
  if(g)g.reducedEffects=value;
  menuPreview.reducedEffects=value;
}
updateReducedEffects(reducedEffects);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function panel(html,buttons=[],cls=''){CF.audio.cancelVoices();screen.innerHTML=`<div class="overlay ${cls}"><section class="panel">${html}<div class="buttons"></div></section></div>`;let b=screen.querySelector('.buttons');for(let [label,fn,primary,disabled] of buttons){let el=document.createElement('button');el.textContent=label;if(primary)el.className='primary';el.disabled=!!disabled;el.onclick=()=>{CF.audio.start();CF.audio.fx('ui');fn()};b.appendChild(el)}}
function goMenu(){mode='menu';paused=false;clearInput();g=null;hud.hidden=true;CF.audio.music(-1);panel(`<div class="eyebrow">IESGO • ESPECIAL DE NATAL</div><h1>CHRISTMAS<br>FIGHTER!!!</h1><p>Três adversários. Uma estudante. Nenhuma recuperação.</p><div class="tag">ARCADE / CAMPANHA 2D / OFFLINE</div><label class="name">Apelido <input id="nickname" maxlength="20" value="${esc(name)}"></label>`,[['INICIAR CAMPANHA',()=>{name=$('nickname').value.trim()||'NATH PLAYER';startRun(false)},true],['CONTROLES E TREINAMENTO',tutorial],['PERSONAGENS',characters],['RANKING LOCAL',ranking],['REVANCHE / SUPER SANDIR',bonusSelect,false,!unlocked],['ÁUDIO E CRÉDITOS',settings]],'menu')}
function tutorial(){mode='tutorial';hud.hidden=true;panel(`<div class="eyebrow">GUIA DE SOBREVIVÊNCIA</div><h2>Controles</h2><div class="cols">${[['A / D','Mover'],['W','Pular'],['S','Agachar'],['J','Soco rápido'],['S + J','Soco forte'],['K','Chute'],['J / K no ar','Ataque aéreo'],['U','Agarrar e arremessar'],['ESPAÇO','Defender'],['A A / D D','Esquiva (toque duplo)'],['L','Especial • 35 energia'],['S + L','Supremo • 100 energia'],['ESC','Pausar']].map(([a,b])=>`<p><kbd>${a}</kbd> ${b}</p>`).join('')}</div><p>Encadeie golpes próximos para fazer combos. A barra azul carrega com o tempo e os golpes. Ataques dourados indicam preparação do inimigo. A defesa não bloqueia agarrões.</p><p class="muted">Treinamento: uma luta livre contra Papai Noel, sem afetar o ranking.</p>`,[['TREINAR',()=>{startRun(false,true)},true],['VOLTAR',goMenu]])}
function characters(){mode='characters';panel(`<div class="eyebrow">ELENCO / ARCADE</div><h2>Conheça os lutadores</h2>${[{id:'nath',name:'NATH',special:'FÚRIA ACADÊMICA'},...CF.roster].map(d=>`<div style="display:flex;align-items:center;gap:1cqw;margin:.5cqw 0"><img width="54" height="54" style="border:1px solid #8bacc6;border-radius:5px;width:4.2cqw;height:4.2cqw" src="${portrait[d.id]}"><div><b style="font-size:1.2cqw">${d.name}</b><p style="margin:0">${d.special}</p></div></div>`).join('')}`, [['VOLTAR',goMenu]])}
function startRun(bonus=false,training=false){isBonus=bonus;stage=bonus?3:0;checkpoint=1000;run={name,score:0,seconds:0,losses:0,combos:0,beaten:0,training,bonus};intro()}
function intro(){mode='intro';hud.hidden=true;clearInput();g=null;let d=CF.roster[stage],previous=seen.includes(stage);CF.audio.music(d.track);panel(`<div class="eyebrow">${stage===3?'REVANCHE SECRETA':`BATALHA ${stage+1} / 3`} • ${d.arena}</div><h2>NATH <span class="versus">VS</span> ${d.name}</h2><div style="display:flex;justify-content:center;gap:3cqw;margin:1cqw 0"><img style="width:11cqw;border:3px solid #ffc95c;border-radius:8px" src="${portrait.nath}"><img style="width:11cqw;border:3px solid #ef6572;border-radius:8px" src="${portrait[d.id]}"></div><p class="dialogue" data-spoken-line><b>${d.name}:</b> “${d.intro}”</p><p class="dialogue" data-spoken-line><b>NATH:</b> “${d.reply}”</p><p class="muted">99 segundos • Uma rodada • ${checkpoint} HP</p>`,[[previous?'PULAR / LUTAR':'ENTRAR NA ARENA',()=>{if(!seen.includes(stage)){seen.push(stage);CF.storage.set('seen',seen)}begin()},true],['OUVIR DIÁLOGO',()=>{
  const captions=screen.querySelectorAll('[data-spoken-line]');
  CF.audio.dialogue([{id:d.id,text:d.intro},{id:'nath',text:d.reply}],index=>{
    captions.forEach((caption,i)=>caption.classList.toggle('speaking',i===index));
  });
}],['MENU',goMenu]])}
function begin(){CF.audio.cancelVoices();clearInput();mode='fight';paused=false;g=new CF.Combat(stage,checkpoint);
g.reducedEffects=reducedEffects;
g.previous={p:{x:g.p.x,y:g.p.y},e:{x:g.e.x,y:g.e.y}};hud.hidden=false;screen.innerHTML='';finalDelay=0;$('portraitP').innerHTML=`<img alt="Nath" src="${portrait.nath}">`;$('portraitE').innerHTML=`<img alt="${g.def.name}" src="${portrait[g.e.id]}">`;$('enemyName').textContent=g.def.name;CF.audio.music(g.def.track);updateHUD()}
function hudText(id,value){
  const text=String(value);
  if(hudNodes[id].textContent!==text)hudNodes[id].textContent=text;
}
function hudWidth(id,value){
  const width=value+'%';
  if(hudNodes[id].style.width!==width)hudNodes[id].style.width=width;
}
function updateHUD(){
  const p=g.p,e=g.e;
  hudWidth('hpP',p.hp/p.max*100);
  hudWidth('hpE',e.hp/e.max*100);
  hudWidth('enP',Math.floor(p.energy*10)/10);
  hudWidth('enE',Math.floor(e.energy*10)/10);
  hudText('lifeP',`${p.hp} HP  •  ${Math.floor(p.energy)} EX`);
  hudText('lifeE',`${e.hp} HP  •  ${Math.floor(e.energy)} EX`);
  hudText('clock',Math.ceil(g.time));
  hudText('combo',p.combo>1?`${p.combo} HIT COMBO!`:'');
  hudText('notice',g.ready>0?(g.ready>.85?'READY?':'FIGHT!'):
    e.vulnerable>0?'SANDIR VULNERÁVEL — ATAQUE AGORA!!!':g.noticeTime>0?g.notice:'');
  hudText('round',stage===3?'REVANCHE / OVERCLOCK':`FASE ${stage+1}/3 • ${g.def.arena}`);
  hudText('score',`SCORE ${run.score+g.score}`);
}
function updateCinematicNotice(){
  const label=g&&CF.art.sceneLabel?.(g);
  const notice=hudNodes.notice;
  const covered=!!label&&notice.textContent===label;
  if(notice.hasAttribute('data-cinematic')!==covered)notice.toggleAttribute('data-cinematic',covered);
}
function togglePause(){if(mode!=='fight'||g.done)return;if(paused){paused=false;screen.innerHTML='';CF.audio.music(g.def.track);return}paused=true;clearInput();CF.audio.music(-2);panel('<div class="eyebrow">COMBATE INTERROMPIDO</div><h2>PAUSE</h2><p>O cronômetro e os personagens estão congelados.</p>',[['CONTINUAR',togglePause,true],['REINICIAR LUTA',()=>{run.losses++;begin()}],['MENU PRINCIPAL',goMenu]])}
function result(){clearInput();mode='result';let win=g.done==='win';run.seconds+=CF.cfg.round-g.time;run.combos+=g.combos;if(win){run.beaten++;run.score+=g.score}else run.losses++;let btns=[];if(run.training)btns.push(['TREINAR NOVAMENTE',()=>begin(),true],['MENU',goMenu]);else if(win)btns.push([stage===2||stage===3?'VER RESULTADO FINAL':'PRÓXIMA BATALHA',()=>{if(stage===2||stage===3){finish()}else{checkpoint=Math.min(1000,g.p.hp+CF.cfg.heal);stage++;intro()}},true]);else btns.push(['TENTAR NOVAMENTE',begin,true]);if(!run.training)btns.push(['MENU',goMenu]);panel(`<div class="eyebrow">${win?'VITÓRIA':'DERROTA'} • ${g.def.arena}</div><h1>${win?'YOU WIN!':'YOU LOSE!'}</h1><p class="dialogue">${win?CF.lines.win[stage]:'A recuperação ainda não acabou. Tente outra vez!'}</p><p>Vida restante: ${g.p.hp} HP &nbsp;|&nbsp; Combos: ${g.combos} &nbsp;|&nbsp; Pontos: ${g.score}</p>${win&&stage<2&&!run.training?`<p>Próxima batalha: +${Math.min(CF.cfg.heal,1000-g.p.hp)} HP de recuperação.</p>`:''}${!win?'<p>Somente a batalha atual será reiniciada, com a vida do início dessa fase.</p>':''}`,btns);
if(win)CF.audio.say(CF.lines.win[stage],{id:stage===2?'sandir':'nath',priority:'story'});
else CF.audio.vocal?.('nath','hurt');
}
function readRank(){let r=CF.storage.get('ranking',[]);return Array.isArray(r)?r.filter(v=>v&&typeof v.name==='string'&&Number.isFinite(v.score)&&Number.isFinite(v.seconds)&&Number.isFinite(v.losses)&&Number.isFinite(v.combos)&&Number.isFinite(v.beaten)).sort((a,b)=>b.score-a.score).slice(0,20):[]}
function finish(){mode='finish';hud.hidden=true;if(!isBonus){unlocked=true;CF.storage.set('unlocked',true)}let r=readRank();r.push({...run,date:new Date().toISOString()});r.sort((a,b)=>b.score-a.score);let ok=CF.storage.set('ranking',r.slice(0,20));CF.audio.fx('win');panel(`<div class="eyebrow">${isBonus?'OVERCLOCK ENCERRADO':'BANCO DE DADOS ENCERRADO COM SUCESSO'}</div><h1>YOU WIN!</h1><h2>NATH É A CAMPEÃ!</h2><p class="dialogue">“${CF.lines.final}”</p><p>O NATAL FOI SALVO. O BANCO DE DADOS, NEM TANTO.</p><div class="line"></div><p>${esc(run.name)} • ${run.score} pontos • ${Math.round(run.seconds)}s • ${run.losses} derrotas • ${run.combos} combos</p><p class="muted">${ok?'Resultado salvo no ranking local.':'Armazenamento indisponível: resultado não salvo.'}</p>`,[['SUPER SANDIR / REVANCHE',bonusSelect,true],['RANKING',ranking],['MENU',goMenu]]);
CF.audio.say(CF.lines.final,{id:'nath',priority:'story'});
}
function ranking(){mode='ranking';hud.hidden=true;let r=readRank();panel(`<div class="eyebrow">HALL DA FAMA / LOCAL</div><h2>Ranking</h2>${r.length?`<table><thead><tr><th># / Jogador</th><th>Pontos</th><th>Tempo</th><th>Derrotas</th><th>Combos</th><th>Chefes</th></tr></thead><tbody>${r.map((v,i)=>`<tr><td>${i+1}. ${esc(v.name)}${v.bonus?' ★':''}</td><td>${v.score}</td><td>${Math.round(v.seconds)}s</td><td>${v.losses}</td><td>${v.combos}</td><td>${v.beaten}</td></tr>`).join('')}</tbody></table>`:'<p>Nenhuma campanha concluída ainda.</p>'}<p class="muted">★ Revanche. Dados guardados neste navegador, se o armazenamento estiver disponível.</p>`,[['VOLTAR',goMenu]])}
function bonusSelect(){mode='bonus';hud.hidden=true;panel(`<div class="eyebrow">MODO EXTRA / DESBLOQUEÁVEL</div><h2>SUPER SANDIR</h2><p>O banco de dados foi restaurado. Agora ele tem 1.450 HP, ataques de longo alcance, decisões mais rápidas e uma janela de pendrive.</p><p>${unlocked?'Revanche desbloqueada!':'Vença a campanha principal primeiro.'}</p>`,[['ACEITAR DESAFIO',()=>startRun(true),true,!unlocked],['MENU',goMenu]])}
function settings(){mode='settings';hud.hidden=true;panel(`<div class="eyebrow">CONFIGURAÇÕES / CRÉDITOS</div><h2>Áudio</h2><div class="settings">${[['music','Música'],['fx','Efeitos'],['voice','Vozes sintéticas']].map(([k,l])=>`<label>${l}<input type="range" id="vol-${k}" min="0" max="1" step=".05" value="${CF.audio.settings[k]}"></label>`).join('')}</div><div class="line"></div><p>IESGO CHRISTMAS FIGHTER!!! • GDD v1.3 • Implementação Canvas 2D.</p><p>Arte vetorial articulada, música procedural original e diálogos fictícios. Projeto de humor acadêmico, sem afirmações sobre as pessoas retratadas.</p><p class="muted">As vozes em português brasileiro acompanham o jogo. Os diálogos também aparecem na tela.</p><div class="line"></div><h2>Vídeo</h2><div class="settings"><label for="reduced-effects">Reduzir efeitos visuais e tremores<input id="reduced-effects" type="checkbox"></label></div>`,[['VOLTAR',goMenu,true]]);
for(const k of ['music','fx','voice']){
  $('vol-'+k).oninput=e=>{
    CF.audio.setVolume(k,Number(e.target.value));
    CF.storage.set('audio',CF.audio.settings);
  };
}
$('reduced-effects').checked=reducedEffects;
$('reduced-effects').onchange=e=>{
  updateReducedEffects(e.target.checked);
  CF.storage.set('reducedEffects',reducedEffects);
};
}
$('pause').onclick=togglePause;
window.addEventListener('keydown',e=>{
  if(mode!=='fight')return;
  if(gameplayKeys.has(e.code)||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat||e.isComposing)return;
  if(e.code==='Escape'){togglePause();return}
  if(paused||g.done||!gameplayKeys.has(e.code)||g.keys.has(e.code))return;
  g.keys.add(e.code);
  if(commands.has(e.code)&&!pending.some(command=>command.code===e.code)){
    const opposite=e.code==='KeyA'?'KeyD':e.code==='KeyD'?'KeyA':null;
    pending.push({code:e.code,crouch:g.keys.has('KeyS'),opposite,opposed:g.keys.has(opposite)});
  }
});
window.addEventListener('keyup',e=>g?.keys.delete(e.code));
function suspend(){
  if(mode==='fight'&&!paused&&!g.done)togglePause();
  else{
    clearInput();
    CF.audio.cancelVoices();
  }
}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)suspend();
  last=performance.now();
});
function stepCombat(){
  g.previous.p.x=g.p.x;g.previous.p.y=g.p.y;
  g.previous.e.x=g.e.x;g.previous.e.y=g.e.y;
  for(const command of pending){
    if(command.opposed||g.keys.has(command.opposite)){
      delete g.lastTap[command.code];
      delete g.lastTap[command.opposite];
      continue;
    }
    g.key(command.code,command.crouch||g.keys.has('KeyS'));
  }
  pending.length=0;
  g.update(STEP);
  if(g.done)CF.audio.cancelVoices();
}
function tick(now){
  const dt=Math.min(MAX_FRAME,Math.max(0,(now-last)/1000));
  last=now;
  if(!document.hidden){
    CF.audio.tick(now/1000);
    if(mode==='fight'&&!paused){
      accumulator+=dt;
      while(mode==='fight'&&accumulator>=STEP){
        accumulator-=STEP;
        if(!g.done)stepCombat();
        else{
          finalDelay+=STEP;
          if(finalDelay>1.4)result();
        }
      }
      updateHUD();
    }
    const view=g||menuPreview;
    if(!g){
      view.arena=mode==='intro'||mode==='bonus'?stage:0;
      view.e.id=mode==='intro'?CF.roster[stage].id:'santa';
    }
    if(!paused)CF.art.update?.(view,dt);
    if(mode==='fight'&&!paused)updateCinematicNotice();
    const alpha=mode==='fight'&&!paused&&!g.done?accumulator/STEP:1;
    CF.art.render(ctx,view,now/1000,alpha);
  }
  requestAnimationFrame(tick);
}
// Read-only diagnostic view, plus constructor access for deterministic simulation tests.
CF.inspect=()=>({mode,stage,checkpoint,paused,unlocked,reducedEffects,run:run?{...run}:null,combat:g?{time:g.time,ready:g.ready,player:{hp:g.p.hp,x:g.p.x,y:g.p.y,energy:g.p.energy,attack:g.p.attack?.kind},enemy:{hp:g.e.hp,x:g.e.x,vulnerable:g.e.vulnerable},done:g.done}:null});
goMenu();requestAnimationFrame(tick);
})();
