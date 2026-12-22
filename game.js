(() => {
"use strict";
const $=id=>document.getElementById(id);
const MAPS=[
["Dustline","desert",0xb98a55],["Harbor","coast",0x718b9c],["Ironworks","industrial",0x59616a],["Pine Ridge","forest",0x526c4d],["Metro","city",0x777d87],
["Outpost","desert",0x9a8060],["Foundry","industrial",0x68605b],["Snowblind","snow",0xb9c9d5],["Old Town","city",0x927b68],["Railyard","industrial",0x5d6872],
["Canyon","desert",0xa66f49],["Blackwater","coast",0x536d77],["Timber","forest",0x52614c],["Highrise","city",0x697d8a],["Frostbite","snow",0xa8bbc9],
["Quarry","industrial",0x77736a],["Red Mesa","desert",0xb47a52],["Greenbelt","forest",0x4d6848],["Terminal","city",0x7a858c],["Shipyard","coast",0x627d89]
];
const bases=[
["M4A1","Assault",30,120,18,0.105,1.0],["AK-12","Assault",30,120,22,0.12,1.05],["SCAR-L","Assault",30,120,24,0.13,1.1],["FAMAS","Assault",25,100,19,0.075,1.1],["G36C","Assault",30,120,18,0.1,1.0],["Kilo 141","Assault",30,120,20,0.105,1.0],["M13","Assault",30,150,16,0.075,.95],["QBZ-95","Assault",30,120,20,0.11,1.05],["AUG","Assault",30,120,21,0.11,1.05],["AN-94","Assault",30,120,23,0.12,1.1],
["MP5","SMG",30,150,15,0.065,.9],["UMP45","SMG",25,125,20,0.1,1.0],["P90","SMG",50,150,14,0.055,.95],["Vector","SMG",25,150,13,0.045,.9],["MP7","SMG",40,160,14,0.055,.9],["PP-19","SMG",35,140,16,0.075,.95],["MAC-10","SMG",32,160,13,0.05,.9],["Bizon","SMG",64,192,14,0.07,1.0],["Uzi","SMG",32,160,14,0.06,.9],["CX-9","SMG",30,150,15,0.055,.9],
["M249","LMG",75,225,18,0.09,1.2],["PKM","LMG",100,200,25,0.13,1.3],["RPD","LMG",100,200,22,0.12,1.25],["Bruen","LMG",60,180,21,0.1,1.15],["Holger","LMG",60,180,19,0.09,1.1],
["M40","Sniper",5,40,100,.9,1.8],["HDR","Sniper",5,35,120,1.05,2],["AX-50","Sniper",5,40,110,.95,1.9],["Dragunov","Sniper",10,50,65,.25,1.5],["SKS","Marksman",10,60,48,.22,1.3],["EBR-14","Marksman",10,60,50,.24,1.3],["MK2","Marksman",6,36,75,.55,1.5],["Kar98","Marksman",5,35,95,.7,1.7],["SPR-208","Marksman",5,35,90,.65,1.6],
["725","Shotgun",2,24,85,.55,1.4],["Model 680","Shotgun",8,40,65,.75,1.3],["R9-0","Shotgun",14,56,40,.22,1.2],["Origin 12","Shotgun",8,48,48,.18,1.2],["VLK Rogue","Shotgun",6,36,60,.65,1.3],
["Pistol 9mm","Pistol",15,60,20,.18,.8],["1911","Pistol",7,42,35,.25,.85],[".50 GS","Pistol",7,35,55,.3,1.0],["Renetti","Pistol",15,60,22,.12,.8],["M19","Pistol",17,68,18,.1,.75],
["RPG-7","Launcher",1,5,150,1.2,2.0],["JOKR","Launcher",1,3,180,2,2.2],["Strela-P","Launcher",1,5,160,1.5,2],["Crossbow","Special",1,20,90,.7,1.3],["Riot Blaster","Special",12,48,12,.08,.9]
];
const weapons=[];
for(let i=0;i<75;i++){let b=bases[i%bases.length];weapons.push({name:i<bases.length?b[0]:b[0]+" "+(Math.floor(i/bases.length)+1),type:b[1],mag:b[2],reserve:b[3],damage:b[4],rate:b[5],spread:b[6]});}
const canvas=$("game"),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,450);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.background=new THREE.Color(0x8ca0b4);scene.fog=new THREE.Fog(0x8ca0b4,65,180);
scene.add(new THREE.HemisphereLight(0xdceaff,0x4b4c42,2.0));
const sun=new THREE.DirectionalLight(0xffe3c2,2.3);sun.position.set(-35,60,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const player={pos:new THREE.Vector3(0,1.7,12),vel:new THREE.Vector3(),yaw:0,pitch:0,hp:100,team:0,score:0,kills:0,deaths:0};
let obstacles=[],bots=[],tags=[],flagObjects=[],running=false,paused=false,elapsed=0,roundTime=600,mode="Team Deathmatch",mapIndex=0,weaponIndex=0,ammo=30,reserve=120,reloading=false,lastShot=0,keys={},mouseDown=false,gamepad=null,scoreBlue=0,scoreRed=0,hitUntil=0,audioCtx=null;
let menuFocusIndex=0,lastMenuNav=0,lastMenuButtons={};
const raycaster=new THREE.Raycaster();let worldGroup=new THREE.Group();scene.add(worldGroup);
function mat(color,rough=.85){return new THREE.MeshStandardMaterial({color,roughness:rough});}
function box(parent,x,y,z,sx,sy,sz,color){let m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function rng(seed){let x=seed|0;return()=>{x=(x*1664525+1013904223)|0;return (x>>>0)/4294967296;};}
const projectiles=[];
const enemyBars=[];
const weaponView=new THREE.Group();camera.add(weaponView);weaponView.position.set(.42,-.34,-.72);
function clearWorld(){while(worldGroup.children.length)worldGroup.remove(worldGroup.children[0]);obstacles=[];bots=[];tags=[];flagObjects=[];for(const p of projectiles)scene.remove(p.mesh);projectiles.length=0;for(const b of enemyBars)b.remove();enemyBars.length=0;}
function addWeaponPart(parent,x,y,z,sx,sy,sz,color,rough=.55){const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.18}));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
function buildWeaponModel(){while(weaponView.children.length)weaponView.remove(weaponView.children[0]);const type=selected().type,root=new THREE.Group();weaponView.add(root);const part=(x,y,z,sx,sy,sz,c)=>addWeaponPart(root,x,y,z,sx,sy,sz,c);const cyl=(x,y,z,r,len,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),new THREE.MeshStandardMaterial({color:c,metalness:.5,roughness:.38}));m.rotation.x=Math.PI/2;m.position.set(x,y,z);root.add(m);};if(type==='Pistol'){part(0,0,0,.39,.12,.16,0x20262c);part(-.08,-.15,.015,.16,.30,.14,0x171c21);part(.22,.01,0,.20,.07,.075,0x68727b);part(.02,.10,0,.22,.035,.12,0x68727b);}else if(type==='Launcher'){cyl(.02,0,0,.095,.92,0x59636b);cyl(.02,0,-.49,.12,.12,0x20262c);part(-.32,-.04,0,.18,.24,.22,0x171c21);part(.27,-.06,0,.16,.20,.18,0x303942);part(-.05,.15,0,.22,.045,.06,0x20262c);part(-.18,-.22,0,.12,.18,.13,0x171c21);}else{const lng=['Sniper','Marksman','LMG'].includes(type),shot=type==='Shotgun',smg=type==='SMG',len=lng?.82:shot?.72:smg?.57:.68;part(0,0,0,len,.14,.17,0x20262c);part(len*.48,.005,0,shot?.42:.52,.065,.075,0x68727b);part(-len*.43,.01,0,.28,.13,.15,0x303942);part(-.04,-.16,.01,.16,.29,.14,0x171c21);part(.12,-.17,.01,.12,.28,.12,0x303942);part(-.03,.13,0,.24,.055,.09,0x68727b);part(.10,.20,0,.09,.10,.09,0x20262c);if(lng){part(-.03,.25,0,.28,.11,.13,0x252c33);part(-.03,.31,0,.12,.035,.12,0x68727b);}if(type==='LMG')part(.10,-.32,.02,.18,.20,.14,0x68727b);if(shot)part(-.25,-.12,0,.25,.16,.15,0x594431);if(smg)part(-.04,-.28,.01,.12,.18,.12,0x171c21);}root.rotation.y=-.08;root.rotation.x=-.035;}
function projectileMesh(rocket=false){
 const g=new THREE.Group();
 if(rocket){
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.42,8),new THREE.MeshStandardMaterial({color:0x59636b,metalness:.45,roughness:.4}));
  body.rotation.x=Math.PI/2;g.add(body);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.055,.14,8),new THREE.MeshStandardMaterial({color:0x242a30,metalness:.25}));
  tip.rotation.x=-Math.PI/2;tip.position.z=-.27;g.add(tip);
  for(let i=0;i<3;i++){const fin=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.12),new THREE.MeshStandardMaterial({color:0x343b42}));fin.position.set(Math.cos(i*2.094)*.055,Math.sin(i*2.094)*.055,.16);g.add(fin);}
 }else{
  const b=new THREE.Mesh(new THREE.BoxGeometry(.018,.012,.075),new THREE.MeshBasicMaterial({color:0x080a0d}));
  g.add(b);
 }
 return g;
}
function addObstacle(x,z,w,h,d,color){let o=box(worldGroup,x,h/2,z,w,h,d,color);obstacles.push({x,z,w,d,h,obj:o});}
function buildMap(idx){
 clearWorld();let data=MAPS[idx],r=rng(idx*777+91),floorColor=data[2];
 let floor=new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat(floorColor));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;worldGroup.add(floor);
 let grid=box(worldGroup,0,-.18,0,150,.3,150,0x303943);grid.position.y=-.2;
 // map perimeter
 for(let a=-1;a<=1;a+=2){addObstacle(a*72,0,3,7,150,0x303b46);addObstacle(0,a*72,150,7,3,0x303b46);}
 let palette=data[1]==="snow"?[0x8799a5,0x6e7d87,0x4c5963]:data[1]==="forest"?[0x35483a,0x5d5742,0x77715c]:data[1]==="desert"?[0x75614b,0x92734d,0x4b5558]:[0x515b64,0x6d747b,0x3f4b56];
 for(let i=0;i<46;i++){
  let x=(r()-.5)*116,z=(r()-.5)*116;if(Math.abs(x)<10&&Math.abs(z)<10)continue;
  let w=3+r()*8,d=3+r()*8,h=2+r()*8;
  if(i%7===0){w=2;d=2;h=8+r()*8;}
  addObstacle(x,z,w,h,d,palette[Math.floor(r()*palette.length)]);
 }
 // cover lanes / central structures
 for(let i=0;i<8;i++){let x=(i%4-1.5)*19,z=(Math.floor(i/4)-.5)*30;addObstacle(x,z,8,3,3,0x59636d);}
 // scenery based on biome
 for(let i=0;i<25;i++){let x=(r()-.5)*130,z=(r()-.5)*130;if(data[1]==="forest"){let trunk=box(worldGroup,x,2,z,1,4,1,0x493b2b);let crown=new THREE.Mesh(new THREE.ConeGeometry(3,7,6),mat(0x315b3d));crown.position.set(x,7,z);worldGroup.add(crown);}else if(data[1]==="snow"){let rock=box(worldGroup,x,.8,z,2,1.6,2,0xc6d4dd);rock.rotation.y=r()*2;} }
 player.pos.set(0,1.7,12);player.vel.set(0,0,0);
 camera.position.copy(player.pos);camera.rotation.set(0,0,0);
}
function makeBot(i){let g=new THREE.Group();let team=(mode==="Free-for-All"||mode==="Juggernaut")?1:i%2;let color=team===0?0x3676bb:0xa94236;
 let torso=new THREE.Mesh(new THREE.BoxGeometry(.75,1,.38),mat(color));torso.position.y=1.25;g.add(torso);
 let head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),mat(0xc99b78));head.position.y=1.95;g.add(head);
 for(let s of [-1,1]){let leg=new THREE.Mesh(new THREE.BoxGeometry(.27,.85,.3),mat(0x26303c));leg.position.set(s*.2,.42,0);g.add(leg);let arm=new THREE.Mesh(new THREE.BoxGeometry(.22,.8,.25),mat(color));arm.position.set(s*.5,1.28,0);g.add(arm);}
 let gun=box(g,.45,1.1,-.35,.15,.16,.8,0x20262c);g.position.set((Math.random()-.5)*95,0,(Math.random()-.5)*95);g.userData={team,hp:100,maxHp:100,alive:true,think:Math.random()*2,fire:Math.random(),speed:2.2+Math.random()*1.2,target:null,gun};
  const bar=document.createElement("div");bar.className="enemy-health";const fill=document.createElement("i");bar.appendChild(fill);document.getElementById("game-root").appendChild(bar);g.userData.healthBar=bar;g.userData.healthFill=fill;enemyBars.push(bar);worldGroup.add(g);bots.push(g);
}
function spawnBots(){bots=[];for(let i=0;i<19;i++)makeBot(i);}
function selected(){return weapons[weaponIndex];}
function setWeapon(i){weaponIndex=(i+weapons.length)%weapons.length;let w=selected();ammo=w.mag;reserve=w.reserve;reloading=false;buildWeaponModel();updateHUD();}
function updateHUD(){let w=selected();$("weapon-name").textContent=w.name;$("weapon-type").textContent=w.type;$("ammo").textContent=(ammo+" / "+reserve);$("health").textContent=player.hp+" / 100 HP";const fill=$("health-fill");if(fill){fill.style.width=Math.max(0,player.hp)+"%";fill.style.background=player.hp>60?"#39c66b":player.hp>30?"#e6c447":"#e34b4b";}}
function message(t){$("message").textContent=t;setTimeout(()=>{if($("message").textContent===t)$("message").textContent="";},1800);}
function sound(freq=180,dur=.07,type="square"){try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.07,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);}catch(e){}}
function collision(pos){for(let o of obstacles){if(Math.abs(pos.x-o.x)<o.w/2+.55&&Math.abs(pos.z-o.z)<o.d/2+.55&&pos.y<o.h+.4)return true;}return false;}
function start(){mode=$("mode").value;player.team=0;mapIndex=+$("map").value;weaponIndex=+$("weapon").value;setWeapon(weaponIndex);buildMap(mapIndex);spawnBots();player.hp=100;player.kills=0;player.deaths=0;player.score=0;scoreBlue=0;scoreRed=0;elapsed=0;roundTime=600;running=true;paused=false;$("menu").classList.add("hidden");$("results").classList.add("hidden");$("pause").classList.add("hidden");$("hud").classList.remove("hidden");$("mode-label").textContent=mode.toUpperCase()+" · "+MAPS[mapIndex][0].toUpperCase();$("touch-help").classList.remove("hidden");updateHUD();renderer.domElement.requestPointerLock?.();message("MATCH START");}
function endMatch(){running=false;document.exitPointerLock?.();$("hud").classList.add("hidden");$("results").classList.remove("hidden");$("result-text").innerHTML=`<p>Eliminations: <b>${player.kills}</b> · Score: <b>${player.score}</b></p><p>Deaths: ${player.deaths}</p><p>${mode} · ${MAPS[mapIndex][0]}</p>`;}
function pause(){if(!running)return;paused=true;document.exitPointerLock?.();$("pause").classList.remove("hidden");}
function resume(){paused=false;$("pause").classList.add("hidden");renderer.domElement.requestPointerLock?.();}
function reload(){let w=selected();if(reloading||ammo===w.mag||reserve<=0)return;reloading=true;message("RELOADING");setTimeout(()=>{let n=Math.min(w.mag-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHUD();},w.type==="Launcher"?1800:1250);}
function segmentBoxHit(from,to,o){
 const dir=to.clone().sub(from), mins=[o.x-o.w/2,0,o.z-o.d/2], maxs=[o.x+o.w/2,o.h,o.z+o.d/2], f=[from.x,from.y,from.z], d=[dir.x,dir.y,dir.z]; let lo=0,hi=1;
 for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-8){if(f[k]<mins[k]||f[k]>maxs[k])return false;}else{let t1=(mins[k]-f[k])/d[k],t2=(maxs[k]-f[k])/d[k];if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi)return false;}} return hi>=0&&lo<=1;
}
function hasLOS(from,to){return !obstacles.some(o=>segmentBoxHit(from,to,o));}
function projectileImpact(pos,rocket){if(rocket){const f=new THREE.Mesh(new THREE.SphereGeometry(1.25,10,8),new THREE.MeshBasicMaterial({color:0xff9a35,transparent:true,opacity:.65}));f.position.copy(pos);scene.add(f);setTimeout(()=>scene.remove(f),160);}}
function spawnProjectile(from,dir,weapon,team,isPlayer=false){const rocket=weapon.type==='Launcher',mesh=projectileMesh(rocket);mesh.position.copy(from);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,-1),dir);scene.add(mesh);projectiles.push({mesh,dir:dir.clone().normalize(),speed:rocket?34:(weapon.type==='Sniper'||weapon.type==='Marksman'?145:105),life:rocket?3.2:1.15,damage:weapon.damage,rocket,team,player:isPlayer});}
function fire(){if(!running||paused||reloading)return;let w=selected(),now=performance.now()/1000;if(now-lastShot<w.rate)return;lastShot=now;if(ammo<=0){reload();return;}ammo--;updateHUD();sound(105+Math.random()*60,.055);const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.x+=(Math.random()-.5)*w.spread*.025;dir.y+=(Math.random()-.5)*w.spread*.02;dir.z+=(Math.random()-.5)*w.spread*.025;dir.normalize();spawnProjectile(camera.position.clone().addScaledVector(dir,.7),dir,w,player.team,true);}
function updateProjectiles(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i],from=p.mesh.position.clone(),to=from.clone().addScaledVector(p.dir,p.speed*dt);p.life-=dt;if(obstacles.some(o=>segmentBoxHit(from,to,o))){projectileImpact(to,p.rocket);scene.remove(p.mesh);projectiles.splice(i,1);continue;}if(!p.player&&p.team!==player.team&&player.pos.distanceTo(to)<.85&&hasLOS(from,player.pos)){damagePlayer(4+Math.random()*4);projectileImpact(to,p.rocket);scene.remove(p.mesh);projectiles.splice(i,1);continue;}let hit=null;for(const bot of bots){if(!bot.userData.alive||bot.userData.team===p.team)continue;const center=bot.position.clone().add(new THREE.Vector3(0,1.15,0));if(center.distanceTo(to)<(p.rocket?1.15:.62)&&hasLOS(from,center)){hit=bot;break;}}if(hit){hit.userData.hp-=p.damage;const ratio=Math.max(0,hit.userData.hp/hit.userData.maxHp);if(hit.userData.healthFill){hit.userData.healthFill.style.width=(ratio*100)+'%';hit.userData.healthFill.style.background=ratio>.6?'#39c66b':ratio>.3?'#e6c447':'#e34b4b';}if(p.player){$('hitmarker').style.opacity=1;hitUntil=performance.now()/1000+.12;}if(hit.userData.hp<=0)killBot(hit,p.player);projectileImpact(to,p.rocket);scene.remove(p.mesh);projectiles.splice(i,1);continue;}p.mesh.position.copy(to);if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1);}}}
function killBot(bot,byPlayer=false){bot.userData.alive=false;if(bot.userData.healthBar)bot.userData.healthBar.style.display="none";worldGroup.remove(bot);if(byPlayer){player.kills++;player.score+=100;}if(mode==="Team Deathmatch"){if(bot.userData.team===1)scoreBlue++;else scoreRed++;}if(mode==="Free-for-All")scoreBlue++;if(mode==="Kill Confirmed"){let tag=box(worldGroup,bot.position.x,.15,bot.position.z,.6,.2,.6,0xffcf42);tags.push(tag);}message("ELIMINATION +100");if(player.kills>=30||scoreBlue>=75)endMatch();else setTimeout(()=>{bot.userData.hp=100;bot.userData.alive=true;if(bot.userData.healthBar)bot.userData.healthBar.style.display="block";if(bot.userData.healthFill){bot.userData.healthFill.style.width="100%";bot.userData.healthFill.style.background="#39c66b";}bot.position.set((Math.random()-.5)*95,0,(Math.random()-.5)*95);worldGroup.add(bot);},2200);updateScore();}
function updateScore(){$("score").textContent=mode==="Team Deathmatch"?`${scoreBlue} — ${scoreRed}`:`${player.kills} ELIMS`;}
function damagePlayer(d){player.hp-=d;if(player.hp<=0){player.hp=0;player.deaths++;player.hp=100;player.pos.set(0,1.7,12);message("RESPAWNING");}updateHUD();}
function botAI(dt){
 const difficulty=$('difficulty').value;const diff=difficulty==='Recruit'?{reaction:1.05,accuracy:.38,fire:1.65}:difficulty==='Veteran'?{reaction:.38,accuracy:.78,fire:.9}:{reaction:.7,accuracy:.58,fire:1.25};
 for(const bot of bots){const u=bot.userData;if(!u.alive)continue;u.think-=dt;if(u.think<=0){u.think=.25+Math.random()*.35;let candidates=[];if(player.team!==u.team)candidates.push({kind:'player',obj:player,pos:player.pos.clone(),d:bot.position.distanceTo(player.pos)});for(const other of bots)if(other!==bot&&other.userData.alive&&other.userData.team!==u.team){let pos=other.position.clone().add(new THREE.Vector3(0,1,0));candidates.push({kind:'bot',obj:other,pos,d:bot.position.distanceTo(pos)});}candidates=candidates.filter(t=>t.d<58&&hasLOS(bot.position.clone().add(new THREE.Vector3(0,1.5,0)),t.pos));candidates.sort((x,y)=>x.d-y.d);u.target=candidates[0]||null;u.aim=diff.reaction;}
  if(!u.target)continue;const target=u.target;if(target.kind==='bot'&&!target.obj.userData.alive){u.target=null;continue;}const targetPos=target.kind==='player'?player.pos.clone():target.obj.position.clone().add(new THREE.Vector3(0,1,0));const delta=targetPos.clone().sub(bot.position),dist=delta.length(),move=delta.clone();move.y=0;if(move.length()>9){move.normalize();const nx=bot.position.x+move.x*u.speed*dt,nz=bot.position.z+move.z*u.speed*dt;if(!collision(new THREE.Vector3(nx,1,nz)))bot.position.set(nx,0,nz);bot.rotation.y=Math.atan2(move.x,move.z);}u.aim=Math.max(0,u.aim-dt);if(dist<48&&u.aim<=0){u.fire-=dt;if(u.fire<=0){u.fire=diff.fire+Math.random()*.7;const origin=bot.position.clone().add(new THREE.Vector3(0,1.45,0));if(hasLOS(origin,targetPos)){const dir=targetPos.clone().sub(origin).normalize(),miss=(1-diff.accuracy)*.16;dir.x+=(Math.random()-.5)*miss;dir.y+=(Math.random()-.5)*miss;dir.z+=(Math.random()-.5)*miss;dir.normalize();spawnProjectile(origin,dir,{type:'Assault',damage:5},u.team,false);}}}}
}
function updateMenuController(gp){
 const panel=document.querySelector("#menu:not(.hidden),#pause:not(.hidden),#results:not(.hidden)");
 if(!panel)return;
 const controls=[...panel.querySelectorAll("button,select")].filter(el=>!el.disabled);
 if(!controls.length)return;
 const now=performance.now(),axisY=gp.axes[1]||0,axisX=gp.axes[0]||0;
 const up=axisY<-.55||gp.buttons[12]?.pressed,down=axisY>.55||gp.buttons[13]?.pressed;
 if(now-lastMenuNav>210&&(up||down)){
  menuFocusIndex=(menuFocusIndex+(up?-1:1)+controls.length)%controls.length;
  controls[menuFocusIndex].focus();lastMenuNav=now;
 }
 const left=axisX<-.55||gp.buttons[14]?.pressed,right=axisX>.55||gp.buttons[15]?.pressed;
 const active=document.activeElement;
 if(active?.tagName==="SELECT"&&now-lastMenuNav>210&&(left||right)){
  active.selectedIndex=(active.selectedIndex+(left?-1:1)+active.options.length)%active.options.length;
  active.dispatchEvent(new Event("change",{bubbles:true}));lastMenuNav=now;
 }
 const a=!!gp.buttons[0]?.pressed,b=!!gp.buttons[1]?.pressed,menu=!!gp.buttons[9]?.pressed;
 if(a&&!lastMenuButtons.a){if(active?.tagName==="SELECT"){active.dispatchEvent(new Event("change",{bubbles:true}));}else active?.click?.();}
 if(b&&!lastMenuButtons.b){
  if(document.getElementById("pause")&&!document.getElementById("pause").classList.contains("hidden"))$("quit").click();
  else if(document.getElementById("results")&&!document.getElementById("results").classList.contains("hidden"))$("result-menu").click();
 }
 if(menu&&!lastMenuButtons.menu&&running&&!paused)pause();
 lastMenuButtons={a,b,menu};
}

