const $=s=>document.querySelector(s)
for(const height of [5,11,19,9,26,15,7,20,12,6]){
 const bar=document.createElement('i')
 bar.style.height=height+'px'
 $('#wave').append(bar)
}
const slides=document.querySelectorAll('.photos img')
let slide=0
document.querySelectorAll('.controls button').forEach((btn,i)=>btn.onclick=()=>{
 slide=(slide+(i?1:-1)+slides.length)%slides.length
 slides.forEach((img,j)=>img.classList.toggle('active',j===slide))
 $('#current').textContent='0'+(slide+1)
 $('.track i').style.width=(slide+1)*100/slides.length+'%'
})
function menu(open){
 $('nav').classList.toggle('open',open)
 $('.menu').setAttribute('aria-expanded',open)
}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const dialog=$('dialog'),video=$('video')
$('.film').onclick=()=>{menu(false);dialog.showModal();video.play().catch(()=>{})}
dialog.onclick=e=>{if(e.target!==video)dialog.close()}
dialog.onclose=()=>video.pause()
const forms=[['互相','你靠著我，我也靠著你。'],['陪伴','平凡的日子，想和你一起過。'],['鼓勵','去試試吧，我會在這裡替你加油。'],['依靠','累了，就回來歇一會兒。']]
const drawings=forms.map((_,i)=>{
 const img=new Image()
 img.src='assets/hug'+i+'.webp'
 img.decode().catch(()=>{})
 return img
})
forms.forEach(([name,msg],i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
  for(const item of $('#choices').children)item.setAttribute('aria-pressed',item===b)
  const drawing=$('#drawing')
  if(drawing.src!==drawings[i].src){
   drawing.src=drawings[i].src
   drawing.alt=name+'造型'
   drawing.getAnimations().forEach(a=>a.cancel())
   if(!motion.matches)drawing.animate([{opacity:.85},{opacity:1}],{duration:100})
  }
  $('#words').textContent='「'+msg+'」'
 }
 $('#choices').append(b)
})
const flowers=[['梨花','純真與離別'],['長春花','愉快的回憶'],['繁星花','真誠信任，夢想成真'],['百日菊','步步高升，長久不變'],['風鈴花','感謝與溫柔的愛'],['幸運草','幸福的約定'],['勿忘我','不要忘記我'],['滿天星','守護與默默的愛'],['香豌豆花','溫柔的回憶與離別'],['三色堇','請思念我'],['梔子花','永恆的愛，一生守護'],['百合水仙','喜悅與期待相逢']]
let page=0
function showFlowers(){
 $('#flowersList').innerHTML=flowers.slice(page*4,page*4+4).map(([name,msg],i)=>'<article><img loading="lazy" src="assets/flower'+(4*page+i)+'.webp" alt="'+name+'"><h3>'+name+'</h3><p>'+msg+'</p></article>').join('')
 $('.pager span').textContent='0'+(page+1)+' / 03'
}
document.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{page=(page+(i?1:2))%3;showFlowers()})
showFlowers()

const items=[
 ['charms','音符花語吊飾','一枚肖像圓片，配上一個音符和一朵花。把三片彩色壓克力串在一起，掛上背包，每一步都會晃出不同的顏色。'],
 ['portrait','迷你肖像圓片','把唱片上的人物線稿縮小，刻在透明圓片上。選一張合照，或是各自的側臉，透過光看看熟悉的輪廓。'],
 ['notes','深藍與草綠','深藍色圓片襯出合照裡的笑臉，草綠色音符和幸運草從旁邊探出頭。送給正要踏上新旅程的朋友。'],
 ['pair','一人一枚的紀念','把同一張合照留在桌上的唱片和隨身的小吊飾裡。一枚留在燈光下，一枚陪你出門。']
]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
$('#choices button').click()
function changeImage(el,src,alt){
 el.alt=alt
 el.src=src
 if(!motion.matches)el.animate([{opacity:.3,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:600,easing:'ease-out'})
}
for(const [key,title,desc] of items){
 const b=document.createElement('button')
 b.innerHTML='<img src="assets/'+key+'.webp" alt="'+title+'">'
 b.onclick=()=>{
  for(const thumb of $('#swatches').children)thumb.setAttribute('aria-pressed',b===thumb)
  $('#product').textContent=title
  $('#description').textContent=desc
  changeImage($('#detail'),b.firstChild.src,title)
 }
 $('#swatches').append(b)
}
$('#swatches button').click()

const sound=$('#sound'),bgm=$('#bgm')
let enabled=false
bgm.volume=.32
function indicate(on){
 enabled=on
 sound.setAttribute('aria-pressed',on)
 sound.title=sound.querySelector('b').textContent=on?'暫停音樂':'播放音樂'
}
let autoPending=true
async function playMusic(){
 if(dialog.open)return
 indicate(true)
 try{await bgm.play()}catch(e){
  if(e.name!=='AbortError'){
   indicate(false)
   if(e.name!=='NotAllowedError')sound.title='音樂無法播放，請再試一次'
  }
 }
}
sound.onclick=()=>{
 autoPending=false
 if(!enabled)playMusic()
 else {indicate(false);bgm.pause()}
}
bgm.addEventListener('playing',()=>{autoPending=false})
function resumeOnGesture(e){
 if(!autoPending||!e.isTrusted||dialog.open||e.target.closest?.('#sound,.film,dialog'))return
 if(!enabled)playMusic()
}
document.addEventListener('click',resumeOnGesture)
document.addEventListener('keydown',resumeOnGesture)
playMusic()
$('.film').addEventListener('click',()=>bgm.pause())
dialog.addEventListener('close',()=>{if(enabled||autoPending)playMusic()})
const backTop=$('#backTop')
function toggleBackTop(){backTop.hidden=scrollY<innerHeight*.5}
window.addEventListener('scroll',toggleBackTop,{passive:true})
toggleBackTop()

// Replay only after a section has fully passed out of view.
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.isIntersecting)e.target.classList.add('visible')
   else if(e.boundingClientRect.top>=innerHeight*.93)e.target.classList.remove('visible')
  }
 },{rootMargin:'0px 0px -6% 0px'})
 document.querySelectorAll('.split > *, .pad > small, .pad > h2, .pad > p, .stories article, #flowersList, .pager, footer > *').forEach(el=>{
  el.classList.add('reveal')
  observer.observe(el)
 })
}
