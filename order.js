const forms=[['互相','你靠著我，我也靠著你。'],['陪伴','平凡的日子，想和你一起過。'],['鼓勵','去試試吧，我會在這裡替你加油。'],['依靠','累了，就回來歇一會兒。']]
const flowers=[['梨花','純真與離別'],['長春花','愉快的回憶'],['繁星花','真誠信任，夢想成真'],['百日菊','步步高升，長久不變'],['風鈴花','感謝與溫柔的愛'],['幸運草','幸福的約定'],['勿忘我','不要忘記我'],['滿天星','守護與默默的愛'],['香豌豆花','溫柔的回憶與離別'],['三色堇','請思念我'],['梔子花','永恆的愛，一生守護'],['百合水仙','喜悅與期待相逢']]
const $=s=>document.querySelector(s)
const colors=[['藍色','blue'],['湖水藍','mint'],['粉色','pink']]
const picked=new Set()
let step=0,model=0,color=0
const fields={pic:$('#photo'),song:$('audio')}
const samples={pic:['assets/portrait.webp','範例圖 ・ 肖像圓片'],song:['assets/echo.wav','範例曲 ・ 片片聲跡']}
function error(msg){$('#error').textContent=msg}
function choose(group,data,action){
 data.forEach(([name,desc],i)=>{
  const btn=document.createElement('button')
  if(group==='colors'){
   const dot=document.createElement('i')
   dot.className=desc
   btn.append(dot,name)
  }else{
   const img=new Image()
   img.alt=''
   img.src='assets/'+(group==='models'?'hug':'flower')+i+'.webp'
   const info=document.createElement('span'),title=document.createElement('b')
   title.textContent=name
   info.append(title,desc)
   btn.append(img,info)
  }
  btn.onclick=()=>{error('');action(i);preview()}
  $('#'+group).append(btn)
 })
}
choose('models',forms,i=>model=i)
choose('colors',colors,i=>color=i)
choose('flowers',flowers,i=>{
 if(picked.has(i))picked.delete(i)
 else if(picked.size===3)error('最多選三種，請先取消一種花。')
 else picked.add(i)
})
const flowerNames=()=>Array.from(picked,i=>flowers[i][0]).join('、')
function preview(){
 for(const [group,value] of [['models',model],['colors',color],['flowers',picked]]){
  Array.from($('#'+group).children).forEach((btn,i)=>btn.setAttribute('aria-pressed',group==='flowers'?value.has(i):value===i))
 }
 $('#model').src='assets/hug'+model+'.webp'
 $('#model').alt=forms[model][0]
 $('#record').className=colors[color][1]
 $('#selection').textContent=forms[model][0]+' ・ '+colors[color][0]
 $('#summary').textContent=flowerNames()||'尚未搭配花朵'
 $('#bouquet').replaceChildren(...Array.from(picked,i=>$('#flowers').children[i].firstChild.cloneNode()))
}
const urls={}
const invalid=new Set()
let preparedPhoto
function preparePhoto(file){
 if(preparedPhoto?.file===file)return preparedPhoto.ready
 const img=$('#photo')
 const scale=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight))
 if(file.size<1024*1024||!img.complete||!img.naturalWidth)return Promise.resolve(file)
 const ready=new Promise(resolve=>{
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  const type=file.type==='image/jpeg'?'image/jpeg':'image/webp'
  const timer=setTimeout(()=>resolve(file),4000)
  canvas.toBlob(blob=>{
   clearTimeout(timer)
   canvas.width=canvas.height=0
   resolve(blob?.type===type&&blob.size>0&&blob.size<file.size*.95?blob:file)
  },type,.92)
 }).catch(()=>file)
 preparedPhoto={file,ready}
 return ready
}
function media(key,file){
 if(key==='pic')preparedPhoto=null
 const el=fields[key]
 if(urls[key])URL.revokeObjectURL(urls[key])
 urls[key]=file?URL.createObjectURL(file):null
 invalid.delete(key)
 error('')
 el.onerror=()=>{
  invalid.add(key)
  error('此檔案無法預覽，請改用其他檔案或範例。')
 }
 if(key==='song')el.preload=file?'metadata':'none'
 el.src=urls[key]||samples[key][0]
 $('#'+key+'Name').textContent=file?file.name:samples[key][1]
 if(!file)$('#'+key).value=''
}
for(const key of Object.keys(fields)){
 const isPic=key==='pic'
 $('#'+key).onchange=e=>{
  const file=e.target.files[0]
  if(!file)return
  const types=isPic?['image/jpeg','image/png','image/webp']:['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/x-m4a']
  if(!types.includes(file.type)||file.size>(isPic?10:25)*1024*1024){
   media(key)
   error(isPic?'請選擇 10 MB 以內的 JPG、PNG 或 WebP。':'請選擇 25 MB 以內的 MP3、WAV 或 M4A。')
   return
  }
  media(key,file)
  if(!isPic){youtube.value="";updateSource()}
 }
 $(isPic?'#sample':'#track').onclick=()=>{media(key);if(!isPic){youtube.value="";updateSource()}}
}

