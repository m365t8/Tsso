import * as THREE from 'three';
import './style.css';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const translations = {
  ko: { play:'들어가기', login:'다른 기기 계정', register:'새 계정 만들기', nickname:'닉네임', password:'비밀번호', avatar:'아바타 꾸미기', server:'서버', enter:'섬으로 이동', money:'현금', age:'나이', height:'키', weight:'몸무게', skin:'피부색', hair:'머리', shirt:'상의', pants:'하의', accessory:'액세서리', vehicles:'탈것', buy:'구매', summon:'소환', jobs:'직업', housing:'집', language:'언어', close:'닫기', walk:'걷기', run:'달리기', jump:'점프', serverCode:'서버 코드', connect:'접속', exitVehicle:'내리기', info:'지도 정보', job:'일하기', properties:'부동산', rent:'월세', owned:'소유함' },
  en: { play:'Enter', login:'Use another device account', register:'Create account', nickname:'Nickname', password:'Password', avatar:'Customize avatar', server:'Server', enter:'Enter island', money:'Cash', age:'Age', height:'Height', weight:'Weight', skin:'Skin', hair:'Hair', shirt:'Top', pants:'Bottom', accessory:'Accessory', vehicles:'Vehicles', buy:'Buy', summon:'Summon', jobs:'Jobs', housing:'Homes', language:'Language', close:'Close', walk:'Walk', run:'Run', jump:'Jump', serverCode:'Server code', connect:'Connect', exitVehicle:'Exit', info:'Map info', job:'Work', properties:'Property', rent:'Rent', owned:'Owned' },
};
let lang = localStorage.getItem('tsso-lang') || 'ko';
const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

const defaultProfile = {
  nickname:'모험가',
  age:20, height:170, weight:65,
  skin:'#d6a46f', hair:'#4b3528', shirt:'#68a8df', pants:'#263859',
  accessory:'선글라스',
  money:5000, server:'0000',
  vehicle:null, ownedHomes:[]
};

function readProfile(nickname) {
  const key = nickname ? `tsso-account-${nickname}` : 'tsso-profile';
  return { ...defaultProfile, ...(JSON.parse(localStorage.getItem(key) || 'null') || {}) };
}
let profile = readProfile();

const app = $('#app');
app.innerHTML = `
  <div id="auth-screen" class="screen auth-screen">
    <div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>
    <div class="auth-card glass">
      <div class="brand">
        <div class="brand-mark">T</div>
        <div><h1>TSSO</h1><p>섬에서, 함께 살아가는 세계</p></div>
      </div>
      <div class="tabs"><button class="tab active" data-tab="register">${t('register')}</button><button class="tab" data-tab="login">${t('login')}</button></div>
      <div class="field"><label>${t('nickname')}</label><input id="nickname" maxlength="16" value="${profile.nickname}" /></div>
      <div class="field"><label>${t('password')}</label><input id="password" type="password" placeholder="••••••••" /></div>
      <div class="field"><label>${t('language')}</label><select id="language"><option value="ko">한국어</option><option value="en">English</option><option value="es">Español</option><option value="pt">Português</option><option value="ar">العربية</option><option value="fa">فارسی</option><option value="ru">Русский</option><option value="zh">中文</option></select></div>
      <button id="continue-btn" class="primary">${t('avatar')} <span>→</span></button>
    </div>
  </div>

  <div id="avatar-screen" class="screen avatar-screen hidden">
    <div class="avatar-card glass">
      <div class="panel-head"><div><span class="eyebrow">TSSO</span><h2>${t('avatar')}</h2></div><button class="icon-btn close-avatar">×</button></div>
      <div class="avatar-preview-wrap"><canvas id="avatar-canvas"></canvas></div>
      <div class="avatar-controls">
        ${controlRange('age', 14, 80, profile.age)}
        ${controlRange('height', 130, 210, profile.height)}
        ${controlRange('weight', 35, 150, profile.weight)}
        ${colorControl('skin', profile.skin)}
        ${colorControl('hair', profile.hair)}
        ${colorControl('shirt', profile.shirt)}
        ${colorControl('pants', profile.pants)}
        <label class="select-control"><span>${t('accessory')}</span><select id="accessory"><option>선글라스</option><option>모자</option><option>시계</option><option>귀걸이</option><option>없음</option></select></label>
      </div>
      <button id="enter-btn" class="primary">${t('enter')} <span>→</span></button>
    </div>
  </div>

  <div id="game" class="game hidden">
    <canvas id="game-canvas"></canvas>
    <header class="game-header">
      <div class="cash-pill"><span class="coin">$</span><strong id="cash">${profile.money.toLocaleString()}</strong></div>
      <button id="server-pill" class="server-pill"><span class="status-dot"></span><span id="server-label">${profile.server}</span></button>
    </header>
    <div id="location-toast" class="location-toast hidden"></div>
    <nav class="bottom-nav">
      <button class="nav-item" data-panel="avatar"><span class="nav-icon">◉</span><span>아바타</span></button>
      <button class="nav-item" data-panel="vehicles"><span class="nav-icon">▰</span><span>${t('vehicles')}</span></button>
      <button class="nav-item" data-panel="jobs"><span class="nav-icon">◆</span><span>${t('jobs')}</span></button>
      <button class="nav-item" data-panel="housing"><span class="nav-icon">⌂</span><span>${t('housing')}</span></button>
      <button class="nav-item" data-panel="server"><span class="nav-icon">◎</span><span>${t('server')}</span></button>
    </nav>
    <div id="touch-controls"><div id="joystick"><div id="stick"></div></div><button id="jump-btn" class="round-action">↑</button><button id="run-btn" class="round-action run-action">»</button></div>
    <aside id="side-panel" class="side-panel glass hidden"><div class="panel-head"><h3 id="panel-title"></h3><button class="icon-btn" id="panel-close">×</button></div><div id="panel-content"></div></aside>
  </div>
`;

