const $=s=>document.querySelector(s),dlg=$('dialog'),grid=$('#grid'),search=$('#search'),stage=$('#stage')
const paths={heart:'M12 21 3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z',save:'M5 3H19V21L12 16L5 21Z',check:'M4 12l5 5L20 6',expand:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',find:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',closet:'M10 6a2 2 0 1 1 2 2V10L2 17V19H22V17L12 10',calendar:'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15L11 18L16 13',info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.4',filter:'M3 7H9M13 7H21M3 17H14M18 17H21M9 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',next:'M9 5L16 12L9 19',x:'M5 5L19 19M5 19L19 5'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',img=i=>'<img alt="'+items[i][0]+'" src="'+productURL(i)+'">',btn=(k,title,act,c='')=>'<button class="'+c+'" aria-label="'+title+'" title="'+title+'" onclick="'+act+'">'+icon(k)+'</button>'
let tab=0,cat=0,fav=false,size='',crop=matchMedia('(max-width:760px)').matches?1:0,timer
let today=new Date().toLocaleDateString('sv-SE');const key='closet-v1:'+config.id
let db=JSON.parse(safeRead(key)||'null')||{likes:[],sets:[],days:{}},look=[...config.start],view=0
const available=a=>a.filter(i=>items[i])
db.likes=available(db.likes)
db.sets=db.sets.map(available).filter(a=>a.length)
for(const k in db.days){db.days[k]=available(db.days[k]);if(!db.days[k].length)delete db.days[k]}
function persist(){try{localStorage.setItem(key,JSON.stringify(db))}catch{flash(english?'Browser storage unavailable':'浏览器无法保存')}}
try{localStorage.setItem(key,JSON.stringify(db))}catch{}
function flash(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,1800)}
function modal(t,s,big=false){dlg.className=big?'big':'';$('h2').textContent=t;$('#body').innerHTML=s;dlg.showModal();dlg.scrollTop=0}
$('.round').onclick=()=>dlg.close()
$('#profile').onclick=()=>modal(say('试穿设置','Fitting options'),fitOptions()+'<p>'+say('预览仅供参考','Illustrative fit only')+'</p>')
function info(i){
 if(i===undefined){modal('当前搭配',look.map(j=>'<button class="day" onclick="info('+j+')">'+img(j)+items[j][0]+'　'+items[j][2]+icon('next')+'</button>').join(''));return}
 let [name,c,z,by,note]=items[i]
 if(accessory(i)){modal(name,img(i).replace('<img','<img class=detail')+'<p>搭配预览</p><button class=primary onclick="dlg.close();pick('+i+')">'+(look.includes(i)?'脱下':'穿上')+'</button>');return}
 modal(name,img(i).replace('<img','<img class=detail')+'<b>'+by+' · '+z+'</b><p>'+note+'</p><div class=row><a download="'+name+'.'+(catalog[i].mime||'webp')+'" href="'+productURL(i)+'">下载单品图</a></div><button class=primary onclick="dlg.close();pick('+i+')">'+(look.includes(i)?'脱下':'穿上')+'</button>')
}
function filterSize(){modal('筛选尺码','<select aria-label="尺码" id=z>'+['','XS','S','M','L','XL','均码'].map(z=>'<option value="'+z+'" '+(size===z?'selected':'')+'>'+(z||'全部尺码')+'</option>').join('')+'</select><button class=primary onclick="applySize()">应用</button>')}
function applySize(){size=$('#z').value;dlg.close();render(true)}
const names=a=>a.map(i=>items[i][0]).join(' + '),same=a=>a&&look.join()==a.join(),saved=()=>db.sets.findIndex(same)
function pick(i){
 let c=items[i][1]
 if(look.includes(i))look=look.filter(j=>i!==j)
 else if(accessory(i))look=[...look.filter(j=>items[j][1]!==c),i]
 else if(outer(i))look=[...look.filter(j=>!outer(j)),i]
 else look=[...look.filter(j=>accessory(j)||outer(j)||c!=='D'&&items[j][1]!=='D'&&items[j][1]!==c),i]
 look.sort((a,b)=>'TBDWG'.indexOf(items[a][1])-'TBDWG'.indexOf(items[b][1])||a-b)
 render()
}
function like(i){db.likes=db.likes.includes(i)?db.likes.filter(j=>j!==i):[...db.likes,i];persist();render()}
function showTab(i){tab=i;cat=0;size='';fav=false;search.value='';search.hidden=true;render(true)}
$('.logo').onclick=()=>{look=[];view=0;showTab(0)}
function save(){let n=saved();if(n>=0)db.sets.splice(n,1);else db.sets.unshift([...look]);persist();flash(n>=0?'已从搭配中移除':'搭配已保存');render()}
function wear(){db.days[today]=[...look];persist();dlg.close();flash('已记入穿搭日历');render()}
$('#save').onclick=save
$('#wear').onclick=()=>{if(db.days[today]&&!same(db.days[today]))modal('更换今日穿搭？','<p>原搭配为 '+names(db.days[today])+'</p><button class=primary onclick="wear()">确认更换</button>');else wear()}
function resetLook(){look=[];render()}
const angles=['正面','侧面','背面'],centers=[275,752,1252]
// Trim only the cardigan layer before the fit transform, leaving sleeves intact.
function hemClip(i,v){
 if((i===59||i===69)&&look.some(n=>items[n][1]==='B')){
   const id='tee'+(++fitSerial),edge=['M0 0H410V635H312L308 528L304 490Q205 498 102 490L98 532L94 635H0Z','M0 0H410V503L0 481Z','M0 0H410V635H312L308 528L304 486Q205 492 102 486L98 532L94 635H0Z'][v]
   return '<defs><clipPath id="'+id+'"><path d="'+edge+'"/></clipPath></defs><image clip-path="url(#'+id+')"'
 }

 if((i===42||i>=61)&&outer(i))return '<image'; if(!outer(i)){
  if(!look.some(outer)||![1,3,7,10,16,18,40,53,59,66,69,70,71].includes(i))return '<image'
  const id='inner'+(++fitSerial)
  const d=look.includes(61)?[
    'M129 219L161 200V180H249V200L279 219L295 383L320 460H410V1024H0V460H86L115 389Z',
    'M170 186H410V1024H0V410L165 400L181 330V239Z',
    'M144 225H262L284 375L310 450H410V1024H0V450H100L128 375Z'
  ][v]:[
    'M136 180H272L266 251L253 324L254 414L295 423L321 510H410V1024H0V510H89L115 423L155 414L154 325L145 250Z',
    'M170 186H410V1024H0V410L165 400L203 330V239Z',
    'M149 185H259V385L286 413L310 450H410V1024H0V450H100L124 413L149 385Z'
  ][v]
  return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath></defs><image clip-path="url(#'+id+')"'
 }
 const paths=[
 'M0 0H410V1024H323L310 532L301 470L285 427Q205 434 123 427L108 470L100 532L87 1024H0Z',
 'M0 0H410V320H290L273 360L271 430L227 430L254 532V1024H0Z',
 'M0 0H410V1024H323L310 532L301 470L287 435H123L108 470L100 532L87 1024H0Z'
 ]
 const id='hem'+(++fitSerial)
 return '<defs><clipPath id="'+id+'"><path d="'+paths[v]+'"/></clipPath></defs><image clip-path="url(#'+id+')"'
}
const plainFigure=(v,baseImage=windowBase)=>'<svg class="figure" role="img" aria-label="Stella '+angles[v]+'" viewBox="0 0 410 1024"><svg width="410" height="1024" overflow="hidden"><image href="'+baseImage+'" width="1536" height="1024" x="'+(205-centers[v])+'"/>'+[...look].sort((a,b)=>order(a)-order(b)).map(i=>{let a=assets[i]?.[v];return a?hemClip(i,v)+' data-layer="'+i+'" x="'+a[0]+'" y="'+a[1]+'" width="'+a[2]+'" height="'+a[3]+'" href="data:image/webp;base64,'+a[4]+'"/>':''}).join('')+jewels(v)+'</svg></svg>'
// The same local coordinate map applies to every garment and the model.
// Coordinates are relative to each 410 x 1024 fitting view.
const fitMaps=[]
let fitSerial=0
const fitStrength=()=>[0,1,2].includes(db.fit)?db.fit:1
function contourMap(v){
 const denim=v===1&&look.some(i=>i===41||i===48||i===51)
 const key=denim?'denim'+fitStrength():v
 if(fitMaps[key])return fitMaps[key]
 const c=document.createElement('canvas')
 c.width=410;c.height=1024
 const ctx=c.getContext('2d'),field=ctx.createImageData(c.width,c.height)
 const bump=(d,r)=>Math.abs(d)>=r?0:.5+.5*Math.cos(Math.PI*d/r)
 for(let y=0;y<1024;y++){
  const bust=bump(y-305,y<305?59:88),waist=bump(y-391,65),seat=bump(y-506,123)
  // Ease the denim seam from the seat into the upper thigh.
  const offsets=[0,0,1,1,2,3,3,4,4,3,2.5,0,-1,-4,-5,-3,-2,-1,0,0]
  const t=Math.max(0,Math.min(18,(y-420)/10)), j=Math.floor(t)
  const ease=offsets[j]+(offsets[j+1]-offsets[j])*(t-j)
  for(let x=0;x<410;x++){
   let dx=0,dy=0
   if(v===1){
    // Broad, level support through the bust. Ease into the neckline
    // and underbust without pulling the fabric into a single apex.
    const profile=bump(Math.max(0,Math.abs(y-309)-22),49)*bump(Math.max(0,Math.abs(x-303)-28),54)
    dx=5*profile-2*bump(y-504,121)*bump(x-127,79)
       +waist*(3*bump(x-178,43)-2*bump(x-273,47))
    dy=(y-309)*.085*profile-2*seat*bump(x-133,74)
    if(denim){
     dx+=(2*bump(y-504,121)*bump(x-127,79)+ease*bump(x-135,59)/(fitStrength()===2?1.41:1))
     dy+=2*seat*bump(x-133,74)
    }
   }else{
    const d=x-(v===0?206:205),a=Math.abs(d),sign=Math.sign(d)
    dx=sign*((v===0?5.3:0)*bust*bump(a-78,40)-3.5*waist*bump(a-65,39)-1.5*seat*bump(a-98,45))
    if(v===0)dy=0
    else dy=-2*seat*bump(a-50,75)
   }
   const i=4*(y*410+x)
   field.data[i]=128-dx*6;field.data[i+1]=128-dy*6;field.data[i+3]=255
  }
 }
 ctx.putImageData(field,0,0)
 return fitMaps[key]=c.toDataURL()
}
function fitted(v,svg,baseImage=windowBase){
 const level=fitStrength()
 if(!level)return svg
 const id='contour'+(++fitSerial)
 // Blend subpixel offsets at the front armholes. Some mobile SVG
 // renderers round each displacement sample to a whole source pixel.
 const scale=level===1?42.5:60
 const sample=(map,result)=>`<feDisplacementMap in="SourceGraphic" in2="${map}" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`
 const shift=(n)=>`<feComponentTransfer in="map" result="shift${n}"><feFuncR type="linear" slope="1" intercept="${n*.34/scale}"/></feComponentTransfer>`+sample('shift'+n,'sample'+n)
 const smooth=v===0&&look.some(i=>['D','T'].includes(items[i]?.[1]))?shift(-1)+shift(1)+'<feComposite in="sample-1" in2="sample1" operator="arithmetic" k2=".5" k3=".5" result="pair"/><feComposite in="center" in2="pair" operator="arithmetic" k2=".34" k3=".66"/>':''
 const filter='<defs><filter id="'+id+'" filterUnits="userSpaceOnUse" x="0" y="0" width="410" height="1024" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="410" height="1024" preserveAspectRatio="none" href="'+contourMap(v)+'" result="map"/>'+sample('map','center')+smooth+'</filter></defs>'
 const head='<svg width="410" height="174" overflow="hidden"><image href="'+baseImage+'" width="1536" height="1024" x="'+(205-centers[v])+'"/></svg>'
 return svg.replace('<svg width="410"',filter+'<g filter="url(#'+id+')"><svg width="410"').replace(/<\/svg>$/,'</g>'+head+'</svg>')
}
const picture=v=>customViews()?customView(v):aiSheet()?aiView(v):sample()?studioView(v):hasViews()?fitted(v,plainFigure(v)):board()
function fitOptions(){
 return '<div class="fitOptions">'+['原版','标准','更明显'].map((name,i)=>'<button aria-pressed="'+(fitStrength()===i)+'" onclick="db.fit='+i+';persist();dlg.close();render()">'+name+'</button>').join('')+'</div>'
}

