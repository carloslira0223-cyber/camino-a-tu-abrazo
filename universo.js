'use strict'
Object.assign(sprites,{
 chest:['..kkkkkkkkkkkk..','.kywwyyyyyyyyyk.','kyoyrrrrrrrryoyk','kyoyrvvvvvvryoyk','kyoykkkkkkkkyoyk','kyyyyyyyyyyyyyyk','kkkkkkywwykkkkkk','kyoyorykkyroyoyk','kyoyvrvkkyvoyoyk','kyoyvvyyyyvvyoyk','kyoyvvvvvvvvyoyk','kyyyyyyyyyyyyyyk','.kkkkkkkkkkkkkk.'],
 kiss:['...vvv..vvv...','..vruuvvurrv..','.vruurrrrrrrv.','vrrrrvvvvrrrrv','vrrvvwwwwvvrrv','.vvrrrrrrrrvv.','...vrrruurrv..','....vvvvvv....'],
 date:['...kk....kk...','...yy....yy...','.rrrrrrrrrrrr.','.rvvvvvvvvvvr.','.wwwwwwwwwwww.','.wwrrwwwwrrww.','.wrrrrwwrrrrw.','.wwrrrrrrrrww.','.wwwrrrrrrwww.','.wwwwrrrrwwww.','.wwwwwrrwwwww.','.mmmmmmmmmmmm.'],
 star:['......yy......','.....ywwy.....','.....ywwy.....','....ywwwwy....','yyyywwwwwwyyyy','oywwwwwwwwwwyo','.oyywwwwwwyyo.','...ywwwwwwy...','...ywwyywwy...','..ywwyooywwy..','..yyo....oyy..','..oo......oo..'],
 corn:['..ww..yy..ww..','.wyywwwwwwyyw.','.ywwwyywwwywy.','wwywywwwyywwyw','rrrrrrrrrrrrrr','.rwwrrwwrrwwr.','.rwwrrwwrrwwr.','.rwwrrwwrrwwr.','..rwrrwwrrwr..','..rwrrwwrrwr..','..vvvvvvvvvv..']
})
const couponIcons=['kiss','date','star','heart','corn']
function pixel(name){
 const rows=sprites[name],width=Math.max(...rows.map(r=>r.length))
 let svg='<svg aria-hidden="true" class="pixel" viewBox="0 0 '+width+' '+rows.length+'" shape-rendering="crispEdges">'
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{
  if(palette[c])svg+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[c]+'"/>'
 }))
 return svg+'</svg>'
}
function catSays(text){
 const icon=[0,2,4].includes(progress)?'<button id="pet" aria-label="Acariciar a Canelita">'+pixel('cat')+'</button>':pixel('cat')
 return '<div id="companion">'+icon+'<div><b>Canelita</b><p role="status" id="catWords">'+text+'</p></div></div>'
}
let hiddenHearts=0
try{hiddenHearts=Number(localStorage.getItem('abrazo-secretos'))&7}catch{}
view.addEventListener('click',e=>{
 if(!e.target.closest('#pet')||paused)return
 const i=progress/2
 const notes=['Si volviera al patio de la escuela, llevaría palomitas. Y esta vez te dejaría escoger a ti, jajaja.','¿Te acuerdas de la foto con el filtro de viejitos? Así quiero llegar contigo, haciendo caras y riéndonos juntos.','De todos los apodos que te he puesto, «mi esposita» es el que quiero decirte toda la vida.']
 hiddenHearts|=1<<i
 try{localStorage.setItem('abrazo-secretos',hiddenHearts)}catch{}
 const hearts=[0,1,2].map(n=>hiddenHearts&(1<<n)?'♥':'♡').join(' ')
 popup('<section class="secret">'+pixel('cat')+'<h3>Un secreto de Canelita</h3><b>'+hearts+'</b><p>'+notes[i]+'</p>'+
 (hiddenHearts===7?'<small>Logro secreto</small><h3>Mi persona favorita en cualquier universo</h3>':'<small>Busca a Canelita en los tres primeros niveles.</small>')+'</section>'+action('Seguir jugando','closePet'))
 $('closePet').onclick=()=>modal.close()
 ding()
})
function speak(text,who='Canelita',face='cat'){
 if(!$('companion'))return
 $('companion').querySelector('b').textContent=who
 $('companion').querySelector('svg').outerHTML=pixel(face)
 $('catWords').textContent=text
}
function cinema(lines,closing,finish){
 const art=closing?'universo.webp':'portada.webp'
 render('<div class="cinematic"><div class="film" style="background-image:url('+art+')"></div><div class="narrator"><div class="storyCard"><div id="pageNumber"></div><p id="caption" aria-live="polite" aria-atomic="true"></p></div></div><div class="cinemaActions"><div class="storyNav">'+action('‹','previous','secondary')+action('Siguiente','advance')+'</div>'+action('Saltar escena','skip','link')+'</div></div>','cinema '+(closing?'closing':'opening'))
 track('tema')
 if(!closing){
  const stars=Array.from({length:95},()=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*5+'s"></i>').join('')
  document.querySelector('.film').insertAdjacentHTML('beforebegin','<div class="starlight" aria-hidden="true">'+stars+'</div>')
 }
 let index=0
 function show(){
  const last=index===lines.length-1
  $('caption').textContent=lines[index]
  const card=$('caption').parentElement
  card.classList.toggle('unlocked',closing&&last)
  if(closing&&last){
   $('caption').insertAdjacentHTML('beforebegin','<div class="award">'+pixel('star')+'Final desbloqueado</div>')
   $('caption').insertAdjacentHTML('afterend','<div class="duration">Duración de la aventura · ∞</div>')
  }else{card.querySelectorAll('.award,.duration').forEach(el=>el.remove())}
  $('pageNumber').innerHTML=lines.map((_,i)=>'<i class="'+(i===index?'current':'')+'"></i>').join('')
  $('pageNumber').setAttribute('aria-label','Página '+(index+1)+' de '+lines.length)
  $('advance').textContent=last?(closing?'Abrir mis regalos':'Empezar aventura'):'Siguiente ›'
  $('skip').style.visibility=last?'hidden':'visible'
  $('previous').disabled=!index
  shell.classList.toggle('revealed',closing||last)
  view.scrollTop=0
 }
 $('previous').setAttribute('aria-label','Mensaje anterior')
 $('previous').onclick=()=>{if(index>0){index--;show()}}
 $('advance').onclick=()=>{if(index===lines.length-1)finish();else{index++;show()}}
 $('skip').onclick=finish
 show()
}
function intro(){cinema(data.opening,false,()=>go(0))}
function epilogue(){
 cinema(['¿Fin?','No, mi niña hermosa. Apenas estamos comenzando nuestra historia. ♡',
  'Si pudiera volver al día en que te conocí, volvería a ponerme nervioso…',
  'Volvería a enamorarme y volvería a elegirte. En esta vida y en todas las que existan. 💗',
  'Continuará… por el resto de nuestras vidas. 🐢🐢',
  'Una vida contigo'],true,end)
}
function clockMarkup(){
 return '<div id="clock" role="timer" aria-label="Tiempo juntos">'+['Días','Horas','Min','Seg'].map((v,i)=>'<div><strong id="time'+i+'">00</strong><small>'+v+'</small></div>').join('')+'</div>'
}
function tick(){
 if(!$('clock'))return
 const start=Date.parse(data.date+'T00:00:00-06:00')
 const t=Math.max(0,Math.floor((Date.now()-start)/1000))
 const parts=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60]
 parts.forEach((num,i)=>$('time'+i).textContent=String(num).padStart(2,'0'))
 later(tick,1010-Date.now()%1000)
}
function end(){
 save(8);unlockChest()
 page(tag('Desde el 20 • 02 • 2025')+'<h2>¡Siempre juntitos!</h2>'+clockMarkup()+
 '<button class="vault" id="treasure">'+pixel('chest')+'<span>Cupones infinitos<small>Abrir el cofre</small></span><b>∞</b></button>'+
 '<div class="giftLinks">'+action('Nuestro álbum','next','secondary')+action('Tu carta','again','secondary')+'</div>'+
 action(pixel('note')+'Presiona cuando me extrañes','miss','missing')+
 '<div class="giftLinks replay">'+action('Ver las estrellas','stars','link')+action('Volver a jugar','restart','link')+'</div>','gifts')
 tick()
 $('treasure').onclick=()=>chest(end)
 $('miss').onclick=()=>missing()
 $('again').onclick=letter
 $('restart').onclick=()=>{save(0);intro()}
 $('stars').onclick=epilogue
 next(()=>album(0))
}
let deck=[],lastMessage=-1
function missing(){
 if(!deck.length){
  deck=shuffle(data.messages.map((_,i)=>i))
  if(deck[deck.length-1]===lastMessage)deck.unshift(deck.pop())
 }
 lastMessage=deck.pop()
 page(tag('De tu esposito')+'<section class="paper thought">'+pixel('note')+'<h3>Para mi niña hermosa</h3><p>'+data.messages[lastMessage]+'</p><div class="sign">Te amo ♡</div></section>'+action('Otro mensajito')+action('Volver','back','secondary'),'skyline')
 next(missing);$('back').onclick=end
}
function chest(back){
 ding()
 page('<header class="chestTitle">'+pixel('chest')+'<h2>Tu cofre infinito</h2><p>Úsalos todas las veces que quieras. Nunca vencen.</p></header><div class="tickets">'+data.coupons.map(([title],i)=>
 '<button class="ticket" id="ticket'+i+'">'+pixel(couponIcons[i])+'<span>'+title+'</span><b aria-label="Usos infinitos">∞</b></button>').join('')+'</div>'+action('Volver','back','secondary'),'skyline')
 $('back').onclick=back
 data.coupons.forEach((_,i)=>$('ticket'+i).onclick=()=>coupon(i,back))
}
function coupon(i,back){
 const [title,body,request]=data.coupons[i]
 page(tag('Vale para mi esposita')+'<section class="paper voucher">'+pixel(couponIcons[i])+'<h2>'+title+'</h2><p>'+body+'</p><div class="unlimited">∞ Usos infinitos<br>Sin fecha de vencimiento</div><div class="sign">Tu esposito ♡</div></section>'+action('Canjear cupón','redeem')+action('Guardar imagen','download','secondary')+action('Volver al cofre','back','link'),'skyline')
 $('download').onclick=()=>saveCoupon(i)
 $('back').onclick=()=>chest(back)
 $('redeem').onclick=()=>{
  ding()
  const text='Mi amor, hoy quiero canjear mi cupón infinito. ¿Cuándo me regalas '+request+'? 💗'
  popup('<div class="voucherReady">'+pixel(couponIcons[i])+'<h3>¡Vale listo para ti!</h3><p>Enséñame esta pantalla o mándame el mensajito.</p><p id="request">'+text+'</p><b>∞ Te quedan infinitos usos</b></div>'+action('Copiar mensaje','copy')+action('Volver al cupón','closeVoucher','secondary'))
  $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(text);$('copy').textContent='¡Mensaje copiado!'}
   catch{const range=document.createRange();range.selectNodeContents($('request'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);$('copy').textContent='Mantén pulsado para copiar'}
  }
  $('closeVoucher').onclick=()=>modal.close()
 }
}
async function saveCoupon(i){
 await document.fonts.ready
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const ctx=canvas.getContext('2d')
 const [title,body]=data.coupons[i]
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function stamp(type,x,y,size){
  const rows=sprites[type]
  rows.forEach((row,j)=>[...row].forEach((c,k)=>{
   if(palette[c])box(x+(k-row.length/2)*size,y+(j-rows.length/2)*size,size,size,palette[c])
  }))
 }
 function print(text,y,font,color,width=806){
  ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color
  const lines=['']
  for(const word of text.split(' ')){
   const line=lines[lines.length-1]
   if(ctx.measureText(line+' '+word).width>width)lines.push(word)
   else lines[lines.length-1]=(line+' '+word).trim()
  }
  const spacing=parseInt(font.split(' ')[1])*1.24
  lines.forEach((s,j)=>ctx.fillText(s,540,y+(j-(lines.length-1)/2)*spacing))
 }
 box(0,0,1080,1350,'#191039')
 box(53,56,974,1238,'#ffca94');box(63,66,954,1218,'#4e2149');box(77,80,926,1190,'#fff0d4')
 for(const x of [129,951])for(const y of [134,1216])stamp('star',x,y,5)
 print('PARA MI ESPOSITA',162,'700 45px Pixel','#8c4057')
 stamp(couponIcons[i],540,317,13)
 print(title,528,'700 70px Pixel','#9a2752')
 print(body,793,'500 43px system-ui','#392345')
 for(let x=140;x<940;x+=33)box(x,969,18,5,'#c17980')
 print('∞  Usos infinitos',1042,'700 54px system-ui','#982447')
 print('Sin fecha de vencimiento',1108,'600 38px system-ui','#863750')
 print('Tu esposito',1206,'700 52px Pixel','#a72755')
 const link=document.createElement('a')
 link.download='cupon-infinito-'+(i+1)+'.png'
 link.href=canvas.toDataURL('image/png')
 link.click()
}
