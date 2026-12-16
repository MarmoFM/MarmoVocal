"use strict";
let durationScale='log';
function distributions(){
 const {hist}=durations,mode=durationScale;
 const {edges,bins}=hist[mode],nb=edges.length-1;
 const position=t=>mode==='log'?Math.log(t/edges[0])/Math.log(edges[nb]/edges[0]):t/edges[nb];
 const marks=mode==='log'?[.02,.05,.1,.2,.5,1,2,3]:[0,.5,1,1.5,2,2.5,3];
 const ticks=marks.map(v=>'<span style="left:'+position(v)*100+'%">'+v+'</span>').join('');
 const order=calls.map((_,i)=>i).sort((a,b)=>hist.median[a]-hist.median[b]);
 const peak=Math.ceil(10*Math.max(...bins.map((b,i)=>Math.max(...b)/counts[0][i])))/10;
 const modes=['log','linear'].map((m,i)=>'<button data-axis="'+m+'" aria-pressed="'+(mode===m)+'">'+(i?tr('Linear','线性'):tr('Log scale','对数'))+'</button>').join('');
 const rows=order.map(i=>{
  const bars=bins[i].map((n,j)=>{
   const fraction=n/counts[0][i],info=edges[j].toFixed(3)+'–'+edges[j+1].toFixed(3)+' s · '+fmt(n)+' / '+fmt(counts[0][i])+' · '+pct(fraction);
   return '<button data-bin="'+info+'" aria-label="'+calls[i]+' '+info+'" tabindex="'+(j===bins[i].indexOf(Math.max(...bins[i]))?0:-1)+'"><i style="height:'+100*fraction/peak+'%"></i></button>'
  }).join('');
  return '<div class="distRow" style="--tint:'+colors[i]+'"><div><b>'+calls[i]+'</b><small>n = '+fmt(counts[0][i])+'</small></div><div class="bars">'+bars+'<i class="med" style="left:'+position(hist.median[i])*100+'%"></i></div><strong>'+hist.median[i].toFixed(3)+' s</strong></div>'
 }).join('');
 $('#distributions').innerHTML='<div class="barhead"><h2>'+tr('Duration histograms by call type','不同叫声类别的时长直方图')+'</h2><div class="switch">'+modes+'</div></div>'+
 '<p>'+tr('Median duration ranges from 0.068 s for sd-peep to 1.357 s for phee. Each bar shows the share of recordings within its call type.','sd-peep 的中位时长为 0.068 秒，phee 为 1.357 秒。柱高表示该时长区间在本类录音中的占比。')+'</p>'+
 '<div class="surface distBox"><div class="distRow scaleRow"><b>'+tr('Call type','类别')+'</b><div>'+tr('Duration in seconds','时长（秒）')+' · '+tr('All rows','各行纵轴')+' 0–'+Math.round(100*peak)+'%</div><b>'+tr('Median','中位数')+'</b></div>'+
 '<div class="distRow axisRow"><div></div><div class="axis">'+ticks+'</div></div>'+rows+
 '<div class="distRead" aria-live="polite">'+tr('Point to a bar or tap it to see the interval, count and percentage. The vertical mark shows the median.','悬停或点选柱子查看区间、条数和占比。竖线表示中位数。')+'</div></div>';
 const focus=el=>{
  if(!el?.dataset.bin)return;
  const row=el.closest('.distRow');
  const read=$('.distRead');
  read.textContent=row.querySelector('b').textContent+' · '+el.dataset.bin;
  $$('.bars .active').forEach(b=>b.classList.remove('active'));
  el.classList.add('active')
 };
 const box=$('.distBox');
 box.onpointerover=box.onfocusin=box.onclick=e=>focus(e.target.closest('[data-bin]'));
 box.onkeydown=e=>{
  if(!e.target.dataset.bin||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='ArrowLeft'?e.target.previousElementSibling:e.target.nextElementSibling;
  if(next?.dataset.bin){e.target.tabIndex=-1;next.tabIndex=0;next.focus()}
 };
 $('#shortcut summary').textContent=tr('Could a model use duration as a shortcut?','模型会把时长当作判断叫声的捷径吗？');
 $('#shortcut img').alt=tr('The same dog is labeled wolf in snow, dog with snow masked and wolf with trees masked.','同一只狗在雪地里被判为狼，遮住雪地后被判为狗，遮住树木后仍被判为狼。');
 $('#explain').innerHTML='<h3>'+tr('Shortcut learning','捷径学习')+'</h3><p>'+tr('Mask the snow and the prediction flips from wolf to dog. Mask the trees but keep the snow and it stays wolf. The background steers the decision even though the animal is unchanged.','遮住雪地，预测从“狼”变成“狗”。遮住树木、保留雪地，预测仍是“狼”。动物没变，背景却影响了判断。')+'</p>'+
 '<p>'+tr('In a study of bonobo calls, duration ranked first among the bioacoustic features used by XGBoost to classify call types. Duration can be informative. Removing its trend lets us ask which differences remain.','在倭黑猩猩叫声研究中，XGBoost 区分叫声类别时，时长在所用的生物声学特征中重要性排名第一。时长本身有信息，去除时长趋势可以检验模型还保留了哪些差异。')+'</p>'+
 '<a href="https://doi.org/10.1371/journal.pcbi.1010325" target="_blank" rel="noopener noreferrer" lang="en">Improving the workflow to crack Small, Unbalanced, Noisy, but Genuine (SUNG) datasets in bioacoustics: The case of bonobo calls</a>';
}
document.addEventListener('click',e=>{const axis=e.target.closest('[data-axis]');if(axis){durationScale=axis.dataset.axis;distributions()}});
