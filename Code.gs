/** Wedding SaaS MVP — Google Apps Script backend.
 * 1) Create a Google Sheet, bind this script to it.
 * 2) Set Script Properties: PLATFORM_ADMIN_EMAIL, PLATFORM_ADMIN_PASSWORD.
 * 3) Run setup() once, then deploy as Web App (Execute as: Me; Access: Anyone).
 */
const T = { USERS:'Users', WEDDINGS:'Weddings', SESSIONS:'Sessions', RSVP:'RSVP', WISHES:'Guestbook' };
const SESSION_HOURS = 24 * 7;

function setup(){
  const ss=SpreadsheetApp.getActive();
  ensure_(ss,T.USERS,['user_id','email','password_hash','salt','role','created_at','active']);
  ensure_(ss,T.WEDDINGS,['wedding_id','slug','owner_id','title','draft_json','published_json','status','created_at','updated_at']);
  ensure_(ss,T.SESSIONS,['token_hash','user_id','expires_at','created_at']);
  ensure_(ss,T.RSVP,['wedding_id','created_at','name','attendance','guests','note']);
  ensure_(ss,T.WISHES,['wedding_id','created_at','name','message','approved']);
  const props=PropertiesService.getScriptProperties();
  const email=(props.getProperty('PLATFORM_ADMIN_EMAIL')||'').trim().toLowerCase();
  const password=props.getProperty('PLATFORM_ADMIN_PASSWORD')||'';
  if(email&&password&&!findUser_(email)){
    const salt=Utilities.getUuid();
    sheet_(T.USERS).appendRow([Utilities.getUuid(),email,hash_(password,salt),salt,'platform_admin',new Date(),true]);
  }
  return 'Setup complete. Configure Script Properties and run setup again to create the platform admin.';
}
function doGet(e){
  const p=(e&&e.parameter)||{};
  if(p.action==='shareMeta'){
    try{
      const result=publicWedding_(p.slug);
      const w=result.wedding||{};
      return out_({ok:true,wedding:{slug:w.slug||p.slug,title:w.title||'',groomName:w.groomName||'',brideName:w.brideName||'',coverTitle:w.coverTitle||'',coverTagline:w.coverTagline||'',eventDate:w.eventDate||'',venueName:w.venueName||'',venueAddress:w.venueAddress||'',shareImageUrl:w.shareImageUrl||'',shareVersion:w.shareVersion||''}});
    }catch(err){return out_({ok:false,error:String(err.message||err)});}
  }
  return ContentService.createTextOutput('Jemputan API is running.').setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e){
  try{
    const d=JSON.parse((e&&e.postData&&e.postData.contents)||'{}');
    const a=d.action;
    if(a==='login') return out_(login_(d));
    if(a==='register') return out_(register_(d));
    if(a==='publicWedding') return out_(publicWedding_(d.slug));
    if(a==='rsvp') return out_(saveRsvp_(d));
    if(a==='wish') return out_(saveWish_(d));
    if(a==='publicWishes') return out_(publicWishes_(d.slug));
    const user=auth_(d.token);
    if(a==='me') return out_({ok:true,user:{email:user.email,role:user.role}});
    if(a==='listWeddings') return out_(listWeddings_(user));
    if(a==='getWedding') return out_(getWedding_(user,d));
    if(a==='createWedding') return out_(createWedding_(user,d));
    if(a==='saveDraft') return out_(saveDraft_(user,d));
    if(a==='publish') return out_(publish_(user,d));
    if(a==='uploadImage') return out_(uploadImage_(user,d));
    if(a==='logout'){revokeSession_(d.token);return out_({ok:true});}
    throw new Error('Action tidak dikenali.');
  }catch(err){return out_({ok:false,error:String(err.message||err)});}
}
function login_(d){
  const email=String(d.email||'').trim().toLowerCase(), password=String(d.password||'');
  const u=findUser_(email);
  if(!u||!u.active||hash_(password,u.salt)!==u.password_hash) throw new Error('Email atau kata laluan tidak tepat.');
  return createSession_(u);
}
function register_(d){
  const email=String(d.email||'').trim().toLowerCase();
  const password=String(d.password||'');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Masukkan alamat email yang sah.');
  if(password.length<10) throw new Error('Kata laluan mesti sekurang-kurangnya 10 aksara.');
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000)) throw new Error('Sistem sedang sibuk. Cuba sekali lagi.');
  try{
    if(findUser_(email)) throw new Error('Email ini sudah mempunyai akaun. Sila log masuk.');
    const salt=Utilities.getUuid(), user={user_id:Utilities.getUuid(),email,password_hash:hash_(password,salt),salt,role:'wedding_owner',active:true};
    sheet_(T.USERS).appendRow([user.user_id,email,user.password_hash,salt,user.role,new Date(),true]);
    return createSession_(user);
  } finally { lock.releaseLock(); }
}
function createSession_(u){
  const token=Utilities.getUuid()+Utilities.getUuid();
  sheet_(T.SESSIONS).appendRow([hash_(token,'session'),u.user_id,new Date(Date.now()+SESSION_HOURS*3600000),new Date()]);
  return {ok:true,token,user:{email:u.email,role:u.role}};
}
function revokeSession_(token){if(!token)return;const sh=sheet_(T.SESSIONS),rows=sh.getDataRange().getValues(),wanted=hash_(String(token),'session');for(let i=rows.length-1;i>=1;i--)if(rows[i][0]===wanted){sh.deleteRow(i+1);break;}}
function auth_(token){
  if(!token) throw new Error('Sesi tamat. Sila log masuk semula.');
  const sh=sheet_(T.SESSIONS), rows=sh.getDataRange().getValues(), wanted=hash_(String(token),'session');
  for(let i=1;i<rows.length;i++) if(rows[i][0]===wanted&&new Date(rows[i][2]).getTime()>Date.now()){
    const u=findUserById_(rows[i][1]); if(u&&u.active)return u;
  }
  throw new Error('Sesi tidak sah atau telah tamat.');
}
function createWedding_(user,d){
  const email=String(d.ownerEmail||user.email).trim().toLowerCase();
  let owner=findUser_(email);
  if(!owner){
    if(user.role!=='platform_admin') throw new Error('Hanya platform admin boleh mencipta akaun pemilik baharu.');
    const pass=String(d.ownerPassword||''); if(pass.length<10) throw new Error('Kata laluan pemilik mesti sekurang-kurangnya 10 aksara.');
    const salt=Utilities.getUuid(); owner={user_id:Utilities.getUuid(),email,password_hash:hash_(pass,salt),salt,role:'wedding_owner',active:true};
    sheet_(T.USERS).appendRow([owner.user_id,email,owner.password_hash,salt,owner.role,new Date(),true]);
  }
  if(user.role!=='platform_admin'&&owner.user_id!==user.user_id) throw new Error('Tidak dibenarkan.');
  const slug=slugify_(d.slug||d.title||'wedding');
  if(findWeddingBySlug_(slug)) throw new Error('Slug sudah digunakan. Pilih URL lain.');
  const weddingId=Utilities.getUuid();
  const content=defaultContent_(d.title||'Wedding Invitation',slug);
  content.groomName=String(d.groomName||'').trim(); content.brideName=String(d.brideName||'').trim();
  const sh=sheet_(T.WEDDINGS); sh.appendRow([weddingId,slug,owner.user_id,content.title,JSON.stringify(content),'','draft',new Date(),new Date()]);
  return {ok:true,wedding:{id:weddingId,slug,title:content.title,status:'draft'},owner:{email,temporaryPassword:d.ownerPassword||null}};
}
function listWeddings_(user){
  const rows=sheet_(T.WEDDINGS).getDataRange().getValues().slice(1);
  return {ok:true,weddings:rows.filter(r=>user.role==='platform_admin'||r[2]===user.user_id).map(r=>{
    let published={};try{published=JSON.parse(r[5]||'{}');}catch(e){}
    return {id:r[0],slug:r[1],title:r[3],status:r[6],updatedAt:r[8],shareVersion:published.shareVersion||'',sharePageUrl:published.sharePageUrl||''};
  })};
}
function getWedding_(user,d){const row=findWedding_(d.weddingId);assertAccess_(user,row);return {ok:true,wedding:{id:row.wedding_id,slug:row.slug,title:row.title,status:row.status,content:JSON.parse(row.draft_json||'{}')}};}
function saveDraft_(user,d){
  const row=findWedding_(d.weddingId); assertAccess_(user,row);
  const content=validateContent_(d.content);
  const sh=sheet_(T.WEDDINGS); const collision=findWeddingBySlug_(content.slug); if(collision&&collision.wedding_id!==row.wedding_id)throw new Error('Slug sudah digunakan oleh wedding lain.');
  sh.getRange(row.row,2).setValue(content.slug); sh.getRange(row.row,4).setValue(content.title||'Wedding Invitation');
  sh.getRange(row.row,5).setValue(JSON.stringify(content)); sh.getRange(row.row,9).setValue(new Date());
  return {ok:true,content};
}
function publish_(user,d){
  const row=findWedding_(d.weddingId); assertAccess_(user,row);
  const sh=sheet_(T.WEDDINGS),draft=JSON.parse(sh.getRange(row.row,5).getValue()||'{}');
  const version=String(Date.now());
  // Generate the share image and static Open Graph page in the existing Netlify repo.
  // GitHub credentials stay in Apps Script Script Properties; never expose them to the browser.
  const share=publishNetlifySharePage_(draft,version,d.shareImage||{});
  draft.shareVersion=version;
  draft.shareImageUrl=share.imageUrl;
  draft.sharePageUrl=share.shareUrl;
  sh.getRange(row.row,5).setValue(JSON.stringify(draft));
  sh.getRange(row.row,6).setValue(JSON.stringify(draft));
  sh.getRange(row.row,7).setValue('published');
  sh.getRange(row.row,9).setValue(new Date());
  return {ok:true,slug:row.slug,shareVersion:version,shareImageUrl:share.imageUrl,shareUrl:share.shareUrl,pagePath:share.pagePath};
}

