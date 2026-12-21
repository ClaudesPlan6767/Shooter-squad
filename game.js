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
function buildWeaponModel(){
 while(weaponView.children.length)weaponView.remove(weaponView.children[0]);
 const w=selected(),type=w.type, dark=0x20252b, metal=0x414950, grip=0x15191e;
 const root=new THREE.Group();weaponView.add(root);
 const long=type==="Sniper"||type==="Marksman"||type==="LMG"||type==="Launcher";
 const pistol=type==="Pistol", shotgun=type==="Shotgun", launcher=type==="Launcher";
 const bodyLen=pistol?.34:launcher?.72:shotgun?.68:long?.78:.62;
 addWeaponPart(root,0,0,0,bodyLen,.13,.16,dark);
 if(pistol){
  addWeaponPart(root,-.02,-.13,.025,.16,.25,.13,grip);
  addWeaponPart(root,.16,.035,0,.28,.065,.07,metal);
 }else if(launcher){
  addWeaponPart(root,.02,-.015,0,.82,.17,.17,0x303940);
  addWeaponPart(root,-.3,-.04,.01,.22,.22,.2,grip);
  addWeaponPart(root,.34,.02,0,.2,.2,.2,metal);
  addWeaponPart(root,-.25,.16,0,.12,.12,.12,0x69737d);
 }else{
  addWeaponPart(root,-bodyLen*.35,-.13,.01,.17,.28,.14,grip);
  addWeaponPart(root,bodyLen*.12,-.16,.01,.13,.28,.12,grip);
  addWeaponPart(root,bodyLen*.48,.01,0,shotgun?.34:.48,.07,.07,metal);
  if(!shotgun)addWeaponPart(root,-bodyLen*.48,.015,0,.25,.11,.13,0x303940);
  if(type==="SMG")addWeaponPart(root,-.02,.12,0,.23,.06,.09,0x59636c);
  if(long){addWeaponPart(root,-.28,.13,0,.34,.055,.06,0x333b44);addWeaponPart(root,.12,.14,0,.18,.07,.09,0x333b44);}
  if(type==="LMG")addWeaponPart(root,-.02,-.28,.02,.14,.25,.13,metal);
  if(shotgun)addWeaponPart(root,-.26,-.12,0,.2,.17,.14,0x654b35);
 }
 root.rotation.y=-.08;root.rotation.x=-.04;
}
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
function start(){mode=$("mode").value;mapIndex=+$("map").value;weaponIndex=+$("weapon").value;setWeapon(weaponIndex);buildMap(mapIndex);spawnBots();player.hp=100;player.kills=0;player.deaths=0;player.score=0;scoreBlue=0;scoreRed=0;elapsed=0;roundTime=600;running=true;paused=false;$("menu").classList.add("hidden");$("results").classList.add("hidden");$("pause").classList.add("hidden");$("hud").classList.remove("hidden");$("mode-label").textContent=mode.toUpperCase()+" · "+MAPS[mapIndex][0].toUpperCase();$("touch-help").classList.remove("hidden");updateHUD();renderer.domElement.requestPointerLock?.();message("MATCH START");}
function endMatch(){running=false;document.exitPointerLock?.();$("hud").classList.add("hidden");$("results").classList.remove("hidden");$("result-text").innerHTML=`<p>Eliminations: <b>${player.kills}</b> · Score: <b>${player.score}</b></p><p>Deaths: ${player.deaths}</p><p>${mode} · ${MAPS[mapIndex][0]}</p>`;}
function pause(){if(!running)return;paused=true;document.exitPointerLock?.();$("pause").classList.remove("hidden");}
function resume(){paused=false;$("pause").classList.add("hidden");renderer.domElement.requestPointerLock?.();}
function reload(){let w=selected();if(reloading||ammo===w.mag||reserve<=0)return;reloading=true;message("RELOADING");setTimeout(()=>{let n=Math.min(w.mag-ammo,reserve);ammo+=n;reserve-=n;reloading=false;updateHUD();},w.type==="Launcher"?1800:1250);}
function fire(){if(!running||paused||reloading)return;let w=selected(),now=performance.now()/1000;if(now-lastShot<w.rate)return;lastShot=now;if(ammo<=0){reload();return;}ammo--;updateHUD();sound(105+Math.random()*60,.055);
 const dir=new THREE.Vector3();camera.getWorldDirection(dir);dir.x+=(Math.random()-.5)*w.spread*.025;dir.y+=(Math.random()-.5)*w.spread*.02;dir.z+=(Math.random()-.5)*w.spread*.025;dir.normalize();
 const rocket=w.type==="Launcher",mesh=projectileMesh(rocket);mesh.position.copy(camera.position).addScaledVector(dir,.7);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,-1),dir);scene.add(mesh);
 const targets=[];for(const b of bots)if(b.userData.alive)b.traverse(o=>{if(o.isMesh)targets.push(o);});
 projectiles.push({mesh,dir,speed:rocket?34:(w.type==="Sniper"||w.type==="Marksman"?145:105),life:rocket?3.2:1.15,damage:w.damage,rocket,targets});
}
function updateProjectiles(dt){
 for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i],step=p.speed*dt;p.mesh.position.addScaledVector(p.dir,step);p.life-=dt;
  let hit=null;for(const b of bots){if(!b.userData.alive)continue;const center=b.position.clone().add(new THREE.Vector3(0,1.15,0));if(center.distanceTo(p.mesh.position)<(p.rocket?1.15:.72)){hit=b;break;}}
  if(hit){hit.userData.hp-=p.damage;if(hit.userData.healthFill){const ratio=Math.max(0,hit.userData.hp/hit.userData.maxHp);hit.userData.healthFill.style.width=(ratio*100)+"%";hit.userData.healthFill.style.background=ratio>.6?"#39c66b":ratio>.3?"#e6c447":"#e34b4b";}
   $("hitmarker").style.opacity=1;hitUntil=performance.now()/1000+.12;if(hit.userData.hp<=0)killBot(hit);
   if(p.rocket){const flash=new THREE.Mesh(new THREE.SphereGeometry(1.3,10,8),new THREE.MeshBasicMaterial({color:0xff9a35,transparent:true,opacity:.7}));flash.position.copy(p.mesh.position);scene.add(flash);setTimeout(()=>scene.remove(flash),140);}
   scene.remove(p.mesh);projectiles.splice(i,1);continue;
  }
  if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1);}
 }
}

