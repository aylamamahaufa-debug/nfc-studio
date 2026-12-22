import { Capacitor, registerPlugin } from '@capacitor/core';

import { CARD_CATEGORIES, TECH_INFO } from './card-catalog.js';
import { analyzeApduLine, analyzeResponse, redactSensitiveHex } from './protocol-lab.js';
const $ = id => document.getElementById(id);
let selectedCategory=null, selectedCard=null;
function setView(view){document.body.dataset.view=view;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'});}
function selectCategory(category,mode='read',cardName=''){
 selectedCategory=category;selectedCard=cardName||category.items[0]||category.name;
 const symbol=({identity:'🪪',payment:'💳',transit:'🚆',access:'🔐',membership:'🎟️',ndef:'📡',industry:'🏭',health:'🩺',dev:'🧪'})[category.id]||category.icon||'📶';
 if(mode==='read'){
  $('readerTitle').textContent=selectedCard+' · Reader';
  $('readerDescription').textContent=category.note;
  $('readerProfile').innerHTML='<span class="profile-symbol">'+symbol+'</span><div><b>'+selectedCard+'</b><small>'+category.name+' · profil pemeriksaan dipilih</small></div>';
  $('scanVisual').querySelector('b').textContent='Siap memeriksa '+selectedCard;
  $('scanVisual').querySelector('small').textContent='Tekan Mulai membaca kartu, lalu tempelkan kartu ke bagian belakang ponsel.';
  setView('scan');
  status('readStatus','Profil '+selectedCard+' aktif. Pemindaian belum dimulai. Tekan tombol untuk memulai.');
 }else{
  const allowed=['ndef','dev'].includes(category.id);
  $('writerProfile').innerHTML='<span class="profile-symbol">'+symbol+'</span><div><b>'+selectedCard+'</b><small>'+(allowed?'Tag NDEF kompatibel saja · pastikan tag kosong/diizinkan':'Mode tulis tidak tersedia untuk kartu ini. Pilih tag NDEF umum atau kartu uji.')+'</small></div>';
  $('writeBtn').disabled=!allowed||!nfcReady;
  status('writeStatus',allowed?'Mode tulis NDEF siap. Dekatkan tag kosong/yang kamu miliki.':'Kategori ini tidak mendukung penulisan NDEF generik. Untuk keamanan, penulisan dinonaktifkan.');
  setView('write');
 }
}
function makeCategoryCard(c,mode){
 const colors={identity:'#69a9ff',payment:'#f3c66b',transit:'#5bd6ca',access:'#a78bfa',membership:'#f08fb6',ndef:'#65e3b2',industry:'#79b5d9',health:'#ed9a8e',dev:'#a4b2c7'};
 const card=document.createElement('article');card.className='category-card';card.style.setProperty('--tile',colors[c.id]||'#69e7ca');
 const top=document.createElement('div');top.className='category-top';
 const ico=document.createElement('span');ico.className='category-icon';ico.textContent=({identity:'🪪',payment:'💳',transit:'🚆',access:'🔐',membership:'🎟️',ndef:'📡',industry:'🏭',health:'🩺',dev:'🧪'})[c.id]||c.icon;
 const info=document.createElement('div');const name=document.createElement('div');name.className='category-name';name.textContent=c.name;const count=document.createElement('div');count.className='category-count';count.textContent=c.items.length+' jenis kartu';info.append(name,count);top.append(ico,info);
 const desc=document.createElement('p');desc.className='category-desc';desc.textContent=c.note;
 const items=document.createElement('div');items.className='item-chips';
 for(const item of c.items){const chip=document.createElement('button');chip.className='item-chip';chip.textContent=item;const canWrite=['ndef','dev'].includes(c.id);chip.disabled=mode==='writer'&&!canWrite;chip.addEventListener('click',()=>selectCategory(c,mode==='writer'?'write':'read',item));items.append(chip)}
 const actions=document.createElement('div');actions.className='category-actions';
 if(mode!=='writer'){const read=document.createElement('button');read.className='read-action';read.textContent='⌁ Inspeksi kategori';read.addEventListener('click',()=>selectCategory(c,'read'));actions.append(read)}
 else {const write=document.createElement('button');write.textContent=['ndef','dev'].includes(c.id)?'✎ Pilih tag NDEF':'Mode tulis tidak didukung';write.disabled=!['ndef','dev'].includes(c.id);write.addEventListener('click',()=>selectCategory(c,'write',c.items[0]));actions.append(write)}
 card.append(top,desc,items,actions);return card;
}
function renderCategoryCards(filter=''){
 const q=filter.toLocaleLowerCase('id');
 const list=CARD_CATEGORIES.filter(c=>(c.name+' '+c.items.join(' ')+' '+c.note).toLocaleLowerCase('id').includes(q));
 for(const id of ['catalogList','homeCategoryGrid','writeCategoryGrid']){const root=$(id);if(!root)continue;root.replaceChildren();for(const c of list)root.append(makeCategoryCard(c,id==='writeCategoryGrid'?'writer':'reader'));}
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.go)));
setView('dashboard');