function controlRange(id, min, max, value) {
  return `<label class="range-control"><span>${t(id)} <b id="${id}-value">${value}</b></span><input id="${id}-range" type="range" min="${min}" max="${max}" value="${value}" /></label>`;
}
function colorControl(id, value) {
  return `<label class="color-control"><span>${t(id)}</span><input id="${id}-color" type="color" value="${value}" /></label>`;
}

// Auth flow
$('#language').value = lang;
$('#language').addEventListener('change', (e) => {
  lang = e.target.value;
  localStorage.setItem('tsso-lang', lang);
});
$$('.tab').forEach(button => button.addEventListener('click', () => {
  $$('.tab').forAll?.();
  $$('.tab').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
}));

let authMode = 'register';
$$('.tab').forEach(button => button.addEventListener('click', () => authMode = button.dataset.tab));

$('#continue-btn').addEventListener('click', () => {
  const nickname = $('#nickname').value.trim();
  const password = $('#password').value;
  if (!nickname || !password) return shake($('#auth-screen'));
  if (authMode === 'login') {
    const savedPassword = localStorage.getItem(`tsso-password-${nickname}`);
    if (!savedPassword || savedPassword !== password) {
      shake($('#auth-screen'));
      toastAuth('계정 이름과 비밀번호가 일치하지 않습니다.');
      return;
    }
  } else {
    localStorage.setItem(`tsso-password-${nickname}`, password);
  }
  profile = readProfile(nickname);
  profile.nickname = nickname;
  $('#avatar-screen').classList.remove('hidden');
  $('#auth-screen').classList.add('hidden');
  initAvatarPreview();
});
function shake(el) {
  el.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(0)'}],{duration:260});
}
function toastAuth(message) {
  let el = $('#auth-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'auth-toast';
    el.style.cssText = 'position:absolute;z-index:5;bottom:24px;left:50%;transform:translateX(-50%);background:#26384dcc;color:white;border-radius:16px;padding:9px 14px;font-size:12px;font-weight:800';
    $('#auth-screen').append(el);
  }
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastAuth.timer);
  toastAuth.timer = setTimeout(() => el.classList.add('hidden'), 2200);
}
$('.close-avatar').addEventListener('click', () => {
  $('#avatar-screen').classList.add('hidden');
  $('#auth-screen').classList.remove('hidden');
});

