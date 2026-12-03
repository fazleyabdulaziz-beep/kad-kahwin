(()=>{
 const cfg=window.SAAS_CONFIG||{},$=id=>document.getElementById(id),slug=new URLSearchParams(location.search).get('w')||'wedding';let wedding=null;
 const api=async(action,data={})=>{if(!cfg.API_URL||cfg.API_URL.includes('PASTE_'))throw new Error('Jemputan belum disambungkan.');const ac=new AbortController(),t=setTimeout(()=>ac.abort(),20000);let j;try{const r=await fetch(cfg.API_URL,{method:'POST',body:JSON.stringify({action,...data}),signal:ac.signal});j=await r.json();}catch(e){throw new Error('Tidak dapat menyambung. Semak internet anda dan cuba lagi.');}finally{clearTimeout(t);}if(!j.ok)throw new Error(j.error||'Ralat sambungan');return j;};
 const set=(id,v)=>{const el=$(id);if(el)el.textContent=v||'';};
 const dateLabel=d=>{if(!d)return 'TARIKH AKAN DIMAKLUMKAN';const x=new Date(d+'T12:00:00');return x.toLocaleDateString('ms-MY',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase().replace(/,/g,' · ');};
 const done=()=>$('loader').classList.add('done');
 async function init(){if(new URLSearchParams(location.search).get('preview')){
  // Dashboard can call this function directly (same-origin) instead of relying only on postMessage timing.
  window.__setJemputanPreview=function(data,stage){
   try{
    wedding=data||{};render();
    const view=stage||'cover',cover=$('cover'),site=$('site');
    cover.classList.remove('opening','out');
    if(view==='cover'){cover.classList.remove('hidden');site.style.display='none';}
    else{cover.classList.add('hidden');site.style.display='block';reveal();}
    done();window.scrollTo(0,0);return true;
   }catch(err){console.error('Preview render failed:',err);return false;}
  };
  window.addEventListener('message',e=>{
   if((e.origin===location.origin||e.origin==='null')&&e.data&&e.data.jemputanPreview){
    window.__setJemputanPreview(e.data.jemputanPreview,e.data.previewStage);
   }
  });
  try{parent.postMessage({jemputanReady:1},location.origin);}catch(err){try{parent.postMessage({jemputanReady:1},'*');}catch(_){}}
  return;
 }
 const key='jemputan_'+slug;try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c){wedding=c;render();done();}}catch(e){}
 try{const r=await api('publicWedding',{slug});wedding=r.wedding;try{localStorage.setItem(key,JSON.stringify(wedding));}catch(e){}render();done();}catch(e){if(/tidak dijumpai|belum/i.test(e.message)){try{localStorage.removeItem(key);}catch(x){}wedding=null;}if(wedding)done();else $('loader').innerHTML='<div class="lerr"><h2 class="serif">Jemputan belum tersedia</h2><p>'+escapeHtml(e.message)+'</p><button class="btn" onclick="location.reload()">CUBA LAGI</button></div>';}}
 function mapSrc(c){
  const raw=String(c.mapsEmbed||'').trim();const match=raw.match(/src=["']([^"']+)["']/i);let embed=match?match[1]:raw;
  if(/^https:\/\/(www\.)?google\.com\/maps\/embed/.test(embed))return embed;
  let lat=c.mapLat,lng=c.mapLng;
  if(!lat){const u=String(c.mapsUrl||'').replace(/&amp;/g,'&');let m=u.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)||u.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)||u.match(/[?&](?:q|ll|query|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)/i);if(m){lat=m[1];lng=m[2];}}
  if(lat&&lng)return 'https://maps.google.com/maps?q='+encodeURIComponent(lat+','+lng)+'&z=16&output=embed';
  const query=[c.venueName,c.venueAddress].filter(Boolean).join(', ');if(query)return 'https://maps.google.com/maps?q='+encodeURIComponent(query)+'&z=15&output=embed';
  return '';
 }
 function extra(c){const hi=/^https?:\/\/[^"'()\s]+$|^\.?\/[^"'()\s]+$/.test(c.heroImage||'');document.documentElement.style.setProperty('--hero-img',hi?'url("'+c.heroImage+'")':'');set('coverTitle',c.coverTitle||'JEMPUTAN WALIMATULURUS');set('coverTagline',c.coverTagline||'DENGAN PENUH KESYUKURAN, KAMI MENJEMPUT ANDA');set('coverButtonText',c.coverButtonText||'BUKA JEMPUTAN');if(c.bismillah)document.querySelectorAll('.bismillah').forEach(x=>x.textContent=c.bismillah);
  const visibility=[['heroSection','showHero'],['countdown','showCountdown'],['welcomeSection','showWelcome'],['details','showDetails'],['rsvp','showRsvp'],['gallery','showGallery'],['wishSec','showWishes'],['footerSection','showFooter']];
  visibility.forEach(([id,key])=>{const el=$(id);if(el)el.style.display=c[key]===false?'none':'';});
  const mapLinks=['mapLink','wazeLink'];mapLinks.forEach(id=>{const el=$(id);if(el&&c.showMap===false)el.style.display='none';});
  const m=$('mapEmbed');m.innerHTML='';m.style.display=c.showMap===false?'none':'';const src=c.showMap===false?'':mapSrc(c);if(src){const w=document.createElement('div');w.className='mapwrap';const f=document.createElement('iframe');f.src=src;f.loading='lazy';f.title='Peta lokasi';f.referrerPolicy='no-referrer-when-downgrade';const marker=document.createElement('div');marker.className='map-pin-animated';marker.setAttribute('role','img');marker.setAttribute('aria-label','Penanda lokasi majlis');marker.innerHTML='<span class="map-pin-pulse"></span><span class="map-pin-shape"><i></i></span><span class="map-pin-label">LOKASI MAJLIS</span>';const revealMap=()=>{f.classList.add('ok');w.classList.add('ok');marker.classList.add('active');};f.onload=revealMap;setTimeout(revealMap,4200);w.appendChild(f);w.appendChild(marker);m.appendChild(w);}}
 function embedLL(c){const m=(c.mapsEmbed||'').match(/!2d(-?[\d.]+)!3d(-?[\d.]+)/);return m?m[2]+','+m[1]:'';}
 function reveal(){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{threshold:.1});document.querySelectorAll('.section .inner>*,.detail,.photo').forEach(el=>{if(el.classList.contains('rv'))return;el.classList.add('rv');io.observe(el);});}
 function render(){const c=wedding,theme=c.theme||{};extra(c);
 const couple={groom:String(c.groomName||'').trim()||'Nama Pengantin Lelaki',bride:String(c.brideName||'').trim()||'Nama Pengantin Perempuan'};
 // Single source of truth: the editable Dashboard names populate every public placement.
 ['coverGroomName','heroGroomName'].forEach(id=>set(id,couple.groom));
 ['coverBrideName','heroBrideName'].forEach(id=>set(id,couple.bride));

 
 {const rs=document.documentElement.style;const oldPink={customBg:'#fff8f5',customAccent:'#bd7f8b',customText:'#49343b'};const blue={customBg:'#EAF3FA',customAccent:'#5E83A5',customText:'#294B68'};const pick=k=>{const saved=String(theme[k]||'').toLowerCase();return c.design==='customFloral'&&(!saved||saved===oldPink[k].toLowerCase())?blue[k]:(theme[k]||blue[k]);};rs.setProperty('--custom-bg',pick('customBg'));rs.setProperty('--custom-accent',pick('customAccent'));rs.setProperty('--custom-text',pick('customText'));}
{const rs=document.documentElement.style,cu=(k,d)=>theme[k]&&String(theme[k]).toLowerCase()!==d?theme[k]:'';rs.setProperty('--accent',cu('forest','#294637'));rs.setProperty('--dark',cu('forest','#294637'));rs.setProperty('--gold',cu('gold','#b99b60'));}document.title=couple.groom+' & '+couple.bride+' | Jemputan Digital';document.body.className=document.body.className.replace(/design-\S+/g,'').trim();document.body.classList.add('blue-opening-cover');document.body.classList.add('design-'+(['classic','botanical','modern','royal','minimal','ocean','navy','customFloral'].includes(c.design)?c.design:'classic'));set('coverNames',(couple.groom+' & '+couple.bride).toUpperCase());const initials=(Array.from(couple.groom)[0]||'')+'&'+(Array.from(couple.bride)[0]||'');const seal=document.querySelector('.seal');if(seal)seal.textContent=initials;set('groomName',couple.groom);set('brideName',couple.bride);set('openingText',c.openingText);set('welcomeText',c.welcomeText);set('heroDate',dateLabel(c.eventDate));set('eventDateText',c.eventDate?new Date(c.eventDate+'T12:00:00').toLocaleDateString('ms-MY',{day:'numeric',month:'long',year:'numeric'}):'Tarikh akan dimaklumkan');set('eventDayText',c.eventDate?new Date(c.eventDate+'T12:00:00').toLocaleDateString('ms-MY',{weekday:'long'}):'');set('eventTimeText',c.eventTime||'Akan dimaklumkan');set('venueText',c.venueName||'Lokasi akan dimaklumkan');set('venueAddressText',c.venueAddress||'');set('footerNames',(couple.groom+' & '+couple.bride));set('closingText',c.invitationText||'Terima kasih atas kesudian hadir dan menitipkan doa.');set('footerCopyright','© Jemputan · '+(c.eventDate||'')+' · Walimatulurus '+couple.groom+' & '+couple.bride);const map=$('mapLink');const ll=(()=>{const fromEmbed=embedLL(c);if(fromEmbed)return fromEmbed;if(c.mapLat&&c.mapLng)return String(c.mapLat)+','+String(c.mapLng);const u=String(c.mapsUrl||'').replace(/&amp;/g,'&');const m=u.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)||u.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)||u.match(/[?&](?:q|ll|query|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)/i);return m?m[1]+','+m[2]:'';})();const destination=ll||[c.venueName,c.venueAddress].filter(Boolean).join(', ');if(c.showMap!==false&&destination){map.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(destination)+'&travelmode=driving';map.target='_blank';map.rel='noopener noreferrer';map.textContent='PANDU ARAH KE MAJLIS';map.style.display='inline-block';}else if(c.showMap!==false&&c.mapsUrl){map.href=c.mapsUrl;map.target='_blank';map.rel='noopener noreferrer';map.style.display='inline-block';}else map.style.display='none';const mu=c.musicOff?'':(c.musicUrl||'./wedding-music.mp3');if(mu){if($('bgMusic').getAttribute('src')!==mu)$('bgMusic').src=mu;$('musicBtn').style.display='grid';}else{$('bgMusic').removeAttribute('src');$('musicBtn').style.display='none';}const wz=$('wazeLink');if(wz){if(destination&&c.showMap!==false){wz.href='https://waze.com/ul?'+(ll?'ll='+encodeURIComponent(ll):'q='+encodeURIComponent(destination))+'&navigate=yes';wz.style.display='inline-block';}else wz.style.display='none';}renderGallery(c.gallery||[]);countdown(c.eventDate);loadWishes();}
 function driveImageAlternates(src){
  try{const u=new URL(src,location.href),host=u.hostname;let id=u.searchParams.get('id')||((u.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/)||[])[1]||'');if(!id||!/(^|\.)drive\.google\.com$/.test(host))return[];return ['https://drive.google.com/uc?export=view&id='+encodeURIComponent(id),'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w1600'].filter(x=>x!==src);}catch(e){return[];}
 }
 function renderGallery(items){
  const grid=$('galleryGrid');if(!grid)return;
  if(!Array.isArray(items)||!items.length){grid.innerHTML='<div class="photo">Our Story</div><div class="photo">Together</div><div class="photo">Forever</div>';return;}
  grid.innerHTML=items.map((u,i)=>`<div class="photo" style="padding:0;overflow:hidden"><img src="${escapeAttr(u)}" alt="Wedding gallery ${i+1}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover"></div>`).join('');
  grid.querySelectorAll('img').forEach(img=>{
   const alternatives=driveImageAlternates(img.getAttribute('src')||'');let idx=0;
   img.addEventListener('load',()=>img.classList.add('ok'));
   img.addEventListener('error',()=>{if(idx<alternatives.length){img.src=alternatives[idx++];return;}const card=img.closest('.photo');if(card){card.classList.add('photo-unavailable');card.textContent='Gambar tidak dapat dipaparkan';}});
  });
 }
 const CD='<div class="timebox"><strong id="days">--</strong><span>Hari</span></div><div class="timebox"><strong id="hours">--</strong><span>Jam</span></div><div class="timebox"><strong id="mins">--</strong><span>Minit</span></div><div class="timebox"><strong id="secs">--</strong><span>Saat</span></div>';
 function startTime(t){const m=String(t||'').match(/(\d{1,2})\s*[.:]?\s*(\d{2})?\s*(am|pm|pagi|petang|malam|tengah\s*hari)?/i);if(!m)return[12,0];let h=+m[1],mi=+(m[2]||0),p=(m[3]||'').toLowerCase();if(/pm|petang|malam/.test(p)&&h<12)h+=12;if(/am|pagi/.test(p)&&h===12)h=0;if(/tengah/.test(p))h=12;return h>23||mi>59?[12,0]:[h,mi];}
 function countdown(d){clearInterval(window._cd);const box=$('countdown');if(!d){box.innerHTML='<p class="cd-msg">Tarikh akan dimaklumkan</p>';return;}const [h,mi]=startTime(wedding&&wedding.eventTime),pad=n=>String(n).padStart(2,'0'),target=new Date(d+'T'+pad(h)+':'+pad(mi)+':00+08:00').getTime();if(isNaN(target)){box.innerHTML='<p class="cd-msg">Tarikh akan dimaklumkan</p>';return;}box.innerHTML=CD;const last={};function tick(){const diff=target-Date.now();if(diff<=0){clearInterval(window._cd);box.innerHTML='<p class="cd-msg">Hari bahagia telah tiba. Alhamdulillah!</p>';return;}const v={days:Math.floor(diff/864e5),hours:Math.floor(diff%864e5/36e5),mins:Math.floor(diff%36e5/6e4),secs:Math.floor(diff%6e4/1e3)};for(const k in v){const el=$(k),t=pad(v[k]);if(el&&last[k]!==t){el.textContent=t;last[k]=t;el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick');}}}tick();window._cd=setInterval(tick,1000);}
 let autoScrollOn=false,autoScrollFrame=0,lastFrame=0,scrollRemainder=0;
 const scrollRoot=()=>document.scrollingElement||document.documentElement;
 const scrollMetrics=()=>{
  const root=scrollRoot(),body=document.body,top=Math.max(window.scrollY||0,root.scrollTop||0,body.scrollTop||0);
  const height=Math.max(root.scrollHeight,body.scrollHeight,root.offsetHeight,body.offsetHeight);
  return {root,top,max:Math.max(0,height-window.innerHeight)};
 };
 function stopAutoScroll(manual=false){
  autoScrollOn=false;
  if(autoScrollFrame)cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame=0;lastFrame=0;scrollRemainder=0;
  document.documentElement.classList.remove('auto-scrolling');
  const b=$('autoScrollBtn');
  if(b){b.textContent=manual?'Auto scroll: PAUSED':'Auto scroll: OFF';b.classList.add('paused');b.setAttribute('aria-pressed','false');}
 }
 function autoScrollStep(ts){
  if(!autoScrollOn)return;
  if(document.hidden){lastFrame=ts;autoScrollFrame=requestAnimationFrame(autoScrollStep);return;}
  if(!lastFrame)lastFrame=ts;
  const dt=Math.min(100,Math.max(0,ts-lastFrame));lastFrame=ts;
  const m=scrollMetrics();
  if(m.max<=2){autoScrollFrame=requestAnimationFrame(autoScrollStep);return;}
  const remaining=m.max-m.top;
  if(remaining<=2){stopAutoScroll();return;}
  const speed=Math.max(12,Math.min(38,Number($('autoScrollBtn').dataset.speed||24)));
  scrollRemainder+=dt*speed/1000;
  const move=Math.floor(scrollRemainder);
  if(move>0){
   const next=Math.min(m.max,m.top+move);
   // Direct scrollTop assignment avoids repeated smooth-scroll animations fighting each frame.
   m.root.scrollTop=next;document.body.scrollTop=next;
   scrollRemainder-=move;
  }
  autoScrollFrame=requestAnimationFrame(autoScrollStep);
 }
 function startAutoScroll(manual=false){
  if(!manual&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(autoScrollFrame)cancelAnimationFrame(autoScrollFrame);
  autoScrollOn=true;lastFrame=0;scrollRemainder=0;
  document.documentElement.classList.add('auto-scrolling');
  const b=$('autoScrollBtn');
  if(b){b.style.display='block';b.textContent='Auto scroll: ON';b.classList.remove('paused');b.setAttribute('aria-pressed','true');}
  autoScrollFrame=requestAnimationFrame(autoScrollStep);
 }
 ['wheel','touchstart','touchmove'].forEach(evt=>window.addEventListener(evt,()=>{if(autoScrollOn)stopAutoScroll(true);},{passive:true}));
 window.addEventListener('keydown',e=>{if(autoScrollOn&&!['Shift','Control','Alt','Tab'].includes(e.key))stopAutoScroll(true);});
 $('autoScrollBtn').addEventListener('click',()=>{if(autoScrollOn)stopAutoScroll();else startAutoScroll(true);});
 $('openInvite').addEventListener('click',()=>{
  $('cover').classList.add('opening','out');setTimeout(()=>$('cover').classList.add('hidden'),1700);
  $('site').style.display='block';window.scrollTo(0,0);reveal();
  const a=$('bgMusic');if(a.src)a.play().then(()=>$('musicBtn').classList.add('playing')).catch(()=>{});
  $('autoScrollBtn').style.display='block';
  setTimeout(()=>{if(!autoScrollOn&&window.scrollY<5)startAutoScroll(false);},2400);
 });
 window.addEventListener('resize',()=>{if(autoScrollOn){lastFrame=0;}});
 $('musicBtn').addEventListener('click',async()=>{const a=$('bgMusic');try{if(a.paused){await a.play();$('musicBtn').classList.add('playing');}else{a.pause();$('musicBtn').classList.remove('playing');}}catch(e){}});
 $('rsvpForm').addEventListener('submit',async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const f=new FormData(e.target);await api('rsvp',{slug,name:f.get('name'),attendance:f.get('attendance'),guests:f.get('guests'),note:f.get('note')});set('rsvpStatus','Terima kasih! RSVP anda telah direkodkan.');e.target.reset();}catch(err){set('rsvpStatus',err.message);}finally{b.disabled=false;}});
 $('wishForm').addEventListener('submit',async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const f=new FormData(e.target);await api('wish',{slug,name:f.get('name'),message:f.get('message')});set('wishStatus','Terima kasih atas ucapan dan doa anda.');e.target.reset();loadWishes();}catch(err){set('wishStatus',err.message);}finally{b.disabled=false;}});
 async function loadWishes(){if(new URLSearchParams(location.search).get('preview'))return;try{const r=await api('publicWishes',{slug});if(!r.wishes.length)return;$('wishes').style.display='block';$('wishes').innerHTML='<h3 class="serif">Ucapan Tetamu</h3>'+r.wishes.map(w=>`<p style="border-top:1px solid #ddd8c8;padding:12px 0"><strong>${escapeHtml(w.name)}</strong><br>${escapeHtml(w.message)}</p>`).join('');}catch(e){}}
 function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}function escapeAttr(s){return escapeHtml(s).replace(/`/g,'');}
 $('bgMusic').addEventListener('error',()=>{$('musicBtn').style.display='none';});let wasOn=false;document.addEventListener('visibilitychange',()=>{const a=$('bgMusic');if(document.hidden){wasOn=!a.paused;a.pause();}else if(wasOn)a.play().catch(()=>{});});
 init();
})();