const youtube=$('#youtube')
function videoLink(){
 try{
  const u=new URL(youtube.value.trim())
  if(!['https:','http:'].includes(u.protocol))return ''
  const host=u.hostname.replace(/^www\./,'')
  let id
  if(host==='youtu.be')id=u.pathname.slice(1)
  else if(['youtube.com','m.youtube.com','music.youtube.com'].includes(host))
   id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)\/?$/)?.[1]
  if(id&&/^[a-zA-Z0-9_-]{11}$/.test(id))return 'https://youtu.be/'+id
 }catch{}
 return ''
}
function updateSource(){
 const linked=!!youtube.value.trim()
 youtube.parentElement.classList.toggle('active',linked)
 $('.sources>div').classList.toggle('active',!!$('#song').files.length)
 $('#linkStatus').textContent=linked?(videoLink()?'已選用 YouTube 連結':'請貼上完整的 YouTube 影片網址'):''
 $('audio').hidden=$('#songName').hidden=linked
 $('#note').maxLength=linked?48:80
 $('#limit').textContent='最多 '+$('#note').maxLength+' 字'
}
youtube.oninput=()=>{
 if(youtube.value.trim()){fields.song.pause();media('song')}
 updateSource()
}
// Legacy Apps Script requires a WAV attachment. The order text carries the URL.
function silentWav(){
 const header=Uint8Array.from(atob('UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAA='),c=>c.charCodeAt(0))
 return new File([header,new Uint8Array(1600)],'youtube.wav',{type:'audio/wav'})
}
function review(){
 const lines=[['造型',forms[model][0]],['唱片',colors[color][0]],['花朵',flowerNames()],['照片',$('#picName').textContent],['音樂',videoLink()||$('#songName').textContent],['取件暱稱',$('#nickname').value.trim()],['聯絡方式',$('#contact').value.trim()],['展場自取',$('#time').value],['留言',$('#note').value.trim()||'無']]
 $('dl').replaceChildren()
 for(const [key,value] of lines){
  const label=document.createElement('dt'),text=document.createElement('dd')
  label.textContent=key
  text.textContent=value
  $('dl').append(label,text)
 }
}

let uncertain=false,pending=false,requestKey=''
function show(n){
 step=n
 error('')
 $('audio').pause()
 document.querySelectorAll('section').forEach((s,i)=>s.hidden=i!==n)
 document.querySelectorAll('li').forEach((li,i)=>{
  li.classList.toggle('done',i<n)
  if(i===n)li.setAttribute('aria-current','step')
  else li.removeAttribute('aria-current')
 })
 $('#prev').hidden=!n
 $('footer').hidden=$('ol').hidden=n===5
 $('#photo').hidden=n<2||n===5
 $('#next').textContent=n===4?'確認送出訂單':n===3?'確認內容 →':'下一步 →'
 if(n===4)review()
 $('section:not([hidden]) h1').focus({preventScroll:true})
 window.scrollTo(0,0)
}
function clearPersonal(){
 for(const id of ['youtube','nickname','contact','note','data'])$('#'+id).value=''
 $('#consent').checked=false
 $('#time').selectedIndex=0
 $('dl').replaceChildren()
 media('pic')
 media('song')
 updateSource()
}
function reset(){
 picked.clear()
 model=color=0
 requestKey=''
 uncertain=false
 $('#prev').disabled=false
 $('#serial').textContent=''
 clearPersonal()
 preview()
 show(0)
}
function issue(text){
 error(text)
 $('#error').focus()
}
let waitTimer
function busy(on){
 pending=on
 clearInterval(waitTimer)
 $('#uploadStatus').hidden=!on
 if(on){
  const start=Date.now()
  const bytes=$('#pic').files[0].size+($('#song').files[0]?.size||1644)
  $('#phase').textContent='正在讀取附件'
  $('#uploadHint').textContent=bytes>=5*1024*1024?'檔案較大，請耐心等候，先別關閉或重新整理頁面。':'較大的檔案需要更多時間，請保持頁面開啟。'
  const tick=()=>$('#elapsed').textContent='已等待 '+Math.floor((Date.now()-start)/1000)+' 秒'
  tick()
  waitTimer=setInterval(tick,1000)
  $('#uploadStatus').scrollIntoView({block:'nearest'})
 }
 $('#prev').disabled=on||uncertain
 $('#next').disabled=$('#consent').disabled=on
 $('#next').textContent=on?'上傳中，請勿關閉…':'確認送出訂單'
}