function updatePlayer(dt){let forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw)),move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
 let gp=navigator.getGamepads?.()[0];if(gp){gamepad=gp;move.addScaledVector(forward,-(gp.axes[1]||0));move.addScaledVector(right,gp.axes[0]||0);player.yaw-=(Math.abs(gp.axes[2]||0)>.16?(gp.axes[2]||0):0)*dt*2.5;player.pitch-=(Math.abs(gp.axes[3]||0)>.16?(gp.axes[3]||0):0)*dt*2.2;if(gp.buttons[7]?.value>.15)mouseDown=true;else mouseDown=false;if(gp.buttons[0]?.pressed)player.vel.y=5.4;if(gp.buttons[2]?.pressed)reload();if(gp.buttons[3]?.pressed)setWeapon(weaponIndex+1);if(gp.buttons[9]?.pressed)pause();}
 if(move.length()>0){move.normalize();let speed=(keys.ShiftLeft||gp?.buttons[6]?.pressed)?10:6;move.multiplyScalar(speed*dt);let next=player.pos.clone().add(move);if(!collision(next))player.pos.x=next.x,player.pos.z=next.z;}
 if(keys.Space&&player.pos.y<=1.71)player.vel.y=5.2;player.vel.y-=14*dt;player.pos.y+=player.vel.y*dt;if(player.pos.y<1.7){player.pos.y=1.7;player.vel.y=0;}
 camera.position.copy(player.pos);camera.rotation.order="YXZ";camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
 if(mouseDown)fire();
}
function updateTags(){if(mode==="Kill Confirmed"){for(let i=tags.length-1;i>=0;i--){if(tags[i].position.distanceTo(player.pos)<2){worldGroup.remove(tags[i]);tags.splice(i,1);player.score+=50;message("TAG CONFIRMED +50");}}}}
function updateEnemyBars(){
 const root=document.getElementById("game-root"),w=innerWidth,h=innerHeight;
 for(const b of bots){const bar=b.userData.healthBar;if(!bar)continue;if(!b.userData.alive||!running){bar.style.display="none";continue;}
  const p=b.position.clone().add(new THREE.Vector3(0,2.35,0)).project(camera);
  const x=(p.x*.5+.5)*w,y=(-p.y*.5+.5)*h;
  const visible=p.z>-1&&p.z<1&&x>=0&&x<=w&&y>=0&&y<=h;
  bar.style.display=visible?"block":"none";if(visible){bar.style.left=x+"px";bar.style.top=y+"px";}
 }
}
function loop(){requestAnimationFrame(loop);let dt=Math.min(.04,clock.getDelta());const activePad=navigator.getGamepads?.()[0];if(activePad)updateMenuController(activePad);if(running&&!paused){elapsed+=dt;updatePlayer(dt);updateProjectiles(dt);botAI(dt);updateTags();updateEnemyBars();roundTime-=dt;if(roundTime<=0)endMatch();let mm=Math.floor(roundTime/60),ss=Math.floor(roundTime%60);$("timer").textContent=mm+":"+String(ss).padStart(2,"0");updateScore();if(performance.now()/1000>hitUntil)$("hitmarker").style.opacity=0;}renderer.render(scene,camera);}
const clock=new THREE.Clock();
function fillSelects(){$("map").innerHTML=MAPS.map((m,i)=>`<option value="${i}">${String(i+1).padStart(2,"0")} · ${m[0]}</option>`).join("");$("weapon").innerHTML=weapons.map((w,i)=>`<option value="${i}">${String(i+1).padStart(2,"0")} · ${w.name} (${w.type})</option>`).join("");}
fillSelects();
$("play").onclick=start;$("resume").onclick=resume;$("quit").onclick=()=>{running=false;paused=false;$("pause").classList.add("hidden");$("hud").classList.add("hidden");$("menu").classList.remove("hidden");document.exitPointerLock?.();};$("again").onclick=start;$("result-menu").onclick=()=>{$("results").classList.add("hidden");$("menu").classList.remove("hidden");};$("loadout").onclick=()=>{let n=Math.floor(Math.random()*weapons.length);$("weapon").value=n;};
document.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="Escape"&&running&&!paused)pause();if(e.code==="KeyR")reload();if(e.code.startsWith("Digit")&&+e.key>=1&&+e.key<=5)setWeapon((+e.key-1)*15);});document.addEventListener("keyup",e=>keys[e.code]=false);
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement&&running&&!paused){player.yaw-=e.movementX*.0022;player.pitch-=e.movementY*.0022;player.pitch=Math.max(-1.45,Math.min(1.45,player.pitch));}});
renderer.domElement.addEventListener("mousedown",e=>{if(e.button===0){if(running&&!paused){if(document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();mouseDown=true;}}});document.addEventListener("mouseup",()=>mouseDown=false);
document.addEventListener("pointerlockchange",()=>{if(running&&!paused&&document.pointerLockElement!==renderer.domElement)mouseDown=false;});
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
window.addEventListener("gamepadconnected",e=>message("XBOX CONTROLLER CONNECTED"));
buildMap(0);camera.position.copy(player.pos);buildWeaponModel();window.addEventListener("gamepadconnected",()=>message("XBOX CONTROLLER CONNECTED"));loop();
})();