const order=i=>outer(i)?3:items[i][1]==='T'?2:1
function jewels(v){
 return look.filter(i=>accessory(i)).map(i=>{
  const photo=(x,y,w,h,angle=0)=>'<image data-accessory="'+i+'" transform="translate('+x+' '+y+') rotate('+angle+')" width="'+w+'" height="'+h+'" x="'+(-w/2)+'" y="'+(-h/2)+'" preserveAspectRatio="none" href="'+productURL(i)+'"/>'
  const [x,y,angle]=[[332,498,-4],[229,499,-6],[78,498,5]][v]
  return photo(x,y,v===1?37:28,i===38?23:11,angle)
 }).join('')
}

function angleControls(){
 if(!hasViews())return ''
 return angles.map((t,i)=>'<button aria-pressed="'+(i===view)+'" onclick="rotateTo('+i+')">'+t+'</button>').join('')
}
function rotateTo(v){
 view=hasViews()?(v+3)%3:0
 preview()
 if(dlg.open&&dlg.classList.contains('big'))zoom()
}
function zoom(){modal(hasViews()?angles[view]:say('当前搭配','Current outfit'),picture(view)+'<div class="angles">'+angleControls()+'</div>',true)}
function preview(){
 if(!hasViews())view=0
 $('#choices').hidden=!look.length
 $('#views').hidden=true
 stage.className='base'
 stage.innerHTML=picture(view)+'<div class="angles">'+angleControls()+'</div><div class="modelTools">'+btn('expand','放大查看','zoom()')+(look.length?btn('x','脱下全部','resetLook()'):'')+'</div><div class="wearing">'+look.map(i=>'<button title="脱下'+items[i][0]+'" aria-label="脱下'+items[i][0]+'" onclick="pick('+i+')">'+img(i)+icon('x')+'</button>').join('')+'</div>'
 $('#save').innerHTML=saved()>=0?icon('check')+'已保存':icon('save')+'保存搭配'
 $('#wear').innerHTML=same(db.days[today])?icon('check')+'已选今日穿搭':icon('calendar')+'今天穿'
 $('#save').disabled=!look.length||look.some(i=>!owned(i));$('#wear').disabled=!look.length||look.some(i=>!owned(i))||same(db.days[today])
}
db.checked??={}
const outer=i=>catalog[i]?.slot==='outer'
const accessory=i=>["W","G"].includes(items[i]?.[1])
const owned=i=>!catalog[i]?.review||db.checked[i]===true
function decide(i,answer){
 db.checked[i]=answer
 if(!answer){look=look.filter(j=>j!==i);db.sets=db.sets.filter(a=>!a.includes(i))}
 persist();render();flash(answer?'已加入衣橱':'已跳过')
}
function review(){
 const ids=items.map((t,i)=>t&&catalog[i]?.review?i:null).filter(i=>i!==null)
 $('h1').textContent='待确认'
 $('.line').innerHTML='<button style="width:auto" onclick="showTab(0)">返回衣橱</button>'
 $('.tabs').innerHTML=''
 grid.innerHTML=ids.map(i=>'<div class="tile '+(look.includes(i)?'chosen':'')+'"><button class=pick onclick="pick('+i+')"><div class=surface>'+img(i)+'</div><span class=label>'+items[i][0]+'</span></button><small>待确认</small><div class=decision><button aria-pressed="'+owned(i)+'" onclick="decide('+i+',true)">'+(owned(i)?'已加入':'加入衣橱')+'</button><button aria-pressed="'+(db.checked[i]===false)+'" onclick="decide('+i+',false)">'+(db.checked[i]===false?'已跳过':'跳过')+'</button></div></div>').join('')
}
let gridKey='',lastTab=-1
const categoryScroll=new Map()
function switchRack(i){
 if(i===cat){grid.scrollTo({top:0,behavior:motion()?'smooth':'instant'});return}
 categoryScroll.set(cat,grid.scrollTop)
 cat=i;render(true);grid.scrollTop=categoryScroll.get(i)||0;chime()
}
function render(reset=false){
 preview()
 const keyNow=JSON.stringify([tab,cat,english,fav,size,search.value,db.likes,db.checked])
 if(!reset&&tab===0&&lastTab===0&&keyNow===gridKey&&grid.querySelector('.pick')){
   grid.querySelectorAll('.pick').forEach(b=>{
    const on=look.includes(Number(b.dataset.key))
    if(b.getAttribute('aria-pressed')===String(on))return
    b.setAttribute('aria-pressed',String(on))
    b.parentElement.classList.toggle('chosen',on)
    if(on)b.firstChild.insertAdjacentHTML('beforeend','<span class=check>'+icon('check')+'</span>')
    else b.querySelector('.check')?.remove()
   })
   return
 }
 lastTab=tab;gridKey=keyNow
 $('nav').innerHTML=['衣橱','我的搭配','日历'].map((t,i)=>'<button class="'+(i===tab?'active':'')+'" onclick="showTab('+i+')">'+icon(['closet','save','calendar'][i])+t+'</button>').join('')
 if(tab===3){review();return}
 let list=items.map((_,i)=>i).filter(i=>items[i]&&owned(i)&&(cat===4?accessory(i):(!cat?true:items[i][1]===' TBD'[cat]))&&(!fav||db.likes.includes(i))&&items[i][2].startsWith(size)&&matchesItem(i,search.value))
 const rank=i=>i>=72?i+100:i===4?100:[70,71,33,40,15,42,41,16,44,47,46,45,43,48,29,50,49,56,55,54,53,52,51,57,66,68,67,65,64,63,62,61,60,21,58,32,59,69].indexOf(i)
 list.sort((a,b)=>rank(b)-rank(a))
 let days=Object.keys(db.days).sort().reverse()
 $('h1').innerHTML=['我的衣橱','我的搭配','穿搭日历'][tab]+'<small>'+[list.length,db.sets.length,days.length][tab]+'</small>'
 $('.line').innerHTML=tab?'<button style="width:auto" onclick="showTab(0)">选单品</button>':btn('find','搜索','toggleSearch()')+btn('heart','只看收藏','fav=!fav;render(true)',fav?'liked':'')+btn('filter','筛选尺码','filterSize()',size?'liked':'')
 if(!tab)$('.line').innerHTML+='<button class="reviewBtn" onclick="showTab(3)">待确认</button>'
 $('.tabs').innerHTML=tab?'':['全部','上衣','下装','连衣裙'].map((t,i)=>'<button class="'+(cat===i?'active':'')+'" onclick="cat='+i+';render(true)">'+t+'</button>').join('')+(size?'<button onclick="size=String();render(true)">'+size+' ×</button>':'')
 let content=tab===2?days.map(k=>'<button class="day wide" onclick="look=['+db.days[k]+'];render()">'+db.days[k].map(img).join('')+'<span><time>'+k+'</time><br>'+names(db.days[k])+'</span></button>').join(''):(tab?db.sets:list.map(i=>[i])).map(a=>{
 let i=a[0],on=tab?same(a):look.includes(i)
 return '<div class="tile '+(on?'chosen':'')+'"><button class=pick data-key="'+i+'" aria-pressed="'+on+'" onclick="'+(tab?'look=['+a+'];render()':'pick('+i+')')+'"><div class="surface '+(a.length>1?'pair':'')+'">'+a.map(img).join('')+(on?'<span class=check>'+icon('check')+'</span>':'')+'</div><span class=label>'+names(a)+'</span></button>'+(tab?'':btn('heart','收藏'+items[i][0],'like('+i+')','fav '+(db.likes.includes(i)?'liked':''))+'<div class="row meta">'+items[i][2]+btn('info','查看'+items[i][0]+'详情','info('+i+')')+'</div>')+'</div>'
 }).join('')
 grid.innerHTML=content||'<div class="wide empty">'+['没有符合条件的单品','还没有保存搭配','还没有穿搭记录'][tab]+'<br><button class=primary onclick="showTab(0)">'+(tab?'去选单品':'清除筛选')+'</button></div>'
 if(reset)grid.scrollTop=0
}
function toggleSearch(){search.hidden=!search.hidden;if(search.hidden){search.value='';render(true)}else search.focus()}
Object.assign(paths,{gem:'M2 9L7 4H17L22 9L12 21ZM2 9H22M7 4L12 21L17 4',top:'M8 3L2 6 4 11 7 10 7 21H17V10L20 11 22 6 16 3Q12 9 8 3Z',bottom:'M6 3H18L20 21H14L12 10 10 21H4ZM6 6H18',dress:'M9 2V5L6 8 9 11 4 21Q12 23 20 21L15 11 18 8 15 5V2M9 5Q12 9 15 5M9 11H15',sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',menu:'M4 6H20M4 12H20M4 18H20',undo:'M4 4V11H11M4 11C10 1 25 7 19 17Q15 23 8 19',spark:'M10 4Q10 12 2 13Q10 13 10 22Q11 13 19 13Q10 12 10 4ZM19 2V8M16 5H22'})
let audioCtx,master,firstNote=true,played=0
const tunes={start:[523,784,1047],on:[659,988],off:[698,466],done:[523,659,784,1047],turn:[587,784],tap:[830],play:[784,988,1175]}
const mediaTone=new Audio()
mediaTone.preload='auto'
const clips=new Map()
function toneURL(kind){
 if(clips.has(kind))return clips.get(kind)
 const notes=tunes[kind],rate=22050,delay=notes.length>2?.09:.065
 const len=Math.ceil(rate*(.33+delay*(notes.length-1)))
 const buf=new ArrayBuffer(44+2*len),dv=new DataView(buf)
 function word(i,t){for(const ch of t)dv.setUint8(i++,ch.charCodeAt(0))}
 word(0,'RIFF');word(8,'WAVEfmt ');word(36,'data')
 for(const [k,n] of [[4,36+2*len],[16,16],[24,rate],[28,rate*2],[40,len*2]])dv.setUint32(k,n,true)
 for(const [k,n] of [[20,1],[22,1],[32,2],[34,16]])dv.setUint16(k,n,true)
 for(let i=0;i<len;i++){
  let y=0
  notes.forEach((f,j)=>{
   const t=i/rate-j*delay
   if(t<0)return
   const z=2*Math.PI*f*t
   y+=Math.min(1,t*175)*Math.exp(-15*t)*(Math.sin(z)+.19*Math.sin(2*z))
  })
  dv.setInt16(44+2*i,Math.round(18500*y),true)
 }
 const url=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
 clips.set(kind,url);return url
}
function fallbackTone(kind){
 if(db.quiet)return
 try{
  if(!audioCtx||audioCtx.state==='closed'){
   audioCtx=new (window.AudioContext||window.webkitAudioContext)()
   master=audioCtx.createGain();master.connect(audioCtx.destination)
  }
  audioCtx.resume().catch(()=>{})
  tunes[kind].forEach((f,i)=>{
   const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+.07*i
   o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.38,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.34)
   o.connect(g);g.connect(master);o.start(t);o.stop(t+.35)
  })
 }catch{}
}
function chime(kind='tap'){
 if(db.quiet)return
 if(firstNote){kind='start';firstNote=false}
 const seq=++played
 try{
  if(navigator.audioSession&&navigator.audioSession.type==='auto')navigator.audioSession.type='playback'
 }catch{}
 let failed=false
 const backup=()=>{if(!failed&&seq===played&&!db.quiet){failed=true;fallbackTone(kind)}}
 try{
  const src=toneURL(kind)
  if(mediaTone.src!==src)mediaTone.src=src
  else mediaTone.currentTime=0
  mediaTone.play()?.catch(backup)
  setTimeout(()=>{if(mediaTone.paused&&!mediaTone.ended||!mediaTone.currentTime)backup()},240)
 }catch{backup()}
}
function toggleSound(){
 db.quiet=!db.quiet;persist()
 if(master)master.gain.value=db.quiet?0:1
 if(db.quiet){++played;mediaTone.pause()}else chime('on')
}
// Play inside the trusted gesture. Specific actions take priority over tap feedback.
const touchCounts=new WeakMap()
document.addEventListener('click',e=>{
 if(e.isTrusted&&!db.quiet&&!e.target.closest('[onclick*="toggleSound"]'))touchCounts.set(e,played)
},true)
document.addEventListener('click',e=>{
 if(touchCounts.get(e)===played&&!db.quiet&&(firstNote||e.target.closest('button')))chime()
})
const motion=()=>!db.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const profile=$('#profile'),measure=profile.onclick
profile.innerHTML=icon('menu');profile.setAttribute('aria-label','菜单')
function menu(){
 modal('我的衣橱',[
 ...(windowBase?[[ 'closet',say('试穿设置','Fitting options'),'measure()']]:[]),['check','待确认','dlg.close();showTab(3)'],['calendar',say('添加单品','Add piece'),'addPiece()'],...(look.length&&look.every(owned)?[['closet',say('添加三面照','Add outfit views'),'attachViews()']]:[]),['save',say('下载我的衣橱','Download closet'),'downloadCloset()'],[db.quiet?'mute':'sound','音效　'+(db.quiet?'关':'开'),'toggleSound();menu()'],['spark','换装动效　'+(motion()?'开':'关'),'db.still=!db.still;persist();render();menu()']
 ,...(window.lockCloset?[['closet',english?'Lock closet':'锁定衣橱','window.lockCloset()']]:[]),['menu',english?'中文':'English','switchLanguage()']].map(([k,t,a],i)=>'<button class="menuRow" onclick=\''+a+'\'>'+icon(k)+t+'</button>').join(''))
}
profile.onclick=menu
function filters(){
 modal('找衣服','<input id=query placeholder="单品、颜色或店铺" type=search><select aria-label="尺码" id=z>'+['','XS','S','M','L','XL','均码'].map(z=>'<option value="'+z+'">'+(z||'全部尺码')+'</option>').join('')+'</select><button class=menuRow id=hearts onclick="this.ariaPressed=String(this.ariaPressed!==&quot;true&quot;);this.classList.toggle(&quot;liked&quot;)">'+icon('heart')+'只看收藏</button><div class=actions><button onclick="dlg.close();showTab(0)">重置</button><button onclick="applyFind()">应用</button></div>')
 $('#z').value=size;$('#query').value=search.value;$('#hearts').ariaPressed=String(fav);$('#hearts').classList.toggle('liked',fav);$('#query').onkeydown=e=>{if(e.key==='Enter')applyFind()}
}
function applyFind(){fav=$('#hearts').ariaPressed==='true';size=$('#z').value;search.value=$('#query').value;dlg.close();render(true)}
const oldInfo=info
info=i=>{oldInfo(i);if(i!==undefined)$('#body').insertAdjacentHTML('beforeend','<button class="menuRow '+(db.likes.includes(i)?'liked':'')+'" onclick="like('+i+');info('+i+')">'+icon('heart')+(db.likes.includes(i)?'取消收藏':'收藏')+'</button>')}
const oldRender=render,oldPreview=preview,oldPick=pick,oldRotate=rotateTo,undoStack=[]
stage.insertAdjacentHTML('afterend','<div class=dock></div>')
grid.insertAdjacentHTML('afterend','<div class=utility></div>')
function remember(){undoStack.push([...look]);if(undoStack.length>30)undoStack.shift()}
function rewind(){if(undoStack.length){look=undoStack.pop().filter(i=>items[i]&&(owned(i)||tab===3));render();chime('off')}}
resetLook=()=>{remember();look=[];render();chime('off')}
preview=()=>{
 document.body.classList.toggle('still',!!db.still);oldPreview()
 $('.dock').innerHTML=(undoStack.length?btn('undo','撤回','rewind()'):'')+(look.length?'<button class=current title="'+names(look)+'" aria-label="'+names(look)+'" onclick="info(look.length===1?look[0]:undefined)"><span>'+(english?'Items':'已穿')+' · '+look.length+'</span>'+icon('info')+'</button>'+btn('x','脱下全部','resetLook()'):'')
 stage.insertAdjacentHTML('beforeend',btn('expand','放大查看','zoom()','enlarge'))
 if(!tab)stage.insertAdjacentHTML('beforeend','<button id="dailyPickBtn" onclick="todayStyle()" aria-label="'+say('今日搭配','Today’s look')+'">'+icon('spark')+'<span>'+say('今日','Today')+'</span></button>')
 stage.querySelector('.modelTools').remove();stage.querySelector('.wearing').remove()
}
render=(reset=false)=>{
 oldRender(reset)
 $('article').classList.toggle('closet',tab===0)
 $('.utility').innerHTML=tab?'<button onclick="showTab(0)">返回衣橱</button>':btn('find','搜索与筛选','filters()',size||search.value?'liked':'')+btn('shuffle','随机搭配','shuffleLook()')+btn('heart',english?'Favorites':'只看收藏','fav=!fav;render(true)',fav?'liked':'')
 if(tab)return
 $('.line').innerHTML=''
 $('.tabs').innerHTML=['全部','上衣','下装','连衣裙'].map((t,i)=>'<button title="'+t+'" aria-label="'+t+'" aria-pressed="'+(cat===i)+'" class="'+(cat===i?'active':'')+'" onclick="switchRack('+i+')">'+icon(['closet','top','bottom','dress'][i])+'<span>'+t+'</span></button>').join('')
 grid.querySelectorAll('.pick').forEach(b=>{b.title=b.querySelector('img').alt;b.setAttribute('aria-label',b.title);b.oncontextmenu=e=>{e.preventDefault();info(+b.getAttribute('onclick').match(/\d+/)[0])}})
}
pick=i=>{
 let b=grid.querySelector('.pick[onclick="pick('+i+')"]'),r=b?.getBoundingClientRect(),off=look.includes(i)
 remember();oldPick(i);chime(off?'off':'on')
 const selected=grid.querySelector('.pick[onclick="pick('+i+')"]')
 if(!motion())return
 if(!off&&!dlg.open)glitter(stage)
 selected?.animate([{transform:'scale(.96)'},{transform:'scale(1.015)',offset:.54},{transform:'scale(1)'}],145)
 if(!r||off||!r.width||matchMedia('(pointer:coarse)').matches)return
 document.querySelectorAll('.flight').forEach(n=>n.remove())
 let ghost=document.createElement('img'),s=stage.getBoundingClientRect()
 ghost.src=productURL(i);ghost.className='flight'
 ghost.style.cssText='position:fixed;pointer-events:none;z-index:15;object-fit:contain;width:74px;height:84px;left:'+(r.x+r.width/2-37)+'px;top:'+(r.y+r.height/2-42)+'px;mix-blend-mode:multiply'
 document.body.append(ghost)
 let dx=s.x+s.width/2-r.x-r.width/2,dy=s.y+s.height*({B:.63,T:.31,D:.48}[items[i][1]])-r.y-r.height/2
 let a=ghost.animate([{transform:'scale(.75)'},{transform:'translate('+dx*.4+'px,'+(dy*.4-26)+'px) scale(1.4) rotate(-7deg)',offset:.42},{transform:'translate('+dx+'px,'+dy+'px) scale(.55)',opacity:0}],{duration:350,easing:'ease-out'})
 a.onfinish=()=>ghost.remove()
}
rotateTo=v=>{oldRotate(v);chime('turn');if(motion())stage.querySelector('.figure').animate([{opacity:.55},{opacity:1}],195)}
$('#save').addEventListener('click',()=>{chime('done');if(saved()>=0)glitter(stage,true)});$('#wear').addEventListener('click',()=>chime('done'))
let scale=1
zoom=()=>{
 if(!dlg.open)scale=1
 modal(hasViews()?angles[view]:say('当前搭配','Current outfit'),'<div class=magnify>'+picture(view)+'</div><div><button aria-label="缩小" onclick="magnify(-.5)">−</button><button id=ratio onclick="magnify(1-scale)"></button><button aria-label="放大" onclick="magnify(.5)">＋</button></div><div class=angles>'+angleControls()+'</div>',true)
 let box=$('.magnify'),pt
 box.onpointerdown=e=>{pt=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)}
 box.onpointermove=e=>{if(pt&&scale>1)box.firstChild.style.transformOrigin=Math.max(0,Math.min(100,50-(e.clientX-pt[0])*100/box.clientWidth))+'% '+Math.max(0,Math.min(100,50-(e.clientY-pt[1])*100/box.clientHeight))+'%'}
 box.onpointerup=box.onpointercancel=()=>pt=null
 magnify(0)
}
function magnify(d){scale=Math.min(3,Math.max(1,scale+d));let el=$('.magnify .figure');el.style.transition=motion()?'transform .2s':'none';el.style.transform='scale('+scale+')';$('#ratio').textContent=scale+'×';if(d)chime()}
let startX
stage.onpointerdown=e=>{startX=e.target.closest('.figure')?e.clientX:undefined}
stage.onpointercancel=()=>startX=undefined
stage.onpointerup=e=>{let d=e.clientX-startX;startX=undefined;if(Math.abs(d)<7&&e.target.closest('.figure'))zoom()}