function killBot(bot){bot.userData.alive=false;if(bot.userData.healthBar)bot.userData.healthBar.style.display="none";worldGroup.remove(bot);player.kills++;player.score+=100;if(mode==="Team Deathmatch"&&bot.userData.team!==player.team)scoreBlue++;if(mode==="Free-for-All")scoreBlue++;if(mode==="Kill Confirmed"){let tag=box(worldGroup,bot.position.x,.15,bot.position.z,.6,.2,.6,0xffcf42);tags.push(tag);}message("ELIMINATION +100");if(player.kills>=30||scoreBlue>=75)endMatch();else setTimeout(()=>{bot.userData.hp=100;bot.userData.alive=true;if(bot.userData.healthBar)bot.userData.healthBar.style.display="block";if(bot.userData.healthFill){bot.userData.healthFill.style.width="100%";bot.userData.healthFill.style.background="#39c66b";}bot.position.set((Math.random()-.5)*95,0,(Math.random()-.5)*95);worldGroup.add(bot);},2200);updateScore();}
function updateScore(){$("score").textContent=mode==="Team Deathmatch"?`${scoreBlue} — ${scoreRed}`:`${player.kills} ELIMS`;}
function damagePlayer(d){player.hp-=d;if(player.hp<=0){player.hp=0;player.deaths++;player.hp=100;player.pos.set(0,1.7,12);message("RESPAWNING");}updateHUD();}
function botAI(dt){for(let b of bots){let u=b.userData;if(!u.alive)continue;u.think-=dt;let to=player.pos.clone().sub(b.position);let dist=to.length();if(u.think<=0){u.think=.25+Math.random()*.35;if(dist<42){u.target=player.pos.clone();}else{u.target=new THREE.Vector3((Math.random()-.5)*100,0,(Math.random()-.5)*100);}}
 if(u.target){let v=u.target.clone().sub(b.position);v.y=0;if(v.length()>2){v.normalize();let nx=b.position.x+v.x*u.speed*dt,nz=b.position.z+v.z*u.speed*dt;if(!collision(new THREE.Vector3(nx,1,nz)))b.position.set(nx,0,nz);b.rotation.y=Math.atan2(v.x,v.z);}}
 if(dist<38){u.fire-=dt;if(u.fire<=0){u.fire=.8+Math.random()*1.5;let chance=$("difficulty").value==="Recruit"?.12:$("difficulty").value==="Veteran"?.55:.32;if(Math.random()<chance)damagePlayer(4+Math.random()*5);}}
 }}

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