/**
 * Configure the GitHub repository that Netlify deploys from.
 * Run once in Apps Script. Keep GITHUB_TOKEN in Script Properties.
 * After the Netlify site is created, set PUBLIC_SITE_BASE_URL to its public URL.
 */
function setupNetlifyPreviewDefaults(){
  const props=PropertiesService.getScriptProperties();
  const defaults={
    GITHUB_OWNER:'fazleyabdulaziz-beep',
    GITHUB_REPO:'kad-kahwin',
    GITHUB_BRANCH:'main'
  };
  Object.keys(defaults).forEach(k=>{if(!props.getProperty(k))props.setProperty(k,defaults[k]);});
  return 'Tetapan repository disediakan. Tambah PUBLIC_SITE_BASE_URL=https://NAMA-SITE.netlify.app/ dan kekalkan GITHUB_TOKEN sedia ada. Kemudian jalankan testNetlifyPreviewConnection().';
}

// Legacy menu/function name retained so older setup notes do not break.
function setupGitHubPreviewDefaults(){return setupNetlifyPreviewDefaults();}

/** Verify GitHub token/repository and the public Netlify production URL. */
function testNetlifyPreviewConnection(){
  const cfg=githubConfig_();
  const repoUrl='https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo);
  const repoRes=UrlFetchApp.fetch(repoUrl,{method:'get',headers:githubHeaders_(cfg),muteHttpExceptions:true});
  const status=repoRes.getResponseCode();
  if(status!==200){
    let msg='GitHub API returned HTTP '+status+'.';
    try{msg+=' '+(JSON.parse(repoRes.getContentText()).message||'');}catch(e){}
    throw new Error(msg+' Semak owner, repo, token dan akses Contents: Read and write.');
  }
  const repo=JSON.parse(repoRes.getContentText());
  let siteStatus='';
  try{
    const publicSite=UrlFetchApp.fetch(cfg.siteBase+'?netlify-check='+Date.now(),{method:'get',followRedirects:true,muteHttpExceptions:true,headers:{'Cache-Control':'no-cache'}});
    siteStatus='HTTP '+publicSite.getResponseCode();
    if(publicSite.getResponseCode()!==200)throw new Error(siteStatus);
    const body=publicSite.getContentText();
    if(body.indexOf('<html')<0&&body.indexOf('<!doctype')<0)throw new Error('URL tidak memulangkan halaman HTML.');
  }catch(e){
    throw new Error('GitHub repository boleh dicapai tetapi URL Netlify belum boleh dibuka secara awam ('+(e.message||siteStatus)+'). Pastikan Netlify telah deploy, site ditetapkan Public dan PUBLIC_SITE_BASE_URL betul.');
  }
  const branchNote=repo.default_branch&&repo.default_branch!==cfg.branch?' Default branch GitHub ialah '+repo.default_branch+'; pastikan GITHUB_BRANCH menunjuk branch yang Netlify deploy.':'';
  return 'Sambungan GitHub + Netlify berjaya. Repository: '+repo.full_name+'. Branch: '+cfg.branch+'. URL awam: '+cfg.siteBase+'.'+branchNote;
}