paths.cup='M6 3H18V8C18 18 6 18 6 8ZM6 5H2Q2 11 7 11M18 5H22Q22 11 17 11M12 16V21M7 21H17'
const say=(zh,en)=>english?en:zh
const validPiece=i=>!!items[i]&&owned(i)
const slot=c=>items.flatMap((t,i)=>validPiece(i)&&t[1]===c&&!outer(i)?[i]:[])
const ordered=a=>a.sort((a,b)=>'TBDWG'.indexOf(items[a][1])-'TBDWG'.indexOf(items[b][1])||a-b)
const draw=a=>a[Math.floor(Math.random()*a.length)]
const briefs=[
 ['泳池午后','Poolside',[46,47],[45,41]],
 ['落日晚餐','Sunset dinner',[0,49,27],[37]],
 ['咖啡约会','Coffee date',[7,10,16],[44,41]],
 ['晨间瑜伽','Morning yoga',[35],[36]],
 ['粉色时光','Blush hour',[43],[42,37]],
 ['海边散步','Beach walk',[8,16,40],[9,23,28]],
 ['夜色微醺','After dark',[2,11,46],[33,45]]
]
const dateKey=()=>new Date().toLocaleDateString('sv-SE')
const brief=()=>briefs[Math.floor(Date.parse(dateKey())/86400000)%briefs.length]
db.trios??={};db.stamps??={}
for(const [day,outfit] of Object.entries(db.stamps))if(Array.isArray(outfit)&&outfit.includes(19)){db.stamps[day]=available(outfit);if(!db.stamps[day].length)delete db.stamps[day]}
let mode='',anchor=44
const trio=()=>db.trios[anchor]||[]
const gameLook=()=>look.every(validPiece)&&look.length>0
const hit=g=>g.some(i=>look.includes(i)&&validPiece(i))
const score=()=>mode==='day'?brief().slice(2).filter(hit).length:trio().length
const displayName=i=>english?translate(items[i][0]):items[i][0]
const mobileBar=document.createElement('div')
mobileBar.id='mobileBar'
$('main').append(mobileBar)
paths.more='M4 12h.2M12 12h.2M20 12h.2'
function mobileActions(){
 const button=(id,action,key,label,disabled=false)=>'<button id="'+id+'" onclick="'+action+'" '+(disabled?'disabled':'')+'>'+icon(key)+'<span>'+label+'</span></button>'
 const progress=mode?score()+'/'+(mode==='day'?2:3):say('游戏','Games')
 mobileBar.innerHTML=button('mGames','games()','cup',progress)+
 button('mUndo','rewind()','undo',say('撤回','Undo'),!undoStack.length)+
 button('mSave','document.getElementById(&quot;save&quot;).click()',saved()>=0?'check':'save',saved()>=0?say('已保存','Saved'):say('保存','Save'),$('#save').disabled)+
 button('mMore','moreActions()','more',say('更多','More'))
}
function moreActions(){
 const row=(key,title,action)=>'<button class="menuRow" onclick="dlg.close();'+action+'">'+icon(key)+title+'</button>'
 const group=look.length?row('info',say('当前搭配','Current outfit')+' · '+look.length,'info()')+
  (!$('#wear').disabled?row('calendar',say('今天穿','Wear today'),'document.getElementById(&quot;wear&quot;).click()'):''):''
 modal(say('更多','More'),group+
 row('top',say('添加单品','Add piece'),'addPiece()')+
 row('find',say('搜索与筛选','Search & filters'),'if(tab)showTab(0);filters()')+
 row('heart',fav?say('显示全部','Show all'):say('只看收藏','Favorites'),'if(tab)showTab(0);fav=!fav;render(true)')+
 row('shuffle',say('随机搭配 · Shuffle','Shuffle'),'shuffleLook()')+
 row(db.quiet?'mute':'sound',db.quiet?say('开启音效','Enable sound'):say('关闭音效','Mute sound'),'toggleSound()')+
 (look.length?row('x',say('脱下全部','Clear outfit'),'resetLook()'):''))
 dlg.classList.add('toolSheet')
}

