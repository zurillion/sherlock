// The bar between the game and the map: drag it to share the width between the
// two. Presentation only. Each view of the page has its own share, because
// their left panels need different room; the sheet sets the smallest widths.
const STEP=.02;
export function shareAt(x,{left,width,gap}){const free=width-gap;return free>0?Math.min(1,Math.max(0,(x-left-gap/2)/free)):0;}
export function viewKey(classes){return 'sherlock-split'+(classes.contains('illustrated')?'-illustrated':classes.contains('compatibility-mode')?'-spectrum':'');}
export function savedShare(text){const n=Number(text);return text!==null&&text!==''&&n>0&&n<1?n:null;}

export function installSplitter({main,bar,read,write,scrollers=[]}){
 const body=document.body,game=main.firstElementChild;let view=null;
 const box=()=>{const style=getComputedStyle(main),r=main.getBoundingClientRect(),start=parseFloat(style.paddingLeft);return {left:r.left+start,width:r.width-start-parseFloat(style.paddingRight),gap:parseFloat(style.columnGap)||0};};
 // What the smallest widths allowed, not what was asked for.
 const actual=()=>{const b=box();return shareAt(b.left+game.getBoundingClientRect().width+b.gap/2,b);};
 const describe=()=>bar.setAttribute('aria-valuenow',String(Math.round(actual()*100)));
 function apply(share){
  // Text that was at its end stays there when its lines break elsewhere.
  const ends=scrollers.map(id=>document.getElementById(id)).filter(e=>e&&e.scrollHeight-e.scrollTop-e.clientHeight<12);
  main.classList.toggle('split',share!==null);
  if(share!==null){main.style.setProperty('--game',share*100+'fr');main.style.setProperty('--map',(1-share)*100+'fr');}
  for(const e of ends)e.scrollTop=e.scrollHeight;describe();
 }
 function choose(share){apply(share);write(view,share===null?'':String(Math.round(actual()*1e4)/1e4));}
 function restore(){const next=viewKey(body.classList);if(next===view)return;view=next;apply(savedShare(read(view,'')));}
 let grab=null;
 bar.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const r=bar.getBoundingClientRect();grab=e.clientX-(r.left+r.width/2);bar.setPointerCapture(e.pointerId);bar.classList.add('dragging');});
 // The command line keeps the focus while the bar is dragged.
 bar.addEventListener('mousedown',e=>e.preventDefault());
 bar.addEventListener('pointermove',e=>{if(grab!==null)apply(shareAt(e.clientX-grab,box()));});
 const drop=()=>{if(grab===null)return;grab=null;bar.classList.remove('dragging');if(main.classList.contains('split'))choose(actual());};
 bar.addEventListener('pointerup',drop);bar.addEventListener('pointercancel',drop);
 bar.addEventListener('dblclick',()=>choose(null));
 bar.addEventListener('keydown',e=>{const way={ArrowLeft:-1,ArrowRight:1}[e.key];if(way){e.preventDefault();choose(Math.min(1,Math.max(0,actual()+way*STEP)));}else if(e.key==='Home'){e.preventDefault();choose(null);}});
 new MutationObserver(restore).observe(body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',describe);restore();
}
