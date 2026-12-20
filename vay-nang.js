"use strict";
const by=id=>document.getElementById(id), film=by('film'), cover=by('start'), chapters=Array.from(document.querySelectorAll('[data-at]'));
film.querySelector('track').src=location.protocol==='file:'?URL.createObjectURL(new Blob(["WEBVTT\n\n00:00:00.230 --> 00:00:03.698\nTừ ngói đất nung thu hồi, chúng tôi tạo nên Vảy Nắng.\n\n00:00:04.540 --> 00:00:06.780\nXoay hai chốt để thay một viên ngói.\n\n00:00:08.120 --> 00:00:11.460\nĐể thấy rõ cấu tạo, mời quý vị nhìn hai lớp ngói tách ra.\n\n00:00:11.790 --> 00:00:12.740\nLớp trước đứng yên.\n\n00:00:13.110 --> 00:00:15.420\nBa khung dùng chung một tay quay trong nhà.\n\n00:00:15.720 --> 00:00:18.250\nTrục đi qua đố cố định, không xuyên kính.\n\n00:00:18.440 --> 00:00:19.990\nLớp sau trượt dọc theo ray,\n\n00:00:20.180 --> 00:00:21.574\nhạ xuống 60 mm,\n\n00:00:23.730 --> 00:00:25.040\nrồi 98 mm.\n\n00:00:26.370 --> 00:00:28.660\nSáu vít me nâng hạ ba khung sau.\n\n00:00:29.250 --> 00:00:34.320\nKhi nâng lớp sau lên, khoảng cách giữa hai mặt ngói theo chiều sâu vẫn là 60 mm.\n\n00:00:37.100 --> 00:00:38.090\nỞ góc 14°,\n\n00:00:38.290 --> 00:00:39.840\nnắng rọi thành dải trên bàn.\n\n00:00:40.060 --> 00:00:41.320\nTừ lớp trước đến lớp sau,\n\n00:00:41.500 --> 00:00:43.590\ntia nắng chỉ hạ khoảng 15 mm.\n\n00:00:43.800 --> 00:00:45.620\nKhi khe sau hạ 60 mm,\n\n00:00:45.780 --> 00:00:47.540\nngói chắn gần hết các dải nắng.\n\n00:00:47.800 --> 00:00:49.670\nHạ thêm, vài vệt ngắn hiện lại.\n\n00:00:50.180 --> 00:00:53.140\nỞ góc 45°, cứ đi ngang 60 mm,\n\n00:00:53.490 --> 00:00:55.550\ntia nắng lại hạ đúng 60 mm.\n\n00:00:55.990 --> 00:00:57.670\nHai khe thẳng hàng theo hướng nắng.\n\n00:00:57.980 --> 00:00:59.640\nCác dải sáng hiện rõ trên bàn.\n\n00:01:00.360 --> 00:01:02.190\nHạ thêm, ngói lại chắn nắng.\n\n00:01:04.540 --> 00:01:07.760\nĐưa lớp sau về không giúp khe nhìn rộng hơn gấp đôi.\n\n00:01:11.070 --> 00:01:12.850\nCùng hạ lớp sau 60 mm.\n\n00:01:13.610 --> 00:01:15.380\nỞ 14°, nắng gặp ngói.\n\n00:01:15.860 --> 00:01:18.070\nỞ 45°, nắng gặp đúng khe.\n\n00:01:18.990 --> 00:01:22.430\nVảy Nắng. Một mái ngói, hai lần che nắng.\n"],{type:'text/vtt;charset=utf-8'})):'thuyet-minh.vtt';
function cue(at){
 cover.hidden=true;film.controls=true;
 const run=()=>{film.currentTime=at;film.play().catch(()=>{film.controls=true})};
 if(film.readyState>=1)run();else{film.addEventListener('loadedmetadata',run,{once:true});film.load()}
 const box=film.getBoundingClientRect();if(box.top<0||box.bottom>innerHeight)film.scrollIntoView({block:'center'});
}
if(film.paused){cover.hidden=false;film.controls=false}
cover.onclick=()=>cue(0);
film.addEventListener('play',()=>{cover.hidden=true;film.controls=true});
film.addEventListener('ended',()=>{cover.hidden=false;film.controls=false;chapters.forEach(b=>b.removeAttribute('aria-current'))});
film.addEventListener('error',()=>{cover.hidden=true;film.controls=true});
chapters.forEach(b=>b.onclick=()=>cue(Number(b.dataset.at)));
film.addEventListener('timeupdate',()=>{chapters.forEach((b,i)=>b.setAttribute('aria-current',String(film.currentTime>=+b.dataset.at&&film.currentTime<(chapters[i+1]?+chapters[i+1].dataset.at:78.5))))});
function choice(key,cb){
 const buttons=[...document.querySelectorAll('[data-'+key+']')];
 buttons.forEach(b=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')==='true'));b.onclick=()=>{buttons.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));cb(b.dataset[key])}})
}
choice('tile',k=>{by('tilePic').src=k+'.webp';by('tilePic').alt=k==='chot-giu'?'Hai chốt giữ mép viên ngói nguyên vẹn':'Viên giữa nhấc ra khỏi gờ, hai viên cạnh bên vẫn nằm trên giá.'});
const notes={
 'tay-quay':'Trục Ø12 mm đi qua lỗ Ø32 mm trong đố. Hình đã ẩn kính để thấy tay quay.',
 'truyen-dong':'Ẩn đố để thấy cặp bánh răng côn chuyển hướng quay 90° sang trục ngang.',
 'vit-me':'Trước khi dời vít, hai tim chỉ cách nhau 46 mm. Sau khi dời, khoảng cách tăng lên 140 mm.',
 'truc-chung':'Hai khớp nối liên kết ba đoạn trục. Mỗi khoang có một cặp vít me có chiều ren đối nhau.',
 'ba-khung':'Ba khung rộng 988 mm đặt cách tim 1.000 mm. Hai khe 12 mm là kích thước danh nghĩa, chưa trừ đầu vít.'};
choice('drive',k=>{by('drivePic').src=k+'.jpg';by('mech-note').textContent=by('drivePic').alt=notes[k]});
const effects={
 '14-0':'Hai lớp ngang hàng. Ở góc thấp, tia đi qua cả hai khe và rọi thành dải trên bàn.',
 '14-60':'Tia nắng chỉ hạ khoảng 15 mm giữa hai lớp. Khi lớp sau hạ 60 mm, tia qua khe trước lại gặp ngói.',
 '14-94':'Mốc cố định gần như che hết dải sáng ngang. Khe nhìn ngang hẹp hơn khi hai lớp ngang hàng.',
 '14-98':'Hạ sâu hơn chưa chắc che nhiều hơn. Từ 94 đến 98 mm, một phần dải nắng ngang xuất hiện trở lại.',
 '45-0':'Khe nhìn rộng hơn gấp đôi so với mốc 94 mm. Tia đi xiên qua khe trước vẫn gặp ngói lớp sau.',
 '45-60':'Tia nắng hạ đúng 60 mm khi đi qua khoảng cách giữa hai lớp. Hai khe thẳng hàng theo hướng tia.',
 '45-94':'Mốc đối chứng cố định. Chọn 0 mm để nhìn qua khoảng trống giữa hai hàng ngói.',
 '45-98':'Ở góc này, các dải sáng ngang vẫn bị chắn. Đưa lớp sau về 0 mm để mở rộng tầm nhìn.'};
let angle=45,shift=94;
function blocked(a,s){
 const t=Math.tan(a*Math.PI/180),w=75+12*t,r=((s-60*t)%120+120)%120;
 return Math.min(1,(w+Math.min(w,r,120-r))/120);
}
function pc(r){return (100*r).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%'}
function updateLight(){
 const key=angle+'-'+shift, im=by('sunPic');
 im.src='n'+key+'.webp';im.alt='Mặt bàn ở góc '+angle+'°, lớp sau hạ '+shift+' mm';
 by('blocked').textContent=pc(blocked(angle,shift));by('visible').textContent=pc(1-blocked(0,shift));by('finding').textContent=effects[key]
}
choice('angle',a=>{angle=Number(a);updateLight()});choice('shift',s=>{shift=Number(s);updateLight()});
updateLight();