const gameRender=render
$('.utility').insertAdjacentHTML('beforebegin','<button id="playStyle" onclick="games()"></button>')
render=(...args)=>{
 gameRender(...args)
 mobileActions()
 const b=$('#playStyle')
 b.hidden=!!tab
 b.innerHTML=icon('cup')+(mode?(mode==='day'?brief()[+english]:say('一衣三穿','Remix'))+' '+score()+'/'+(mode==='day'?2:3):say('穿搭挑战','Style games'))
}
function trySet(a){
 if(!a.every(validPiece))return
 remember();look=ordered([...a]);dlg.close();showTab(0);chime('on')
 if(motion())stage.querySelector('.figure').animate([{opacity:.45},{opacity:1}],240)
}
function remixShuffle(){
 const c=items[anchor][1]==='T'?'B':'T',pool=slot(c).filter(i=>!look.includes(i)),fresh=pool.filter(i=>!trio().some(a=>a.includes(i)))
 return trySet([anchor,draw(fresh.length?fresh:pool),...look.filter(accessory)])
}
function games(){
 chime('play')
 if(mode==='day')return daily()
 if(mode==="trio")return remix()
 modal(say('穿搭挑战','Style games'),'<div class="gameList">'+
 '<button onclick="startRoll()"><strong>'+say('穿搭扭蛋','Style spin')+'</strong><small>'+say('锁住喜欢的单品，再抽一套','Lock your favorites and spin')+'</small>'+img(33)+'</button>'+
 '<button onclick="duel()"><strong>'+say('穿搭对决','Style duel')+'</strong><small>'+say('四套选一套','Pick a winner')+'</small>'+img(49)+'</button>'+
 '<button onclick="recreate()"><strong>'+say('复刻穿搭','Match the look')+'</strong><small>'+say('看图换装，三件全对过关','Match all three pieces')+'</small>'+img(52)+'</button>'+
 '<button onclick="daily()"><strong>'+say('巴厘岛每日挑战','Bali daily')+'</strong><small>'+brief()[+english]+(db.stamps[dateKey()]?' ✓':'')+'</small>'+img(brief()[2][0])+'</button>'+
 '<button onclick="chooseAnchor()"><strong>'+say('一衣三穿','One piece, three looks')+'</strong><small>'+say('选一件常穿款','Pick a favorite')+'</small>'+img(44)+'</button></div>')
}
const tileGame=(i,action,active=false)=>'<button aria-pressed="'+active+'" aria-label="'+displayName(i)+'" onclick="'+action+'">'+img(i)+'</button>'
function finishGame(){mode='';render();games()}
function gameFooter(ok,label,action){
 return '<div class="actions"><button onclick="finishGame()">'+say('返回玩法','Games')+'</button><button id="claim" '+(ok?'':'disabled')+' onclick="'+action+'">'+label+'</button></div>'
}
function daily(){
 mode='day';render()
 const q=brief(),won=db.stamps[dateKey()]
 modal(q[+english],'<div class="mission">'+(won?say('今日已完成','Completed today')+' · '+Object.keys(db.stamps).length+say(' 枚印章',' stamps'):say('每排选一件','Pick one from each row'))+'</div>'+
 q.slice(2).map(g=>'<div class="options">'+g.filter(validPiece).map(i=>tileGame(i,'dailyPick('+i+')',look.includes(i))).join('')+'</div>').join('')+
 gameFooter(won||gameLook()&&score()===2,won?say('重穿','Replay look'):say('领取印章','Claim stamp'),won?'trySet(db.stamps[dateKey()])':'claimDay()'))
}
function dailyPick(i){if(!look.includes(i))pick(i);daily()}
function claimDay(){
 if(!gameLook()||score()!==2||db.stamps[dateKey()])return daily()
 db.stamps[dateKey()]=[...look];persist();daily();celebrate()
}
function celebrate(){
 reward()
 chime('done')
 if(motion())$('#body').animate([{transform:'scale(.94)'},{transform:'scale(1.02)'},{transform:'scale(1)'}],330)
}
function chooseAnchor(){
 mode='';render()
 const ids=[...new Set([...look,44,45,16,...slot('B'),...slot('T')])].filter(i=>validPiece(i)&&!outer(i)&&['T','B'].includes(items[i][1]))
 modal(say('选一件主角单品','Pick a piece'),'<div class="options anchors">'+ids.map(i=>tileGame(i,'startRemix('+i+')',i===anchor)).join('')+'</div>')
}
function startRemix(i){
 anchor=i;mode='trio';trySet([anchor,...look.filter(accessory)]);cat=items[i][1]==='T'?2:1;render(true)
 flash(say('搭好后点「一衣三穿」收录','Tap Remix to collect each look'))
}
function mate(){return look.find(i=>slot(items[anchor][1]==='T'?'B':'T').includes(i))}
function remix(){
 const a=trio(),m=mate(),duplicate=m!==undefined&&a.some(l=>l.includes(m))
 const ready=gameLook()&&look.includes(anchor)&&m!==undefined&&!duplicate&&a.length<3
 modal(say('一衣三穿','One piece, three looks'),'<div class="mission">'+displayName(anchor)+' · '+a.length+'/3</div><div class="options album">'+
 [0,1,2].map(n=>a[n]?'<button onclick="trySet(trio()['+n+'])">'+a[n].filter(i=>!accessory(i)&&!outer(i)).map(img).join('')+'</button>':'<span>'+(n+1)+'</span>').join('')+'</div>'+
 '<button class="menuRow" onclick="chooseAnchor()">'+icon('closet')+say('换主角单品','Change piece')+'</button>'+
 (a.length<3?'<button class="menuRow" onclick="remixShuffle()">'+icon('spark')+say('保留这件，换个搭配','Keep it and shuffle')+'</button>':'')+
 gameFooter(ready||a.length===3,a.length===3?say('完成','Done'):duplicate?say('已收录','Collected'):ready?say('收录搭配','Collect look'):say('待搭配','Pick a match'),a.length===3?'mode=String();dlg.close();render()':'collectLook()'))
}
function collectLook(){
 const m=mate()
 if(!gameLook()||!look.includes(anchor)||m===undefined||trio().length>=3||trio().some(l=>l.includes(m)))return
 ;(db.trios[anchor]??=[]).push([...look]);persist();render();remix();celebrate()
}