// Avatar preview
function initAvatarPreview() {
  const canvas = $('#avatar-canvas');
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setSize(canvas.clientWidth || 360, canvas.clientHeight || 420);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, renderer.domElement.width / renderer.domElement.height, 0.1, 100);
  camera.position.set(0, 1.7, 5.2);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7ebf73, 2));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(-3, 5, 4);
  scene.add(light);

  const avatar = new THREE.Group();
  const mat = (color) => new THREE.MeshStandardMaterial({color, roughness:.75});
  const head = new THREE.Mesh(new THREE.SphereGeometry(.55,24,16), mat($('#skin-color').value));
  head.position.y = 2.25;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.52,1.05,6,12), mat($('#shirt-color').value));
  body.position.y = 1.05;
  const legMat = mat($('#pants-color').value);
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(.2,.75,5,10),legMat); leftLeg.position.set(-.28,.1,0);
  const rightLeg = leftLeg.clone(); rightLeg.position.x=.28;
  avatar.add(head,body,leftLeg,rightLeg);
  scene.add(avatar);

  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,.08,32),mat('#91d49a'));
  ring.position.y=-.38; scene.add(ring);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(.55,20,10,0,Math.PI*2,0,Math.PI*.42),
    mat($('#hair-color').value)
  );
  hair.position.y=2.54;
  avatar.add(hair);

  const onChange = () => {
    head.material.color.set($('#skin-color').value);
    body.material.color.set($('#shirt-color').value);
    leftLeg.material.color.set($('#pants-color').value); rightLeg.material.color.set($('#pants-color').value);
    hair.material.color.set($('#hair-color').value);
  };
  ['skin','shirt','pants','hair'].forEach(id => $(`#${id}-color`).addEventListener('input',onChange));
  ['age','height','weight'].forEach(id => $(`#${id}-range`).addEventListener('input',e => $(`#${id}-value`).textContent=e.target.value));
  function animate(){ requestAnimationFrame(animate); avatar.rotation.y += .004; renderer.render(scene,camera); }
  animate();
}

// Save and enter
$('#enter-btn').addEventListener('click', () => {
  profile.age = +$('#age-range').value; profile.height=+$('#height-range').value; profile.weight=+$('#weight-range').value;
  profile.skin=$('#skin-color').value; profile.hair=$('#hair-color').value; profile.shirt=$('#shirt-color').value; profile.pants=$('#pants-color').value;
  profile.accessory=$('#accessory').value;
  profile.server=$('#server-input')?.value || '0000';
  localStorage.setItem('tsso-profile',JSON.stringify(profile));
  localStorage.setItem(`tsso-account-${profile.nickname}`,JSON.stringify(profile));
  $('#avatar-screen').classList.add('hidden');
  $('#game').classList.remove('hidden');
  initGame();
});

