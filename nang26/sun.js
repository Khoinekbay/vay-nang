'use strict';
// math-start
const rad=v=>v*Math.PI/180;
function analyse(theta,alpha,beta){
 const h=13*(1-Math.cos(rad(theta))),s=Math.tan(rad(alpha))/Math.cos(rad(beta)),p=Math.tan(rad(beta)),t=Math.abs(p);
 const lo=160+12*s,hi=205;
 const gap=45-h;
 const intercept=x=>{
   let maxY=t===0?92:(135-x)/t;
   if(maxY<80)return hi-lo;
   return hi-lo-Math.max(0,Math.min(hi,h+160+Math.min(92,maxY)*s)-Math.max(lo,h+80*s));
 };
 // The projected remaining height is affine between crossings of a tile edge and a gap limit.
 const cuts=[-106,106];
 for(let y of [80,92,...(s?[gap/s]:[])]){
   const x=135-y*t;if(x>-106 && x<106)cuts.push(x);
 }
 cuts.sort((a,b)=>a-b);
 let area=0;
 for(let i=0;i<cuts.length-1;i++)area+=2*(cuts[i+1]-cuts[i])*intercept(.5*(cuts[i]+cuts[i+1]));
 return {h,gap,area:Math.max(0,area*100/(212*570)),beam:Math.max(0,intercept(0)),s,p}
}
function hull(a){
 a.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function chain(pts){const r=[];for(const pt of pts){while(r.length>1&&turn(r[r.length-2],r[r.length-1],pt)<=1e-9)r.pop();r.push(pt)}r.pop();return r}
 return chain(a).concat(chain([...a].reverse()))
}
// math-end
{

const $=id=>document.getElementById(id),state={theta:0,alpha:14,beta:0},presets=[[0,14,0],[90,14,0],[180,14,0],[180,14,30],[180,0,0]];
const fmt=(v,n=2)=>v.toFixed(n).replace('.',','),word=(i,v)=>$(i).textContent=v;
let motion=null;
const narrow=window.matchMedia('(max-width: 759px)');
const panes=['0 0 490 428','493 0 201 428','698 0 182 428'];
let activePane=0;
function layoutDiagram(){
 const svg=$('diagram');
 for(let i=0;i<panes.length;i++)$('pane'+i).style.display=(!narrow.matches || i===activePane)?'':'none';
 svg.setAttribute('viewBox',narrow.matches?panes[activePane]:'0 0 880 436');
 svg.setAttribute('aria-label',narrow.matches?['Mặt cắt giữa khe và đường đi của tia nắng','Tay quay và cam nâng, có thể thay bằng thanh trượt bên dưới','Bản đồ vùng lọt nắng trên ô khảo sát'][activePane]:'Mặt cắt tại tâm, cam nâng và bản đồ vùng lọt nắng');
 document.querySelectorAll('[data-pane]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===activePane)));
}
document.querySelectorAll('[data-pane]').forEach((b,i)=>b.addEventListener('click',()=>{activePane=i;layoutDiagram()}));
narrow.addEventListener('change',layoutDiagram);
layoutDiagram();

function draw(){
 const {theta,alpha,beta}=state;
 const {h,gap,beam,area,s,p}=analyse(theta,alpha,beta);
 for(const [k,v] of Object.entries(state)){
  const input=$(k);
  input.value=v;
  input.setAttribute('aria-valuetext',String(v).replace('.',',')+' độ');
  input.style.setProperty('--pos',100*(v-Number(input.min))/(Number(input.max)-Number(input.min))+'%')
 }
 word('tv',theta+'°');word('av',String(alpha).replace('.',',')+'°');word('bv',beta+'°');
 word('delta','Khe '+fmt(gap,1)+' mm');word('liftSvg','↑ '+fmt(h,1)+' mm');
 word('lift',fmt(h,1)+' mm');word('gap',fmt(gap,1)+' mm');word('beam',fmt(beam)+' mm');word('area',fmt(area,3)+' %');
 $('cam').setAttribute('transform','rotate('+-theta+')');$('follower').setAttribute('transform','translate(0 '+(-1.5*h)+')');
 $('rear').setAttribute('transform','translate(0 '+(-2.5*h)+')');
 let inReach=Math.abs(p)*80<=135,geom=inReach?Math.min(92,135/(Math.abs(p)||1e-20)):0;
 $('rear').style.opacity=inReach?1:.16;
 $('measure').querySelector('line').setAttribute('y2',251.5-2.5*h);
 let txt=$('measure').querySelector('text');txt.textContent=fmt(gap,1);txt.setAttribute('y',203-1.25*h);
 let rr='';
 for(let t=1;t<45;t+=2){
  let end=132,hit=false;
  if(t<12*s){end=t/s;hit=true}
  else if(inReach&&t-80*s>=h-160&&t-geom*s<=h){
    end=Math.max(80,(t-h)/(s||1e-25));hit=true;
  }
  let cy=254.5-2.5*t;
  rr+='<path d="M21 '+(cy-114*s)+' L'+(135+2.5*end)+' '+(cy+2.5*end*s)+'" stroke="'+(hit?'#c99660':'#e38718')+'" stroke-width="'+(hit?1.3:2.2)+'" opacity="'+(hit?.68:1)+'"/>';
 }
 $('rays').innerHTML=rr;
 let z='<rect x="-106" y="0" width="212" height="570" fill="#ffdb71"/>';
 for(const [Y,T,N,color] of [[80,h,2,'#116052'],[0,0,3,'#b55330']]){
  for(let j=0;j<N;j++){
   const a=[];
   for(let y of [Y,Y+12])for(let x of [-135,135])for(let q of [0,160])a.push([x-p*y,T+205*j+q+s*y]);
   z+='<polygon points="'+hull(a).map(b=>b.join(',')).join(' ')+'" fill="'+color+'"/>';
  }
 }
 $('panel').innerHTML=z;
 const t=beam>.0001?'Tia nắng trực tiếp vẫn đi qua giữa khe.':area>.0001?'Giữa khe đã khuất nhưng tia vẫn có thể lọt ở mép.':'Năm viên ngói đã che tia trực tiếp trên toàn bộ ô khảo sát trong mô phỏng.';
 word('hint',t+(inReach?'':' Tia ở giữa đi ra ngoài mép lớp sau.'));
 word('result','Vảy Nắng ở góc quay '+theta+'°, nâng '+fmt(h,1)+' mm. Với nắng cao '+String(alpha).replace('.',',')+'° và lệch ngang '+beta+'°, mỗi khe còn vệt trực tiếp '+fmt(beam)+' mm ở giữa. Trong mô phỏng với năm viên ngói, có '+fmt(area,3)+'% diện tích lọt tia.');
 document.querySelectorAll('button[data-p]').forEach((el,i)=>el.setAttribute('aria-pressed',[theta,alpha,beta].every((v,j)=>v===presets[i][j])));
 if(motion===null)word('move',theta>=180?'Hạ xuống':'Nâng lên');
}
function stop(){if(motion!==null)cancelAnimationFrame(motion);motion=null}
function set(theta,alpha,beta){stop();Object.assign(state,{theta,alpha,beta});draw()}
for(const k of Object.keys(state))$(k).addEventListener('input',e=>{stop();state[k]=Number(e.target.value);draw()});
document.querySelectorAll('button[data-p]').forEach(el=>el.onclick=()=>{if(el.id==='side'){activePane=2;layoutDiagram()}else if(el.id==='flat'){activePane=0;layoutDiagram()}set(...presets[+el.dataset.p])});
$('reset').onclick=()=>{activePane=0;layoutDiagram();set(...presets[0])};
$('oblique').addEventListener('click',()=>{$('side').click()});
$('move').onclick=()=>{
 if(motion!==null){stop();draw();return}
 const start=performance.now(),from=state.theta,to=from>=180?0:180;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){state.theta=to;draw();return}
 word('move','Dừng xem');
 function go(now){
  const t=Math.min(1,(now-start)/Math.max(450,Math.abs(to-from)*19));
  state.theta=Math.round(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)));
  motion=t<1?requestAnimationFrame(go):null;draw()
 }
 motion=requestAnimationFrame(go)
}
// On phones, keep the drag on the handle while allowing scrolling elsewhere.
$('knob').addEventListener('touchstart',e=>{
 if(e.touches.length===1 && e.cancelable)e.preventDefault();
},{passive:false});
let drag=false;
function track(e){if(!drag)return;let v=new DOMPoint(e.clientX,e.clientY).matrixTransform($('diagram').getScreenCTM().inverse());let a=Math.atan2(Math.max(0,v.x-593),v.y-249)*180/Math.PI;state.theta=Math.round(a);draw()}
$('knob').addEventListener('pointerdown',e=>{stop();drag=true;$('knob').setPointerCapture(e.pointerId);e.preventDefault()});
$('knob').addEventListener('pointermove',track);
for(const k of ['pointerup','pointercancel','lostpointercapture'])$('knob').addEventListener(k,()=>drag=false);
$('copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText($('result').textContent);
  word('copyText','Đã sao chép')
 }catch{
  $('result').hidden=false;
  const r=document.createRange();r.selectNodeContents($('result'));const s=getSelection();s.removeAllRanges();s.addRange(r);
  word('copyText','Chọn và sao chép đoạn bên dưới')
 }
 setTimeout(()=>word('copyText','Sao chép kết quả'),2800)
};
draw();
}
