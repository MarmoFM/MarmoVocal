"use strict";
function distributions(){
 const rows=[...durations].sort((a,b)=>a.mean_s-b.mean_s).map(d=>{
  const mean=d.mean_s,sd=d.sd_s;
  const color=colors[calls.indexOf(d.call_type)];
  return '<div class="distRow"><div class="distName"><b>'+d.call_type+'</b><small>n = '+fmt(d.n)+'</small></div>'+
   '<div class="distTrack" aria-hidden="true"><i class="distBar" style="width:'+mean*50+'%;background:'+color+'"></i>'+
   '<i class="distError" style="left:'+(mean-sd)*50+'%;width:'+sd*100+'%"></i></div>'+
   '<div class="distValue"><b>'+mean.toFixed(3)+'</b> ± '+sd.toFixed(3)+' s</div></div>'
 }).join('');
 const ticks=[0,0.5,1,1.5,2].map(t=>'<span style="left:'+t*50+'%">'+t+'</span>').join('');
 $('#distributions').innerHTML='<h2>'+tr('Call duration by type','各类叫声的平均时长')+'</h2>'+
  '<p>'+tr('Bars show mean duration. Error bars show ±1 standard deviation within each call type.','柱长表示平均时长，误差棒表示该类录音时长的均值 ± 1 个标准差。')+'</p>'+
  '<div class="surface distBox"><div class="distRow distHeader"><b>'+tr('Call type','叫声类别')+'</b><span>'+tr('Duration (seconds)','时长（秒）')+'</span><b>'+tr('Mean ± SD','均值 ± 标准差')+'</b></div>'+
  '<div class="distRow distTicks" aria-hidden="true"><div>'+ticks+'</div></div>'+rows+'</div>';
 $('#shortcut summary').textContent=tr('Could a model use duration as a shortcut?','模型会把时长当作判断叫声的捷径吗？');
 const image=$('#shortcut img');
 if(image)image.alt=shortcutAlt();
 $('#explain').innerHTML='<h3>'+tr('Shortcut learning','捷径学习')+'</h3><p>'+tr('Mask the snow and the prediction flips from wolf to dog. Mask the trees but keep the snow and it stays wolf. The background steers the decision even though the animal is unchanged.','遮住雪地，预测从“狼”变成“狗”。遮住树木、保留雪地，预测仍是“狼”。动物没变，背景却影响了判断。')+'</p>'+
 '<p>'+tr('In a study of bonobo calls, duration ranked first among the bioacoustic features used by XGBoost to classify call types. Duration can be informative. Removing its trend lets us ask which differences remain.','在倭黑猩猩叫声研究中，XGBoost 区分叫声类别时，时长在所用的生物声学特征中重要性排名第一。时长本身有信息，去除时长趋势可以检验模型还保留了哪些差异。')+'</p>'+
 '<a href="https://doi.org/10.1371/journal.pcbi.1010325" target="_blank" rel="noopener noreferrer" lang="en">Improving the workflow to crack Small, Unbalanced, Noisy, but Genuine (SUNG) datasets in bioacoustics: The case of bonobo calls</a>';
}

function shortcutAlt(){
 return tr('The same dog is labeled wolf in snow, dog with snow masked and wolf with trees masked.','同一只狗在雪地里被判为狼，遮住雪地后被判为狗，遮住树木后仍被判为狼。');
}

// Only a click or keyboard activation on the summary can request this illustration.
const shortcut=document.getElementById('shortcut');
shortcut.querySelector('summary').addEventListener('click',()=>{
 if(shortcut.open || shortcut.querySelector('img'))return;
 const img=new Image(739,415);
 img.alt=shortcutAlt();
 img.decoding='async';
 img.src="snow-example.png";
 shortcut.querySelector('.aside').prepend(img);
});
window.addEventListener('pagehide',()=>{
 shortcut.open=false;
 shortcut.querySelector('img')?.remove();
});