function renderCatalog(filter=''){renderCategoryCards(filter);}
function renderTechCatalog(){const root=$('techCatalog');if(!root)return;root.replaceChildren();for(const t of TECH_INFO){const d=document.createElement('div');d.className='tech-item';const b=document.createElement('b');b.textContent=t.name+' · '+t.standard;const p=document.createElement('span');p.textContent=t.hint;d.append(b,p);root.appendChild(d)}}
$('catalogSearch')?.addEventListener('input',e=>renderCatalog(e.target.value));
renderCatalog();renderTechCatalog();
const traceInput=$('apduTrace'), responseInput=$('apduResponse'), labOutput=$('protocolLabOutput');
$('analyzeApduBtn')?.addEventListener('click',()=>{
 try{
  const lines=traceInput.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!lines.length)throw Error('Masukkan satu command APDU per baris.');
  labOutput.replaceChildren();
  for(const line of lines){const r=analyzeApduLine(line);const d=document.createElement('div');d.className='record';const b=document.createElement('b');b.textContent=r.kind;const p=document.createElement('pre');p.textContent=r.detail+'\nTrace: '+redactSensitiveHex(r.hex);d.append(b,p);labOutput.append(d)}
  status('protocolLabStatus','Analisis pasif selesai. Perintah tidak dikirim ke kartu.','good');
 }catch(e){status('protocolLabStatus',e.message,'bad')}
});
$('analyzeResponseBtn')?.addEventListener('click',()=>{
 try{
  const r=analyzeResponse(responseInput.value);labOutput.replaceChildren();
  const d=document.createElement('div');d.className='record';const b=document.createElement('b');b.textContent='Status word '+r.sw;const p=document.createElement('pre');p.textContent=r.meaning+'\nRespons: '+redactSensitiveHex(r.hex);d.append(b,p);labOutput.append(d);
  status('protocolLabStatus','Respons dianalisis secara lokal.','good');
 }catch(e){status('protocolLabStatus',e.message,'bad')}
});


