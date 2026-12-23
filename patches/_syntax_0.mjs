
window.onerror=function(m,s,l){
 const e=document.getElementById('loading');
 e.classList.remove('hidden');
 document.getElementById('loadText').textContent=
 'Ошибка: '+m+' (строка '+l+')';
};
window.onunhandledrejection=function(e){
 document.getElementById('loading').classList.remove('hidden');
 document.getElementById('loadText').textContent=
 'Ошибка запуска: '+String(e.reason);
};
