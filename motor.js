'use strict'
const town=new Image()
town.src='pueblo.webp?v=4'
const school=new Image()
school.src='escuela.webp'
const palette={k:'#1b112e',h:'#35213b',l:'#65405b',s:'#ffbd8e',b:'#e68a72',r:'#ff567e',v:'#ad2456',u:'#ffb2ba',w:'#fff1d4',m:'#cca592',j:'#4a5185',d:'#2f2e5d',t:'#823e38',o:'#c86c35',a:'#62d8ff',f:'#fff',p:'#7065ad',n:'#3b376b',y:'#ffcd67'}
const sprites={
 girl:[
 '.....kkkkkkk....','...kkhhhhhhhkk..','..khhllhhllhhhk.','.khlhhhhhhhhhkk.','.khhhkhhkhkhkhk.','.khhksskhsskshk.','.khkssssssssssk.','.khkskksssskkssk','.khkskksssskkssk','.khwbrrssssrrk..','.khkssssbbsssk..','khhhkkssssskk...','khhkvrrrrrrrvk..','khkvrruuurrvvk..','khkrvwwwwwwwmk..','khkvwwwmwwwmwk..','khkrwwwmwwwmwk..','kkvvmwwwwwwmsk..','.kksbwwwwwwbkk..','..kkkjjjjjjk....','....kjjdkjjk....','....kjjdkjjk....','....ktokktok....','....kttkktotk...','....kkkkkkkkk...'],
 boy:[
 '....kkk..kkk....','..kkhhhkkhhhkk..','.khhlllhhhhlhhk.','khhlhhhhhlhhhhhk','khhhhkhhhkhhkhhk','khhkkshhkssskhhk','.khbssskssssskhk','.kksssssssssskhk','..kskksssskkssk.','..kskksssskkssk.','..kbrrssssrrbsk.','...kssbwwbsskk..','...kksssssskk...','..kllkwsswkhhk..','.khhhhwffwhhhhk.','.klhhhkwfkhhlhk.','.klkhhhwfhhkhhk.','.khkhhhfhhhkhhk.','.kskhhhfhhhkbsk.','.kkkhhhfhhhkkk..','...kdddddddk....','...kdddkdddk....','...kdddkdddk....','...kdddkdddk....','...kwwwkwwwk....','...kmmmkwmmmk...','...kkkkkkkkkk...'],
 cat:['...ktk....ktk','...kttkkkkttk','...ktwttttwtk','k..kwtatttatwk','tk.kwtatttatwk','ktkkwwttbttwwk','.kwwwwwwwwwwk','..kwwwwwwmwk.','..ktk.kttktk.','..kkk.kkkkkk.'],
 heart:['.kkk...kkk.','kurrk.krrrk','kurrrkrrrrk','krrrrrrrrrk','krrrrrrrrvk','.krrrrrrvk.','..krrrrvk..','...krrvk...','....kvk....','.....k.....'],
 storm:['......kkkkkk.......','....kkppppppkk.....','...kppnnnnnnnpk....','..kppnnnnnnnnnpkk..','.kppnnnnnnnnnnnnpk.','kppnnknnnnnnnknnnpk','kpnnnnkknnnkknnnnnk','knnnnyyknnnkyynnnnk','knnnnnnnnnnnnnnnnnk','.knnnnnnkkknnnnnnk.','..kkknnknnnknnkkk..','.....kkkkkkkkk.....'],
 suitcase:['.....kkkkkk.....','.....kwwwwk.....','..kkkkkkkkkkkk..','.koyyyyyyyyyyok.','koyoyyyyyyyyoyok','kykkkkkkkkkkkkyk','kykakkkkykkkakyk','kyykkkkkykkkkyyk','kyyoyyyyyyyyoyyk','kyyoyykwkkyyoyyk','kyyoyyykkyyyorry','koyoyyyyyyyyoyok','.kkkkkkkkkkkkkk.','..kk........kk..'],
 note:['kkkkkkkkkkkkk','kwwwwwwwwwwwk','kmwwwwwwwwwmk','kwmwwwwwwwmwk','kwwmwrrrwmwwk','kwwwmrrrmwwwk','kwwwwmrwwwwwk','kwwwwwwwwwwwk','kkkkkkkkkkkkk']
}
function startWorld(boss,done,isPaused){
 const canvas=$('world'),ctx=canvas.getContext('2d'),events=new AbortController()
 function on(o,n,fn){o.addEventListener(n,fn,{signal:events.signal})}
 let W=200,H=320,ground=290,x=29,alt=0,vy=0,dir=1,catX=9,cam=0,time=0,previous=0,frame,count=0,finish=0,cool=0,misses=0,flash=0
 let coyote=.1,queue=0,step=0,hero=0,cloudY=0,ringY=0,marker=0,ring=17,lastWidth=0
 let left=false,right=false,particles=[],shots=[]
 let dialogue=0,lastPrint=-1,tracks=[],runFrom=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let cameraWidth=0
 // Cada plataforma conserva su posición base y transporta al personaje cuando se mueve.
 const pads=[[82,26,48],[182,58,44],[287,34,39,15],[393,82,45,0,9],
  [499,42,41],[607,88,41,19],[718,51,37,12],[823,93,45,0,10]]
  .map(([x,y,w,dx=0,dy=0])=>({x,y,baseX:x,baseY:y,w,dx,dy,taken:false}))
 const worldWidth=880
 const snowballs=[233,459,669,774].map((base,i)=>({base,x:base,span:30+i*4,speed:1.5+i*.15,broken:false}))
 let airJump=false,riding=null,grace=0,hintUntil=0,velocity=0
 let aim=0,targetX=0,guard=null,holding=false,ready=false,combo=0
 const checkpoint=boss?'abrazo-duelo-6':'abrazo-carrera-6'
 let saved=null
 try{saved=JSON.parse(localStorage.getItem(checkpoint))}catch{}
 function remember(){
  const state=boss?{minion,count,shield:!!guard}:{x,taken:pads.map(p=>p.taken)}
  try{localStorage.setItem(checkpoint,JSON.stringify(state))}catch{}
 }
 function complete(){try{localStorage.removeItem(checkpoint)}catch{};done()}
 function checkpointWon(nextLevel){
  save(nextLevel)
  try{localStorage.removeItem(checkpoint)}catch{}
 }
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)}
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function sprite(name,x,bottom,s=1,flip=false,walk=0){
  if(s===1&&name!=='note')s=1.5
  const rows=sprites[name],width=rows[0].length
  x=Math.round(x-width*s/2);bottom=Math.round(bottom-rows.length*s)
  rows.forEach((line,j)=>{
   for(let i=0;i<line.length;i++){
    const color=palette[line[i]]
    if(!color)continue
    const move=j>=rows.length-4?(i<width/2?walk:-walk):0
    rect(x+((flip?width-i-1:i)+move)*s,bottom+(j-(move>0?1:0))*s,s,s,color)
   }
  })
 }
 function burst(x,y,n=14){
  if(reduced||(!boss&&simpleBackground))return
  if(!boss)n=Math.min(n,5)
  for(let i=0;i<n;i++)particles.push({x,y,dx:(Math.random()-.5)*90,dy:-Math.random()*90,life:Math.random()*.45+.35,color:['#fff7b2','#ffa1ae','#ff3974','#fff'][i%4]})
 }
 function resize(){
  const width=canvas.clientWidth,height=canvas.clientHeight
  W=Math.max(200,Math.round(width/height*(boss?320:390)))
  H=Math.max(320,Math.round(W*height/width))
  if(canvas.width!==W*2||canvas.height!==H*2){canvas.width=W*2;canvas.height=H*2;ctx.scale(2,2);ctx.imageSmoothingEnabled=false}
  ground=H-(width>height?62:30)
  ringY=ground-67;cloudY=ringY-53
  if(boss&&lastWidth!==W){x=W*.2;hero=W*.8}
  lastWidth=W
 }
 resize()
 let minion=boss,transition=0,phase=0
 if(!boss&&saved?.taken?.length===pads.length&&Number.isFinite(saved.x)){
  pads.forEach((p,i)=>p.taken=!!saved.taken[i])
  count=pads.filter(p=>p.taken).length
  x=clamp(saved.x,14,worldWidth-12);catX=x-18;grace=1
 }
 function score(){
  const total=boss?(minion?2:4):pads.length
  const hearts=boss?Array.from({length:total},(_,i)=>i<count):pads.map(p=>p.taken)
  $('points').innerHTML=hearts.map(lit=>'<span aria-hidden="true" class="pip'+(lit?' lit':'')+'">'+(lit?'♥':'♡')+'</span>').join('')+'<span class="tally">'+count+' / '+total+'</span>'
 }
 score()
 function jump(){if(!finish&&!isPaused())queue=.16}
 function hint(message,duration=2.1){
  $('tip').textContent=message;hintUntil=time+duration
 }
 function shieldStart(){
  guard={age:0,charge:0,tries:0}
  holding=false;combo=0
  $('fire').className='primary guard'
  $('fire').textContent='Mantén para cubrirte'
  $('tip').textContent='¡Rayo de hielo! Mantén pulsado hasta llenar el escudo.'
  speak('¡Rápido, mami! Yo los cubro a los dos.')
 }
 function shieldStep(dt){
  guard.age+=dt
  guard.charge=clamp(guard.charge+dt*(holding?1.28:-.65),0,1)
  const remaining=(count===1?3.1:2.5)+guard.tries*.9-guard.age
  if(guard.charge>=1){
   burst(W/2,ringY,30);ding();guard=null;cool=.48;phase=1.57;remember()
   $('fire').className='primary';$('fire').textContent=count===3?'♥ Amor infinito':'♥  Lanzar corazón'
   $('tip').textContent=count===3?'¡Último tiro! Lanza Amor infinito al aro.':'¡A salvo! Vuelve a apuntar al aro.'
   speak('¡Escudo activado! Ahora sí, juntos.')
  }else if(remaining<=0){
   guard.tries=Math.min(4,guard.tries+1);guard.age=0;guard.charge=0;flash=.32
   $('tip').textContent='Intenta otra vez. Mantén presionado el botón azul.'
   speak('Tranquila, mami. Tus corazones siguen ahí.')
  }
 }
 function fire(){
  if(isPaused())return
  if(finish){if(!$('fire').disabled)complete();return}
  if(transition||cool>0||guard||shots.length)return
  if(dialogue){advanceDialogue();return}
  if(Math.abs(marker-targetX)<=ring){
   const perfect=Math.abs(marker-targetX)<6
   cool=.54;misses=0;combo++
   for(const from of [x,hero])shots.push({from,t:0})
   burst(marker,ringY,perfect?24:9)
   $('tip').textContent=perfect?'¡Al centro! 💗':combo>1?'¡Dos seguidos!':'¡Eso! Los dos lanzamos juntos.'
  }else{
   cool=.37;misses++;flash=.23;combo=0
   $('tip').textContent=misses>=3?'Hice el aro más grande. ¡Tú puedes!':'Espera a que se ilumine el aro.'
  }
 }
 function advanceDialogue(){
  if(dialogue===1){
   dialogue=2
   speak('Podrás separarnos unos kilómetros, pero jamás nuestros corazones.','Tu esposito','boy')
   $('fire').textContent='¡Vamos juntos!'
  }else{
   dialogue=0;phase=1.57;remember()
   $('fire').textContent='♥  Lanzar corazón'
   $('tip').textContent='Cada corazón nos acerca. ¡Apunta al aro!'
   speak('¡Vamos, mami! Papá te está esperando.')
   $('points').hidden=false
  }
 }
 function control(id,down,up){
  const b=$(id)
  on(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('down');down()})
  const release=()=>{b.classList.remove('down');if(up)up()}
  on(b,'lostpointercapture',release);on(b,'pointercancel',release)
  on(b,'click',e=>{if(e.detail===0){down();if(up)setTimeout(up,guard?950:170)}})
 }
 function pressFire(){holding=true;fire()}
 function releaseFire(){holding=false}
 if(boss){
  $('controls').style.justifyContent='center'
  $('fire').style.cssText='margin:0;min-width:80%'
  $('tip').innerHTML='¡Las Vacaciones quieren congelarnos!<br>Lanza cuando el corazón entre en el aro.'
  control('fire',pressFire,releaseFire)
  on(canvas,'pointerdown',e=>{if(!dialogue&&!finish){canvas.setPointerCapture(e.pointerId);pressFire()}})
  on(canvas,'lostpointercapture',releaseFire);on(canvas,'pointercancel',releaseFire)
  if(saved&&Number.isInteger(saved.count)&&saved.count>=0&&saved.count<(saved.minion?2:4)){
   count=saved.count;minion=saved.minion;score()
   if(!minion){
    $('levelName').textContent='04 · Jefe final';$('objective').textContent='La Distancia'
    $('tip').textContent='Lanza cuando el corazón entre en el aro.'
    if(saved.shield)shieldStart()
    else if(count===3)$('fire').textContent='♥ Amor infinito'
   }
  }
 }else{
  $('tip').textContent='Junta 8 corazones. Toca Saltar dos veces para subir más.'
  control('left',()=>left=true,()=>left=false)
  control('right',()=>right=true,()=>right=false)
  control('jump',jump)
  on(canvas,'pointerdown',jump)
 }
 on(window,'keydown',e=>{
  if(isPaused()||e.target.closest?.('dialog'))return
  if(['Space','ArrowUp','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW'].includes(e.code))e.preventDefault()
  if(e.code==='ArrowLeft'||e.code==='KeyA')left=true
  if(e.code==='ArrowRight'||e.code==='KeyD')right=true
  if(!e.repeat&&['Space','ArrowUp','KeyW'].includes(e.code))boss?pressFire():jump()
 })
 on(window,'keyup',e=>{
  if(['Space','ArrowUp','KeyW'].includes(e.code))releaseFire()
  if(e.code==='ArrowLeft'||e.code==='KeyA')left=false
  if(e.code==='ArrowRight'||e.code==='KeyD')right=false
 })
 on(window,'blur',()=>{left=right=holding=false})
 function playStep(dt){
  grace=Math.max(0,grace-dt)
  for(const p of pads){
   const prevX=p.x
   p.x=p.baseX+p.dx*Math.sin(time*1.55)
   p.y=p.baseY+p.dy*Math.sin(time*1.72)
   if(riding===p){x+=p.x-prevX;alt=p.y}
  }
  const move=Number(right)-Number(left)
  if(move){dir=move;step+=dt*15}
  const desired=move*100
  velocity+=clamp(desired-velocity,-dt*950,dt*950)
  x=clamp(x+velocity*dt,10,worldWidth-10)
  catX+=(clamp(x-dir*21,9,worldWidth-9)-catX)*Math.min(1,dt*6)
  if(!reduced&&!simpleBackground&&move&&alt===0&&time-lastPrint>.14){
   lastPrint=time;tracks.push({x,catX,t:time})
  }
  tracks=tracks.filter(p=>time-p.t<4)
  // Franja libre para girar o aterrizar sin arrastrar la vista con cada paso.
  const maxCam=Math.max(0,worldWidth-W)
  if(cameraWidth!==W){
   cam=clamp(x-W*.42,0,maxCam)
   cameraWidth=W
  }else if(move||Math.abs(velocity)>1){
   const target=clamp(cam,x-W*.49,x-W*.32)
   cam=clamp(cam+clamp(target-cam,-105*dt,105*dt),0,maxCam)
  }
  if(queue>0&&(coyote>0||airJump)){
   const second=coyote<=0
   // Un segundo toque rápido también da altura. Evita saltos detrás del diálogo.
   const impulse=second?clamp(vy+110,195,266):207
   vy=Math.min(impulse,Math.sqrt(720*Math.max(0,162-alt)))
   airJump=!second;riding=null;queue=0;coyote=0
   if(second)burst(x-cam,ground-alt,9)
  }
  queue-=dt;coyote-=dt
  const old=alt
  vy-=360*dt;alt+=vy*dt
  let support=0
  riding=null
  for(const p of pads){
   if(Math.abs(x-p.x)<p.w/2+4&&old>=p.y-.7&&alt<=p.y&&vy<=0&&p.y>support){
    support=p.y;riding=p
   }
  }
  if(alt<=support&&vy<=0){alt=support;vy=0;coyote=.11;airJump=false}
  const canBoost=airJump&&coyote<=0
  if(canBoost!==$('jump').classList.contains('air')){
   $('jump').classList.toggle('air',canBoost)
   $('jump').textContent=canBoost?'↑ Doble':'↑ Saltar'
  }
  for(const ball of snowballs){
   if(ball.broken)continue
   ball.x=ball.base+ball.span*Math.sin(time*ball.speed)
   if(grace||Math.abs(x-ball.x)>13||alt>16)continue
   ball.broken=true;burst(ball.x-cam,ground-8)
   if(old>13&&vy<0){
    vy=180;riding=null;airJump=true;coyote=0;hint('¡Buen rebote! Todavía puedes saltar.')
   }else{
    velocity=-dir*148;vy=96;grace=1.1;riding=null
    hint('¡Cuidado con la nieve! Salta sobre las bolas.')
    speak('¡Te cubrí! No perdiste ningún corazón.')
   }
  }
  for(const p of pads){
   if(p.taken||Math.abs(x-p.x)>(riding===p?18:14)||Math.abs(alt-p.y-4)>17)continue
   p.taken=true;count++;score();burst(p.x-cam,ground-p.y-17);ding()
   speak(['Ese corazón te lo mandó tu esposito.','¡Salta las bolas de nieve!','Para llegar arriba, vuelve a saltar en el aire.','¡Ya tenemos la mitad, mami!','¡Mira cómo se mueve esa plataforma!','¡Dos más y llegamos!','¡Ya solo falta uno!','¡Hora de ver un recuerdito!'][count-1])
   if(count===pads.length){finish=time;checkpointWon(1);$('tip').textContent='¡Lo lograste, mi amor!'}
   else remember()
  }
  if(!finish&&time>hintUntil){
   const missing=pads.filter(p=>!p.taken)
   const behind=missing.some(p=>p.x<x-16)
   const high=missing.some(p=>Math.abs(p.x-x)<65&&p.y-alt>66)
   const text=high?'Toca Doble en el aire para subir más.':behind?'◀ Te quedó un corazón atrás.':count>=2?'Salta sobre las bolas de nieve.':'Junta 8 corazones. Toca Saltar dos veces para subir más.'
   if($('tip').textContent!==text)$('tip').textContent=text
  }
 }
 function bossStep(dt){
  cool-=dt;flash-=dt
  if(finish){
   let t=reduced?1:clamp((time-finish-.15)/1.45,0,1)
   x=runFrom+(W/2-6-runFrom)*(.5-.5*Math.cos(Math.PI*t));hero=W-x
   if(t===1&&$('points').style.display!=='none'){
    $('points').style.display='none'
    $('points').hidden=true;$('levelName').textContent='¡Lo logramos!';$('objective').textContent='Por fin, juntos'
    $('tip').textContent='Tengo algo para ti, mi amor…'
    speak('¡Yo también quiero un abracito!')
    $('fire').disabled=false;$('fire').textContent='♥  Abrir la carta'
    checkpointWon(7)
    track('tema');ding()
    burst(W/2,ground-42,40)
   }
   return
  }
  if(transition){
   if(time-transition<1.8)return
   transition=0;minion=false;count=0;phase=1.57;score();dialogue=1
   $('levelName').textContent='04 · Jefe final'
   $('objective').textContent='La Distancia'
   $('tip').textContent='Un viento helado los separa…'
   $('points').hidden=true
   speak('¡Mientras haya vacaciones, no estarán juntos!','La Distancia','storm')
   $('fire').textContent='Responder'
  }
  if(!minion){x+=((.12+count*.06)*W-x)*Math.min(1,dt*5);hero=W-x}
  if(dialogue)return
  if(guard){shieldStep(dt);return}
  const help=Math.min(4,Math.floor(misses/2))
  ring=(minion?21-count*3:17-count)+help*3
  const focus=Math.abs(marker-targetX)<ring+5?0.77:1
  phase+=dt*focus*((minion?1.7+count*.28:2+count*.15)-help*.18)
  aim+=dt*focus*(1.05+count*.18)
  const offset=minion?(count?27:0):[-27,26,-17,0][count]
  const drift=minion?0:Math.sin(aim)*(count===3?33:10)
  targetX=W/2+offset+drift
  marker=W/2+Math.sin(phase)*69
  ready=cool<=0&&Math.abs(marker-targetX)<=ring
  $('fire').classList.toggle('ready',ready)
  const finalShot=!minion&&count===3
  if(finalShot){
   const reach=Math.min(1,(shots[0]?.t||0)*3)
   x=(.30+.20*reach)*W-13*reach
   hero=W-x
   if(shots.length)$('tip').textContent='¡De la mano, mi amor! ♥'
  }
  shots.forEach(s=>s.t+=dt*(finalShot&&!reduced?1.05:2.4))
  if(shots.length&&shots[0].t>=1){
   shots=[];count++;score();burst(W/2,cloudY,23);ding()
   if(!minion)speak(['¡Un pasito más cerca!','¡Ya casi se ven de cerquita!','¡Uno más y se abrazan!','¡Lo logramos, mami!'][count-1])
   if(minion&&count===2){
    transition=time;combo=0
    $('fire').textContent='¡Adiós, maletita!'
    speak('¡Pero ahí viene La Distancia!')
    $('tip').textContent='¡Mandamos de vacaciones a Las Vacaciones!'
   }else if(!minion&&count===4){
    finish=time;runFrom=x;$('fire').disabled=true;$('fire').textContent='¡A correr!';$('tip').textContent='¡Ni La Distancia pudo con nosotros!';burst(W/2,cloudY,42)
   }else{
    if(!minion&&count%2===1)shieldStart()
    else $('tip').textContent='¡El aro cambió de lugar! Lanza cuando brille.'
    remember()
   }
  }
 }
 const landscape=document.createElement('canvas')
 let backgroundKey=''
 function scenery(){
  const key=[W,H,ground,simpleBackground,school.naturalWidth].join('-')
  if(!boss&&backgroundKey===key){
   ctx.drawImage(landscape,0,0,W,H)
  }else{
   drawLandscape()
   if(!boss){
    landscape.width=canvas.width;landscape.height=canvas.height
    landscape.getContext('2d').drawImage(canvas,0,0)
    backgroundKey=key
   }
  }
  tracks.forEach((p,i)=>{
   ctx.globalAlpha=Math.max(0,1-(time-p.t)/4)
   rect(p.x-cam-2,ground+1+i%2*2,4,1.5,'#907dbd')
   const paw=p.catX-cam
   rect(paw,ground+3,2,1.5,'#9c88bc')
   rect(paw-1,ground+1,1,1,'#9c88bc');rect(paw+2,ground+1,1,1,'#9c88bc')
  })
  ctx.globalAlpha=1
 }
 function drawLandscape(){
  rect(0,0,W,H,'#110f42')
  const bgH=Math.min(H,ground+5),bgW=Math.max(W,bgH*3)
  const backdrop=boss?town:school
  // El paisaje y el suelo se quedan anclados a la pantalla, incluso al retroceder.
  if(!boss&&simpleBackground){
   const dusk=ctx.createLinearGradient(0,0,0,ground)
   dusk.addColorStop(0,'#100d32');dusk.addColorStop(1,'#514577')
   rect(0,0,W,ground,dusk)
  }else if(backdrop.naturalWidth){
   ctx.drawImage(backdrop,Math.round((W-bgW)/2),0,bgW,bgH)
   if(!boss)rect(0,0,W,ground,'#17133780')
  }
  const grad=ctx.createLinearGradient(0,0,0,H*.53)
  grad.addColorStop(0,'#100d36ed');grad.addColorStop(.59,'#130e4399');grad.addColorStop(1,'#0d092400')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
  if(boss&&!finish){
   rect(0,0,W,ground,minion?'#18134066':'#12063895')
   if(!minion&&!reduced){
    for(let i=0;i<30;i++){
     const px=(W+i*73-time*32%W)%W,py=(i*59+time*111)%ground
     rect(px,py,1,5,'#b7b0ff6b')
    }
   }
  }
  rect(0,ground,W,H-ground,'#62569c')
  rect(0,ground,W,6,'#ffeefe')
  rect(0,ground+6,W,5,'#b3b5f4')
  if(!boss)return
  for(let i=0;i<90;i++){
   let px=(i*47)%worldWidth
   rect(px,ground+8+i%14,6+i%10,2,i%2?'#8186d3':'#aba7f1')
  }
 }
 function platformDraw(){
  for(const p of pads){
   if(Math.abs(p.x-cam-W/2)>W/2+40)continue
   const {x:cx,y,w}=p
   const px=Math.round(cx-w/2-cam),py=ground-y
   if(p.dx||p.dy){
    for(let j=-1;j<=1;j+=.2)rect(p.baseX+p.dx*j-cam,p.dy?ground-p.baseY+p.dy*j+12:py+12,1.5,1.5,'#ffeea0')
   }
   rect(px,py,w,9,'#25173f');rect(px+1,py+1,w-2,5,p.dx||p.dy?'#b95386':'#7b699b')
   rect(px-1,py-1,w+2,4,'#fff5ff');rect(px+1,py+2,w-2,2,p.dx||p.dy?'#ffbc70':'#ababff')
   for(let i=3;i<w-2;i+=7)rect(px+i,py+6,2,2,p.taken?'#8ffbde':i%2?'#ffbe55':'#ff96a6')
   if(p.taken)continue
   const hx=cx-cam,hy=ground-y-17
   const glow=ctx.createRadialGradient(hx,hy,3,hx,hy,15)
   glow.addColorStop(0,'#fffabe');glow.addColorStop(1,'#ffba5b00')
   rect(hx-15,hy-15,30,30,glow);sprite('heart',hx,hy+8)
   rect(hx-11,hy-5,1,4,'#fff');rect(hx-12.5,hy-3.5,4,1,'#fff')
  }
  for(const b of snowballs){
   if(b.broken)continue
   const sx=b.x-cam,sy=ground-9
   if(sx<-12||sx>W+12)continue
   rect(sx-6,ground-2,12,2,'#9883ba')
   ctx.save();ctx.translate(Math.round(sx),sy)
   for(let r=-8;r<=8;r++){
    const u=Math.round(Math.sqrt(72-r*r))
    rect(-u,r,u*2,1,'#262054')
    if(Math.abs(r)<7)rect(1.5-u,r,2*u-3,1,r>3?'#8bbde7':'#ebfaff')
   }
   rect(-4,-2,4,2,'#bdd5fe');rect(1,2,2,2,'#9db9e9')
   ctx.restore()
   for(let i=0;i<3;i++)rect(sx-3+i*2,sy-14+i,7-4*(i===2),1,'#ed4271')
  }
  sprite('cat',catX-cam,ground,1,dir<0)
  if(grace>0)ctx.globalAlpha=.78
  sprite('girl',x-cam,ground-alt,1,dir<0,vy?1:(left||right)?Math.sign(Math.sin(step)):0)
  ctx.globalAlpha=1
  const offLeft=pads.some(p=>!p.taken&&p.x<cam)
  const offRight=pads.some(p=>!p.taken&&p.x>cam+W)&&!pads.some(p=>!p.taken&&p.x>=cam&&p.x<=cam+W)
  if(offLeft||offRight){
   const px=offLeft?12:W-12
   rect(px-10,ground-109,20,16,'#171035da')
   sprite('heart',px,ground-96,.85)
   for(let i=-3;i<=3;i++)rect(px+(offLeft?-1:1)*(9-Math.abs(i)),ground-101+i,1,1,'#fff4ca')
  }
 }
 function drawShield(){
  const mid=W/2,sy=ringY+6
  const t=guard.age/((count===1?3.1:2.5)+guard.tries*.9)
  const boltY=cloudY+15+Math.min(1,t)*(sy-cloudY-27)
  ctx.beginPath();ctx.moveTo(mid,cloudY+9)
  for(let j=1;j<=8;j++)ctx.lineTo(mid+(j===8?0:Math.sin(j*21+Math.floor(time*10))*(j%2?6:4)),cloudY+9+(boltY-cloudY-9)*j/8)
  ctx.strokeStyle='#60b3fc';ctx.lineWidth=4;ctx.stroke()
  ctx.strokeStyle='#e2ffff';ctx.lineWidth=1.5;ctx.stroke()
  rect(mid-3,boltY-2,6,6,'#edffff')
  const charged=guard.charge
  ctx.beginPath();ctx.moveTo(mid-20,sy-16);ctx.lineTo(mid,sy-23);ctx.lineTo(mid+20,sy-16)
  ctx.quadraticCurveTo(mid+20,sy+7,mid,sy+16)
  ctx.quadraticCurveTo(mid-20,sy+7,mid-20,sy-16)
  ctx.closePath();ctx.fillStyle='#14245b';ctx.fill()
  ctx.save();ctx.clip();rect(mid-20,sy+16-charged*40,40,charged*40,'#3bbce4');ctx.restore()
  ctx.strokeStyle=flash>0?'#ff98b8':'#abffff';ctx.lineWidth=2;ctx.stroke()
  sprite('heart',mid,sy+4)
  rect(mid-48,sy+20,96,7,'#181337');rect(mid-46,sy+22,92*charged,3,'#7effff')
 }
 function bossDraw(){
  if(!finish){
   const scale=minion?2.5:3.5-.5*count
   const enemyX=W/2+Math.sin(time*2)*5+(transition?(time-transition)*W:0)
   const enemyY=cloudY+6*scale+Math.sin(time*4)*3
   sprite(minion?'suitcase':'storm',enemyX,enemyY,scale)
   if(!minion){
   for(const side of [-1,1]){
     const sx=enemyX+side*scale*5
     for(let i=0;i<9;i++)rect(sx-i%5,enemyY-4+i,4,1,i%2?'#ffec7d':'#ffbf40')
    }
   }
   if(guard)drawShield()
   else if(!dialogue&&!transition){
    rect(W/2-77,ringY-4,154,8,'#170d34');rect(W/2-75,ringY-2,150,4,'#a286ca')
    for(let i=-6;i<=6;i++)rect(W/2+i*11,ringY-1,1,2,'#e2bdff')
    ctx.beginPath();ctx.arc(targetX,ringY,ring,0,7)
    ctx.fillStyle=ready?'#ffe79acd':'#ffcb6255';ctx.fill()
    ctx.strokeStyle=flash>0?'#ff7d96':ready?'#fffbce':'#ffcb4a';ctx.lineWidth=ready?3:2;ctx.stroke()
    if(ready)for(const dx of [-1,1]){
     rect(targetX+dx*(ring+5)-2,ringY,5,1,'#fff')
     rect(targetX+dx*(ring+5),ringY-2,1,5,'#fff')
    }
    sprite('heart',marker,ringY+10,2)
    if(!minion&&count===3&&shots.length){
     const t=shots[0].t
     sprite('heart',W/2,ground-20-(ground-20-cloudY)*t,2+Math.min(1,t*2)*3)
    }else for(const s of shots)sprite('heart',s.from+(W/2-s.from)*s.t,ground-20-(ground-20-cloudY)*s.t)
   }
  }
  const reunited=finish&&(reduced||time-finish>1.59)
  const walk=finish&&!reunited?Math.sign(Math.sin(time*13)):0
  const frost=finish?Math.max(0,1-(time-finish)*1.8):minion?1:.75-count*.15
  if(frost>0&&!reduced){
   for(const c of [x,hero])for(let i=-3;i<=3;i++){
    const height=(9+Math.abs(i)*3+(i%2)*4)*frost
    rect(c+i*4-2,ground-height,4,height,'#66ccffba')
    rect(c+i*4-1,ground-height,2,2,'#deffff')
   }
  }
  sprite('girl',x,ground,1,false,walk);sprite('boy',hero,ground,1,true,walk)
  sprite('cat',Math.max(10,x-22),ground-1,1)
  if(!finish&&hero-x<=28){
   rect(x+6,ground-14,8,4,palette.w);rect(hero-14,ground-14,8,4,palette.h)
   rect(W/2-3,ground-14,6,4,palette.s)
  }
  if(reunited){
   rect(x+1,ground-17,12,4,palette.w);rect(hero-2,ground-17,4,4,palette.s)
   rect(hero-13,ground-13,13,4,palette.h);rect(x-3,ground-13,4,4,palette.s)
   if(!reduced)for(let i=0;i<7;i++){
    const t=(time-finish-1.59+i*.31)%2.2
    ctx.globalAlpha=1-t/2.2
    sprite('heart',W/2+(i%2?-1:1)*(17+t*15)+3*Math.sin(t*4+i),ground-23-t*49,.8)
   }
   ctx.globalAlpha=1
   sprite('heart',W/2,ground-45+Math.sin(time*4)*2,2)
   sprite('note',W/2,ground-9)
  }
 }
 function loop(ts){
  const dt=Math.min(.033,(ts-previous)/1000);previous=ts
  if(!isPaused()&&!document.hidden){
   resize();time+=dt
   if(boss)bossStep(dt);else if(!finish)playStep(dt)
   scenery();if(boss)bossDraw();else platformDraw()
   particles=particles.filter(p=>p.life>0)
   for(const p of particles){p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=dt*125;p.life-=dt;rect(p.x,p.y,2,2,p.color)}
   if(finish&&!boss&&time-finish>1.2){complete();return}
  }else left=right=holding=false
  frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
 return ()=>{cancelAnimationFrame(frame);events.abort()}
}
