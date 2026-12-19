// Keep the unmodified template for standalone exports. Never serialize the live DOM.
const sourceHTML='<!doctype html>\n'+document.documentElement.outerHTML
const config=JSON.parse(document.getElementById('wardrobe').textContent)
const catalog=[],items=[],pics=[],assets=[],garmentTones={}
const windowBase=config.base||''
const safeRead=k=>{try{return localStorage.getItem(k)}catch{return null}}
function install(p){
 const i=p.id
 catalog[i]=p
 items[i]=[p.name,p.slot==='outer'?'T':p.slot,p.size,p.brand||'Studio',p.note||'']
 pics[i]=p.picture
 assets[i]=p.views
 garmentTones[i]=p.tone
}
config.pieces.forEach(install)
const sample=()=>config.sheet&&look.length===3&&[63,33,67].every(i=>look.includes(i))
const studioView=v=>`<svg class="figure studioView" role="img" aria-label="${angles[v]}" viewBox="0 0 410 1024"><image x="${205-[322,764,1209][v]}" width="1536" height="1024" href="data:image/png;base64,${config.sheet}"/></svg>`
const hasViews=()=>!!aiSheet()||!!customViews()||sample()||!!windowBase&&look.every(i=>accessory(i)||assets[i]?.length===3)
function board(){
 const outerwear=look.find(outer),upper=look.find(i=>items[i][1]==='T'&&!outer(i))
 const lower=look.find(i=>items[i][1]==='B'),dress=look.find(i=>items[i][1]==='D')
 const accessoryId=look.find(accessory)
 const layer=(i,x,y,w,h)=>i==null?'':`<image data-layer="${i}" x="${x}" y="${y}" width="${w}" height="${h}" href="${productURL(i)}"/>`
 const set=look.length>1
 const content=layer(dress,outerwear!=null?246:72,62,outerwear!=null?286:396,766)+layer(lower,84,upper==null?102:338,372,upper==null?668:506)+layer(upper,outerwear!=null?260:80,set?50:172,outerwear!=null?260:380,set?290:514)+layer(outerwear,set?4:76,set?40:165,set?240:388,set?292:490)+layer(accessoryId,365,420,144,140)
 return `<svg class="figure board" role="img" aria-label="${names(look)}" viewBox="0 0 540 900"><g>${content||'<text x="270" y="450" text-anchor="middle" font-size="32" fill="#7a1c2e">'+'Pick a piece'+'</text>'}</g></svg>`
}
function downloadCloset(){
 const copy={...config,title:document.querySelector('#closetTitle')?.value.trim()||config.title,lang:'en',id:crypto.randomUUID(),start:look.filter(owned)}
 if((config.looks||config.base||config.pieces.some(p=>p.id>=72))&&!confirm('This file includes your added photos. Download locally?'))return
 const payload=JSON.stringify(copy).replaceAll('<','\\u003c')
 const html=sourceHTML.replace(/(<script id="wardrobe" type="application\/json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+payload+b)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
 link.download=copy.title.replace(/[^\p{L}\d -]/gu,'')+'.html'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
function addPiece(){
 modal('Add piece',`<form id="newPiece" class="studio">
 <label>${'Garment photo'}<input required type="file" accept="image/png,image/jpeg,image/webp" id="filePiece"></label>
 <label>${'Name'}<input maxlength="48" required id="pieceName"></label>
 <label>${'Category'}<select id="pieceSlot">${['T','B','D','outer'].map((s,i)=>'<option value="'+s+'">'+(['Top','Bottom','Dress','Outerwear'])[i]+'</option>').join('')}</select></label>
 <label>${'Size'}<select id="pieceSize">${['XS','S','M','L','XL','One size'].map(s=>'<option value="'+s+'">'+s+'</option>').join('')}</select></label>
 <p>${'This session only. Download your closet to keep new pieces.'}</p>
 <button class="primary">${'Add to closet'}</button><p role="alert"></p></form>`)
 $('#newPiece').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,button=form.querySelector('button')
  button.disabled=true
  try{
   const name=$('#pieceName').value.trim()
   if(!name||/[<>"'&]/.test(name))throw Error('Use plain text for the name.')
   const photo=await createImageBitmap($('#filePiece').files[0])
   if(!form.isConnected||!dlg.open)return
   const c=document.createElement('canvas'),r=Math.min(1,800/Math.max(photo.width,photo.height))
   c.width=Math.max(1,Math.round(photo.width*r));c.height=Math.max(1,Math.round(photo.height*r))
   c.getContext('2d').drawImage(photo,0,0,c.width,c.height);photo.close()
   const p={id:items.length,name,picture:c.toDataURL('image/webp',.92).split(',')[1],slot:$('#pieceSlot').value,size:$('#pieceSize').value,tone:[0,60,0]}
   config.pieces.push(p);install(p);dlg.close();showTab(0);pick(p.id)
  }catch(err){form.querySelector('[role=alert]').textContent=err.message||'Choose another photo.'}
  finally{button.disabled=false}
 }
}

function outfitKey(){return [...look].sort((a,b)=>a-b).join('-')}
function customViews(){return config.looks?.[outfitKey()]}
function customView(v){
 return `<svg class="figure studioView" role="img" aria-label="${angles[v]}" viewBox="0 0 540 900"><image x="0" y="12" width="540" height="876" href="${customViews()[v]}"/></svg>`
}
async function localPhoto(file){
 const photo=await createImageBitmap(file)
 const c=document.createElement('canvas'),r=Math.min(1,1560/Math.max(photo.width,photo.height))
 c.width=Math.max(1,Math.round(photo.width*r));c.height=Math.max(1,Math.round(photo.height*r))
 c.getContext('2d').drawImage(photo,0,0,c.width,c.height);photo.close()
 return c.toDataURL('image/webp',.92)
}
function attachViews(){
 const key=outfitKey()
 modal('Add outfit views',`<form class="studio" id="attach">
 ${angles.map((name,i)=>'<label>'+name+'<input type="file" required accept="image/jpeg,image/png,image/webp"></label>').join('')}
 <p>${'Download your closet to keep these photos. Anyone with the file can see them.'}</p>
 <button class="primary">${'Use photos'}</button><p role="alert"></p></form>`)
 $('#attach').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,button=form.querySelector('button')
  button.disabled=true
  try{
   const photos=await Promise.all([...form.querySelectorAll('input')].map(input=>localPhoto(input.files[0])))
   if(!form.isConnected||!dlg.open)return
   config.looks??={}
   config.looks[key]=photos
   dlg.close();view=0;lastScene='';render(true)
  }catch(err){form.querySelector('[role=alert]').textContent='Check the image files'}
  finally{button.disabled=false}
 }
}