const deal=xs=>{let a=xs.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function animatePlay(el,flip=false){
 if(!motion())return
 el.animate(flip?[{transform:'perspective(500px) rotateY(82deg)'},{transform:'rotateY(-5deg)'},{transform:'none'}]:[{transform:'translateY(14px) scale(.93)',opacity:.4},{transform:'scale(1.015)'},{transform:'none',opacity:1}],{duration:310,easing:'ease-out'})
}
let bracket=[]
function duel(){
 const t=deal(slot('T')),b=deal(slot('B')),d=deal(slot('D'))
 bracket=deal([[t[0],b[0]],[t[1],b[1]],[d[0]],[d[1]]])
 matchRound()
}
function outfitArt(set){
 const before=look
 try{look=set;return picture(0)}finally{look=before}
}
function matchRound(){
 const won=bracket.length===1
 modal(won?say('本场冠军','Winning look'):bracket.length===2?say('决赛','Final'):say('穿搭对决','Style duel')+' · '+(5-bracket.length)+'/2',
 '<div class="playGrid">'+bracket.slice(0,2).map((set,k)=>'<button aria-label="'+set.map(displayName).join(' + ')+'" onclick="vote('+k+')">'+outfitArt(set)+'<em>'+(won?'★':'AB'[k])+'</em></button>').join('')+'</div>'+
 '<div class="actions"><button onclick="games()">'+say('返回玩法','Games')+'</button><button onclick="'+(won?'trySet(bracket[0])':'duel()')+'">'+(won?say('试穿冠军搭配','Try winner'):say('重新抽取','Redraw'))+'</button></div>')
 document.querySelectorAll('.playGrid button').forEach(el=>animatePlay(el))
 if(won)celebrate()
}
function vote(k){
 if(bracket.length===1)return trySet(bracket[0])
 const selected=bracket[k];bracket.splice(0,2);bracket.push(selected);chime('on');matchRound()
}
let challenge
function recreate(){
 const rows=[slot('T').filter(i=>![59,69].includes(i)),slot('B'),items.flatMap((_,i)=>validPiece(i)&&outer(i)?[i]:[])].map(pool=>deal(pool).slice(0,3))
 challenge={rows,goal:rows.map(draw),chosen:[],turns:0}
 challenge.chosen=rows.map((row,j)=>draw(row.filter(i=>i!==challenge.goal[j])))
 modal(say('复刻穿搭','Match the look'),'<div class="matchStage"><section><b>'+say('目标','Target')+'</b>'+outfitArt(challenge.goal)+'</section><section><b>'+say('我的搭配','My look')+'</b><div id="tryHere"></div></section></div><div id="matchScore" aria-live="polite"></div><div id="rackRows"></div><div class="actions"><button onclick="games()">'+say('返回玩法','Games')+'</button><button id="again" onclick="recreate()">'+say('换一套','New look')+'</button></div>')
 updateMatch()
}
function matchPiece(j,i){
 if(challenge.chosen[j]===i||!challenge.rows[j].includes(i))return
 challenge.chosen[j]=i;challenge.turns++;updateMatch()
 if(challenge.won)celebrate()
 else chime(i===challenge.goal[j]?'on':'off')
}
function updateMatch(){
 const {goal,chosen,turns,rows}=challenge
 const count=chosen.filter((i,j)=>i===goal[j]).length
 challenge.won=count===3
 $('#tryHere').innerHTML=outfitArt(chosen)
 if(turns)animatePlay($('#tryHere'))
 $('#matchScore').textContent=(challenge.won?say('复刻成功','Perfect match'):say('已搭对','Matched')+' '+count+' / 3')+' · '+turns+say(' 步',turns===1?' move':' moves')
 $('#rackRows').innerHTML=rows.map((row,j)=>'<div class="options">'+row.map(i=>tileGame(i,'matchPiece('+j+','+i+')',chosen[j]===i)).join('')+'<b aria-label="'+(chosen[j]===goal[j]?say('正确','Correct'):say('待匹配','Unmatched'))+'">'+(chosen[j]===goal[j]?'✓':'')+'</b></div>').join('')
 if(challenge.won){
  $('#rackRows').querySelectorAll('button').forEach(el=>el.disabled=true)
  $('#again').outerHTML='<button onclick="recreate()">'+say('再来','Replay')+'</button><button id="applyMatch" onclick="trySet(challenge.chosen)">'+say('穿上这套','Wear it')+'</button>'
 }
}

// Each row pairs a separate top with full-length trousers and a long-sleeve layer.
const dailyCloset=[
 [63,33,42],[46,45,15],[52,33,15],[47,45,67],
 [56,33,68],[11,45,42],[57,33,67],[63,45,68],
 [46,33,42],[52,45,15],[47,33,42],[55,45,15]
]
const extraPants=[48,41,60,51]
function outfitIdeas(day){
 const n=Math.floor(Date.parse(day)/86400000)
 const offset=(n%dailyCloset.length+dailyCloset.length)%dailyCloset.length
 const history=Object.keys(db.days).filter(key=>key<day).sort().reverse().slice(0,7).map(key=>db.days[key])
 const pool=dailyCloset.slice(offset).concat(dailyCloset.slice(0,offset))
 const recent=([shirt,pants])=>history.some(a=>a.includes(shirt)&&a.includes(pants))
 const ideas=pool.filter(a=>!recent(a)).concat(pool.filter(recent))
 return ideas.flatMap((set,j)=>j%3===2?[set,[ideas[(j+2)%ideas.length][0],extraPants[(offset+Math.floor(j/3))%4],ideas[(j+2)%ideas.length][2]]]:[set])
  .filter(set=>set.every(validPiece))
}
let suggestions,idea
function todayStyle(){
 const day=dateKey()
 suggestions=outfitIdeas(day)
 if(!suggestions.length)return flash(say('暂无可用搭配','No looks available'))
 const stored=db.suggestion
 const index=stored?.day===day?suggestions.findIndex(a=>a.join()===stored.set.join()):-1
 idea={day,index:Math.max(index,0),layer:index<0||stored.layer}
 showIdea()
}
function ideaPieces(){
 return suggestions[idea.index].slice(0,idea.layer?3:2)
}
function showIdea(){
 const set=suggestions[idea.index]
 db.suggestion={day:idea.day,set,layer:idea.layer};persist()
 const pieces=ideaPieces()
 modal(say('今日搭配','Today’s look'),'<div class="todayLook"><div class="todayModel">'+outfitArt(pieces)+'</div><div class="todayPieces">'+set.map((i,j)=>'<div class="'+(j===2&&!idea.layer?'dropped':'')+'">'+img(i)+'<span>'+displayName(i)+'</span></div>').join('')+
 '<button id="layerChoice" aria-pressed="'+idea.layer+'" onclick="idea.layer=!idea.layer;showIdea()">'+(idea.layer?say('脱下外搭','Remove layer'):say('加上外搭','Add layer'))+'</button></div></div>'+
 '<div class="actions"><button id="another" onclick="idea.index=(idea.index+1)%suggestions.length;showIdea()">'+icon('spark')+say('换一套','Next look')+'</button><button id="tryIdea" onclick="trySet(ideaPieces())">'+say('试穿','Try on')+'</button></div>'+
 '<div class="todayLinks"><button id="ideaShuffle" onclick="shuffleLook()">'+icon('shuffle')+'Shuffle</button><button id="wearIdea" onclick="wearIdea()">'+icon('calendar')+say('今天穿这套','Wear today')+'</button></div>')
}
function wearIdea(){
 if(idea.day!==dateKey())return todayStyle()
 trySet(ideaPieces())
 if(!$('#wear').disabled)$('#wear').click()
}
function checkStyleDate(){
 if(today===dateKey())return
 today=dateKey()
 render()
 if(dlg.open&&$('#wearIdea'))todayStyle()
}
window.addEventListener('pageshow',checkStyleDate)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkStyleDate()})
document.addEventListener('pointerdown',checkStyleDate,true)

