const fs=require('fs'),cp=require('child_process');const s=fs.readFileSync(process.argv[2],'utf8');
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,i=0;
while((m=re.exec(s))){const mod=/module/.test(m[1]);const p=`/data/data/com.termux/files/usr/tmp/sf34_chk_${i++}.${mod?'mjs':'cjs'}`;fs.writeFileSync(p,m[2]);cp.execFileSync('node',['--check',p],{stdio:'inherit'});fs.unlinkSync(p);}
console.log('Синтаксис OK, скриптов:',i);
