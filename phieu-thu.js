'use strict';
const $=id=>document.getElementById(id), num=id=>{const e=$(id);return !e.validity.valid||e.value.trim()===''?null:e.valueAsNumber};
const modes=['Không màn','Một lớp','Cố định 94 mm','Hạ 0 mm','Hạ 60 mm','Hạ 98 mm'];
const groups=[];
modes.forEach((name,j)=>{
 for(const [code,unit] of [['p','nắng %'],['l','lux']]){
  const row=document.createElement('tr'),keys=[1,2,3].map(k=>code+j+'_'+k),id='avg'+code+j;
  row.innerHTML='<td>'+name+' · '+unit+'</td>'+keys.map((key,k)=>'<td><input type="number" step="any" id="'+key+'" min="0" '+(code==='p'?'max="100"':'')+' aria-label="'+name+', '+unit+', lượt '+(k+1)+'"></td>').join('')+'<td><output id="'+id+'" aria-label="'+name+', '+unit+', trung bình">—</output></td>';
  $('readings').append(row);groups.push([keys,id])
 }
});
const el=$('sample');
const fmt=(x,u='',d=2)=>x==null||!Number.isFinite(x)?'—':x.toLocaleString('vi-VN',{maximumFractionDigits:d})+u;
const filled=(...a)=>a.every(v=>v!==null&&Number.isFinite(v));
function compute(){
 const [a,r,t,h,n,m,c,x,y,z,v,w]=['area','lot','tiles','hardware','quantity','moving','carriage','collect','frames','drive','work','fixed'].map(num);
 const bad=[];
 function relation(id,too,info){$(id).setCustomValidity('');const p=num(id),q=num(too);if(filled(p,q)&&p>q){bad.push(info);$(id).setCustomValidity(info)}}
 const mass=filled(t,h)?t+h:null,cost=filled(x,y,z,v)?x+y+z+v:null;
 relation('moving','tiles','Khối lượng ngói di động vượt khối lượng ngói đã lắp.');
 relation('carriage','hardware','Khối lượng khung di động vượt phần cứng của hệ.');
 relation('tiles','lot','Khối lượng ngói đã lắp vượt khối lượng nhận về.');
 relation('jams','cycles','Số chu kỳ bị kẹt vượt tổng số chu kỳ.');
 $('error').textContent=bad.join(' ');
 const massOK=['moving','tiles','carriage','hardware','lot'].every(k=>$(k).validity.valid);
 for(const [id,value] of Object.entries({
  yield:filled(t,r)&&r>0?fmt(t/r*100,'%',1):'—', share:mass>0?fmt(t/mass*100,'%',1):'—',kgm:filled(mass,a)?fmt(mass/a,' kg/m²'):'—', mass:fmt(mass,' kg'),carried:filled(m,c)?fmt(m+c,' kg'):'—',mean:filled(t,n)?fmt(t/n,' kg',3):'—'
 }))$(id).textContent=massOK?value:'—';
 $('total').textContent=fmt(cost,' đ',0);$('unit').textContent=filled(cost,a)?fmt(cost/a,' đ',0):'—';$('diff').textContent=filled(cost,a,w)?fmt((cost-w)/a,' đ',0):'—';
 for(const [keys,id] of groups){const ns=keys.map(num);$(id).textContent=filled(...ns)?fmt(ns.reduce((a,b)=>a+b,0)/3):'—'}
}
el.addEventListener('input',()=>{for(const key of ['moving','carriage','tiles','jams'])$(key).setCustomValidity('');compute()});compute();
el.onsubmit=e=>e.preventDefault();
$('print').onclick=()=>{if(el.reportValidity())window.print()};
$('export').onclick=()=>{
 if(!el.reportValidity())return;
 const quote=(s,free=false)=>{let t=String(s);if(free&&/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
 const lines=['"Vảy Nắng","Giá trị","Loại"'];
 el.querySelectorAll('input,textarea,output').forEach(e=>{
  const name=e.getAttribute('aria-label')||e.parentElement.firstChild.textContent.trim(),out=e.tagName==='OUTPUT';
  lines.push([quote(name),quote(out&&e.value==='—'?'':e.value,!out&&e.type!=='number'),quote(out?'Tính toán':'Dữ liệu nhập')].join(','))
 });
 const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Vay-Nang-Phieu-do.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),4500)
};