Object.assign(paths,{hold:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',free:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7M12 14V17'})
let roll
function startRoll(){
 const pools=[[70,63,52,56,46,47,55,11,57,16,53],[33,45,48,51,41,60,44,62],[42,15,67,64,68]].map(a=>a.filter(validPiece))
 const set=pools.map((a,j)=>{
  const worn=look.find(i=>validPiece(i)&&(j===2?outer(i):!outer(i)&&items[i][1]===(j?'B':'T')&&![59,69].includes(i)))
  if(worn!==undefined&&!a.includes(worn))a.push(worn)
  return worn??(j===1?draw(a.slice(0,2)):draw(a))
 })
 roll={pools,set,locks:[false,true,false]}
 modal(say('穿搭扭蛋','Style spin'),'<div class="spinBox"><div id="runway"></div><div id="reels"></div></div><div class="actions spinKeys"><button onclick="games()">'+say('返回','Back')+'</button><button id="wearRoll" onclick="trySet(roll.set)">'+say('试穿','Try on')+'</button><button id="spin" onclick="rollAgain()">'+icon('spark')+say('抽一套','Spin')+'</button></div>')
 updateRoll()
}
function updateRoll(){
 const before=look
 try{
  look=roll.set
  const [a,b]=stageColors()
  $('#runway').style.background='linear-gradient(150deg,'+a+',white 45%,'+b+')'
  $('#runway').innerHTML=picture(0)
 }finally{look=before}
 $('#reels').innerHTML=roll.set.map((i,j)=>'<button aria-pressed="'+roll.locks[j]+'" aria-label="'+displayName(i)+' · '+(roll.locks[j]?say('解锁','Unlock'):say('锁定','Lock'))+'" onclick="lockSlot('+j+')">'+img(i)+'<span>'+icon(roll.locks[j]?'hold':'free')+(roll.locks[j]?say('已锁定','Locked'):say('锁定','Lock'))+'</span></button>').join('')
 localize($('#reels'))
 $('#spin').disabled=roll.locks.every(Boolean)
}
function lockSlot(j){
 roll.locks[j]=!roll.locks[j]
 const el=$('#reels').children[j],i=roll.set[j],held=roll.locks[j]
 el.setAttribute('aria-pressed',held)
 el.setAttribute('aria-label',displayName(i)+' · '+(held?say('解锁','Unlock'):say('锁定','Lock')))
 el.lastChild.innerHTML=icon(held?'hold':'free')+(held?say('已锁定','Locked'):say('锁定','Lock'))
 $('#spin').disabled=roll.locks.every(Boolean)
 chime(held?'on':'off')
}
function rollAgain(){
 if(roll.locks.every(Boolean))return
 const old=roll.set
 roll.set=old.map((i,j)=>roll.locks[j]?i:draw(roll.pools[j].filter(n=>n!==i)))
 updateRoll();chime('play')
 if(!motion())return
 roll.set.forEach((i,j)=>{
  if(roll.locks[j])return
  const el=$('#reels').children[j].firstChild
  el.animate([{transform:'translateY(-88%)',opacity:0},{transform:'translateY(9%)',opacity:1,offset:.74},{transform:'none'}],{duration:250+85*j,easing:'ease-out'})
 })
 animatePlay($('#runway .figure'))
 glitter($('#runway'),true)
}
function glitter(parent,large=false){
 if(!motion()||!parent)return
 parent.querySelectorAll('.glints').forEach(el=>el.remove())
 const fx=document.createElement('div');fx.className='glints';fx.setAttribute('aria-hidden','true')
 parent.append(fx)
 const n=large?16:6
 for(let j=0;j<n;j++){
  const star=document.createElement('i')
  star.style.cssText='left:'+((j%2?72:7)+Math.random()*18)+'%;top:'+(20+Math.random()*62)+'%;width:'+(8+Math.random()*11)+'px'
  fx.append(star)
  star.animate([{opacity:0,transform:'scale(.15)'},{opacity:1,transform:'translateY(-9px) scale(1.1) rotate(35deg)',offset:.35},{opacity:0,transform:'translateY(-30px) scale(.2) rotate(90deg)'}],{duration:large?700:420,delay:j*12,fill:'both'})
 }
 setTimeout(()=>fx.remove(),1000)
}
function reward(){
 const host=$('#body')
 if(!host||!dlg.open)return
 glitter(host,true)
 const badge=document.createElement('div')
 badge.className='prizePop';badge.setAttribute('role','status')
 badge.innerHTML=icon('cup')+($('#matchScore')?say('复刻成功','Perfect match'):mode==='day'?say('印章已领取','Stamp collected'):mode==='trio'?say('搭配已收录','Look collected'):say('冠军诞生','Winner'))
 host.append(badge)
 if(motion())badge.animate([{opacity:0,transform:'translate(-50%,12px) scale(.8)'},{opacity:1,transform:'translate(-50%,-4px) scale(1.05)',offset:.22},{transform:'translate(-50%,0)',opacity:1,offset:.76},{transform:'translate(-50%,-12px)',opacity:0}],{duration:1250,fill:'both'})
 setTimeout(()=>badge.remove(),1250)
}
document.addEventListener('pointerdown',e=>{
 const button=e.target.closest('button:not(:disabled)')
 if(!button||!motion()||e.button!==0)return
 button.animate([{scale:'1'},{scale:'.94',offset:.32},{scale:'1.025',offset:.75},{scale:'1'}],{duration:210,easing:'ease-out'})
},{passive:true})

