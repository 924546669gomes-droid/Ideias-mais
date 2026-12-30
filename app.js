const C=window.VIBELY||{firebase:{},cloudinary:{}},V='https://www.gstatic.com/firebasejs/11.6.0/firebase-';
export let user=null,db=null,F=null,ready=false;
let auth,A,FirebaseApp;const subs=[];
export const $=id=>document.getElementById(id);
export function h(tag,props={},...kids){const e=document.createElement(tag);Object.assign(e,props);e.append(...kids.flat().filter(k=>k!=null&&k!==false));return e}
export const icon=n=>h('span',{className:'ms',ariaHidden:'true',textContent:n});
export const btn=(i,label,onclick,cls='')=>h('button',{type:'button',className:cls,onclick,ariaLabel:label||i},icon(i),label?' '+label:null);
export const safe=u=>/^(https:\/\/|\.\/)/.test(u||'')?u:'#';
export function toast(m){document.querySelector('#toast')?.remove();const t=h('div',{id:'toast',role:'status',textContent:m});(document.querySelector('dialog[open]')||document.body).append(t);setTimeout(()=>t.remove(),3500)}
export function avatar(name,photo,cls=''){return photo?h('img',{className:'avatar '+cls,src:safe(photo),alt:'',referrerPolicy:'no-referrer'}):h('span',{className:'avatar '+cls,textContent:(name||'?')[0].toUpperCase()})}
export function sheet(...kids){const d=h('dialog',{},btn('close','',()=>d.close(),'x'),...kids);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d}
let pendente=null;
async function entrar(Fornecedor){
let r;
try{r=await A.signInWithPopup(auth,new A[Fornecedor]())}catch(e){
if(e.code==='auth/account-exists-with-different-credential'&&Fornecedor==='FacebookAuthProvider'){
pendente={cred:A.FacebookAuthProvider.credentialFromError(e),email:e.customData?.email};
toast('Entra com o Google para ligar o Facebook.');login();return}
const erros={'auth/account-exists-with-different-credential':'Este e-mail já tem conta. Entra com o Google.','auth/operation-not-allowed':'Este tipo de entrada ainda não está ligado.','auth/popup-blocked':'O navegador bloqueou a janela de entrada.'};toast(erros[e.code]||'Não foi possível entrar. Tenta novamente.');return}
if(pendente&&Fornecedor==='GoogleAuthProvider'){
const {cred,email}=pendente;pendente=null;
if(email&&r.user.email!==email)return toast('E-mail diferente: o Facebook não foi ligado.');
try{await A.linkWithCredential(r.user,cred);toast('Facebook ligado à tua conta!')}catch(e){toast('Não foi possível ligar o Facebook.')}}}
export function login(){if(!ready)return toast('O Firebase ainda não está configurado (ver GUIA.md).');
const escolher=f=>()=>{d.close();entrar(f)};
const d=sheet(h('img',{src:'./logo.svg',className:'biglogo',alt:''}),h('h2',{textContent:'Entra para continuar'}),h('p',{className:'muted',textContent:'Escolhe como queres entrar.'}),btn('login','Entrar com o Google',escolher('GoogleAuthProvider'),'wide'),...(new URLSearchParams(location.search).has('fb')?[btn('login','Entrar com o Facebook',escolher('FacebookAuthProvider'),'wide')]:[]))}
export const logout=()=>A.signOut(auth);
export function need(){if(user)return user;login();return null}
export const onUser=f=>{subs.push(f);f(user)};
export function log(type,detail){if(user)F.addDoc(F.collection(db,'activity'),{uid:user.uid,name:user.displayName,type,detail,at:F.serverTimestamp()}).catch(()=>{})}
export function notify(to,type,detail,link=''){if(!ready||!user||!to||to===user.uid)return Promise.resolve();return F.addDoc(F.collection(db,'notifications'),{to,from:user.uid,fromName:user.displayName||'Utilizador VIBELY',fromPhoto:user.photoURL||'',type,detail:String(detail||'').slice(0,180),link,read:false,at:F.serverTimestamp()}).catch(()=>{})}
export const stamp=()=>({uid:user.uid,name:user.displayName,photo:user.photoURL||'',at:F.serverTimestamp()});
export async function upload(file){if(!ready||!user)throw Error('Entra na tua conta antes de enviar ficheiros.');
if(file.size>(file.type.startsWith('video/')?100:25)*1048576)throw Error('Ficheiro grande demais: '+file.name);
const CL=C.cloudinary||{};if(CL.cloud&&CL.preset){const fd=new FormData();fd.append('file',file);fd.append('upload_preset',CL.preset);const r=await fetch(`https://api.cloudinary.com/v1_1/${CL.cloud}/auto/upload`,{method:'POST',body:fd});const j=await r.json();if(!r.ok||!j.secure_url)throw Error('O envio do ficheiro falhou. Tenta novamente.');return j.secure_url}
throw Error('O envio de fotos, vídeos e PDF ainda não está ligado. Publica texto ou um link do YouTube.');
const S=await import(V+'storage.js'),storage=S.getStorage(FirebaseApp);const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
const path=`uploads/${user.uid}/${Date.now()}_${safeName}`,ref=S.ref(storage,path);
await S.uploadBytes(ref,file,{contentType:file.type||'application/octet-stream',customMetadata:{owner:user.uid}});return await S.getDownloadURL(ref)}
export const thumb=(u,w=600)=>safe(u).replace('/upload/',`/upload/c_limit,w_${w},q_auto,f_auto/`);
export function gallery(urls){const n=urls.length,all=()=>sheet(...urls.map(u=>h('img',{src:thumb(u,1200),className:'full',alt:'Fotografia'})));
return h('div',{className:'gallery g'+Math.min(n,3)},urls.slice(0,3).map((u,i)=>h('button',{type:'button',onclick:all,ariaLabel:'Ver fotografias'},h('img',{src:thumb(u),alt:'',loading:'lazy'}),i===2&&n>3?h('b',{textContent:'+'+(n-3)+' mais'}):null)))}
const covers=new Map();
export function cover(url,title){let b=covers.get(url);if(b)return b;b=h('button',{type:'button',className:'pdfcover',ariaLabel:'Ver '+title,onclick:()=>pdf(url,title)},icon('picture_as_pdf'));covers.set(url,b);
(async()=>{const P=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');P.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const p=await(await P.getDocument({url:safe(url),isEvalSupported:false}).promise).getPage(1),v=p.getViewport({scale:1}),c=h('canvas',{width:v.width,height:v.height});await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;b.replaceChildren(c)})().catch(()=>{});return b}
export async function pdf(url,title){const box=h('div',{},'A abrir o PDF…');sheet(h('h3',{textContent:title}),h('a',{href:safe(url),target:'_blank',rel:'noopener',textContent:'Abrir ou transferir'}),box);
try{const P=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');P.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const doc=await P.getDocument({url:safe(url),isEvalSupported:false}).promise;box.textContent='';
for(let i=1;i<=Math.min(doc.numPages,20);i++){const p=await doc.getPage(i),v=p.getViewport({scale:1.6}),c=h('canvas',{className:'full',width:v.width,height:v.height});box.append(c);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise}}
catch(e){box.textContent='Não foi possível mostrar a pré-visualização.'}}
if(C.firebase?.apiKey){try{const [app,a,f]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
const i=app.initializeApp(C.firebase);FirebaseApp=i;A=a;F=f;auth=a.getAuth(i);db=f.getFirestore(i);ready=true;
a.onAuthStateChanged(auth,u=>{user=u;if(u)f.setDoc(f.doc(db,'users',u.uid),{name:u.displayName||'Utilizador VIBELY',displayName:u.displayName||'Utilizador VIBELY',nameLower:(u.displayName||'utilizador vibely').toLowerCase(),email:f.deleteField(),photo:u.photoURL||'',lastSeen:f.serverTimestamp()},{merge:true}).catch(()=>{});subs.forEach(s=>s(u))})}catch(e){toast('Sem ligação ao Firebase.')}}