let gameStarted=false;
function initGame(){
  if(gameStarted) return;
  gameStarted=true;

  const canvas=$('#game-canvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;

  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x88cde7);
  scene.fog=new THREE.Fog(0x88cde7,90,260);

  const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,500);
  const hemi=new THREE.HemisphereLight(0xffffff,0x7ebf73,2.4);
  scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff0c7,2.5);
  sun.position.set(-60,90,30); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;
  scene.add(sun);

  // Vast low-poly island
  const island=new THREE.Mesh(
    new THREE.CylinderGeometry(105,118,3,64),
    new THREE.MeshStandardMaterial({color:0x78bc64,roughness:.95})
  );
  island.position.y=-1.5; island.receiveShadow=true; scene.add(island);
  const sea=new THREE.Mesh(
    new THREE.CylinderGeometry(190,190,.8,64),
    new THREE.MeshStandardMaterial({color:0x55b3d3,roughness:.18,metalness:.05})
  );
  sea.position.y=-3.3; scene.add(sea);
  const sand=new THREE.Mesh(
    new THREE.CylinderGeometry(116,116,.25,64),
    new THREE.MeshStandardMaterial({color:0xe8d7a2,roughness:1})
  );
  sand.position.y=-.25; scene.add(sand);

  // Roads
  function road(x,z,w,l,rotation=0){
    const r=new THREE.Mesh(new THREE.BoxGeometry(w,.08,l),new THREE.MeshStandardMaterial({color:0xb9b4a4,roughness:1}));
    r.position.set(x,.05,z);r.rotation.y=rotation;r.receiveShadow=true;scene.add(r);
  }
  road(0,0,14,210);
  road(0,0,210,14);
  road(0,0,10,190,Math.PI/4);

  // Trees, rocks and decorative details
  const rng=(n)=>{let x=Math.sin(n*999)*10000;return x-Math.floor(x)};
  for(let i=0;i<180;i++){
    const a=rng(i)*Math.PI*2, dist=25+rng(i+40)*78;
    if(Math.abs(Math.cos(a)*dist)<18&&Math.abs(Math.sin(a)*dist)<18) continue;
    const x=Math.cos(a)*dist,z=Math.sin(a)*dist;
    if(rng(i+2)>.2) addTree(scene,x,z,.7+rng(i+3)*.65);
  }

  const camp=makeCampfire();
  camp.position.set(0,0,0);scene.add(camp);

  const poiData=[
    ['카페',-31,-24,'#d9a86c'],['슈퍼',31,-25,'#69b879'],['편의점',48,18,'#ef8b67'],
    ['마트',-48,25,'#75a9db'],['공항',72,-65,'#aeb7c4'],['대학',-70,55,'#c5a1d8'],
    ['학교',-52,-58,'#f1cf70'],['주차장',22,55,'#88939a'],['농장',62,55,'#9bc754'],
    ['공장',-72,-34,'#9a9d8e'],['광산',82,22,'#777b70'],['해변',18,92,'#f5e8b3'],
    ['군기지',-91,-72,'#8a9976'],['헬리포트',93,72,'#9ea9b5']
  ];
  poiData.forEach(([name,x,z,color],i)=>{
    addBuilding(scene,name,x,z,color,i%2?14:18);
  });

  // 24 houses around the outer residential loop
  for(let i=0;i<24;i++){
    const a=(i/24)*Math.PI*2;
    const r=i%2?70:82;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    addHouse(scene,x,z,i%3?0:1,i);
  }

  const player=createAvatar(profile);
  player.position.set(0,0,8);scene.add(player);
  const keys={};
  let yaw=Math.PI,cameraYaw=Math.PI,cameraPitch=.38,running=false,summonedVehicle=null;

  window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight')running=true});
  window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')running=false});
  let dragging=false,lastX=0,lastY=0;
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY});
  window.addEventListener('pointerup',()=>dragging=false);
  window.addEventListener('pointermove',e=>{
    if(!dragging)return;
    cameraYaw-=(e.clientX-lastX)*.006;
    cameraPitch=Math.max(.12,Math.min(.85,cameraPitch+(e.clientY-lastY)*.004));
    lastX=e.clientX;lastY=e.clientY;
  });

  // Touch joystick
  const joystick=$('#joystick'),stick=$('#stick');
  let joy={x:0,y:0},touchId=null;
  const moveStick=e=>{
    if(touchId!==null&&e.pointerId!==touchId)return;
    const r=joystick.getBoundingClientRect();
    let x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
    const d=Math.min(38,Math.hypot(x,y));const a=Math.atan2(y,x);
    x=Math.cos(a)*d;y=Math.sin(a)*d;
    stick.style.transform=`translate(${x}px,${y}px)`;joy={x:x/38,y:y/38};
  };
  joystick.addEventListener('pointerdown',e=>{touchId=e.pointerId;joystick.setPointerCapture(e.pointerId);moveStick(e)});
  joystick.addEventListener('pointermove',moveStick);
  joystick.addEventListener('pointerup',()=>{touchId=null;stick.style.transform='translate(0,0)';joy={x:0,y:0}});
  $('#run-btn').addEventListener('pointerdown',()=>running=true);$('#run-btn').addEventListener('pointerup',()=>running=false);
  $('#jump-btn').addEventListener('pointerdown',()=>{if(!player.userData.jumping)player.userData.jump=1});

  function animate(){
    requestAnimationFrame(animate);
    const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
    const right=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
    const move=new THREE.Vector3(right,0,forward);
    if(move.lengthSq()>0.05){
      move.normalize();
      const angle=Math.atan2(move.x,move.z)+cameraYaw;
      const dx=Math.sin(angle)*(.09*(running?2.2:1)*(summonedVehicle?1.8:1));
      const dz=Math.cos(angle)*(.09*(running?2.2:1)*(summonedVehicle?1.8:1));
      player.position.x=THREE.MathUtils.clamp(player.position.x+dx,-112,112);
      player.position.z=THREE.MathUtils.clamp(player.position.z+dz,-112,112);
      player.rotation.y=angle;
      if(summonedVehicle)summonedVehicle.position.set(player.position.x,0.35,player.position.z+0.2);
    }
    if(player.userData.jump){
      player.userData.jump+=.08;
      player.position.y=Math.sin(Math.min(player.userData.jump,Math.PI))*2;
      if(player.userData.jump>=Math.PI){player.userData.jump=0;player.position.y=0;player.userData.jumping=false}
    }
    const target=player.position.clone();
    const dist=summonedVehicle?9:8;
    camera.position.set(target.x-Math.sin(cameraYaw)*dist,target.y+4+cameraPitch*5,target.z-Math.cos(cameraYaw)*dist);
    camera.lookAt(target.x,target.y+1.5,target.z);
    checkLocation(player.position);
    renderer.render(scene,camera);
  }
  animate();

  addEventListener('resize',()=>{
    renderer.setSize(innerWidth,innerHeight);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  });

  setupPanels(()=>{
    if(summonedVehicle){scene.remove(summonedVehicle);summonedVehicle=null;return;}
  },(vehicle)=>{
    if(summonedVehicle)scene.remove(summonedVehicle);
    summonedVehicle=makeVehicle(vehicle.name);
    summonedVehicle.position.copy(player.position);scene.add(summonedVehicle);
  });
  $('#server-pill').addEventListener('click',()=>openPanel('server'));
  $('#cash').textContent=profile.money.toLocaleString();
}

