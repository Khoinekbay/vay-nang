'use strict';
(() => {
 const one = selector => document.querySelector(selector);
 const all = selector => Array.from(document.querySelectorAll(selector));
 const button = one('.menu');
 const mast = one('.mast');
 function setMenu(open) {
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label',open ? 'Đóng trình đơn':'Mở trình đơn');
  mast.classList.toggle('is-open',open);
 }
 button.addEventListener('click',()=>setMenu(button.getAttribute('aria-expanded')!=='true'));
 document.addEventListener('click',e=>{if (!button.contains(e.target)) setMenu(false)});
 document.addEventListener('focusin',e=>{if (!mast.contains(e.target)) setMenu(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && mast.classList.contains('is-open')){setMenu(false);button.focus()}
 });
 matchMedia('(max-width: 759px)').addEventListener('change',()=>setMenu(false));

 // Additional views are only requested when the visitor asks to see them.
 const views = [
  ['front','Mặt trước',''],
  ['layers','Tách lớp','Hình tách lớp của ba viên ngói trước, hai viên ngói sau và các thanh dẫn hướng.'],
  ['back','Mặt sau','Tay quay màu xanh ở phía sau tấm chắn và hai chốt đỡ bên hông.']
 ];
 const stage = one('#views');
 const slides = [one('.view')];
 let active=0, shown=0;
 async function show(index) {
  active = (index + views.length) % views.length;
  const target = active;
  const [name,label,alt]=views[target];
  if(!slides[target]){
   const pic=slides[0].cloneNode(true);
   pic.classList.remove('current');
   pic.setAttribute('aria-hidden','true');
   const im=pic.querySelector('img');
   im.alt=alt;
   im.removeAttribute('fetchpriority');
   pic.querySelector('source').srcset=pic.querySelector('source').srcset.replaceAll('front-',name+'-');
   im.srcset=im.srcset.replaceAll('front-',name+'-');
   im.src='nang26/'+name+'-d-1360.webp';
   slides[target]=pic;
   stage.append(pic);
  }
  const im=slides[target].querySelector('img');
  try{await im.decode()}catch{
   if(!im.naturalWidth){
    if(target===active){one('#caption').textContent='Chưa tải được ảnh';active=shown}
    return;
   }
  }
  if(target!==active)return;
  slides.forEach((el,i)=>{
   el.classList.toggle('current',i===active);
   el.setAttribute('aria-hidden',String(i!==active))
  });
  shown=active;
  one('#num').textContent='0'+(active+1);
  one('#caption').textContent=label;
  one('.bar i').style.transform='translateX('+(active*100)+'%)';
 }
 one('#prev').onclick=()=>show(active-1);
 one('#next').onclick=()=>show(active+1);
 one('.switch').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(active+(e.key==='ArrowLeft'?-1:1))}
 });
 let touch;
 stage.addEventListener('pointerdown',e=>{if(e.isPrimary)touch={x:e.clientX,y:e.clientY}});
 stage.addEventListener('pointercancel',()=>{touch=null});
 stage.addEventListener('pointerup',e=>{
  if(!touch || !e.isPrimary)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  touch=null;
  if(Math.abs(dx)>45 && Math.abs(dx)>1.8*Math.abs(dy))show(active + (dx<0?1:-1));
 });
 const rows=all('.part');
 rows.forEach(row=>row.addEventListener('toggle',()=>{
  if(!row.open)return;
  rows.forEach(other=>{if(row!==other)other.open=false});
  const img=row.querySelector('img');
  one('#shot').src=img.getAttribute('src');
  one('#shot').alt=img.alt;
  one('#shot-note').textContent=row.querySelector('figcaption').textContent;
 }));
 const split=one('#split');
 function compare(){
  one('.reveal').style.setProperty('--split',split.value+'%');
  split.setAttribute('aria-valuetext',split.value+'% ảnh mốc thấp và '+(100-split.value)+'% ảnh mốc cao');
 }
 split.addEventListener('input',compare);
 compare();
 const movie=one('video');
 all('[data-dialog]').forEach(a=>a.addEventListener('click',e=>{
  const d=document.getElementById(a.dataset.dialog);
  if(!d.showModal || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)return;
  e.preventDefault();
  setMenu(false);
  d.showModal();
  if(d.id==='phim'){
   if(viewer.hidden)play();
  }
 }));
 all('dialog').forEach(d=>{
  d.querySelector('[data-close]').onclick=()=>d.close();
  d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
  d.addEventListener('close',()=>{
   if(d.id==='phim')movie.pause();
   one('#notice').textContent='';
  });
 });
 const story=[
  [1.8,'Tấm chắn dùng ba viên ngói cố định và hai viên di động.'],
  [5,'Hai mặt đón nắng cách nhau 80 mm.'],
  [9.7,'Một người giữ tay quay khi người kia mở khóa và rút chốt.'],
  [13.8,'Đĩa cam lệch tâm 13 mm nâng khung sau 26 mm sau nửa vòng quay.'],
  [18,'Hai chốt đỡ bên hông giữ khung ở mốc cao.'],
  [21.3,'Hai vít phía sau khóa vị trí khung.'],
  [26.7,'Vệt nắng giữa khe hẹp dần khi khung sau đi lên.'],
  [31,'Hạ có kiểm soát để mở rộng khe nhìn ngang về 45 mm.'],
  [35.7,'Hai nẹp với bốn đai ốc giữ riêng viên ngói giữa.'],
  [39.4,'Chỉ hai viên ngói sau di chuyển để điều chỉnh cả hai khe.']
 ];
 let cursor=0,badFrames=0,checked=false,manual=false,lastProbe=0;
 const viewer=one('#frames'),modeButton=one('#fallback');
 function scene(j){
  cursor=(j+story.length)%story.length;
  const num=String(cursor+1).padStart(2,'0');
  one('#frame').alt=story[cursor][1];
  one('#frame').src='nang26/canh-'+num+'.webp';
  one('#frameNo').textContent='Cảnh '+num+' / 10';
  one('#frameText').textContent=story[cursor][1];
 }
 function stills(auto=false){
  if(!viewer.hidden)return;
  let j=0;
  for(let k=1;k<story.length;k++){
   if(movie.currentTime>=(story[k][0]+story[k-1][0])/2)j=k;
  }
  movie.pause();
  movie.hidden=true;
  viewer.hidden=false;
  scene(j);
  modeButton.textContent='Xem phim';
  one('#about-video').textContent=auto?'Phim chưa hiện hình. Bạn có thể xem từng cảnh hoặc mở MP4.':'Ảnh trích từ phim mô phỏng.';
 }
 function play(){
  if(!viewer.hidden && movie.readyState>0)movie.currentTime=story[cursor][0];
  viewer.hidden=true;movie.hidden=false;
  if(!movie.poster)movie.poster=movie.dataset.poster;
  modeButton.textContent='Xem từng cảnh';
  one('#about-video').textContent='Phim không lời, có chữ tiếng Việt.';
  movie.play().catch(e=>{if(e.name!=='AbortError'&&one('#phim').open)stills(true)});
 }
 modeButton.onclick=()=>{if(viewer.hidden)stills();else{manual=true;play()}};
 one('#frame-prev').onclick=()=>scene(cursor-1);
 one('#frame-next').onclick=()=>scene(cursor+1);
 movie.addEventListener('error',()=>{if(one('#phim').open)stills(true)});
 // Some media engines advance their clock without returning a frame.
 // Probe only this same-origin, opaque film, twice. No image leaves the page.
 movie.addEventListener('timeupdate',()=>{
  if(checked||manual||movie.hidden||movie.paused||movie.seeking||movie.readyState<2||
     movie.currentTime<0.35||!one('#phim').open||performance.now()-lastProbe<360)return;
  lastProbe=performance.now();
  try{
   const c=document.createElement('canvas');c.width=4;c.height=3;
   const g=c.getContext('2d');g.drawImage(movie,0,0,4,3);
   const pix=g.getImageData(0,0,4,3).data;
   if(pix.some((v,i)=>i%4===3 && v>0)){checked=true;return}
   if(++badFrames>=2)stills(true);
  }catch{checked=true}
 });
 const home=one('link[rel=canonical]').href;
 if(navigator.share)one('#share span').textContent='Chia sẻ';
 one('#share').onclick=async()=>{
  if(navigator.share){
   try{await navigator.share({title:'Vảy Nắng',url:home});return}
   catch(e){if(e.name==='AbortError')return}
  }
  try{
   await navigator.clipboard.writeText(home);
   one('#notice').textContent='Đã chép đường dẫn';
  }catch{
   const p=one('#qr p');p.textContent=home;
   const r=document.createRange();r.selectNodeContents(p);
   const s=getSelection();s.removeAllRanges();s.addRange(r);
   one('#notice').textContent='Nhấn giữ đường dẫn để sao chép';
  }
 };
})();