// Backward-compatible function name; it now checks the Netlify deployment.
function testGitHubPreviewConnection(){return testNetlifyPreviewConnection();}

function githubConfig_(){
  const p=PropertiesService.getScriptProperties();
  const cfg={
    token:String(p.getProperty('GITHUB_TOKEN')||'').trim(),
    owner:String(p.getProperty('GITHUB_OWNER')||'').trim(),
    repo:String(p.getProperty('GITHUB_REPO')||'').trim(),
    branch:String(p.getProperty('GITHUB_BRANCH')||'main').trim(),
    siteBase:String(p.getProperty('PUBLIC_SITE_BASE_URL')||p.getProperty('NETLIFY_SITE_URL')||p.getProperty('GITHUB_PAGES_BASE')||'').trim()
  };
  if(!cfg.token)throw new Error('Konfigurasi GitHub belum lengkap: tambah GITHUB_TOKEN dalam Apps Script → Project Settings → Script properties.');
  if(!cfg.owner||!cfg.repo||!cfg.siteBase)throw new Error('Tetapan GITHUB_OWNER, GITHUB_REPO atau PUBLIC_SITE_BASE_URL belum lengkap. Masukkan URL Netlify dalam Script Properties.');
  if(!/^https:\/\//i.test(cfg.siteBase))throw new Error('PUBLIC_SITE_BASE_URL mesti alamat HTTPS Netlify, contohnya https://jemputan-kahwin.netlify.app/');
  cfg.siteBase=cfg.siteBase.replace(/\/+$/,'')+'/';
  return cfg;
}

function githubHeaders_(cfg){return {Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Jemputan-Google-Apps-Script'};}
function githubPath_(path){return String(path).split('/').map(encodeURIComponent).join('/');}
function githubApiJson_(cfg,path,method,body,expectedStatuses){
  const options={method:String(method||'get').toLowerCase(),headers:githubHeaders_(cfg),muteHttpExceptions:true,followRedirects:true};
  if(body!==null&&body!==undefined){options.contentType='application/json';options.payload=JSON.stringify(body);}
  const res=UrlFetchApp.fetch('https://api.github.com/repos/'+encodeURIComponent(cfg.owner)+'/'+encodeURIComponent(cfg.repo)+'/'+githubPath_(path),options);
  const status=res.getResponseCode();
  let parsed={};try{parsed=JSON.parse(res.getContentText()||'{}');}catch(e){}
  if((expectedStatuses||[200]).indexOf(status)<0){
    const detail=parsed.message||res.getContentText().slice(0,400)||('HTTP '+status);
    throw new Error('GitHub API '+String(method).toUpperCase()+' '+path+' gagal ('+status+'): '+detail);
  }
  return parsed;
}
function githubCreateBlob_(cfg,base64){
  const result=githubApiJson_(cfg,'git/blobs','post',{content:String(base64),encoding:'base64'},[201]);
  if(!result.sha)throw new Error('GitHub tidak memulangkan SHA untuk fail preview.');
  return result.sha;
}
/** Commit the preview JPEG and metadata HTML atomically, so Netlify receives one deploy trigger per publish. */
function githubCommitFilesOneCommit_(cfg,files,message){
  const refPath='git/ref/heads/'+cfg.branch;
  const ref=githubApiJson_(cfg,refPath,'get',null,[200]);
  const parentSha=ref&&ref.object&&ref.object.sha;
  if(!parentSha)throw new Error('GitHub tidak dapat membaca commit semasa pada branch '+cfg.branch+'.');
  const parent=githubApiJson_(cfg,'git/commits/'+encodeURIComponent(parentSha),'get',null,[200]);
  const baseTree=parent&&parent.tree&&parent.tree.sha;
  if(!baseTree)throw new Error('GitHub tidak dapat membaca tree semasa.');
  const entries=[];
  (files||[]).forEach(file=>{
    const blobSha=githubCreateBlob_(cfg,file.base64);
    entries.push({path:String(file.path),mode:'100644',type:'blob',sha:blobSha});
  });
  const tree=githubApiJson_(cfg,'git/trees','post',{base_tree:baseTree,tree:entries},[201]);
  if(!tree.sha)throw new Error('GitHub gagal membina tree untuk fail preview.');
  const commit=githubApiJson_(cfg,'git/commits','post',{message:String(message||'Jemputan: publish WhatsApp share preview'),tree:tree.sha,parents:[parentSha]},[201]);
  if(!commit.sha)throw new Error('GitHub gagal mencipta commit penerbitan.');
  githubApiJson_(cfg,'git/refs/heads/'+cfg.branch,'patch',{sha:commit.sha,force:false},[200]);
  return commit.sha;
}

function escapeHtml_(v){return String(v==null?'':v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));}
function buildSharePageHtml_(w,shareUrl,imageUrl,redirectUrl){
  const groom=String(w.groomName||'').trim(),bride=String(w.brideName||'').trim();
  const couple=[groom,bride].filter(Boolean).join(' & ')||String(w.title||'Jemputan Digital Walimatulurus');
  const title=couple+' | '+String(w.coverTitle||'Jemputan Walimatulurus').replace(/\s+/g,' ').trim();
  const description=[w.coverTagline,w.eventDate,w.eventTime,w.venueName,w.venueAddress].filter(Boolean).join(' · ').slice(0,280)||'Jemputan digital untuk meraikan hari bahagia.';
  const t=escapeHtml_(title),desc=escapeHtml_(description),img=escapeHtml_(imageUrl),url=escapeHtml_(shareUrl),target=escapeHtml_(redirectUrl);
  return '<!doctype html>\n<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+t+'</title><meta name="description" content="'+desc+'">'+
    '<link rel="canonical" href="'+url+'">'+
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Jemputan">'+
    '<meta property="og:locale" content="ms_MY"><meta property="og:title" content="'+t+'"><meta property="og:description" content="'+desc+'">'+
    '<meta property="og:url" content="'+url+'"><meta property="og:image" content="'+img+'">'+
    '<meta property="og:image:secure_url" content="'+img+'"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="'+t+'">'+
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'+
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+t+'">'+
    '<meta name="twitter:description" content="'+desc+'"><meta name="twitter:image" content="'+img+'">'+
    '<meta name="robots" content="index,follow">'+
    // Social crawlers read the Open Graph tags from the initial HTML; visitors redirect immediately.
    '<script>window.location.replace('+JSON.stringify(redirectUrl)+');</script>'+ 
    '</head><body style="margin:0;background:#edf4fa"><noscript><p style="font:16px Arial,sans-serif;text-align:center;padding:40px"><a href="'+target+'">Buka jemputan</a></p></noscript></body></html>';
}

function publishNetlifySharePage_(w,version,image){
  const cfg=githubConfig_(),slug=slugify_(w.slug||'wedding');
  const mime=String(image.mimeType||'');
  if(mime!=='image/jpeg')throw new Error('Format imej WhatsApp mesti JPEG. Muat semula Dashboard dan cuba terbitkan semula.');
  const imageBase64=String(image.data||'').replace(/^data:image\/jpeg;base64,/i,'').replace(/\s/g,'');
  if(!imageBase64)throw new Error('Data gambar preview tiada. Cuba tekan Terbitkan semula.');
  let bytes;try{bytes=Utilities.base64Decode(imageBase64);}catch(e){throw new Error('Data gambar preview tidak sah.');}
  if(bytes.length>560*1024)throw new Error('Gambar preview melebihi 560 KB.');
  const safeVersion=String(version||Date.now()).replace(/[^0-9a-zA-Z-]/g,'');
  // Immutable version paths prevent stale WhatsApp previews; the same repo commit triggers one Netlify production deploy.
  const imagePath='assets/share-previews/'+slug+'-'+safeVersion+'.jpg';
  const sharePath='s/'+slug+'/'+safeVersion+'/';
  const imageUrl=cfg.siteBase+imagePath;
  const shareUrl=cfg.siteBase+sharePath;
  const redirectUrl=cfg.siteBase+'invite.html?w='+encodeURIComponent(slug);
  const html=buildSharePageHtml_(w,shareUrl,imageUrl,redirectUrl);
  const htmlBase64=Utilities.base64Encode(Utilities.newBlob(html,'text/html','index.html').getBytes());
  const pagePath=sharePath+'index.html';
  const commitSha=githubCommitFilesOneCommit_(cfg,[
    {path:imagePath,base64:imageBase64},
    {path:pagePath,base64:htmlBase64}
  ],'Jemputan: publish Netlify WhatsApp preview '+slug+' '+safeVersion);
  verifyNetlifyShare_(shareUrl,imageUrl,titleForShare_(w),safeVersion);
  return {shareUrl:shareUrl,imageUrl:imageUrl,pagePath:pagePath,commitSha:commitSha};
}
function titleForShare_(w){
  const couple=[String(w.groomName||'').trim(),String(w.brideName||'').trim()].filter(Boolean).join(' & ')||String(w.title||'Jemputan Digital Walimatulurus');
  return couple+' | '+String(w.coverTitle||'Jemputan Walimatulurus').replace(/\s+/g,' ').trim();
}
/** Wait for Netlify to deploy the newly committed metadata page and JPEG. */
function verifyNetlifyShare_(shareUrl,imageUrl,expectedTitle,version){
  const check='?verify='+encodeURIComponent(version)+'-'+Date.now();
  let lastPage='belum tersedia',lastImage='belum tersedia';
  for(let i=0;i<60;i++){
    try{
      const pageRes=UrlFetchApp.fetch(shareUrl+check,{method:'get',followRedirects:true,muteHttpExceptions:true,headers:{'Cache-Control':'no-cache'}});
      const ps=pageRes.getResponseCode();
      if(ps===200){
        const html=pageRes.getContentText();
        if(html.indexOf('property="og:title"')>=0&&html.indexOf('property="og:image"')>=0&&html.indexOf(escapeHtml_(expectedTitle))>=0)lastPage='OK';
        else lastPage='HTML 200 tetapi metadata Open Graph tidak lengkap';
      }else lastPage='HTTP '+ps;
    }catch(e){lastPage=String(e.message||e);}
    try{
      const imageRes=UrlFetchApp.fetch(imageUrl+check,{method:'get',followRedirects:true,muteHttpExceptions:true,headers:{'Cache-Control':'no-cache'}});
      const is=imageRes.getResponseCode(),headers=imageRes.getAllHeaders(),ct=String(headers['Content-Type']||headers['content-type']||'').toLowerCase(),length=imageRes.getContent().length;
      if(is===200&&ct.indexOf('image/jpeg')>=0&&length>1000&&length<=560*1024)lastImage='OK';
      else lastImage='HTTP '+is+', '+(ct||'jenis fail tidak diketahui')+', '+length+' bytes';
    }catch(e){lastImage=String(e.message||e);}
    if(lastPage==='OK'&&lastImage==='OK')return true;
    Utilities.sleep(2500);
  }
  throw new Error('GitHub telah menerima satu commit preview, tetapi Netlify belum selesai menerbitkannya. Halaman: '+lastPage+'. Imej: '+lastImage+'. Semak Netlify → Deploys, pastikan site Public, branch '+githubConfig_().branch+' dan PUBLIC_SITE_BASE_URL betul. Cuba buka semula selepas deploy selesai.');
}

function publicWedding_(slug){
  const row=findWeddingBySlug_(slug); if(!row||row.status!=='published'||!row.published_json) throw new Error('Jemputan tidak dijumpai atau belum diterbitkan.');
  return {ok:true,wedding:JSON.parse(row.published_json),slug:row.slug};
}
function saveRsvp_(d){
  const row=findPublished_(d.slug); const name=clean_(d.name,100), attendance=String(d.attendance||'');
  if(!name||!['Hadir','Tidak dapat hadir'].includes(attendance))throw new Error('Sila lengkapkan RSVP.');
  const guests=Math.max(1,Math.min(20,Number(d.guests)||1));
  sheet_(T.RSVP).appendRow([row.wedding_id,new Date(),name,attendance,guests,clean_(d.note,500)]);
  return {ok:true};
}
function saveWish_(d){
  const row=findPublished_(d.slug),name=clean_(d.name,100),message=clean_(d.message,500);
  if(!name||!message)throw new Error('Nama dan ucapan diperlukan.');
  sheet_(T.WISHES).appendRow([row.wedding_id,new Date(),name,message,true]); return {ok:true};
}
function publicWishes_(slug){
  const row=findPublished_(slug), rows=sheet_(T.WISHES).getDataRange().getValues().slice(1).filter(r=>r[0]===row.wedding_id&&r[4]===true).slice(-30).reverse();
  return {ok:true,wishes:rows.map(r=>({name:r[2],message:r[3]}))};
}
function findPublished_(slug){const r=findWeddingBySlug_(slug);if(!r||r.status!=='published')throw new Error('Jemputan belum diterbitkan.');return r;}
function assertAccess_(u,r){if(!r)throw new Error('Wedding tidak dijumpai.');if(u.role!=='platform_admin'&&r.owner_id!==u.user_id)throw new Error('Anda tiada akses kepada wedding ini.');}
function findWedding_(id){const rows=sheet_(T.WEDDINGS).getDataRange().getValues();for(let i=1;i<rows.length;i++)if(rows[i][0]===id)return rowObj_(rows[i],i+1);return null;}
function findWeddingBySlug_(slug){const rows=sheet_(T.WEDDINGS).getDataRange().getValues();for(let i=1;i<rows.length;i++)if(rows[i][1]===slug)return rowObj_(rows[i],i+1);return null;}
function rowObj_(r,n){return {row:n,wedding_id:r[0],slug:r[1],owner_id:r[2],title:r[3],draft_json:r[4],published_json:r[5],status:r[6]};}
function findUser_(email){const rows=sheet_(T.USERS).getDataRange().getValues();for(let i=1;i<rows.length;i++)if(String(rows[i][1]).toLowerCase()===email)return userObj_(rows[i]);return null;}
function findUserById_(id){const rows=sheet_(T.USERS).getDataRange().getValues();for(let i=1;i<rows.length;i++)if(rows[i][0]===id)return userObj_(rows[i]);return null;}
function userObj_(r){return {user_id:r[0],email:r[1],password_hash:r[2],salt:r[3],role:r[4],active:r[6]===true};}
function authorizeDriveUploads(){
  const props=PropertiesService.getScriptProperties();let folderId=props.getProperty('WEDDING_UPLOAD_FOLDER_ID'),folder=null;
  if(folderId){try{folder=DriveApp.getFolderById(folderId);}catch(e){folder=null;}}
  if(!folder){folder=DriveApp.createFolder('Jemputan Uploads');props.setProperty('WEDDING_UPLOAD_FOLDER_ID',folder.getId());}
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
  return 'Google Drive upload folder is ready: '+folder.getName();
}

function uploadImage_(user,d){
  const img=d.image||{},mime=String(img.mimeType||'');
  if(!/^image\/(jpeg|png|webp|gif)$/.test(mime))throw new Error('Format gambar tidak disokong. Sila gunakan JPG, PNG atau WebP.');
  const data=String(img.data||'');
  if(!data||data.length>4*1024*1024)throw new Error('Data gambar kosong atau terlalu besar. Cuba pilih gambar yang lebih kecil.');
  const bytes=Utilities.base64Decode(data);
  if(bytes.length>3*1024*1024)throw new Error('Gambar selepas pemprosesan masih melebihi 3 MB.');
  const props=PropertiesService.getScriptProperties();let folderId=props.getProperty('WEDDING_UPLOAD_FOLDER_ID'),folder=null;
  if(folderId){try{folder=DriveApp.getFolderById(folderId);}catch(e){folder=null;}}
  if(!folder){folder=DriveApp.createFolder('Jemputan Uploads');props.setProperty('WEDDING_UPLOAD_FOLDER_ID',folder.getId());}
  try{folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){throw new Error('Google Drive tidak membenarkan perkongsian imej awam. Semak tetapan perkongsian akaun Google Workspace anda.');}
  const ext=mime==='image/png'?'png':mime==='image/webp'?'webp':mime==='image/gif'?'gif':'jpg';
  const blob=Utilities.newBlob(bytes,mime,'jemputan-'+Utilities.getUuid()+'.'+ext),file=folder.createFile(blob);
  try{file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){try{file.setTrashed(true);}catch(ignore){}throw new Error('Gambar telah dimuat naik tetapi akses awam Google Drive ditolak. Benarkan Anyone with the link untuk folder Jemputan Uploads.');}
  const id=file.getId();
  return {ok:true,url:'https://drive.google.com/uc?export=view&id='+id,thumbnailUrl:'https://drive.google.com/thumbnail?id='+id+'&sz=w1600',id:id};
}
function defaultContent_(title,slug){return {title,slug,design:'classic',groomName:'',brideName:'',eventDate:'',eventTime:'',venueName:'',venueAddress:'',mapLat:'',mapLng:'',openingText:'Dengan izin Allah SWT, kami menjemput anda meraikan hari bahagia kami.',welcomeText:'Dengan penuh rasa kesyukuran ke hadrat Ilahi, kami ingin menjemput tuan/puan sekeluarga untuk bersama-sama meraikan hari bahagia kami. Kehadiran dan doa restu anda amat kami hargai.',invitationText:'Kehadiran dan doa restu anda amat kami hargai.',coverTitle:'JEMPUTAN WALIMATULURUS',coverTagline:'DENGAN PENUH KESYUKURAN, KAMI MENJEMPUT ANDA',bismillah:'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',coverButtonText:'BUKA JEMPUTAN',musicUrl:'',shareImageUrl:'',shareVersion:'',gallery:[],showHero:true,showCountdown:true,showWelcome:true,showDetails:true,showMap:true,showRsvp:true,showGallery:true,showWishes:true,showFooter:true,musicOff:false,whatsappFloralFrame:true,theme:{forest:'#294637',sage:'#71866c',cream:'#f7f3e9',gold:'#b99b60',customBg:'#EAF3FA',customAccent:'#5E83A5',customText:'#294B68'}};}
function validateContent_(c){
  if(!c||typeof c!=='object')throw new Error('Kandungan tidak sah.');
  const out=defaultContent_(clean_(c.title,120),slugify_(c.slug||'wedding'));
  ['groomName','brideName','eventDate','eventTime','venueName','venueAddress','openingText','welcomeText','invitationText','musicUrl','coverTitle','coverTagline','bismillah','coverButtonText','heroImage','husbandPhoto','wifePhoto','shareImageUrl','shareVersion'].forEach(k=>out[k]=c[k]===undefined?out[k]:clean_(c[k],1000));
  ['showHero','showCountdown','showWelcome','showDetails','showMap','showRsvp','showGallery','showWishes','showFooter','musicOff','whatsappFloralFrame'].forEach(k=>out[k]=c[k]===undefined?out[k]:!!c[k]);
  out.design=['classic','botanical','modern','royal','minimal','ocean','navy','customFloral'].includes(c.design)?c.design:'classic';
  const lat=normalizeMapCoordinate_(c.mapLat,'Latitud',-90,90),lng=normalizeMapCoordinate_(c.mapLng,'Longitud',-180,180);
  if((lat==='')!==(lng===''))throw new Error('Isi kedua-dua Latitud dan Longitud, atau kosongkan kedua-duanya.');
  out.mapLat=lat;out.mapLng=lng;
  out.gallery=Array.isArray(c.gallery)?c.gallery.slice(0,12).map(x=>clean_(x,1000)):[];
  if(c.theme&&typeof c.theme==='object')Object.keys(out.theme).forEach(k=>{if(/^#[0-9a-fA-F]{6}$/.test(c.theme[k]||''))out.theme[k]=c.theme[k];});
  return out;
}
function normalizeMapCoordinate_(value,label,min,max){
  const raw=clean_(value,40);
  if(!raw)return '';
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))throw new Error(label+' mesti nombor perpuluhan yang sah.');
  const n=Number(raw);
  if(!isFinite(n)||n<min||n>max)throw new Error(label+' mesti antara '+min+' hingga '+max+'.');
  return String(Number(n.toFixed(8)));
}
function ensure_(ss,n,h){let s=ss.getSheetByName(n);if(!s)s=ss.insertSheet(n);if(!s.getLastRow())s.appendRow(h);}
function sheet_(n){const s=SpreadsheetApp.getActive().getSheetByName(n);if(!s)throw new Error('Run setup() first. Missing '+n);return s;}
function hash_(v,s){const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s)+'|'+String(v));return bytes.map(b=>(b+256).toString(16).slice(-2)).join('');}
function slugify_(v){return String(v||'wedding').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'wedding';}
function clean_(v,max){return String(v==null?'':v).trim().slice(0,max||500);}
function publicUrl_(slug){return ScriptApp.getService().getUrl().replace(/\/exec$/,'')+'/exec?slug='+encodeURIComponent(slug);}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}

