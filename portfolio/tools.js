const btn=document.querySelector('#model-tools'),back=document.querySelector('.back'),from=new URLSearchParams(location.search).get('from');
if(back&&/^(site|model|plans?|structure|form|concept|sections|experience)$/.test(from))back.href='index.html#'+from;
btn.onclick=()=>{let on=document.body.classList.toggle('tools-open');btn.setAttribute('aria-expanded',String(on));btn.textContent=on?'Close controls':'Controls'};
document.querySelector('canvas').addEventListener('pointerdown',()=>{if(document.body.classList.contains('tools-open'))btn.click()});