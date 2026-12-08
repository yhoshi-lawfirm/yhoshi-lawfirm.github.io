/* 図(SVG)にカーソルを置いたとき、図の説明(title)が吹き出しで出ないようにする。
   説明は読み上げ用に aria-label へ移す(本人の指示 2026年12月9日)。 */
(function(){
  function f(){
    var ts=document.querySelectorAll("svg title");
    for(var i=0;i<ts.length;i++){
      var t=ts[i],s=t.closest?t.closest("svg"):t.parentNode;
      if(s&&!s.getAttribute("aria-label")&&t.textContent)s.setAttribute("aria-label",t.textContent);
      if(s&&t.id&&s.getAttribute("aria-labelledby")===t.id)s.removeAttribute("aria-labelledby");
      t.parentNode.removeChild(t);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",f);else f();
})();
/* スマホ・タブレット:2本指の拡大縮小で、画面全体ではなく文字の大きさを変える。
   文字は画面幅で折り返すので、拡大しても左右にはみ出さない。 */
(function(){
  if(!window.matchMedia||!matchMedia("(pointer:coarse)").matches)return;
  var h=document.documentElement,K="pz",MIN=0.7,MAX=3,r=1;
  try{var v=parseFloat(localStorage.getItem(K));if(v>=MIN&&v<=MAX)r=v}catch(e){}
  h.classList.add("pz");
  function base(){var s=h.style.fontSize;h.style.fontSize="";var b=parseFloat(getComputedStyle(h).fontSize)||16;h.style.fontSize=s;return b}
  var b=base();
  function apply(){h.style.fontSize=(b*r).toFixed(2)+"px"}
  apply();
  addEventListener("resize",function(){b=base();apply()});
  function dist(t){var x=t[0].clientX-t[1].clientX,y=t[0].clientY-t[1].clientY;return Math.sqrt(x*x+y*y)||1}
  var d0=0,r0=1,anc=null,ancY=0,midY=0,raf=0,want=1;
  function pick(x,y){var el=document.elementFromPoint(x,y);while(el&&el!==document.body&&el.getBoundingClientRect().height>innerHeight)el=null;return el}
  addEventListener("touchstart",function(e){
    if(e.touches.length!==2)return;
    d0=dist(e.touches);r0=r;want=r;
    midY=(e.touches[0].clientY+e.touches[1].clientY)/2;
    var midX=(e.touches[0].clientX+e.touches[1].clientX)/2;
    anc=pick(midX,midY);
    if(anc){var rc=anc.getBoundingClientRect();ancY=(midY-rc.top)/(rc.height||1)}
  },{passive:true});
  function step(){
    raf=0;r=want;apply();
    if(anc&&anc.isConnected){var rc=anc.getBoundingClientRect();window.scrollBy(0,rc.top+ancY*rc.height-midY)}
  }
  addEventListener("touchmove",function(e){
    if(e.touches.length!==2||!d0)return;
    e.preventDefault();
    want=Math.min(MAX,Math.max(MIN,r0*dist(e.touches)/d0));
    if(!raf)raf=requestAnimationFrame(step);
  },{passive:false});
  function end(e){
    if(!d0||e.touches.length>=2)return;
    d0=0;try{localStorage.setItem(K,String(r))}catch(x){}
  }
  addEventListener("touchend",end,{passive:true});
  addEventListener("touchcancel",end,{passive:true});
  /* 古いiPhone(Safari)の画面拡大を止める */
  ["gesturestart","gesturechange"].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
})();
