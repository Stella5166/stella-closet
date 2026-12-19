// A single sheet keeps identity and scale consistent across the three cameras.
function productURL(i){return 'data:image/'+(catalog[i].mime||'webp')+';base64,'+pics[i]}
function aiSheet(){return config.sheets?.[outfitKey()]}
function aiView(v){
 return `<svg class="figure studioView aiView" role="img" aria-label="AI · ${angles[v]}" viewBox="0 0 512 1024" overflow="hidden"><image x="${-512*v}" width="1536" height="1024" preserveAspectRatio="none" href="data:image/png;base64,${aiSheet()}"/></svg>`
}
let sessionPortrait=''
function tryStudio(){
 const ids=look.filter(owned)
 modal('AI try-on',`<form class="studio" id="requestAI">
 <label>${'Model'}<select id="casting">
 <option value="reference">${'Use my photo'}</option>
 <option value="man">${'Generate a male model'}</option>
 <option value="woman">${'Generate a female model'}</option></select></label>
 <label id="refLabel">${sessionPortrait?'Photo selected · replace':'One photo, ideally full length'}<input type="file" id="person" accept="image/jpeg,image/png,image/webp"></label>
 <label>${'Clothing'}<select id="productMode">
 <option value="new">${'Upload a product photo'}</option>
 ${ids.length?'<option value="rack">'+'Current outfit'+' ('+ids.length+')</option>':''}
 </select></label>
 <div id="newProduct"><input aria-label="${'Product photo'}" type="file" id="product" accept="image/jpeg,image/png,image/webp">
 <select aria-label="${'Category'}" id="category">${['T','B','D','outer'].map((s,i)=>'<option value="'+s+'">'+(['Top','Bottom','Dress','Outerwear'])[i]+'</option>').join('')}</select></div>
 <div id="chosenPieces" hidden>${ids.map(img).join('')}</div>
 <p>${'Give this file to $stella-closet in Codex to generate three views. It contains photos and stays local until shared. Hidden details are estimated.'}</p>
 <button class="primary">${'Download try-on request'}</button>
 ${sessionPortrait?'<button type="button" id="forgetRef">'+'Forget photo'+'</button>':''}
 <div role="status"></div></form>`)
 const form=$('#requestAI'),photo=$('#person'),file=$('#product'),model=$('#casting'),source=$('#productMode')
 function sync(){
  const own=model.value==='reference',upload=source.value==='new'
  $('#refLabel').hidden=!own;photo.required=own&&!sessionPortrait
  $('#newProduct').hidden=!upload;file.required=upload
  $('#chosenPieces').hidden=upload
 }
 model.onchange=source.onchange=sync;sync()
 if($('#forgetRef'))$('#forgetRef').onclick=()=>{sessionPortrait='';tryStudio()}
 form.onsubmit=async e=>{
  e.preventDefault()
  const btn=form.querySelector('.primary'),status=form.querySelector('[role=status]')
  const cast=model.value,local=source.value==='new',slot=$('#category').value,product=file.files[0]
  btn.disabled=true;status.textContent=''
  try{
   let ref=''
   if(cast==='reference')ref=photo.files[0]?await localPhoto(photo.files[0]):sessionPortrait
   const products=local?[{slot,photo:await localPhoto(product)}]:ids.map(i=>({slot:catalog[i].slot,photo:productURL(i)}))
   if(!form.isConnected||!dlg.open)return
   if(ref)sessionPortrait=ref
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'stella-tryon-1',model:cast,reference:ref,products})],{type:'application/json'}))
   link.download='stella-tryon.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   status.textContent='Ready to attach in Codex.'
  }catch{status.textContent='Could not read the image. Try another photo.'}
  finally{btn.disabled=false}
 }
}