function seedFazleyZulaikhaWedding(){
  const adminEmail=(PropertiesService.getScriptProperties().getProperty('PLATFORM_ADMIN_EMAIL')||'').trim().toLowerCase();
  const admin=findUser_(adminEmail); if(!admin||admin.role!=='platform_admin')throw new Error('Configure and create platform admin first.');
  const existing=findWeddingBySlug_('fazley-roslina')||findWeddingBySlug_('fazley-zulaikha');
  const slug='fazley-zulaikha', title='Fazley & Zulaikha Wedding';
  if(existing){
    const sh=sheet_(T.WEDDINGS), draft=JSON.parse(existing.draft_json||'{}');
    draft.title=title; draft.slug=slug; draft.groomName='Fazley'; draft.brideName='Zulaikha';
    draft.design=draft.design||'classic';
    let published=existing.published_json||'';
    if(published){const pub=JSON.parse(published);pub.title=title;pub.slug=slug;pub.groomName='Fazley';pub.brideName='Zulaikha';pub.design=pub.design||'classic';published=JSON.stringify(pub);}
    sh.getRange(existing.row,2).setValue(slug); sh.getRange(existing.row,4).setValue(title);
    sh.getRange(existing.row,5).setValue(JSON.stringify(draft)); sh.getRange(existing.row,6).setValue(published); sh.getRange(existing.row,9).setValue(new Date());
    return 'Existing wedding renamed to Fazley & Zulaikha. Review the draft and publish when ready.';
  }
  const c=defaultContent_(title,slug); c.groomName='Fazley'; c.brideName='Zulaikha'; c.design='classic';
  sheet_(T.WEDDINGS).appendRow([Utilities.getUuid(),slug,admin.user_id,title,JSON.stringify(c),'','draft',new Date(),new Date()]);
  return 'Fazley & Zulaikha wedding created as draft. Sign in, review and publish.';
}

function seedFazleyWedding(){ return seedFazleyZulaikhaWedding(); }