function mat(color){return new THREE.MeshStandardMaterial({color,roughness:.8})}
function addTree(scene,x,z,s=1){
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.18*s,.8*s,7),mat(0x815d3a));trunk.position.y=.4*s;
  const crown=new THREE.Mesh(new THREE.ConeGeometry(.7*s,1.8*s,8),mat(0x4b9652));crown.position.y=1.5*s;
  g.add(trunk,crown);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);
}
function makeCampfire(){
  const g=new THREE.Group();
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.8,2,.35,12),mat(0x7d6a55));base.position.y=.18;
  const logs=[];
  for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,2.8,8),mat(0x6c3d20));b.rotation.z=Math.PI/2;b.rotation.y=i*Math.PI/5;b.position.y=.35;logs.push(b)}
  const fire=new THREE.Mesh(new THREE.ConeGeometry(.75,1.8,7),new THREE.MeshStandardMaterial({color:0xff9d32,emissive:0xff5a16,emissiveIntensity:1.4}));
  fire.position.y=1.05;
  g.add(base,...logs,fire);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return g;
}
function addBuilding(scene,name,x,z,color,size){
  const g=new THREE.Group();
  const building=new THREE.Mesh(new THREE.BoxGeometry(size,size*.75,size*.65),mat(color));building.position.y=size*.375;building.castShadow=true;
  const roof=new THREE.Mesh(new THREE.ConeGeometry(size*.68,size*.38,4),mat(0x8d5d50));roof.rotation.y=Math.PI/4;roof.position.y=size*.94;roof.castShadow=true;
  g.add(building,roof);g.position.set(x,0,z);scene.add(g);
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,256,64);ctx.fillStyle='#26384d';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText(name,128,42);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true}));
  sprite.position.set(x,size*1.35,z);sprite.scale.set(12,3,1);scene.add(sprite);
}
function addHouse(scene,x,z,type,i){
  const g=new THREE.Group();
  const height=type?4.2:3.4;
  const body=new THREE.Mesh(new THREE.BoxGeometry(type?5.8:4.5,height,type?5.8:4.5),mat(i%3==0?0xffc9a2:i%3==1?0xaad0ec:0xffe7a0));
  body.position.y=height/2;body.castShadow=true;
  const roof=new THREE.Mesh(new THREE.ConeGeometry(type?4.8:3.8,2,4),mat(i%2?0x9f6c62:0x6e7e9f));roof.position.y=height+1;roof.rotation.y=Math.PI/4;roof.castShadow=true;
  g.add(body,roof);g.position.set(x,0,z);g.rotation.y=-Math.atan2(x,z);scene.add(g);
}
function createAvatar(profile){
  const g=new THREE.Group();
  const skin=mat(profile.skin),shirt=mat(profile.shirt),pants=mat(profile.pants);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.48,20,14),skin);head.position.y=2.35;head.castShadow=true;
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI*.48),mat(profile.hair));hair.position.y=2.55;hair.castShadow=true;
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,5,10),shirt);body.position.y=1.25;body.castShadow=true;
  const left=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.7,5,8),pants);left.position.set(-.25,.25,0);left.castShadow=true;
  const right=left.clone();right.position.x=.25;
  g.add(head,hair,body,left,right);g.scale.setScalar(THREE.MathUtils.mapLinear(profile.height,130,210,.8,1.12));
  return g;
}
function makeVehicle(name){
  const g=new THREE.Group();
  const isBike=/자전거|킥보드|오토바이/.test(name);
  if(isBike){
    const frame=new THREE.Mesh(new THREE.BoxGeometry(.55,.18,1.5),mat(name.includes('오토바이')?0x30343a:0x56b8df));frame.position.y=.55;
    const wheelGeo=new THREE.TorusGeometry(.38,.09,8,16);
    const w1=new THREE.Mesh(wheelGeo,mat(0x303038));w1.position.set(0,.38,.62);w1.rotation.y=Math.PI/2;
    const w2=w1.clone();w2.position.z=-.62;g.add(frame,w1,w2);
  }else{
    const body=new THREE.Mesh(new THREE.BoxGeometry(2,1,3.8),mat(name.includes('전기')?0x87b8df:name.includes('스포츠')?0xec6a5b:0x7897a7));body.position.y=.8;
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,1.8),mat(0xcce7ef));cabin.position.set(0,1.45,.2);
    g.add(body,cabin);
  }
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return g;
}

