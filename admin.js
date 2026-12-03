(()=>{
 const cfg=window.SAAS_CONFIG||{}, $=id=>document.getElementById(id);let token=sessionStorage.getItem('jemputan_token')||localStorage.getItem('jemputan_token')||'',me=null,current=null,content={};
 const K=['groomName','brideName','eventDate','eventTime','venueName','venueAddress','mapsUrl','title','slug','openingText','welcomeText','invitationText','musicUrl','mapsEmbed','coverTitle','coverTagline','bismillah','coverButtonText','heroImage','shareImageUrl','shareVersion'],C=['whatsappFloralFrame'],B=['showHero','showCountdown','showWelcome','showDetails','showMap','showRsvp','showGallery','showWishes','showFooter','musicOff'];let pend=0;const bar=on=>{pend+=on?1:-1;$('bar').className=pend>0?'on':'end';};const store=t=>{sessionStorage.setItem('jemputan_token',t);if($('remember')&&$('remember').checked)localStorage.setItem('jemputan_token',t);},clearTok=()=>{sessionStorage.removeItem('jemputan_token');localStorage.removeItem('jemputan_token');};const busy=async(b,t,fn)=>{const o=b.textContent;b.disabled=true;b.textContent=t;try{return await fn();}finally{b.disabled=false;b.textContent=o;}};
 const publicBase=()=>String(cfg.PUBLIC_BASE_URL||new URL('./',location.href).href).replace(/\?.*$/,'').replace(/\/?$/,'/');
 const shareUrl=(s,v)=>publicBase()+'s/'+encodeURIComponent(s) +'/?v='+encodeURIComponent(v||Date.now());
 const call=async(action,data={})=>{bar(1);try{return await call0(action,data);}finally{bar(0);}};const call0=async(action,data={})=>{if(!cfg.API_URL||cfg.API_URL.includes('PASTE_'))throw new Error('Masukkan Apps Script Web App URL dalam saas-config.js dahulu.');let r;try{r=await fetch(cfg.API_URL,{method:'POST',body:JSON.stringify({action,token,...data}),signal:AbortSignal.timeout(action==='uploadImage'?90000:30000)});}catch(e){throw new Error('Tidak dapat menghubungi Google Apps Script. Semak URL API, deployment dan sambungan internet.');}let j;try{j=await r.json();}catch(e){throw new Error('Respons API bukan JSON. Deploy semula Apps Script sebagai Web App dan pilih New version.');}if(!j.ok)throw new Error(j.error||'Permintaan gagal.');return j;};
 const toast=m=>{$('toast').textContent=m;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2800)};
 function showLogin(){ $('loginView').classList.remove('hidden');$('appView').classList.add('hidden'); }
 function showApp(){ $('loginView').classList.add('hidden');$('appView').classList.remove('hidden');$('userEmail').textContent=me.email;$('settingsEmail').textContent=me.email; }
 document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.auth;document.querySelectorAll('[data-auth]').forEach(x=>x.classList.toggle('active',x===b));$('loginPanel').classList.toggle('hidden',mode!=='login');$('registerPanel').classList.toggle('hidden',mode!=='register');$('loginError').textContent='';$('registerError').textContent='';}));
 document.querySelectorAll('[data-eye]').forEach(b=>b.addEventListener('click',()=>{const input=$(b.dataset.eye);if(!input)return;input.type=input.type==='password'?'text':'password';b.textContent=input.type==='password'?'◉':'◎';b.setAttribute('aria-label',input.type==='password'?'Papar kata laluan':'Sembunyikan kata laluan');}));
 async function start(){if(!token)return showLogin();$('loginView').classList.add('hidden');try{const r=await call('me');me=r.user;}catch(e){token='';clearTok();return showLogin();}showApp();try{await refresh();}catch(e){toast(e.message);['recentList','allList'].forEach(i=>$(i).innerHTML='<div class="empty">'+esc(e.message)+'<br><br><button class="btn secondary" onclick="location.reload()">Cuba lagi</button></div>');}}
 $('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('loginError').textContent='Sedang log masuk…';e.submitter.disabled=true;try{const r=await call('login',{email:$('email').value,password:$('password').value});token=r.token;store(token);me=r.user;showApp();await refresh();$('loginError').textContent='';}catch(err){$('loginError').textContent=err.message;}finally{e.submitter.disabled=false;}});
 $('registerForm').addEventListener('submit',async e=>{e.preventDefault();const password=$('registerPassword').value,confirm=$('registerConfirm').value,email=$('registerEmail').value.trim().toLowerCase();if(!email){$('registerError').textContent='Sila masukkan email.';return;}if(password.length<10){$('registerError').textContent='Kata laluan mesti sekurang-kurangnya 10 aksara.';return;}if(password!==confirm){$('registerError').textContent='Kata laluan tidak sepadan.';return;}const b=e.submitter||$('registerSubmit');b.disabled=true;b.textContent='Sedang mencipta akaun…';$('registerError').textContent='';try{const r=await call('register',{email,password});token=r.token;store(token);me=r.user;showApp();try{await refresh();}catch(refreshError){console.error(refreshError);toast('Akaun berjaya dicipta. Dashboard belum dapat memuatkan data; semak Apps Script.');}if(!$('registerError').textContent)toast('Akaun berjaya dicipta. Selamat datang ke Jemputan!');}catch(err){$('registerError').textContent=err.message;}finally{b.disabled=false;b.textContent='Cipta akaun';}});

 $('logoutBtn').onclick=async()=>{try{await call('logout')}catch(e){}token='';clearTok();showLogin();};
 async function refresh(){const r=await call('listWeddings');const list=r.weddings||[];$('statTotal').textContent=list.length;$('statPublished').textContent=list.filter(x=>x.status==='published').length;$('statDraft').textContent=list.filter(x=>x.status!=='published').length;renderList(list,'recentList');renderList(list,'allList');}
 function renderList(list,id){const el=$(id);if(!list.length){el.innerHTML='<div class="empty">Belum ada jemputan. Cipta jemputan pertama anda.</div>';return;}el.innerHTML=list.map(w=>`<div class="wedding-row"><div><div class="wedding-title">${esc(w.title||w.slug)}</div><div class="muted" style="font-size:11px;margin-top:4px">s/${esc(w.slug)}/</div></div><div style="display:flex;align-items:center;gap:10px"><span class="pill ${w.status==='published'?'published':''}">${esc(w.status)}</span>${w.status==='published'?`<button class="btn ghost" data-link="${esc(w.slug)}" data-link-version="${esc(w.shareVersion||'')}" data-link-url="${esc(w.sharePageUrl||'')}">Pautan</button>`:''}<button class="btn secondary" data-edit="${esc(w.id)}">Edit</button></div></div>`).join('');el.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(b.dataset.edit));el.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>showLink(b.dataset.link,b.dataset.linkVersion,b.dataset.linkUrl));}
 function nav(view){['overview','websites','editor','settings'].forEach(v=>$(v+'View').classList.toggle('hidden',v!==view));document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.view===view));}
 document.querySelectorAll('.nav').forEach(n=>n.onclick=()=>nav(n.dataset.view));
 $('newWeddingBtn').onclick=$('newWeddingBtn2').onclick=()=>{$('createModal').classList.remove('hidden');$('createError').textContent='';if(me.role!=='platform_admin'){ $('createForm').elements.ownerEmail.value=me.email;$('createForm').elements.ownerEmail.readOnly=true;$('createForm').elements.ownerPassword.closest('label');$('createForm').elements.ownerPassword.required=false;$('createForm').elements.ownerPassword.disabled=true;$('createForm').elements.ownerPassword.previousElementSibling.textContent='Owner password (managed by existing account)';}else{$('createForm').elements.ownerEmail.readOnly=false;$('createForm').elements.ownerPassword.disabled=false;$('createForm').elements.ownerPassword.required=true;}};
 $('closeModal').onclick=()=>$('createModal').classList.add('hidden');
 $('createForm').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);try{const r=await call('createWedding',{title:f.get('title'),groomName:f.get('groomName'),brideName:f.get('brideName'),slug:f.get('slug'),ownerEmail:f.get('ownerEmail'),ownerPassword:f.get('ownerPassword')});$('createModal').classList.add('hidden');e.target.reset();await refresh();toast('Website jemputan berjaya dicipta');await openEditor(r.wedding.id);}catch(err){$('createError').textContent=err.message;}});
 async function openEditor(id){try{const r=await call('getWedding',{weddingId:id});current=r.wedding;content=r.wedding.content;fillForm(content);$('editorTitle').textContent=content.title||'Edit jemputan';$('editorSlug').textContent='Slug jemputan: '+content.slug;nav('editor');setPreviewStage('cover');updatePreview();}catch(e){toast(e.message);}}
 function fillForm(c){const f=$('editorForm');[...K].forEach(k=>{if(f.elements[k])f.elements[k].value=c[k]||'';});updateCoupleNameSamples();f.elements.gallery.value=(c.gallery||[]).join('\n');renderUploadPreviews(c);B.forEach(k=>f.elements[k].checked=k==='musicOff'?!!c[k]:c[k]!==false);C.forEach(k=>{if(f.elements[k])f.elements[k].checked=c[k]!==false;});const design=c.design||'classic';f.querySelectorAll('input[name=design]').forEach(x=>x.checked=x.value===design);['forest','sage','cream','gold'].forEach(k=>f.elements[k].value=(c.theme||{})[k]||({forest:'#294637',sage:'#71866c',cream:'#f7f3e9',gold:'#b99b60'}[k]));const isBlueSerenity=design==='customFloral';
 ['customBg','customAccent','customText'].forEach(k=>{if(f.elements[k]){const defaults={customBg:'#EAF3FA',customAccent:'#5E83A5',customText:'#294B68'};const oldPink={customBg:'#fff8f5',customAccent:'#bd7f8b',customText:'#49343b'};const saved=(c.theme||{})[k];f.elements[k].value=(isBlueSerenity&&(!saved||saved.toLowerCase()===oldPink[k].toLowerCase()))?defaults[k]:(saved||defaults[k]);}});}

 function driveImageFallback(img){
  const src=img.getAttribute('src')||'';let id='';
  try{const u=new URL(src,location.href);id=u.searchParams.get('id')||((u.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/)||[])[1]||'');}catch(e){}
  if(!id||!/(^|\.)drive\.google\.com$/.test((()=>{try{return new URL(src,location.href).hostname}catch(e){return ''}})()))return;
  const fallback='https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w1600';
  img.addEventListener('error',()=>{if(!img.dataset.driveFallbackTried&&fallback!==img.src){img.dataset.driveFallbackTried='1';img.src=fallback;}else{img.classList.add('upload-image-error');img.alt='Gambar tidak dapat dipaparkan — semak akses Google Drive';}},{once:false});
 }
 function renderUploadPreviews(c){
  const hero=$('heroPreview'),grid=$('galleryPreview');
  if(hero){hero.innerHTML=c.heroImage?`<img src="${esc(c.heroImage)}" alt="Pratonton gambar utama">`:'';hero.querySelectorAll('img').forEach(driveImageFallback);}
  if(grid){grid.innerHTML=(c.gallery||[]).map((u,i)=>`<figure><img src="${esc(u)}" alt="Galeri ${i+1}" loading="lazy"><button type="button" data-remove-photo="${i}" aria-label="Buang gambar">×</button></figure>`).join('');grid.querySelectorAll('img').forEach(driveImageFallback);}
  if(grid)grid.querySelectorAll('[data-remove-photo]').forEach(b=>b.onclick=()=>{const a=readForm().gallery;a.splice(Number(b.dataset.removePhoto),1);$('editorForm').elements.gallery.value=a.join('\n');renderUploadPreviews({...readForm(),gallery:a});updatePreview();});
 }
 async function fileData(file){
  if(!file||!String(file.type||'').startsWith('image/'))throw new Error('Pilih fail gambar yang sah.');
  if(file.size>25*1024*1024)throw new Error('Gambar asal melebihi 25 MB. Pilih gambar yang lebih kecil.');
  let blob=null;
  if(window.createImageBitmap){
   let bitmap;
   try{
    bitmap=await createImageBitmap(file);
    const maxSide=1800,scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const toBlob=q=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Gagal memproses gambar.')),'image/jpeg',q));
    blob=await toBlob(.86);
    if(blob.size>2.75*1024*1024)blob=await toBlob(.76);
    if(blob.size>2.9*1024*1024)blob=await toBlob(.66);
   }catch(err){if(file.size>2.9*1024*1024)throw new Error('Gagal mengecilkan gambar secara automatik. Cuba gambar JPG/PNG yang lebih kecil.');}
   finally{try{bitmap&&bitmap.close();}catch(e){}}
  }
  if(!blob){if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type))throw new Error('Format gambar ini tidak dapat diproses. Sila pilih JPG, PNG atau WebP.');if(file.size>2.9*1024*1024)throw new Error('Pelayar ini tidak dapat mengecilkan gambar besar. Pilih gambar bawah 3 MB.');blob=file;}
  if(blob.size>2.9*1024*1024)throw new Error('Gambar masih melebihi had 3 MB selepas dikecilkan.');
  const dataUrl=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new Error('Gagal membaca gambar.'));r.readAsDataURL(blob);});
  return {name:(file.name||'jemputan-photo').replace(/\.[^.]+$/,'')+'.jpg',mimeType:blob.type||'image/jpeg',data:dataUrl.split(',')[1]};
 }
 async function uploadImage(file){const data=await fileData(file);const r=await call('uploadImage',{image:data});if(!r.url)throw new Error('Upload selesai tetapi URL gambar tidak diterima.');return r.url;}
 $('galleryUpload').addEventListener('change',async e=>{
  const files=[...e.target.files];if(!files.length)return;const b=e.target,status=$('galleryUploadStatus');b.disabled=true;
  try{
   let list=readForm().gallery;if(list.length+files.length>12)throw new Error('Galeri maksimum 12 gambar.');
   $('editorForm').elements.showGallery.checked=true;setPreviewStage('invite');
   for(let i=0;i<files.length;i++){
    const file=files[i];if(status)status.textContent=`Memproses gambar ${i+1}/${files.length}: ${file.name}`;
    const url=await uploadImage(file);list.push(url);$('editorForm').elements.gallery.value=list.join('\n');
    renderUploadPreviews({...readForm(),gallery:list});updatePreview();
   }
   if(status)status.textContent=`${files.length} gambar berjaya dimuat naik. Pratonton galeri telah dikemas kini.`;
   setPreviewStage('invite');updatePreview();toast('Gambar berjaya dimuat naik dan dipaparkan dalam pratonton.');
  }catch(err){if(status)status.textContent='Upload tidak berjaya: '+err.message;toast('Upload galeri gagal: '+err.message);}
  finally{b.disabled=false;b.value='';}
 });
 $('heroUpload').addEventListener('change',async e=>{
  const file=e.target.files&&e.target.files[0];if(!file)return;const b=e.target;b.disabled=true;
  try{toast('Memproses gambar utama…');const url=await uploadImage(file);$('editorForm').elements.heroImage.value=url;renderUploadPreviews(readForm());updatePreview();toast('Gambar utama berjaya dimuat naik.');}
  catch(err){toast('Upload gambar utama gagal: '+err.message);}finally{b.disabled=false;b.value='';}
 });
 function updateCoupleNameSamples(){
  const f=$('editorForm');if(!f)return;
  const first=v=>{const clean=String(v||'').trim();return clean?Array.from(clean)[0].toLocaleUpperCase('ms-MY'):'?';};
  const a=first(f.elements.groomName?.value),b=first(f.elements.brideName?.value);
  document.querySelectorAll('[data-couple-initials]').forEach(el=>{const separator=el.textContent.includes('+')?'+':el.textContent.includes('/')?'/':'&';el.textContent=a+' '+separator+' '+b;});
 }
 function readForm(){const f=$('editorForm'),o={};[...K].forEach(k=>o[k]=f.elements[k].value.trim());o.gallery=f.elements.gallery.value.split('\n').map(x=>x.trim()).filter(Boolean);B.forEach(k=>o[k]=f.elements[k].checked);C.forEach(k=>{if(f.elements[k])o[k]=f.elements[k].checked;});o.design=f.elements.design.value||'classic';o.theme={};['forest','sage','cream','gold','customBg','customAccent','customText'].forEach(k=>{if(f.elements[k])o.theme[k]=f.elements[k].value;});return o;}
 $('editorForm').addEventListener('input',e=>{if(e.target.name==='groomName'||e.target.name==='brideName')updateCoupleNameSamples();updatePreview();});
 let pvT,pvStage='cover',pvRenderSeq=0;
 const stageLabels={cover:'Pratonton halaman pembukaan',invite:'Pratonton selepas Buka Jemputan',whatsapp:'Pratonton gambar WhatsApp'};
 function setPreviewStatus(message,isError=false){const el=$('pvStatus');if(!el)return;el.textContent=message;el.classList.toggle('error',!!isError);}
 function sendPreviewToFrame(c){
  const frame=$('pv'),target=frame&&frame.contentWindow,stage=pvStage==='whatsapp'?'cover':pvStage;
  if(!target){setPreviewStatus('Pratonton belum tersedia. Muat semula Dashboard. ',true);return false;}
  // Preferred: call an exposed same-origin render function. Fallback: postMessage handshake.
  try{
   if(typeof target.__setJemputanPreview==='function'){
    const ok=target.__setJemputanPreview(c,stage);
    if(ok){setPreviewStatus('Pratonton dikemas kini secara langsung');return true;}
   }
  }catch(err){console.warn('Direct preview call:',err);}
  try{target.postMessage({jemputanPreview:c,previewStage:stage},location.origin);setPreviewStatus('Mengemas kini pratonton…');return true;}
  catch(err){setPreviewStatus('Pratonton tidak dapat dimuatkan. Semak fail invite.html dan public.js di GitHub Pages.',true);console.error(err);return false;}
 }
 function setPreviewStage(stage){pvStage=['cover','invite','whatsapp'].includes(stage)?stage:'cover';document.querySelectorAll('[data-preview-stage]').forEach(b=>b.classList.toggle('active',b.dataset.previewStage===pvStage));$('pvTitle').textContent=stageLabels[pvStage];$('pvWebWrap').classList.toggle('hidden',pvStage==='whatsapp');$('pvWhatsAppWrap').classList.toggle('hidden',pvStage!=='whatsapp');updatePreview();}
 document.querySelectorAll('[data-preview-stage]').forEach(b=>b.addEventListener('click',()=>setPreviewStage(b.dataset.previewStage)));
 $('pv').addEventListener('load',()=>{const frame=$('pv').contentWindow;if(frame&&typeof frame.__setJemputanPreview==='function'){setPreviewStatus('Pratonton tersedia');if(current)updatePreview();}else{setPreviewStatus('Halaman invite.html dibuka tetapi skrip pratonton tidak berjalan. Pastikan public.js versi terkini dimuat naik.',true);}});
 $('pv').addEventListener('error',()=>setPreviewStatus('Gagal membuka invite.html. Pastikan fail invite.html dimuat naik bersama index.html.',true));
 async function paintWhatsAppPreview(c,seq){
  const status=$('waPreviewAssetStatus'),img=$('waPreviewImg');
  try{
   if(status){status.classList.remove('error');status.textContent=c.design==='customFloral'?'Sedang memadankan reka bentuk cover Blue Serenity…':(c.whatsappFloralFrame===false?'Hiasan tambahan dimatikan.':'Sedang memuatkan hiasan preview…');}
   const dataUrl=await makeWhatsAppPreview(c,'dataURL');if(seq!==pvRenderSeq)return;
   img.src=dataUrl;
   const names=[c.groomName||'Nama Pengantin Lelaki',c.brideName||'Nama Pengantin Perempuan'].join(' & ');
   $('waPreviewTitle').textContent=names+' | Jemputan Walimatulurus';
   $('waPreviewDesc').textContent=[c.coverTagline,formatEventDate(c.eventDate),c.venueName,c.venueAddress].filter(Boolean).join(' · ')||'Jemputan digital untuk meraikan hari bahagia.';
   let host='Pautan jemputan';try{host=new URL(shareUrl(c.slug||current?.slug||'',c.shareVersion||'')).host;}catch(e){}$('waPreviewDomain').textContent=host;
   if(status){status.classList.remove('error');status.textContent=c.design==='customFloral'?'Pratonton dipadankan dengan cover Buka Jemputan':'Pratonton dikemas kini dengan hiasan pilihan';}
  }catch(e){
   console.warn('WhatsApp preview:',e);
   if(seq!==pvRenderSeq)return;
   img.removeAttribute('src');
   if(status){status.classList.add('error');status.textContent=e.message||'Pratonton WhatsApp gagal dijana.';}
  }
 }
 function updatePreview(){clearTimeout(pvT);pvT=setTimeout(()=>{if(!current)return;const c=readForm(),seq=++pvRenderSeq;sendPreviewToFrame(c);paintWhatsAppPreview(c,seq);},180);}
 window.addEventListener('message',e=>{if((e.origin===location.origin||e.origin==='null')&&e.data&&e.data.jemputanReady&&current)updatePreview();});
 const PRE={'Hijau Sage':['#294637','#71866c','#f7f3e9','#b99b60'],'Biru Laut':['#1f4f86','#5b86b0','#eef4fb','#c9a86a'],'Biru Navy':['#14305a','#4f7cb0','#f4f7fb','#c9a86a'],'Biru Dusty':['#3e5c76','#748cab','#f0ebd8','#b8a07a'],'Blue Serenity':['#476E91','#87A7C3','#EAF3FA','#B9A77D']},DP={classic:'Hijau Sage',ocean:'Biru Laut',navy:'Biru Navy',customFloral:'Blue Serenity'};
 const applyPre=n=>{const f=$('editorForm');['forest','sage','cream','gold'].forEach((k,i)=>f.elements[k].value=PRE[n][i]);updatePreview();};
 $('presets').innerHTML=Object.keys(PRE).map(n=>`<button type="button" class="btn secondary" data-pre="${n}">${n}</button>`).join('');$('presets').onclick=e=>{const n=e.target.dataset.pre;if(n)applyPre(n);};
 $('editorForm').addEventListener('change',e=>{
  if(e.target.name==='design'&&DP[e.target.value]){
   applyPre(DP[e.target.value]);
   if(e.target.value==='customFloral'){
    const f=$('editorForm');
    f.elements.customBg.value='#EAF3FA';f.elements.customAccent.value='#5E83A5';f.elements.customText.value='#294B68';
   }
  }
  if(e.target.name&&e.target.name.startsWith('show'))setPreviewStage('invite');else if(e.target.type==='checkbox'||e.target.name==='design')updatePreview();
 });
 document.querySelectorAll('.theme-toggle').forEach(b=>b.onclick=()=>{const t=document.documentElement.dataset.theme==='blue'?'green':'blue';document.documentElement.dataset.theme=t;try{localStorage.setItem('jemputan_theme',t);}catch(e){}});
 function showLink(s,v,generatedUrl){const u=generatedUrl||shareUrl(s,v);$('linkInput').value=u;$('openLink').href=u;$('waLink').href='https://wa.me/?text='+encodeURIComponent('Jemputan majlis kami: '+u);$('linkModal').classList.remove('hidden');}
 $('copyLink').onclick=()=>{const i=$('linkInput');(navigator.clipboard?navigator.clipboard.writeText(i.value):Promise.reject()).catch(()=>{i.select();document.execCommand('copy');}).then(()=>toast('Pautan disalin'));};
 async function saveDraft(){if(!current)throw new Error('Select a wedding first.');const c=readForm();const r=await call('saveDraft',{weddingId:current.id,content:c});content=r.content;current.slug=c.slug;$('editorSlug').textContent='Slug jemputan: '+c.slug;await refresh();return c;}
 $('saveBtn').onclick=e=>busy(e.currentTarget,'Menyimpan…',async()=>{try{await saveDraft();toast('Draf berjaya disimpan');}catch(x){toast(x.message);}});
 let whatsappFloralFramePromise=null,blueCoverShareArtPromise=null;
 const WHATSAPP_FRAME_ASSET_VERSION='416';
 const BLUE_COVER_SHARE_ASSET_VERSION='416';
 function loadWhatsAppFloralFrame(){
  if(!whatsappFloralFramePromise){
   whatsappFloralFramePromise=new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{
     if(img.naturalWidth!==1200||img.naturalHeight!==630){reject(new Error('Saiz bingkai bunga tidak sah. Muat naik semula assets/whatsapp-floral-frame.png (1200 × 630).'));return;}
     resolve(img);
    };
    img.onerror=()=>{
     whatsappFloralFramePromise=null;
     reject(new Error('Bingkai bunga tidak dapat dimuat. Pastikan assets/whatsapp-floral-frame.png dimuat naik ke GitHub Pages bersama index.html, kemudian refresh Dashboard.'));
    };
    const frameUrl=new URL('assets/whatsapp-floral-frame.png?v='+WHATSAPP_FRAME_ASSET_VERSION,document.baseURI);
    img.src=frameUrl.href;
   });
  }
  return whatsappFloralFramePromise;
 }
 function loadBlueCoverShareArt(){
  if(!blueCoverShareArtPromise){
   blueCoverShareArtPromise=new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{
     if(img.naturalWidth!==1200||img.naturalHeight!==630){blueCoverShareArtPromise=null;reject(new Error('Saiz latar Blue Serenity WhatsApp tidak sah. Sila muat naik semula assets/canva-blue-opening-share-art.svg.'));return;}
     resolve(img);
    };
    img.onerror=()=>{
     blueCoverShareArtPromise=null;
     reject(new Error('Latar Blue Serenity tidak dapat dimuat. Pastikan assets/canva-blue-opening-share-art.svg dimuat naik ke GitHub Pages bersama index.html, kemudian refresh Dashboard.'));
    };
    img.src=new URL('assets/canva-blue-opening-share-art.svg?v='+BLUE_COVER_SHARE_ASSET_VERSION,document.baseURI).href;
   });
  }
  return blueCoverShareArtPromise;
 }
 async function makeWhatsAppPreview(c,output='blob'){
  if(document.fonts&&document.fonts.ready)await document.fonts.ready;
  const W=1200,H=630,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const g=canvas.getContext('2d');
  const isBlue=c.design==='customFloral';
  // When Blue Serenity is selected, render the same artwork, typography, couple names,
  // tagline and button as the actual opening cover. The old rose frame is not layered on top.
  const matchOpeningCover=isBlue;
  const coverArt=matchOpeningCover?await loadBlueCoverShareArt():null;
  // Non-Blue themes retain their optional legacy floral frame. Blue Serenity always mirrors the opening cover.
  const floralFrame=(!matchOpeningCover&&c.whatsappFloralFrame!==false)?await loadWhatsAppFloralFrame():null;
  if(coverArt){
   g.drawImage(coverArt,0,0,W,H);
   drawBlueSerenityWhatsAppCover(g,c,W,H);
  }else{
   const palette=isBlue?{bg:c.theme?.customBg||'#EAF3FA',accent:c.theme?.customAccent||'#5E83A5',ink:c.theme?.customText||'#294B68',gold:'#B9A77D'}:{bg:c.theme?.cream||'#F2F5F8',accent:c.theme?.sage||'#6D8EAA',ink:c.theme?.forest||'#294B68',gold:c.theme?.gold||'#B9A77D'};
   const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,palette.bg);bg.addColorStop(.55,'#F9FCFF');bg.addColorStop(1,'#DCEAF5');g.fillStyle=bg;g.fillRect(0,0,W,H);
   g.save();g.globalAlpha=.26;g.strokeStyle=palette.gold;g.lineWidth=2;
   [[-65,40,300],[W+30,H-5,290],[W-80,-100,190]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.beginPath();g.arc(x,y,r+18,0,Math.PI*2);g.stroke();});
   function leaf(x,y,ang,scale){g.save();g.translate(x,y);g.rotate(ang);g.scale(scale,scale);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(28,-38,70,-38,82,0);g.bezierCurveTo(58,35,23,35,0,0);g.stroke();g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(42,0,82,0);g.stroke();g.restore();}
   for(let i=0;i<5;i++){leaf(75+i*18,160+i*28,-.65,.9);leaf(W-80-i*18,H-155-i*28,2.5,.9);}g.restore();
   g.save();g.shadowColor='rgba(42,75,105,.13)';g.shadowBlur=38;g.shadowOffsetY=14;g.fillStyle='rgba(255,255,255,.80)';roundRect(g,92,48,W-184,H-96,32);g.fill();g.restore();
   g.save();g.strokeStyle=palette.gold;g.globalAlpha=.72;g.lineWidth=1.6;roundRect(g,111,67,W-222,H-134,24);g.stroke();g.restore();
   const center=W/2;
   g.textAlign='center';g.fillStyle=palette.ink;g.font='28px Amiri, serif';g.fillText(c.bismillah||'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',center,126);
   g.fillStyle=palette.accent;g.font='600 18px "DM Sans",Arial,sans-serif';g.letterSpacing='4px';
   drawFit(g,String(c.coverTitle||'JEMPUTAN WALIMATULURUS').replace(/\n/g,' '),center,188,870,22,'600 22px "DM Sans",Arial,sans-serif',palette.accent);
   g.letterSpacing='0px';
   const groom=String(c.groomName||'Nama Pengantin Lelaki'),bride=String(c.brideName||'Nama Pengantin Perempuan');
   drawFit(g,groom,center,292,900,70,'500 78px "Cormorant Garamond",Georgia,serif',palette.ink);
   g.fillStyle=palette.gold;g.font='italic 44px "Cormorant Garamond",Georgia,serif';g.fillText('&',center,351);
   drawFit(g,bride,center,423,900,70,'500 78px "Cormorant Garamond",Georgia,serif',palette.ink);
   g.fillStyle=palette.accent;g.font='500 16px "DM Sans",Arial,sans-serif';
   drawFit(g,String(c.coverTagline||'DENGAN PENUH KESYUKURAN, KAMI MENJEMPUT ANDA').replace(/\n/g,' '),center,478,900,17,'500 18px "DM Sans",Arial,sans-serif',palette.accent);
   const details=[formatEventDate(c.eventDate),c.venueName||''];const detail=details.filter(Boolean).join('  ·  ');
   g.fillStyle=palette.ink;g.font='500 17px "DM Sans",Arial,sans-serif';drawFit(g,detail,center,526,930,16,'500 18px "DM Sans",Arial,sans-serif',palette.ink);
   g.fillStyle=palette.gold;g.fillRect(center-55,548,110,2);
   if(floralFrame){g.save();g.globalAlpha=1;g.drawImage(floralFrame,0,0,W,H);g.restore();}
  }
  if(output==='dataURL')return canvas.toDataURL('image/png');
  return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Gagal menghasilkan gambar preview WhatsApp.')),'image/png'));
 }
 function drawBlueSerenityWhatsAppCover(g,c,W,H){
  const center=W/2;
  const ink='#2F526D',blue='#466C87',gold='#B69A68';
  const bismillah=String(c.bismillah||'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ');
  const heading=String(c.coverTitle||'JEMPUTAN WALIMATULURUS').replace(/\s+/g,' ').trim();
  const groom=String(c.groomName||'Nama Pengantin Lelaki').trim();
  const bride=String(c.brideName||'Nama Pengantin Perempuan').trim();
  const tagline=String(c.coverTagline||'DENGAN PENUH KESYUKURAN, KAMI MENJEMPUT ANDA').replace(/\s+/g,' ').trim();
  const button=String(c.coverButtonText||'BUKA JEMPUTAN').replace(/\s+/g,' ').trim().toLocaleUpperCase('ms-MY');
  g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='transparent';
  // Same Amiri treatment and cool-blue ink as the Buka Jemputan cover.
  g.direction='rtl';g.fillStyle='#355B78';g.font='400 29px Amiri,serif';
  drawCanvasFit(g,bismillah,center,91,820,29,21,'400','Amiri,serif','#355B78');
  g.direction='ltr';
  g.fillStyle=blue;
  drawCanvasSpaced(g,heading,center,181,940,18,12,'600','"DM Sans",Arial,sans-serif',blue,2.9);
  // Couple names use exactly the same Cormorant Garamond weight as the opening cover.
  drawCanvasFit(g,groom,center,286,1000,76,48,'500','"Cormorant Garamond",Georgia,serif',ink);
  g.fillStyle=gold;g.font='italic 43px "Playfair Display","Cormorant Garamond",Georgia,serif';g.fillText('&',center,338);
  drawCanvasFit(g,bride,center,421,1000,76,48,'500','"Cormorant Garamond",Georgia,serif',ink);
  drawCanvasSpaced(g,tagline,center,476,970,16,11,'600','"DM Sans",Arial,sans-serif',blue,1.75);
  // Static button motif mirrors the website cover button; the WhatsApp image itself is not interactive.
  const buttonW=290,buttonH=52,bx=(W-buttonW)/2,by=526;
  g.save();g.shadowColor='rgba(40,75,105,.22)';g.shadowBlur=16;g.shadowOffsetY=5;
  const grad=g.createLinearGradient(bx,by,bx+buttonW,by+buttonH);grad.addColorStop(0,'#6F94B4');grad.addColorStop(.62,'#456E91');grad.addColorStop(1,'#345977');
  roundRect(g,bx,by,buttonW,buttonH,26);g.fillStyle=grad;g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(193,166,113,.98)';g.stroke();g.restore();
  g.fillStyle='#F9FCFF';g.font='700 14px "DM Sans",Arial,sans-serif';g.letterSpacing='2px';g.textAlign='center';g.textBaseline='middle';
  drawCanvasSpaced(g,button,center,by+buttonH/2,buttonW-34,14,10,'700','"DM Sans",Arial,sans-serif','#F9FCFF',1.8);
  g.textBaseline='alphabetic';g.letterSpacing='0px';
 }
 function drawCanvasFit(ctx,text,x,y,maxWidth,baseSize,minSize,weight,family,color){
  const value=String(text||'');let size=baseSize;ctx.textAlign='center';ctx.fillStyle=color;
  while(size>minSize){ctx.font=weight+' '+size+'px '+family;if(ctx.measureText(value).width<=maxWidth)break;size-=1;}
  ctx.font=weight+' '+size+'px '+family;ctx.fillStyle=color;ctx.fillText(value,x,y);
 }
 function drawCanvasSpaced(ctx,text,x,y,maxWidth,baseSize,minSize,weight,family,color,spacing){
  const value=String(text||'');let size=baseSize;ctx.textAlign='center';ctx.letterSpacing=(spacing||0)+'px';
  while(size>minSize){ctx.font=weight+' '+size+'px '+family;if(ctx.measureText(value).width<=maxWidth)break;size-=1;}
  ctx.font=weight+' '+size+'px '+family;ctx.fillStyle=color;ctx.fillText(value,x,y);ctx.letterSpacing='0px';
 }
 function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
 function drawFit(ctx,text,x,y,maxWidth,baseSize,font,color){let size=baseSize;ctx.font=font;while(ctx.measureText(text).width>maxWidth&&size>24){size-=2;ctx.font=font.replace(/\d+(?=px)/,String(size));}ctx.fillStyle=color;ctx.fillText(text,x,y);}
 function formatEventDate(v){if(!v)return '';const d=new Date(v+'T12:00:00');return isNaN(d)?'':d.toLocaleDateString('ms-MY',{day:'numeric',month:'long',year:'numeric'}).toUpperCase();}

 async function blobToBase64(blob){
  return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const value=String(reader.result||''),comma=value.indexOf(',');if(comma<0)return reject(new Error('Gagal membaca PNG preview.'));resolve(value.slice(comma+1));};reader.onerror=()=>reject(new Error('Gagal membaca PNG preview.'));reader.readAsDataURL(blob);});
 }
 $('publishBtn').onclick=e=>busy(e.currentTarget,'Menerbitkan…',async()=>{if(!current)return;try{
   const c=await saveDraft();
   toast('Menjana imej preview WhatsApp…');
   const previewBlob=await makeWhatsAppPreview(c);
   if(previewBlob.size>2*1024*1024)throw new Error('Gambar preview melebihi 2 MB. Kurangkan kandungan atau saiz teks.');
   const previewData=await blobToBase64(previewBlob);
   toast('Menerbitkan halaman preview ke GitHub Pages…');
   const r=await call('publish',{weddingId:current.id,shareImage:{mimeType:'image/png',data:previewData}});
   $('editorForm').elements.shareImageUrl.value=r.shareImageUrl||'';
   $('editorForm').elements.shareVersion.value=r.shareVersion||'';
   current.slug=r.slug||c.slug;
   await refresh();
   showLink(r.slug,r.shareVersion,r.shareUrl);
   console.info('WhatsApp preview published', {shareUrl:r.shareUrl,imageUrl:r.shareImageUrl,shareVersion:r.shareVersion});
   toast(c.design==='customFloral'?'Jemputan diterbitkan dengan reka bentuk cover Blue Serenity.':(c.whatsappFloralFrame!==false?'Jemputan diterbitkan dengan hiasan preview WhatsApp.':'Jemputan diterbitkan tanpa hiasan tambahan.'));
  }catch(x){toast('Penerbitan tidak berjaya: '+x.message);}});
 document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===t));document.querySelectorAll('.tab-panel').forEach(p=>p.classList.toggle('hidden',p.dataset.panel!==t.dataset.tab));});
 const showAll=$('showAllSectionsBtn');if(showAll)showAll.addEventListener('click',()=>{B.filter(k=>k!=='musicOff').forEach(k=>{if($('editorForm').elements[k])$('editorForm').elements[k].checked=true;});updatePreview();toast('Semua seksyen ditetapkan untuk dipaparkan.');});
 function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 start();
})();