paths.shuffle='M3 6H6C11 6 13 18 18 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9'
const edits={
 warm:[
  [[63,33,42],'蜜桃白','Peach & white'],[[11,45,15],'樱桃红','Cherry'],
  [[70,48],'芭蕾粉','Ballet pink'],[[16,44],'玫瑰粉','Rose'],[[43,42],'柔粉针织','Pink knit'],
  [[55,33,68],'正红叠穿','Poppy'],[[10,45],'可可棕','Cocoa'],
  [[40,62],'烟粉缎光','Dusty rose'],[[66],'石榴红','Garnet']
 ],
 cool:[
  [[47,33,67],'孔雀蓝','Peacock'],[[46,45],'深紫夜色','Deep plum'],
  [[7,41],'海盐蓝','Ocean blue'],[[65,67],'蓝调针织','Blue knit'],
  [[57,45,67],'冰蓝白','Arctic blue'],[[46,33,61],'紫黑蕾丝','Plum lace'],
  [[71],'雪白','Snow'],[[63,48],'靛蓝白','Indigo'],[[18],'午夜蓝','Midnight']
 ]
}
let currentEdit=[]
function shuffleLook(){
 const tone=db.shuffleTone==='cool'?'cool':'warm'
 modal('Shuffle','<div id="shadeBar">'+['warm','cool'].map((t,j)=>'<button data-tone="'+t+'" onclick="dealEdit(this.dataset.tone)"><i></i>'+[say('暖色系','Warm'),say('冷色系','Cool')][j]+'</button>').join('')+'</div><div id="editCards"></div><button id="redeal" onclick="dealEdit(db.shuffleTone)">'+icon('shuffle')+say('再换四套','Shuffle again')+'</button>')
 dealEdit(tone)
}
function dealEdit(tone){
 db.shuffleTone=tone;persist()
 const root=$('#editCards')
 const options=edits[tone].filter(([set])=>set.every(validPiece))
 const fresh=options.filter(x=>!currentEdit.includes(x))
 const drawFrom=list=>deal(list.filter(x=>fresh.includes(x)))[0]||draw(list)
 // Two black-trouser looks, a second silhouette and a dress on every draw.
 const pants=options.filter(([set])=>set.includes(33)||set.includes(45))
 const other=options.filter(x=>!pants.includes(x))
 const dress=([set])=>set.some(i=>items[i][1]==='D')
 const pair=deal([[pants[0],pants[1]],[pants[2],pants[3]]].filter(batch=>batch.every(x=>fresh.includes(x))))[0]||deal(pants).slice(0,2)
 currentEdit=[...pair,drawFrom(other.filter(x=>!dress(x))),drawFrom(other.filter(dress))].filter(Boolean)
 root.dataset.tone=tone
 document.querySelectorAll('#shadeBar button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tone===tone))
 root.innerHTML=currentEdit.map(([set,zh,en],k)=>'<button aria-label="'+say('试穿 ','Try on ')+set.map(displayName).join(' + ')+'" onclick="chooseEdit('+k+')">'+outfitArt(set)+'<span>'+say(zh,en)+'</span></button>').join('')
 if(motion())Array.from(root.children).forEach((el,k)=>el.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,delay:35*k,fill:'backwards'}))
 chime('play')
}
function chooseEdit(k){
 view=0
 trySet(currentEdit[k][0])
 glitter(stage,true)
}