const endpoint='https://script.google.com/macros/s/AKfycbw023Td-6Ji3Y2oXaarIBJXJYn8Pqb3P6HcX6Q6SvxPNbVuXjuGgchEbnbhkBlcuwX0/exec'
function encode(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  const limit=setTimeout(()=>reader.abort(),60000)
  reader.onloadend=()=>clearTimeout(limit)
  reader.onload=()=>resolve({type:file.type,base64:reader.result.split(',')[1]})
  reader.onerror=reader.onabort=()=>reject(new Error('read'))
  reader.readAsDataURL(file)
 })
}
async function submit(){
 if(!$('#consent').checked)return issue('請先確認資料使用說明與附件授權。')
 if(!navigator.onLine)return issue('請連上網路再送出。')
 if(!requestKey)requestKey=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 $('#data').value=JSON.stringify({key:requestKey,model:forms[model][0],color:colors[color][0],
  flowers:Array.from(picked,i=>flowers[i][0]),nickname:$('#nickname').value.trim(),
  contact:$('#contact').value.trim(),time:$('#time').selectedIndex?'下午':'上午',
  note:(videoLink()?videoLink()+'　':'')+$('#note').value.trim().replace(/[\r\n]+/g,' '),consent:true})
 error('')
 busy(true)
 const failed=()=>{
  uncertain=true
  busy(false)
  issue('無法確認收件。請保留本頁，重新送出相同內容或聯絡團隊確認。')
 }
 const received=result=>{
  if(result?.error){
   if(result.error.includes('無法確認'))return failed()
   busy(false)
   return issue(result.error)
  }
  if(!/^FS-\d{8}-[0-9A-F]{12}$/.test(result?.id))return failed()
  busy(false)
  $('#serial').textContent=result.id
  clearPersonal()
  show(5)
 }
 let pic,song
 try{
  [pic,song]=await Promise.all([preparePhoto($('#pic').files[0]).then(encode),encode(videoLink()?silentWav():$('#song').files[0])])
 }catch(e){
  busy(false)
  return issue('這次未送出。無法讀取附件，請確認檔案可用後再試。')
 }
 try{
  $('#phase').textContent='上傳並等待確認'
  const response=await fetch(endpoint,{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
   headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(180000),
   body:JSON.stringify({data:$('#data').value,pic,song})
  })
  if(!response.ok)return failed()
  $('#phase').textContent='正在確認訂單'
  received(await response.json())
 }catch(e){failed()}
}
$('#files').onsubmit=e=>e.preventDefault()
$('#next').onclick=()=>{
 if(pending)return
 if(step===1&&!picked.size)return issue('請至少選一種花。')
 if(step===2){
  if(invalid.has('pic')||!$('#pic').files.length)return issue('請上傳一張照片。')
  if(youtube.value.trim()&&!videoLink())return issue('請貼上有效的 YouTube 單支影片網址。')
  if(!videoLink()&&(invalid.has('song')||!$('#song').files.length))return issue('請上傳音檔或貼上 YouTube 連結。')
  if(!$('#photo').naturalWidth||(!videoLink()&&$('audio').readyState===0))return issue('請等候影音載入，或重新選擇可預覽的檔案。')
  preparePhoto($('#pic').files[0])
 }
 if(step===3){
  if($('#note').value.length>$('#note').maxLength)return issue('使用 YouTube 連結時，請將留言縮短至 48 字內。')
  if(!$('#nickname').value.trim())return issue('請輸入取件暱稱。')
  if(!/^([^\s@]+@[^\s@]+\.[^\s@]+|09\d{8})$/.test($('#contact').value.trim()))return issue('請輸入電子信箱或 09 開頭的 10 碼手機號碼。')
 }
 if(step===4)return submit()
 show(step+1)
}
$('#prev').onclick=()=>{if(!pending){$('#consent').checked=false;show(step-1)}}
$('#reset').onclick=reset
window.addEventListener('pagehide',clearPersonal)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
reset()
