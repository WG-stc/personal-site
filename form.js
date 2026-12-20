(()=>{
const c=$('canvas'),ctx=c.getContext('2d'),{sin,cos,PI}=Math;
let w,h,k=0,t=.25,tilt=.38,drag=null,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true;
function size(){w=c.clientWidth;h=c.clientHeight;const d=Math.min(2,devicePixelRatio);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function draw(){
ctx.clearRect(0,0,w,h);
const mobile=w<620,S=Math.min(w*.194,h*(mobile?.14:.176)),ct=cos(tilt),st=sin(tilt);
ctx.lineWidth=.85;
for(let j=0;j<(k===2?51:103);j++){
const v=j/102*2*PI;
ctx.beginPath();
for(let i=0;i<=(k===2?640:320);i++){
const u=i*PI/160,phase=u*3+t,twist=v+phase;
let r=1.42+.49*cos(phase)+.31*cos(twist),x=r*cos(2*u),y=r*sin(2*u),z=.7*sin(phase)+.37*sin(twist);
if(k===1){r=1.3+.75*cos(v+u*2);x=r*cos(u);y=r*sin(u);z=.85*sin(v)+.4*sin(4*u+t)}
if(k===2){const a=1.02*cos(v),b=.24*sin(v);r=1.24+a*cos(1.5*u+t)-b*sin(1.5*u+t);x=r*cos(u);y=r*sin(u);z=a*sin(1.5*u+t)+b*cos(1.5*u+t)}
const X=x*cos(t*.32)-y*sin(t*.32),Y=x*sin(t*.32)+y*cos(t*.32);
ctx.lineTo(w/2+S*X*(mobile?1:1.35),h*(mobile?.414:.47)+S*(Y*ct+z*st));
}
ctx.strokeStyle='rgba(250,250,248,'+(.27+.32*(.5+.5*cos(v+t)))+')';ctx.stroke()
}}
function pause(){ $('#pause').textContent=running?'Ⅱ':'▶'}
$('#pause').onclick=()=>{running=!running;pause()};pause();
function change(n){k=(k+n+3)%3;$('#idnum').textContent='0'+(k+1);draw()}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
c.onpointerdown=e=>{drag=[e.clientX,e.clientY,t,tilt];c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(!drag)return;t=drag[2]+(e.clientX-drag[0])*.01;tilt=drag[3]+(e.clientY-drag[1])*.01;draw()};
c.onlostpointercapture=()=>drag=null;
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(c);
addEventListener('resize',size);size();
let last=0;function tick(now){if(visible&&running&&!drag&&now-last>38){t+=Math.min(65,now-last)*.00029;last=now;draw()}requestAnimationFrame(tick)}requestAnimationFrame(tick)
})();

