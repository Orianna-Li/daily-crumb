const KEY='daily-crumb-records-v1';
let records=load();
let photoData=null;
let photoTime=null;
const $=id=>document.getElementById(id);
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
function saveAll(){localStorage.setItem(KEY,JSON.stringify(records));render()}
function localDateValue(d){const z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`}
$('eatenAt').value=localDateValue(new Date());
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active');render()}));
function readExifDate(buf){
  try{
    const v=new DataView(buf); if(v.getUint16(0)!==0xFFD8)return null;
    let o=2;
    while(o<v.byteLength){if(v.getUint8(o)!==0xFF)break;const marker=v.getUint8(o+1);const len=v.getUint16(o+2);if(marker===0xE1){
      const sig=String.fromCharCode(...new Uint8Array(buf,o+4,6));if(sig!=='Exif\0\0')return null;
      const t=o+10, little=v.getUint16(t)===0x4949, u16=(p)=>v.getUint16(p,little), u32=(p)=>v.getUint32(p,little);
      const ifd=t+u32(t+4), count=u16(ifd);let exifPtr=null, date=null;
      for(let i=0;i<count;i++){let p=ifd+2+i*12,tag=u16(p);if(tag===0x8769)exifPtr=t+u32(p+8);if(tag===0x0132){let q=t+u32(p+8);date=readAscii(v,q,20)}}
      if(exifPtr){let n=u16(exifPtr);for(let i=0;i<n;i++){let p=exifPtr+2+i*12;if(u16(p)===0x9003){date=readAscii(v,t+u32(p+8),20);break}}}
      if(date){const m=date.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);if(m)return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6])}
      return null;
    } if(marker===0xDA)break;o+=2+len;}
  }catch(e){} return null;
}
function readAscii(v,p,n){let s='';for(let i=0;i<n&&p+i<v.byteLength;i++){let c=v.getUint8(p+i);if(!c)break;s+=String.fromCharCode(c)}return s}
async function handlePhotoChange(e){
  const f=e.target.files && e.target.files[0];
  if(!f)return;
  // Reset the other picker so selecting the same image later still fires change.
  const otherId=e.target.id==='photoCamera'?'photoLibrary':'photoCamera';
  $(otherId).value='';
  photoData=f;
  $('preview').src=URL.createObjectURL(f);
  $('preview').classList.remove('hidden');
  const buf=await f.arrayBuffer();
  photoTime=readExifDate(buf);
  if(photoTime){
    $('eatenAt').value=localDateValue(photoTime);
    $('timeHint').textContent='已从 JPEG EXIF 读取拍摄时间。请确认它与实际进食时间一致。';
  }else{
    $('timeHint').textContent='未能从照片读取原始拍摄时间（可能是 HEIC、截图或元数据被移除）。请确认实际进食时间。';
  }
}
$('photoCamera').addEventListener('change',handlePhotoChange);
$('photoLibrary').addEventListener('change',handlePhotoChange);
$('save').addEventListener('click',()=>{
  const food=$('food').value.trim(), kcal=Number($('kcal').value);
  if(!food||!Number.isFinite(kcal)||kcal<0){alert('请填写食物名称和有效热量。');return}
  const rec={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),food,meal:$('meal').value,kcal,protein:Number($('protein').value)||0,carbs:Number($('carbs').value)||0,fat:Number($('fat').value)||0,eatenAt:new Date($('eatenAt').value).toISOString(),createdAt:new Date().toISOString(),photoName:photoData?.name||null,photoTime:photoTime?.toISOString()||null};
  records.push(rec);saveAll();$('food').value='';$('kcal').value='';$('protein').value='';$('carbs').value='';$('fat').value='';$('photoCamera').value='';$('photoLibrary').value='';$('preview').classList.add('hidden');photoData=null;photoTime=null;$('eatenAt').value=localDateValue(new Date());$('timeHint').textContent='记录已保存到本机浏览器。';
  document.querySelector('[data-tab="diary"]').click();alert('记录已保存！');
});
function fmt(iso){return new Date(iso).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
function render(){
 const today=new Date().toLocaleDateString();const todays=records.filter(r=>new Date(r.eatenAt).toLocaleDateString()===today);
 const sum=k=>todays.reduce((s,r)=>s+(Number(r[k])||0),0);
 $('todayTotal').textContent=`${Math.round(sum('kcal'))} kcal`;$('todayCount').textContent=`${todays.length} 条记录`;
 $('todayMacros').textContent=`蛋白质 ${sum('protein').toFixed(1)}g　碳水 ${sum('carbs').toFixed(1)}g　脂肪 ${sum('fat').toFixed(1)}g`;
 $('entries').innerHTML=records.slice().sort((a,b)=>new Date(b.eatenAt)-new Date(a.eatenAt)).map(r=>`<article class="entry"><div class="entrytop"><div><strong>${escapeHtml(r.food)}</strong><small>${r.meal} · ${fmt(r.eatenAt)}</small></div><div class="kcal">${r.kcal} kcal</div></div><small>P ${r.protein}g · C ${r.carbs}g · F ${r.fat}g</small><button class="delete" data-del="${r.id}">删除记录</button></article>`).join('')||'<div class="card muted">还没有记录。添加第一顿饭后，这里就会出现你的饮食档案。</div>';
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('确定删除这条记录？')){records=records.filter(r=>r.id!==b.dataset.del);saveAll()}});
 const days=[];for(let i=6;i>=0;i--){let d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);let total=records.filter(r=>new Date(r.eatenAt).toDateString()===d.toDateString()).reduce((s,r)=>s+r.kcal,0);days.push({label:['日','一','二','三','四','五','六'][d.getDay()],total})}
 const max=Math.max(1,...days.map(x=>x.total));$('bars').innerHTML=days.map(d=>`<div class="barcol"><div class="bar" style="height:${Math.max(2,d.total/max*125)}px"></div><span>${d.label}</span></div>`).join('');
 const all=k=>records.reduce((s,r)=>s+(Number(r[k])||0),0);
 $('macroStats').innerHTML=[['蛋白质',all('protein'),'#B8D0B5'],['碳水',all('carbs'),'#E8C69F'],['脂肪',all('fat'),'#E6B8B5']].map(x=>`<div class="stat"><span>${x[0]}</span><strong>${x[1].toFixed(1)} g</strong></div>`).join('');
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,records},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='daily-crumb-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.records))throw Error();if(confirm(`导入 ${d.records.length} 条记录？将与当前记录合并。`)){records=[...records,...d.records];saveAll();alert('导入完成')}}catch{alert('备份文件格式不正确')}};
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js?v=2',{updateViaCache:'none'}).catch(()=>{});
render();