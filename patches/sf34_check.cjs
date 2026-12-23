const fs=require('fs');
const s=fs.readFileSync(process.argv[2],'utf8');
const re=/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;let m,i=0;
while((m=re.exec(s))){i++;const mod=/type="module"/.test(m[1]||'');const f=process.argv[3]+'/check'+i+(mod?'.mjs':'.cjs');fs.writeFileSync(f,m[2]);console.log(f);}
