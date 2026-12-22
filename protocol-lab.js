// NFC Studio Protocol Lab: offline, passive analysis of user-supplied APDU traces.
// This module never connects to a card or sends commands.
const HEX=/^[0-9a-f]+$/i;
export function normalizeHex(input){
 const s=String(input||'').replace(/0x/gi,'').replace(/[\\s,:;-]/g,'');
 if(!s) throw new Error('Masukkan data hexadecimal terlebih dahulu.');
 if(s.length%2) throw new Error('Jumlah digit hexadecimal harus genap.');
 if(!HEX.test(s)) throw new Error('Gunakan hanya karakter hexadecimal (0-9, A-F).');
 return s.toUpperCase();
}
export function analyzeApduLine(line){
 const hex=normalizeHex(line);
 if(hex.length<10) return {hex,kind:'Fragmen / data terlalu pendek',detail:'APDU pendek atau fragmen trace; perlu konteks tambahan.'};
 const bytes=hex.match(/../g).map(x=>parseInt(x,16));
 const cla=bytes[0],ins=bytes[1],p1=bytes[2],p2=bytes[3];
 const names={0xA4:'SELECT',0xB0:'READ BINARY',0xB1:'READING BINARY (extended)',0xCA:'GET DATA',0xC0:'GET RESPONSE',0xD6:'UPDATE BINARY',0xDA:'PUT DATA',0x84:'GET CHALLENGE',0x82:'EXTERNAL AUTHENTICATE',0x88:'INTERNAL AUTHENTICATE'};
 const name=names[ins]||'Perintah ISO 7816 tidak terpetakan';
 const protectedCmd=[0x82,0x84,0x88].includes(ins);
 return {hex,kind:name,detail:'CLA '+cla.toString(16).padStart(2,'0').toUpperCase()+' · INS '+ins.toString(16).padStart(2,'0').toUpperCase()+' · P1 '+p1.toString(16).padStart(2,'0').toUpperCase()+' · P2 '+p2.toString(16).padStart(2,'0').toUpperCase()+(protectedCmd?' · Perintah terkait autentikasi: tidak dianalisis lebih jauh.':'')};
}
export function analyzeResponse(input){
 const hex=normalizeHex(input);
 if(hex.length<4) throw new Error('Respons harus memuat minimal dua byte status.');
 const sw=hex.slice(-4),map={'9000':'Berhasil','6100':'Masih ada data; GET RESPONSE dapat digunakan sesuai spesifikasi aplikasi','6282':'Akhir data sebelum panjang yang diharapkan','6300':'Peringatan / kondisi verifikasi gagal (makna bergantung aplikasi)','6700':'Panjang tidak tepat','6982':'Kondisi keamanan tidak terpenuhi','6985':'Kondisi penggunaan tidak terpenuhi','6A82':'File atau aplikasi tidak ditemukan','6A86':'P1/P2 tidak tepat','6D00':'Instruksi tidak didukung','6E00':'Kelas instruksi tidak didukung'};
 return {hex,sw,meaning:map[sw]||'Status word belum dipetakan; perlu spesifikasi kartu/aplikasi.'};
}
export function redactSensitiveHex(input){
 const hex=normalizeHex(input);
 if(hex.length<=12)return hex;
 return hex.slice(0,8)+'…'+hex.slice(-4)+' ('+(hex.length/2)+' byte; bagian tengah disamarkan)';
}