const vehicleCatalog=[
  ['킥보드',800],['전기 킥보드',2200],['자전거',1500],['전기 자전거',3800],
  ['소형차',12000],['소형 전기차',18000],['중형차',25000],['중형 전기차',33000],
  ['오토바이',9000],['대형차',48000],['대형 전기차',62000],['헬리콥터',180000],
  ['스포츠카',95000],['전용기',850000],['전투기',2500000],['탱크',3200000]
];
const jobs=[
  ['편의점 알바','쉬움','$180 / 근무'],['슈퍼 알바','쉬움','$210 / 근무'],['택시 기사','보통','$360 / 근무'],
  ['화물 운전기사','보통','$420 / 근무'],['회사원','보통','$520 / 근무'],['선생님','어려움','$680 / 근무'],
  ['연구원','어려움','$790 / 근무'],['교수님','어려움','$920 / 근무'],['파일럿','매우 어려움','$1,500 / 근무'],
  ['마트 알바','쉬움','$230 / 근무']
];
const homes=[
  ['모던 아파트',48,1200,'관리비 포함'],['오션 아파트',82,2200,'수영장 포함'],
  ['단독주택',120,2800,'자가 관리'],['코티지',95,1900,'정원'],['빌라',160,3600,'차고'],
  ['마이홈 땅',240,5200,'직접 건축']
];

