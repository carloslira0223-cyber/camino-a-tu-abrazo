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
 return '<div id="companion">'+pixel('cat')+'<div><b>Canelita</b><p role="status" id="catWords">'+text+'</p></div></div>'
}
function speak(text,who='Canelita',face='cat'){
 if(!$('companion'))return
 $('companion').querySelector('b').textContent=who
 $('companion').querySelector('svg').outerHTML=pixel(face)
 $('catWords').textContent=text
}
function cinema(lines,closing,finish){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const art=closing?'universo.webp':'portada.webp'
 render('<div class="cinematic"><div class="film" style="background-image:url('+art+')"></div><div class="narrator"><div id="caption" role="status"></div></div><div class="cinemaActions">'+action('Siguiente','advance','secondary')+action('Saltar','skip','link')+'</div></div>','cinema '+(closing?'closing':'opening'))
 track('tema')
 if(!closing){
  const stars=Array.from({length:95},()=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*5+'s"></i>').join('')
  document.querySelector('.film').insertAdjacentHTML('beforebegin','<div class="starlight" aria-hidden="true">'+stars+'</div>')
 }
 let index=-1,stamp=0,partial=false
 function show(){
  index++
  if(index===lines.length){finish();return}
  stamp++
  const token=stamp,text=lines[index],chars=Array.from(text),last=index===lines.length-1
  $('advance').textContent=last?(closing?'Abrir mis regalos':'Empezar la aventura'):'Siguiente'
  $('skip').style.visibility=last?'hidden':'visible'
  if(closing||last)shell.classList.add('revealed')
  const caption=$('caption')
  let length=reduced?chars.length:0
  partial=true
  function write(){
   if(token!==stamp)return
   if(paused||document.hidden){later(write,160);return}
   caption.textContent=chars.slice(0,++length).join('')
   if(length<chars.length){later(write,36);return}
   partial=false
   if(!last&&!reduced){
    const advance=()=>{if(token===stamp){if(paused||document.hidden)later(advance,180);else show()}}
    later(advance,Math.max(1800,chars.length*30))
   }
  }
  write()
 }
 $('advance').onclick=()=>{
  if(partial){stamp++;$('caption').textContent=lines[index];partial=false}
  else show()
 }
 $('skip').onclick=finish
 show()
}
function intro(){cinema(data.opening,false,()=>go(0))}
function epilogue(){
 cinema(['¿Fin?','No, mi niña hermosa. Apenas estamos comenzando nuestra historia. ♡','Continuará… por el resto de nuestras vidas. 🐢🐢'],true,end)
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
 page(tag('Vale para mi esposita')+'<section class="paper voucher">'+pixel(couponIcons[i])+'<h2>'+title+'</h2><p>'+body+'</p><div class="unlimited">∞ Usos infinitos<br>Sin fecha de vencimiento</div><div class="sign">Tu esposito ♡</div></section>'+action('Canjear cupón','redeem')+action('Volver al cofre','back','link'),'skyline')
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