const enText={...config.strings,...Object.fromEntries(config.pieces.map(p=>[p.name,p.en]))}
const words=new RegExp(Object.keys(enText).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu')
function translate(s){
 if(!/[一-龥]/.test(s))return s
 if(!Object.hasOwn(enText,s))s=s.replace(/^(收藏|查看|脱下)(?=\S)/,'$1 ').replace(/详情$/,' details')
 return s.replace(words,k=>enText[k])
}
function matchesItem(i,q){
 const s=items[i].slice(0,4).join(' ')
 return (s+' '+translate(s)).toLowerCase().includes(q.trim().toLowerCase())
}
const pref='lang:'+config.id,queryLang=new URLSearchParams(location.search).get('lang')
let english=(['en','zh'].includes(queryLang)?queryLang:(safeRead(pref)||(config.lang)))==='en'
function language(){
 document.documentElement.lang=english?'en':'zh-CN'
 document.title=config.title
 profile.setAttribute('aria-label',english?'Menu':'菜单')
 search.placeholder=english?'Search by item, color or shop':'搜索单品、颜色或店铺'
 search.setAttribute('aria-label',english?'Search closet':'搜索衣橱')
 $('dialog .round').setAttribute('aria-label',english?'Close':'关闭')
 try{localStorage.setItem(pref,english?'en':'zh')}catch{}
}
function switchLanguage(){
 dlg.close();english=!english;language()
 const url=new URL(location.href)
 url.searchParams.delete('lang')
 try{history.replaceState(null,'',url)}catch{}
 render()
}
function localize(root){
 if(!english)return
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 for(let n;n=walk.nextNode();){const t=translate(n.data);if(t!==n.data)n.data=t}
 for(const el of root.querySelectorAll('[title],[aria-label],[placeholder],[alt],[download]')){
  for(const attr of ['title','aria-label','placeholder','alt','download']){
   const v=el.getAttribute(attr)
   if(v&&translate(v)!==v)el.setAttribute(attr,translate(v))
  }
 }
}
const renderCN=render,previewCN=preview,modalCN=modal,flashCN=flash,infoCN=info
render=(...args)=>{renderCN(...args);localize($('header'));localize($('main'))}
preview=(...args)=>{previewCN(...args);localize($('aside'))}
modal=(...args)=>{modalCN(...args);localize(dlg)}
info=(...args)=>{infoCN(...args);localize(dlg)}
flash=s=>flashCN(english?translate(s):s)
language()

;
// Dominant hue, lightness and RGB range from each catalog cutout.
function stageColors(){
 const dress=look.find(i=>items[i][1]==='D')
 const shirt=look.find(i=>items[i][1]==='T'&&!outer(i))
 const coat=look.find(outer),bottom=look.find(i=>items[i][1]==='B')
 const top=coat??shirt??dress??bottom
 if(top==null)return ['#ffcfd9','#e3dcfa']
 const lower=bottom??dress??shirt??top
 const tone=i=>{
   const [h,l,c]=garmentTones[i]||[0,50,0]
   if(c<12&&i!==51)return l>70?[210,77,90]:[245,41,85]
   return [h>=10&&h<50?356:h,Math.min(96,66+c*.26),87+Math.min(5,l*.065)]
 }
 const a=tone(top),b=tone(lower)
 const delta=Math.abs(a[0]-b[0])
 if(delta<25||delta>335){
   b[0]+=b[0]>300?-45:b[0]<40?-38:44
   b[1]=Math.min(79,b[1]+12)
 }
 const tint=([h,s,l])=>'hsl('+h+' '+s+'% '+l+'%)'
 return [tint(a),tint(b)]
}
const fixedPreview=preview
let lastScene=''
preview=()=>{
 const key=JSON.stringify([look,view,fitStrength(),english,db.still,db.days[today],saved(),!!undoStack.length,tab])
 if(lastScene===key&&stage.querySelector('.figure'))return
 lastScene=key
 const [a,b]=stageColors()
 const main=$('main')
 main.style.setProperty('--halo-top',a)
 main.style.setProperty('--halo-base',b)
 fixedPreview()
}

const originalMenu=menu
menu=()=>{
 originalMenu()
 const field=document.createElement('input')
 field.id='closetTitle';field.maxLength=48;field.value=config.title
 field.setAttribute('aria-label',say('衣橱名称','Closet name'))
 $('#body').prepend(field)
 const actions=document.createElement('div')
 actions.className='tryActions'
 actions.innerHTML='<button class="primary" onclick="tryStudio()">'+say('AI 试穿','AI try-on')+'</button>'+(config.sheets?.[4]?'<button onclick="trySet([4]);rotateTo(0)">'+say('男士示例','Men’s demo')+'</button>':'')
 $('#body').prepend(actions)
 const dl=$('#body [onclick="downloadCloset()"]');field.after(dl);dl.style.color='#7a1c2e'
}
profile.onclick=menu
if(new URLSearchParams(location.search).get('model')==='man'&&config.sheets?.[4])look=[4]
render()
