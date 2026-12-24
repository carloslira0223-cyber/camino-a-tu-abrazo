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
 let W=200,H=320,ground=290,x=29,alt=0,vy=0,dir=1,catX=9,cam=0,time=0,previous=0,frame,count=0,finish=0,cool=0,misses=0,flash=0,started=false
 let coyote=.1,queue=0,step=0,hero=0,cloudY=0,ringY=0,marker=0,ring=17,lastWidth=0
 let left=false,right=false,particles=[],shots=[]
 let dialogue=0,lastPrint=-1,tracks=[],runFrom=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const pads=[[83,25,47],[167,57,48],[266,30,50],[363,59,54],[451,28,56]]
 const hearts=pads.map(([x,y])=>({x,y:y+17,taken:false}))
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
  for(let i=0;i<n;i++)particles.push({x,y,dx:(Math.random()-.5)*90,dy:-Math.random()*90,life:Math.random()*.45+.35,color:['#fff7b2','#ffa1ae','#ff3974','#fff'][i%4]})
 }
 function resize(){
  const width=canvas.clientWidth,height=canvas.clientHeight
  W=Math.max(200,Math.round(width/height*320))
  H=Math.max(320,Math.round(W*height/width))
  if(canvas.width!==W*2||canvas.height!==H*2){canvas.width=W*2;canvas.height=H*2;ctx.scale(2,2);ctx.imageSmoothingEnabled=false}
  ground=H-(width>height?62:30)
  ringY=ground-69;cloudY=ringY-52
  if(boss&&lastWidth!==W){x=W*.2;hero=W*.8}
  lastWidth=W
 }
 resize()
 let minion=boss,transition=0,phase=0
 function score(){$('points').textContent='♥  '+count+' / '+(boss?(minion?2:4):5)}
 score()
 function jump(){if(!finish&&!isPaused())queue=.16}
 function fire(){
  if(finish||transition||cool>0||isPaused())return
  if(dialogue){advanceDialogue();return}
  if(Math.abs(marker-W/2)<=ring+3){
   cool=.53;misses=0
   for(const from of [x,hero])shots.push({from,t:0})
   $('tip').textContent='¡Eso! Los dos lanzamos juntos.'
  }else{
   cool=.24;misses++;flash=.2
   $('tip').textContent='Espera a que el corazón entre en el aro dorado.'
  }
 }
 function advanceDialogue(){
  if(dialogue===1){
   dialogue=2
   speak('Podrás separarnos unos kilómetros, pero jamás nuestros corazones.','Tu esposito','boy')
   $('fire').textContent='¡Vamos juntos!'
  }else{
   dialogue=0;phase=1.57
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
  on(b,'click',e=>{if(e.detail===0){down();if(up)setTimeout(up,170)}})
 }
 if(boss){
  $('controls').style.justifyContent='center'
  $('fire').style.cssText='margin:0;min-width:80%'
  $('tip').innerHTML='¡La Distancia mandó a su secuaz!<br>Lanza cuando el corazón entre en el aro.'
  control('fire',fire);on(canvas,'pointerdown',fire)
 }else{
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
  if(!e.repeat&&['Space','ArrowUp','KeyW'].includes(e.code))boss?fire():jump()
 })
 on(window,'keyup',e=>{
  if(e.code==='ArrowLeft'||e.code==='KeyA')left=false
  if(e.code==='ArrowRight'||e.code==='KeyD')right=false
 })
 on(window,'blur',()=>{left=right=false})
 function playStep(dt){
  const move=Number(right)-Number(left)
  if(move){dir=move;started=true;step+=dt*14}
  x=clamp(x+move*dt*86,10,495)
  const target=clamp(x-dir*21,7,491)
  catX+=(target-catX)*Math.min(1,dt*6)
  if(move&&alt===0&&time-lastPrint>.14){
   lastPrint=time;tracks.push({x,catX,t:time})
  }
  tracks=tracks.filter(p=>time-p.t<4)
  cam=clamp(x-W*.4,0,Math.max(0,505-W))
  if(queue>0&&coyote>0){vy=202;queue=0;coyote=0}
  queue-=dt;coyote-=dt
  const old=alt
  vy-=360*dt;alt+=vy*dt
  let support=0
  for(const [cx,y,w] of pads)if(Math.abs(x-cx)<w/2+4&&old>=y&&alt<=y)support=Math.max(support,y)
  if(alt<=support&&vy<=0){alt=support;vy=0;coyote=.11}
  for(const heart of hearts){
   if(!heart.taken&&Math.abs(x-heart.x)<13&&Math.abs(alt+13-heart.y)<19){
    heart.taken=true;count++;score();burst(x-cam,ground-heart.y);ding()
    speak(['Ese corazón te lo mandó tu esposito.','¡Vamos por el tercero, mami!','¿Viste mis huellitas en la nieve?','¡Te falta solo uno!','¡Hora de ver un recuerdito!'][count-1])
    if(count===5){finish=time;$('tip').textContent='¡Lo lograste, mi amor!'}
   }
  }
  if(!finish){
   const missed=hearts.filter(h=>!h.taken&&h.x<x-15)
   const hint=missed.length?'◀ Te quedó un corazón atrás.':started?'Salta hacia los corazones. ¡Tú puedes!':'Muévete y salta para juntar los 5 corazones.'
   if($('tip').textContent!==hint)$('tip').textContent=hint
  }
 }
 function bossStep(dt){
  cool-=dt;flash-=dt
  if(finish){
   let t=clamp((time-finish-.15)/1.45,0,1)
   x=runFrom+(W/2-6-runFrom)*(.5-.5*Math.cos(Math.PI*t));hero=W-x
   if(t===1&&$('points').style.display!=='none'){
    $('points').style.display='none'
    $('points').hidden=true;$('levelName').textContent='¡Lo logramos!';$('objective').textContent='Por fin, juntos'
    $('tip').textContent='Tengo algo para ti, mi amor…'
    speak('¡Yo también quiero un abracito!')
    $('fire').textContent='♥  Juntitos'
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
   speak('No podrán estar juntos para siempre.','La Distancia','storm')
   $('fire').textContent='Responder'
  }
  if(!minion){x+=((.12+count*.06)*W-x)*Math.min(1,dt*5);hero=W-x}
  if(dialogue)return
  ring=Math.min(31,(minion?22:17)+misses*3)
  phase+=dt*(minion?1.72:2.1)
  marker=W/2+Math.sin(phase)*69
  shots.forEach(s=>s.t+=dt*2.4)
  if(shots.length&&shots[0].t>=1){
   shots=[];count++;score();burst(W/2,cloudY,23);ding()
   if(!minion)speak(['¡Un pasito más cerca!','¡Ya casi se ven de cerquita!','¡Uno más y se abrazan!','¡Lo logramos, mami!'][count-1])
   if(minion&&count===2){
    transition=time
    $('fire').textContent='¡Adiós, maletita!'
    speak('¡Pero ahí viene La Distancia!')
    $('tip').textContent='¡Mandamos de vacaciones a Las Vacaciones!'
   }else if(!minion&&count===4){
    finish=time;runFrom=x;$('fire').textContent='¡A correr!';$('tip').textContent='¡Ni La Distancia pudo con nosotros!';burst(W/2,cloudY,42)
   }
  }
 }
 function scenery(){
  rect(0,0,W,H,'#110f42')
  const bgH=Math.min(H,ground+5),bgW=bgH*3
  const backdrop=boss?town:school
  if(backdrop.naturalWidth)ctx.drawImage(backdrop,Math.round((W-bgW)/2+(boss?0:120-cam*.75)),0,bgW,bgH)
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
  for(let i=0;i<90;i++){
   let px=(i*47-Math.floor(cam)+520)%520
   rect(px,ground+8+i%14,6+i%10,2,i%2?'#8186d3':'#aba7f1')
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
 function platformDraw(){
  for(const [cx,y,w] of pads){
   let px=Math.round(cx-w/2-cam),py=ground-y
   rect(px,py,w,9,'#25173f');rect(px+1,py+1,w-2,5,'#a06b90')
   rect(px-1,py-1,w+2,4,'#fff5ff');rect(px+1,py+2,w-2,2,'#ababff')
   for(let i=3;i<w-2;i+=7)rect(px+i,py+6,2,2,i%2?'#ffbe55':'#ff96a6')
  }
  for(const h of hearts)if(!h.taken){
   let px=h.x-cam,py=ground-h.y+Math.sin(time*3+h.x)*2
   const glow=ctx.createRadialGradient(px,py,3,px,py,15)
   glow.addColorStop(0,'#fffabe');glow.addColorStop(1,'#ffba5b00')
   rect(px-15,py-15,30,30,glow);sprite('heart',px,py+8)
   rect(px-11,py-5,1,4,'#fff');rect(px-12.5,py-3.5,4,1,'#fff')
  }
  sprite('cat',catX-cam,ground-Math.abs(Math.sin(time*6))*2,1,dir<0)
  sprite('girl',x-cam,ground-alt-(vy===0&&!left&&!right?Math.sin(time*3)*.65:0),1,dir<0,vy?1:(left||right)?Math.sign(Math.sin(step)):0)
  const hiddenHeart=hearts.find(h=>!h.taken&&(h.x<cam||h.x>cam+W))
  if(hiddenHeart&&!hearts.some(h=>!h.taken&&h.x>=cam&&h.x<=cam+W)){
   let r=hiddenHeart.x>cam+W
   sprite('heart',r?W-10:10,ground-81)
  }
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
   if(!dialogue&&!transition){
   rect(W/2-77,ringY-4,154,8,'#170d34');rect(W/2-75,ringY-2,150,4,'#a286ca')
   ctx.beginPath();ctx.arc(W/2,ringY,ring,0,7)
   ctx.fillStyle='#ffcb6266';ctx.fill();ctx.strokeStyle=flash>0?'#ff7d96':'#ffde72';ctx.lineWidth=2;ctx.stroke()
   sprite('heart',marker,ringY+10,2)
   for(const s of shots)sprite('heart',s.from+(W/2-s.from)*s.t,ground-20-(ground-20-cloudY)*s.t)
   }
  }
  const reunited=finish&&time-finish>1.59
  const walk=finish&&!reunited?Math.sign(Math.sin(time*13)):0
  sprite('girl',x,ground,1,false,walk);sprite('boy',hero,ground,1,true,walk)
  sprite('cat',Math.max(10,x-22),ground-1,1)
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
   if(finish&&time-finish>(boss?4:.9)){done();return}
  }else left=right=false
  frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
 return ()=>{cancelAnimationFrame(frame);events.abort()}
}
