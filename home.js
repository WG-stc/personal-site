
const entries=[
['2026-12-18','给作品集做了一个新首页','A new home for the portfolio','以前打开网站，看到的就是四个建筑项目。现在我把作品集单独放进一个栏目，留出这里记录设计过程，也给以后的其他内容留一点空间。','The site used to open straight onto four architecture projects. They now share a dedicated portfolio, leaving room here for process notes and other interests.'],
['2026-12-01','把两座城市的分析地图放进网页','Mapping two neighborhoods','静安剧院的地图从周边剧场、轨道交通和公共空间看场地。相门社区中心的地图则沿着老城街巷和护城河展开。现在离线打开作品集，也可以切换这些图层。','The Jing’an maps trace nearby theaters, transit and public space. In Xiangmen, the focus shifts to streets in the old city and the moat. Both sets of maps now work offline.'],
['2026-11','四个建筑项目，第一次放在一起','Four projects in one collection','剧院、动物收养所、长者与社区中心、蔚来中心，分别从演出、动物照护、社区生活和展览出发。我把它们整理成一份可以中英文切换的作品集。','A theater, an animal shelter, a community center for older residents and a pavilion are now together in a bilingual portfolio.']
];
const $=x=>document.querySelector(x);
let en=false;try{en=localStorage.getItem('portfolio-lang')==='en'}catch{}
const labels=[...document.querySelectorAll('[data-en]')];labels.forEach(x=>x.dataset.cn=x.textContent);
function render(){
document.documentElement.lang=en?'en':'zh-CN';
try{localStorage.setItem('portfolio-lang',en?'en':'zh')}catch{}
labels.forEach(x=>x.textContent=en?x.dataset.en:x.dataset.cn);
$('#lang').textContent=en?'中文':'EN';
$('#grid').innerHTML=window.PORTFOLIO.map((p,i)=>{
const name=en?p.title:['静安城市舞台剧院','愈养 · 流浪动物之家','静岸 · 长者与社区中心','蔚来中心'][i];
return '<a href="portfolio/'+p.dir+'/index.html"><div><picture style="display:contents"><source type="image/webp" srcset="portfolio/'+p.dir+'/images/desktop/card.webp"><source media="(max-width: 760px), (max-width: 980px) and (pointer: coarse)" srcset="portfolio/'+p.dir+'/images/mobile/hero.jpg?v=fast2"><img decoding="async" loading="lazy" draggable="false" src="portfolio/'+p.dir+'/images/mobile/hero.jpg?v=fast2" alt="'+name+'"></picture></div><p><span class="meta">'+p.no+'</span>'+name+'</p></a>'
}).join('');
$('#entries').innerHTML=entries.map(a=>'<details><summary><time>'+a[0]+'</time>'+a[en?2:1]+'</summary><p>'+a[en?4:3]+'</p></details>').join('');
}
$('#lang').onclick=()=>{en=!en;render()};render();
$('#grid').oncontextmenu=e=>{if(e.target.tagName==='IMG')e.preventDefault()};
function fit(){const h=$('h1');h.style.transform='scaleX('+($('nav').clientWidth/h.offsetWidth)+')'}
fit();addEventListener('resize',fit);

