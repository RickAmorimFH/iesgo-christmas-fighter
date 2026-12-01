'use strict';
window.CF={};
CF.cfg={width:1280,height:720,floor:595,round:99,hp:1000,heal:400,gravity:1800,energyMax:100};
CF.roster=[
{id:'santa',name:'PAPAI NOEL',arena:'NATAL NA IESGO',hp:1000,speed:155,color:'#e43836',special:'AVALANCHE NATALINA',intro:'Ho, ho, ho! O presente de hoje é uma recuperação!',reply:'Pode guardar o presente. Eu vim passar de fase!',track:0},
{id:'joao',name:'JOÃO GRESS',arena:'LABORATÓRIO DE INFORMÁTICA',hp:1000,speed:210,color:'#35b6e9',special:'TELA AZUL DA MORTE',intro:'Seu código compilou? Então tente sobreviver ao meu debug!',reply:'O único bug aqui é você no meu caminho!',track:1},
{id:'sandir',name:'SANDIR',arena:'BANCO DE DADOS SUPREMO',hp:1000,speed:230,color:'#347dff',special:'DROP DATABASE',intro:'SELECT * FROM adversários WHERE chance = 0;',reply:'Hoje eu vou fazer um DROP nessa tabela!',track:2},
{id:'super',name:'SUPER SANDIR',arena:'BANCO DE DADOS SUPREMO / OVERCLOCK',hp:1450,speed:275,color:'#b26cff',special:'DROP DATABASE: OVERCLOCK',intro:'Backup restaurado. Modo administrador ativado!',reply:'Hora de desligar esse servidor de novo!',track:3}];
CF.moves={jab:{wind:.10,active:.13,rec:.20,damage:57,reach:116,cost:0,stun:.22},heavy:{wind:.23,active:.16,rec:.34,damage:112,reach:132,cost:0,stun:.38},kick:{wind:.17,active:.16,rec:.27,damage:86,reach:153,cost:0,stun:.30},grab:{wind:.17,active:.12,rec:.45,damage:115,reach:87,cost:0,stun:.55,unblock:true},air:{wind:.13,active:.24,rec:.18,damage:90,reach:137,cost:0,stun:.29},special:{wind:.43,active:.25,rec:.48,damage:175,reach:235,cost:35,stun:.48,projectile:true},ultimate:{wind:.65,active:.65,rec:.48,damage:320,reach:325,cost:100,stun:.95},rush:{wind:.35,active:.30,rec:.45,damage:130,reach:150,cost:0,stun:.42},wave:{wind:.55,active:.23,rec:.48,damage:155,reach:900,cost:0,stun:.45,projectile:true},overload:{wind:.72,active:.65,rec:.42,damage:92,reach:900,cost:20,stun:.25,projectile:true}};
CF.lines={win:['O Natal está a salvo... por enquanto!','Debug concluído. Próximo desafio!','Não… meu banco de dados…','Até o backup foi derrotado!'],final:'Acho que você precisa atualizar esse sistema!'};
CF.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
CF.storage={get(k,f){try{let v=JSON.parse(localStorage.getItem('icf.'+k));return v??f}catch{return f}},set(k,v){try{localStorage.setItem('icf.'+k,JSON.stringify(v));return true}catch{return false}}};