const NativeNFC = registerPlugin('NFCBridge');
let mode='text', nativeScan=false, webReader=null, scanTimeout=null, nfcReady=false;
let historyItems=JSON.parse(localStorage.getItem('nfc-studio-history')||'[]');
function status(id,msg,kind=''){const el=$(id);if(!el)return;el.textContent=msg;el.className='status '+kind}
function log(action,detail){historyItems.unshift({action,detail,time:new Date().toLocaleString('id-ID')});historyItems=historyItems.slice(0,30);localStorage.setItem('nfc-studio-history',JSON.stringify(historyItems));renderHistory()}
function renderHistory(){$('historyList').replaceChildren();if(!historyItems.length){$('historyList').textContent='Belum ada aktivitas.';return}for(const x of historyItems){const d=document.createElement('div');d.className='history-item';d.textContent=x.action+' — '+x.detail;const s=document.createElement('span');s.textContent=x.time;d.appendChild(s);$('historyList').appendChild(d)}}
function classifyTechnologies(techs){
 const names=(techs||[]).map(x=>String(x).split('.').pop());
 const has=n=>names.includes(n); const out=[];
 if(has('Ndef')||has('NdefFormatable'))out.push('Tag informasi/otomasi (NDEF)');
 if(has('NfcV'))out.push('Industri/aset ISO 15693 (kandidat)');
 if(has('NfcF'))out.push('FeliCa: transportasi/layanan (kandidat)');
 if(has('IsoDep'))out.push('Smartcard ISO-DEP: identitas, pembayaran, atau akses (belum teridentifikasi)');
 if(has('NfcA')||has('NfcB'))out.push('Kartu proximity ISO 14443-A/B (fungsi belum teridentifikasi)');
 if(has('MifareClassic'))out.push('Keluarga MIFARE Classic (aplikasi belum teridentifikasi)');
 if(has('MifareUltralight'))out.push('Keluarga MIFARE Ultralight/tag sederhana');
 return out.length?out:['Teknologi belum cukup untuk klasifikasi fungsi'];
}
function showRecords(records){$('readResult').replaceChildren();for(const r of records){const box=document.createElement('div');box.className='record';const b=document.createElement('b');b.textContent=r.type||'NDEF record';const pre=document.createElement('pre');pre.textContent=r.value||r.payload||'(record kosong)';box.append(b,pre);$('readResult').appendChild(box)}}
function decodeNativeRecord(r){if(r.text)return r.text;if(r.url)return r.url;if(r.payloadBase64){try{return atob(r.payloadBase64)}catch{}}return r.payloadHex||'Data record'}
async function setupNative(){try{const s=await NativeNFC.isAvailable();const ready=!!s.available&&!!s.enabled;nfcReady=ready;const writerAllowed=!selectedCategory||['ndef','dev'].includes(selectedCategory.id);$('support').textContent=!s.available?'Perangkat tanpa NFC':ready?'NFC Android aktif':'NFC terdeteksi · perlu diaktifkan';$('support').style.color=ready?'#66e0c2':'#ffb1bb';$('scanBtn').disabled=!ready;$('writeBtn').disabled=!ready||!writerAllowed;const dash=$('dashNfcStatus');if(dash)dash.textContent=ready?'Siap':s.available?'Nonaktif':'Tidak ada';if(!ready)status('readStatus',s.message||'Aktifkan NFC pada Pengaturan Android, lalu buka kembali menu Pemindai.','bad')}catch(e){nfcReady=false;$('support').textContent='Native NFC tidak siap';$('scanBtn').disabled=true;$('writeBtn').disabled=true;const dash=$('dashNfcStatus');if(dash)dash.textContent='Error';status('readStatus','Bridge NFC belum tersedia pada APK ini. Instal APK terbaru dan coba lagi.','bad')}}
function setupWeb(){const ok='NDEFReader'in window;nfcReady=ok;$('support').textContent=ok?'Web NFC tersedia':'NFC tidak tersedia di browser';$('support').style.color=ok?'#66e0c2':'#ffb1bb';$('scanBtn').disabled=!ok;$('writeBtn').disabled=!ok;const dash=$('dashNfcStatus');if(dash)dash.textContent=ok?'Web NFC':'Tidak tersedia';if(!ok)status('readStatus','Buka situs melalui Chrome Android dengan NFC aktif atau gunakan APK NFC Studio.','bad')}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');mode=b.dataset.type;$('payloadLabel').textContent=mode==='url'?'Alamat URL':'Isi teks';$('payload').placeholder=mode==='url'?'https://contoh.com':'Masukkan teks yang ingin ditulis…'}));
if(Capacitor.isNativePlatform()){
 NativeNFC.addListener('tagRead',event=>{
   clearTimeout(scanTimeout);const techs=(event.technologies||[]); const techLabel=techs.map(t=>t==='NfcF'?'NFC-F (FeliCa)':t==='NfcA'?'NFC-A':t==='NfcB'?'NFC-B':t==='NfcV'?'NFC-V':t==='MifareClassic'?'MIFARE Classic':t==='NdefFormatable'?'NDEF Formatable':t).join(', ')||'-'; const records=(event.records||[]).map(r=>({type:r.type||'NDEF',value:decodeNativeRecord(r)}));
   const ekkt=document.getElementById('ekktStatus');
   const emoney=document.getElementById('emoneyStatus');
   if(ekkt){
     ekkt.textContent=event.isoDep
       ? 'ISO-DEP terdeteksi. Ini hanya identifikasi teknologi, bukan verifikasi e-KTP. Data identitas belum dibaca; integrasi resmi dan autentikasi berwenang diperlukan.'
       : 'Kartu ini tidak terdeteksi sebagai ISO-DEP. Tidak ada data e-KTP yang dibaca.';
     ekkt.className='status '+(event.isoDep?'good':'');
   }
   if(emoney){
     emoney.textContent='Kartu terdeteksi: '+(event.id||'-')+'. Teknologi: '+techLabel+'. Kandidat: '+classifyTechnologies(techs).join(' | ')+'. Saldo tidak dibaca; perlu integrasi resmi penerbit.';
   }
   showRecords(records);
   const meta=document.createElement('div');meta.className='record';
   const title=document.createElement('b');title.textContent='Informasi tag';
   const detail=document.createElement('pre');
   detail.textContent='Profil dipilih: '+(selectedCategory?selectedCategory.name:'Inspeksi umum')+'\nUID: '+(event.id||'-')+'\nTeknologi: '+techLabel+'\nKategori kandidat: '+classifyTechnologies(techs).join(' | ')+'\nNDEF: '+(event.ndefSupported?'Didukung':'Tidak didukung')+(event.formatable?' (belum diformat)':'')+(event.type?'\nTipe: '+event.type:'')+(event.maxSize?'\nKapasitas: '+event.maxSize+' byte':'')+(event.writable!==undefined?'\nDapat ditulis: '+(event.writable?'Ya':'Tidak'):'')
   +(event.mifareType!==undefined?'\nMIFARE type: '+event.mifareType+' · '+event.sectorCount+' sektor · '+event.blockCount+' blok · '+event.memorySize+' byte':'')
   +(event.felicaSystemCode?'\nFeliCa system code: '+event.felicaSystemCode:'')
   +(event.felicaManufacturer?'\nFeliCa manufacturer: '+event.felicaManufacturer:'')+(event.atqa?'\nATQA: '+event.atqa:'')+(event.sak?'\nSAK: '+event.sak:'')+(event.applicationData?'\nNFC-B application data: '+event.applicationData:'')+(event.protocolInfo?'\nNFC-B protocol info: '+event.protocolInfo:'')+(event.dsfId?'\nNFC-V DSF ID: '+event.dsfId:'')+(event.afi?'\nNFC-V AFI: '+event.afi:'')+(event.historicalBytes?'\nISO-DEP historical bytes: '+event.historicalBytes:'')+(event.hiLayerResponse?'\nISO-DEP higher-layer response: '+event.hiLayerResponse:'')+(event.maxTransceiveLength?'\nISO-DEP max frame: '+event.maxTransceiveLength+' byte':'');
   meta.append(title,detail);$('readResult').prepend(meta);
   const message=event.diagnostic||'Tag berhasil dipindai.';
   status('readStatus',(selectedCategory?'Profil '+(selectedCard||selectedCategory.name)+' · ':'')+message+' UID: '+(event.id||'-'),event.ndefSupported||event.isoDep?'good':'');
   log('Inspeksi NFC',(event.id||'-')+' · '+techLabel+' · '+message);
   $('scanBtn').disabled=false;$('stopBtn').disabled=true;nativeScan=false;
 });
 NativeNFC.addListener('tagWritten',event=>{clearTimeout(scanTimeout);status('writeStatus','Berhasil menulis NDEF ke tag NFC.','good');log('Tulis NFC',event.detail||'NDEF berhasil ditulis');$('writeBtn').disabled=false});
 NativeNFC.addListener('nfcError',event=>{clearTimeout(scanTimeout);status('readStatus',event.message||'Terjadi kesalahan NFC.','bad');status('writeStatus',event.message||'Terjadi kesalahan NFC.','bad');$('scanBtn').disabled=false;$('stopBtn').disabled=true;$('writeBtn').disabled=false;nativeScan=false});
 setupNative();
}else setupWeb();
$('scanBtn').addEventListener('click',async()=>{ $('readResult').replaceChildren();if(Capacitor.isNativePlatform()){try{status('readStatus','Mencari tag NFC… dekatkan tag ke bagian belakang ponsel.');await NativeNFC.startScan();nativeScan=true;$('scanBtn').disabled=true;$('stopBtn').disabled=false;status('readStatus','Pemindaian aktif. Dekatkan satu kartu ke area antena NFC ponsel.','good');scanTimeout=setTimeout(async()=>{if(!nativeScan)return;try{await NativeNFC.stopScan()}catch{}nativeScan=false;$('scanBtn').disabled=false;$('stopBtn').disabled=true;status('readStatus','Belum ada respons dari kartu. Pastikan NFC aktif, geser posisi kartu di belakang ponsel, lepaskan casing logam, lalu coba lagi.','bad')},30000)}catch(e){status('readStatus',e.message||String(e),'bad')}}else{try{webReader=new NDEFReader();await webReader.scan();$('scanBtn').disabled=true;$('stopBtn').disabled=false;status('readStatus','Pemindaian aktif. Dekatkan tag NFC.','good');webReader.onreading=e=>{const rows=[];for(const r of e.message.records){let v='';try{v=r.recordType==='text'?new TextDecoder(r.encoding||'utf-8').decode(r.data):new TextDecoder().decode(r.data)}catch{v='Data biner'}rows.push({type:r.recordType,value:v})}showRecords(rows);status('readStatus','Tag berhasil dibaca.','good');log('Baca NFC',rows.map(x=>x.type+': '+x.value).join(' | '))};webReader.onreadingerror=()=>status('readStatus','Tag terdeteksi tetapi NDEF tidak dapat dibaca.','bad')}catch(e){status('readStatus',e.name+': '+e.message,'bad');$('scanBtn').disabled=false;$('stopBtn').disabled=true}}});
$('stopBtn').addEventListener('click',async()=>{try{clearTimeout(scanTimeout);if(Capacitor.isNativePlatform())await NativeNFC.stopScan();else if(webReader)await webReader.abort()}catch{}webReader=null;nativeScan=false;$('scanBtn').disabled=false;$('stopBtn').disabled=true;status('readStatus','Pemindaian dihentikan.')});
$('writeBtn').addEventListener('click',async()=>{const value=$('payload').value.trim();if(!value){status('writeStatus','Isi data terlebih dahulu.','bad');return}if(mode==='url'){try{const u=new URL(value);if(!['http:','https:'].includes(u.protocol))throw Error()}catch{status('writeStatus','Masukkan URL valid yang diawali http:// atau https://.','bad');return}}if(!confirm('Penulisan dapat mengganti isi NDEF yang sudah ada pada tag. Lanjutkan hanya pada tag milikmu atau yang kamu punya izin untuk ubah.'))return;$('writeBtn').disabled=true;try{if(Capacitor.isNativePlatform()){status('writeStatus','Siap menulis. Tempelkan tag NFC ke bagian belakang ponsel.');await NativeNFC.writeNdef({recordType:mode,text:value});}else{const ndef=new NDEFReader();status('writeStatus','Menunggu tag NFC…');await ndef.write({records:[{recordType:mode==='url'?'url':'text',data:value}]});status('writeStatus','Berhasil! Data NDEF telah ditulis.','good');log('Tulis NFC',(mode==='url'?'URL: ':'Teks: ')+value.slice(0,180));$('writeBtn').disabled=false}}catch(e){status('writeStatus',e.message||String(e),'bad');$('writeBtn').disabled=false}});
$('exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(historyItems,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='nfc-studio-history.json';a.click();URL.revokeObjectURL(url)});
$('clearBtn').addEventListener('click',()=>{if(!confirm('Hapus seluruh riwayat di perangkat ini?'))return;historyItems=[];localStorage.removeItem('nfc-studio-history');renderHistory()});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderHistory();