function setupPanels(exitVehicle,summonVehicle){
  $$('.nav-item').forEach(button=>button.addEventListener('click',()=>{
    openPanel(button.dataset.panel);
  }));
  $('#panel-close').addEventListener('click',()=>$('#side-panel').classList.add('hidden'));

  window.openPanel=openPanel;
  function openPanel(type){
    const panel=$('#side-panel'),content=$('#panel-content');
    panel.classList.remove('hidden');
    if(type==='vehicles'){
      $('#panel-title').textContent=t('vehicles');
      content.innerHTML=`<div class="cards vehicle-cards">${vehicleCatalog.map(([name,price])=>`
        <article class="store-card"><div class="vehicle-thumb ${/헬리|전용기|전투기|탱크/.test(name)?'air':'ground'}">${vehicleIcon(name)}</div><div><b>${name}</b><span>$${price.toLocaleString()}</span></div>
        <button class="small-btn ${profile.vehicle===name?'active':''}" data-vehicle="${name}" data-price="${price}">${profile.vehicle===name?t('summon'):t('buy')}</button></article>`).join('')}</div>`;
      $$('[data-vehicle]',content).forEach(button=>button.addEventListener('click',()=>{
        const name=button.dataset.vehicle,price=+button.dataset.price;
        if(profile.vehicle===name){summonVehicle({name});button.textContent=t('exitVehicle');return;}
        if(profile.money<price){toast('잔액이 부족합니다');return;}
        profile.money-=price;profile.vehicle=name;localStorage.setItem('tsso-profile',JSON.stringify(profile));
        $('#cash').textContent=profile.money.toLocaleString();toast(`${name} 구매 완료`);
        openPanel('vehicles');
      }));
    }else if(type==='jobs'){
      $('#panel-title').textContent=t('jobs');
      content.innerHTML=`<div class="cards job-cards">${jobs.map(([name,difficulty,pay])=>`
        <article class="job-card"><div class="job-badge">${difficulty[0]}</div><div><b>${name}</b><span>${difficulty} · ${pay}</span></div><button class="small-btn" data-job="${name}">${t('job')}</button></article>`).join('')}</div>`;
      $$('[data-job]',content).forEach(button=>button.addEventListener('click',()=>{
        const job=jobs.find(j=>j[0]==button.dataset.job);
        const earned=job[2].includes('1,500')?1500:Number(job[2].match(/\d+/)?.[0])*1||200;
        profile.money+=earned;$('#cash').textContent=profile.money.toLocaleString();
        localStorage.setItem('tsso-profile',JSON.stringify(profile));toast(`${job[0]} 근무 완료 · +$${earned}`);
      }));
    }else if(type==='housing'){
      $('#panel-title').textContent=t('housing');
      content.innerHTML=`<div class="cards home-cards">${homes.map(([name,size,deposit,note],i)=>`
        <article class="home-card"><div class="home-visual h${i%3}"><span>${size}㎡</span></div><div><b>${name}</b><span>${note}</span><strong>보증금 $${deposit.toLocaleString()}</strong></div><button class="small-btn" data-home="${name}" data-deposit="${deposit}">${profile.ownedHomes.includes(name)?t('owned'):t('rent')}</button></article>`).join('')}</div>`;
      $$('[data-home]',content).forEach(button=>button.addEventListener('click',()=>{
        const name=button.dataset.home,deposit=+button.dataset.deposit;
        if(profile.ownedHomes.includes(name)){toast(`${name}은(는) 이미 소유 중입니다`);return;}
        if(profile.money<deposit){toast('보증금이 부족합니다');return;}
        profile.money-=deposit;profile.ownedHomes.push(name);$('#cash').textContent=profile.money.toLocaleString();
        localStorage.setItem('tsso-profile',JSON.stringify(profile));toast(`${name} 계약 완료`);
        openPanel('housing');
      }));
    }else if(type==='server'){
      $('#panel-title').textContent=t('server');
      content.innerHTML=`<div class="server-panel"><div class="server-ring">◎</div><label>${t('serverCode')}<input id="server-input" maxlength="4" inputmode="numeric" value="${profile.server||'0000'}" placeholder="0000" /></label><p>0000~9999 사이의 코드를 입력해 친구와 같은 섬에 접속합니다.</p><button id="connect-server" class="primary">${t('connect')}</button></div>`;
      $('#connect-server').addEventListener('click',()=>{
        let code=$('#server-input').value.replace(/\D/g,'').padStart(4,'0').slice(-4);
        profile.server=code;$('#server-label').textContent=code;
        localStorage.setItem('tsso-profile',JSON.stringify(profile));toast(`서버 ${code}에 접속했습니다`);
      });
    }else if(type==='avatar'){
      $('#avatar-screen').classList.remove('hidden');
    }
  }
  window.setupPanels=setupPanels;
}

function vehicleIcon(name){
  if(/헬리|전용기|전투기/.test(name))return '✈';
  if(/탱크/.test(name))return '▰';
  if(/오토바이|자전거|킥보드/.test(name))return '●';
  return '▰';
}

let lastLocation='';
function checkLocation(pos){
  const places=[
    ['캠프파이어',0,0],['카페',-31,-24],['슈퍼',31,-25],['편의점',48,18],['마트',-48,25],
    ['공항',72,-65],['대학',-70,55],['학교',-52,-58],['주차장',22,55],['농장',62,55],
    ['공장',-72,-34],['광산',82,22],['해변',18,92],['군기지',-91,-72],['헬리포트',93,72]
  ];
  let nearest=null,dist=999;
  for(const [name,x,z] of places){const d=Math.hypot(pos.x-x,pos.z-z);if(d<dist){dist=d;nearest=name}}
  if(dist<9&&nearest!==lastLocation){
    lastLocation=nearest;toast(`📍 ${nearest}`);
  }else if(dist>=9&&lastLocation){
    lastLocation='';
  }
}
function toast(message){
  const el=$('#location-toast');el.textContent=message;el.classList.remove('hidden');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.add('hidden'),2200);
}
