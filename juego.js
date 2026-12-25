'use strict'
const $=id=>document.getElementById(id)
const view=$('view'),home=$('home'),modal=$('modal'),shell=$('shell'),music=$('music'),sound=$('sound')
const key=location.hash.slice(1)
addEventListener('hashchange',()=>location.reload())
let data,stopGame=()=>{},paused=false,soundOn=false,autoplay=true,timers=[],progress=0
const storage='abrazo-v1'
let simpleBackground=matchMedia('(prefers-reduced-motion: reduce)').matches
let haptics=false
try{
 const choice=localStorage.getItem('abrazo-fondo')
 if(choice!==null)simpleBackground=choice==='simple'
 haptics=localStorage.getItem('abrazo-vibrar')==='si'
}catch{}
function pulse(){if(haptics&&navigator.vibrate&&!document.hidden)navigator.vibrate(16)}
const fontSize=$('fontSize')
function setReadingSize(large){
 shell.classList.toggle('largeText',large)
 fontSize.textContent=large?'A−':'A+'
 fontSize.setAttribute('aria-label',large?'Reducir letra':'Agrandar letra')
 try{localStorage.setItem('abrazo-letra',large?'grande':'normal')}catch{}
}
let largeText=false
try{largeText=localStorage.getItem('abrazo-letra')==='grande'}catch{}
setReadingSize(largeText)
fontSize.onclick=()=>{largeText=!largeText;setReadingSize(largeText)}
try{ progress=Math.min(8,Math.max(0,Number(localStorage.getItem(storage))||0)) }catch{}
let treasure=progress===8
try{treasure=treasure||localStorage.getItem('abrazo-cofre')==='yes'}catch{}
function unlockChest(){treasure=true;try{localStorage.setItem('abrazo-cofre','yes')}catch{}}
if(treasure)unlockChest()
function save(n){progress=n;try{localStorage.setItem(storage,n)}catch{}}
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function render(html,mode=''){
 stopGame();stopGame=()=>{}
 timers.forEach(clearTimeout);timers=[]
 shell.className=mode;home.hidden=mode==='cover'
 fontSize.hidden=!/cinema|reading|keepsake|skyline/.test(mode)
 shell.classList.toggle('largeText',largeText)
 if(mode==='cover'||mode==='cinema'||mode==='skyline'||mode==='gifts')track('tema')
 view.innerHTML=html;view.scrollTop=0
}
function page(html,mode=''){render('<div class="screen">'+html+'</div>',mode)}
function action(text,id='next',cls='primary'){return '<button class="'+cls+'" id="'+id+'">'+text+'</button>'}
function tag(text){return '<div class="tag">'+text+'</div>'}
function next(fn){$('next').onclick=fn}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function soundIcon(){
 sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2z"/><path fill="none" stroke="currentColor" stroke-width="2" d="'+(soundOn?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
 sound.setAttribute('aria-label',soundOn?'Silenciar música':'Activar música')
}
let tune='tema',playId=0,fxContext,heartSound
function track(id){
 if(id===tune)return
 tune=id;music.src=id+'.mp3'
 if(soundOn)play()
}
function enableFx(){
 try{
  if(!fxContext){
   fxContext=new (window.AudioContext||window.webkitAudioContext)()
   fetch('corazon.mp3').then(r=>r.arrayBuffer()).then(b=>fxContext.decodeAudioData(b)).then(b=>heartSound=b).catch(()=>{})
  }
  if(fxContext.state==='suspended')fxContext.resume().catch(()=>{})
 }catch{}
}
function ding(){
 pulse()
 if(!soundOn||!heartSound||document.hidden)return
 const src=fxContext.createBufferSource(),volume=fxContext.createGain()
 volume.gain.value=.42;src.buffer=heartSound;src.connect(volume);volume.connect(fxContext.destination);src.start()
}
function play(){
 enableFx()
 const attempt=++playId
 soundOn=true;soundIcon()
 music.volume=({tema:.32,patio:.55,escuela:.4,parque:.55,batalla:.32})[tune]
 music.play().catch(()=>{if(attempt===playId&&!document.hidden){soundOn=false;soundIcon()}})
}
sound.onclick=()=>{autoplay=false;if(soundOn){playId++;music.pause();soundOn=false;soundIcon()}else play()}
soundIcon()
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(soundOn)play()})
$('snow').innerHTML=Array.from({length:43},()=>'<i style="left:'+Math.random()*112+'%;width:'+ (Math.random()<.5?2:3)+'px;aspect-ratio:1;--speed:'+(7+Math.random()*13)+'s;--delay:-'+Math.random()*20+'s"></i>').join('')
function popup(html){paused=true;modal.innerHTML=html;modal.showModal()}
modal.onclose=()=>{paused=false}
home.onclick=()=>{
 const options=($('jump')?'<label><input id="plain" type="checkbox">Fondo liso en la carrera</label>':'')+
 (navigator.vibrate?'<label><input id="buzz" type="checkbox">Vibración suave</label>':'')
 popup('<h3>Pausa</h3>'+action('Seguir jugando','resume')+options+(treasure?action('Mis cupones ∞','vault','secondary'):'')+action('Volver a la portada','exit','secondary'))
 if($('plain')){
  $('plain').checked=simpleBackground
  $('plain').onchange=e=>{
   simpleBackground=e.target.checked
   try{localStorage.setItem('abrazo-fondo',simpleBackground?'simple':'escuela')}catch{}
  }
 }
 if($('buzz')){
  $('buzz').checked=haptics
  $('buzz').onchange=e=>{
   haptics=e.target.checked
   try{localStorage.setItem('abrazo-vibrar',haptics?'si':'no')}catch{}
   pulse()
  }
 }
 if($('vault'))$('vault').onclick=()=>{modal.close();chest(cover)}
 $('resume').onclick=()=>modal.close()
 $('exit').onclick=()=>{modal.close();cover()}
}
function zoom(i){
 const pic=data.photos[i]
 popup('<img src="'+pic.src+'" alt="'+pic.title+'">'+action('Cerrar','closePic'))
 $('closePic').onclick=()=>modal.close()
}
async function unlock(){
 if(!/^[\w-]{43}$/.test(key))throw Error('link')
 const secret=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0))
 const k=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['decrypt'])
 const response=await fetch('regalo.bin?v=5',{cache:'no-cache'})
 if(!response.ok)throw Error('network')
 const bytes=new Uint8Array(await response.arrayBuffer())
 const json=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},k,bytes.slice(12))
 return JSON.parse(new TextDecoder().decode(json))
}
function cover(){
 let resumeRun=false
 try{resumeRun=progress===0&&!!localStorage.getItem('abrazo-carrera-6')}catch{}
 render('<div id="title"><h1>Camino a<b>tu abrazo</b></h1><div class="dedication">'+(data?'Para mi esposita':'Una aventura de invierno')+'</div></div><div id="start">'+action(progress===8?'Ver el final':progress?'Continuar':'Jugar')+'<small>'+(data?'20 • 02 • 2025':'♥')+'</small></div>'+(data&&treasure?action(pixel('chest')+'<span>∞</span>','shortcut','shortcut'):''),'cover')
 if(resumeRun)$('next').textContent='Continuar'
 if($('shortcut')){
  $('shortcut').setAttribute('aria-label','Abrir mis cupones infinitos')
  $('shortcut').onclick=()=>{if(autoplay)play();chest(cover)}
 }
 next(()=>{
  if(!data){
   popup('<h3>Un regalo secreto</h3><p>Abre el enlace completo que te mandaron, incluida la parte después del #.</p>'+action('Entendido','ok'))
   $('ok').onclick=()=>modal.close()
   return
  }
  if(autoplay)play()
  if(progress===0&&!resumeRun)intro();else go(progress)
 })
}
function go(n){
 save(n)
 track(['escuela','escuela','patio','patio','parque','parque','batalla','tema','tema'][n])
 if(n===0)return platform(false)
 if(n===2)return memory()
 if(n===4)return quiz(0)
 if(n===6)return platform(true)
 if(n===7)return letter()
 if(n>=8)return end()
 const i=(n-1)/2,[title,text,index]=data.memories[i],photo=data.photos[index]
 page(tag('Recuerdo '+(i+1)+' de 3')+'<section class="paper"><h3>'+title+'</h3><button class="photoBtn" aria-label="Ampliar foto" id="photo"><img class="photo" src="'+photo.src+'" alt="'+photo.title+'"></button><p>'+text+'</p></section>'+action(['Jugar memorama','Responder el quiz','Ir al último nivel'][i]),['school','courtyard','courtyard'][i]+' keepsake')
 $('photo').onclick=()=>zoom(index)
 next(()=>go(n+1))
}
function platform(boss){
 render('<div class="stage"><canvas id="world" aria-label="Aventura de plataformas"></canvas><div class="hud"><div class="tag" id="levelName">'+(boss?'04 · Secuaz':'Nivel 01 / 04')+'</div><h2 id="objective">'+(boss?'Las Vacaciones':'Nuestra escuela')+'</h2><p id="tip">'+(boss?'¡La Distancia mandó a su secuaz!':'Junta 8 corazones. Toca Saltar dos veces para subir más.')+'</p><div class="score" id="points"></div>'+catSays(boss?'¡Juntitos pueden con todo!':'¡Vamos, mami! Papá te está esperando.')+'</div><div class="controls" id="controls">'+(boss?action('♥  Lanzar corazón','fire'):action('◀','left','arrow')+action('▶','right','arrow')+action('↑ Saltar','jump'))+'</div></div>','play')
 stopGame=startWorld(boss,()=>go(boss?7:1),()=>paused)
}
function memory(){
 const ids=shuffle(data.photos.map((_,i)=>i)).slice(0,6)
 const cards=shuffle([...ids,...ids])
 page(tag('Nivel 02 / 04')+'<h2>El patio de los recuerdos</h2>'+catSays('Encuentra las seis parejas de fotos.')+'<div class="board">'+cards.map((v,i)=>'<button class="tile" aria-label="Carta '+(i+1)+'"><span>♥</span><img src="'+data.photos[v].src+'" alt=""></button>').join('')+'</div><div class="score" id="pairs">0 / 6 parejas</div>','courtyard cards')
 let first=-1,count=0,busy=false
 const buttons=[...document.querySelectorAll('.tile')]
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(busy||button.classList.contains('flipped'))return
  button.classList.add('flipped')
  button.setAttribute('aria-label',data.photos[cards[i]].title)
  if(first<0){first=i;return}
  const a=first;first=-1
  if(cards[a]===cards[i]){
   for(const k of [a,i])buttons[k].classList.add('pair')
   $('pairs').textContent=++count+' / 6 parejas'
   ding();speak(['¡Esa cuenta como la primera!','¡Qué bonitos salen mis papás!','¡Ya vamos a la mitad!','¿Me guardaron palomitas?','¡Falta una, mami!','¡Las encontraste todas!'][count-1])
   if(count===6)later(()=>go(3),950)
  }else{
   busy=true;later(()=>{for(const k of [a,i]){buttons[k].classList.remove('flipped');buttons[k].setAttribute('aria-label','Carta '+(k+1))}busy=false},850)
  }
 })
}
function quiz(q){
 const [prompt,options,response]=data.quiz[q],order=shuffle([0,1,2])
 page(tag('Nivel 03 / 04')+'<h2>¿Qué tanto me conoces?</h2><div class="score">Pregunta '+(q+1)+' de 3</div><section class="paper"><h3>'+prompt+'</h3>'+order.map((v,i)=>'<button class="answer"><b>'+('ABC'[i])+'</b>'+options[v]+'</button>').join('')+'</section>'+catSays(['Piensa en ese día de febrero…','Mmm… ¿qué se le antojará a papá?','¡La última, mami!'][q])+'<p id="hint" role="status"></p>','garden')
 const answers=[...document.querySelectorAll('.answer')]
 answers.forEach((b,i)=>b.onclick=()=>{
  if(order[i]!==0){b.classList.add('wrong');b.disabled=true;speak('¡Casi, mami! Intenta otra vez.');return}
  answers.forEach(x=>x.disabled=true);b.classList.add('right')
  ding();$('companion').hidden=true
  $('hint').textContent=response
  $('hint').insertAdjacentHTML('afterend',action(q===2?'Ver recuerdo':'Siguiente'))
  next(()=>q===2?go(5):quiz(q+1))
  $('next').scrollIntoView({block:'nearest'})
 })
}
function letter(){
 track('tema')
 page(tag('Una carta para ti')+'<section class="paper letter"><p id="words"></p><span class="sign" id="signature"></span></section>'+action('Una última pregunta'),'reading')
 $('words').textContent=data.letter
 $('signature').textContent='Con amor,\n'+data.me
 next(ask)
}
function ask(){
 page('<div class="hearts" aria-hidden="true">♥ ♥ ♥</div><h2>'+data.question+'</h2><div class="choices">'+action('Sí')+action('No','other','secondary')+'</div><p id="wink" role="status"></p>')
 const yes=()=>{save(8);unlockChest();ding();epilogue()}
 next(yes)
 const other=$('other')
 other.onclick=()=>{
  other.textContent='Sí'
  other.className='primary changed'
  $('wink').textContent='Jajaja, hasta el «No» se enamoró. 💗'
  other.onclick=yes
 }
}
function album(i){
 const photo=data.photos[i],n=data.photos.length
 page(tag('Nuestro álbum  ·  '+(i+1)+' / '+n)+'<h2>'+photo.title+'</h2><button id="full" aria-label="Ampliar foto"><img class="album" src="'+photo.src+'" alt="'+photo.title+'"></button><div class="row">'+action('◀','prev','arrow')+action('Volver','back','secondary')+action('▶','forward','arrow')+'</div>')
 $('prev').onclick=()=>album((i+n-1)%n);$('forward').onclick=()=>album((i+1)%n)
 $('full').onclick=()=>zoom(i);$('back').onclick=()=>end()
}
cover()
if(key){
 $('next').disabled=true;$('next').textContent='Abriendo…'
 unlock().then(d=>{data=d;cover()}).catch(err=>{
  cover()
  if(err.message==='network'||err.name==='TypeError'){
   $('next').textContent='Reintentar';next(()=>location.reload())
  }
 })
}
