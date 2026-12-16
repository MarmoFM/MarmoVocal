"use strict";
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const paths={
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 down:'m6 9 6 6 6-6',up:'M12 21V3m-7 7 7-7 7 7',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 play:'M6 4v16l14-8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 next:'M5 5v14l11-7zM19 5v14',
 sliders:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4z',
 audio:'M2 10v4M6 6v12M10 3v18m4-14v10m4-12v14m4-9v4',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-6 8-6t8 6v2z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 pin:'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M1 12h6m10 0h6M12 1v6m0 10v6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2',
 x:'M6 6l12 12M6 18 18 6',swap:'M3 7h18l-4-4M21 17H3l4 4',
 palette:'M12 2a10 10 0 1 0 0 20c4 0-1-6 3-6h3c7 0 5-14-6-14M6 11v.4M10 7v.4M15 7v.4M18 11v.4'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const colors=['#ba4e37','#9b6915','#2172d3','#00a18a','#884cc6','#ee436b','#6a4043','#dca812','#b4691e','#f27b10'];
const animalColors=['#4361d8','#eb6757','#169989','#ae55b4','#db8a15','#7152aa','#168eb8','#ad384f'];
const timeColors=['#422363','#42528d','#257d98','#1da585','#87c74c','#debb15'];
const N=db.types.length, {models,calls,clips}=db, fmt=n=>n.toLocaleString('en-US'), pct=n=>(100*n).toFixed(2)+'%', secs=id=>(db.ms[id]/1000).toFixed(3)+' s';
const trainingData=[['Marmoset','狨猴',182],['Human','人声',960],['Animal','动物',360],['Bird','鸟类',2400]];
models.forEach((m,i)=>{m.training=trainingData[i<4?i:i-3];if(m.name==='HuBERT')m.name='Speech-HuBERT'});
const training=m=>'('+tr(m.training[0]+' '+m.training[2]+'h',m.training[1]+' '+m.training[2]+' 小时')+')';
const fullName=m=>m.name+' '+training(m);
const raw=maps.map(x=>new Int16Array(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer));
maps.length=0;
const durationBins=db.ms.map(v=>[100,250,500,1000,1500,Infinity].findIndex(c=>v<c));
const categories=[db.types,db.individuals,durationBins], palettes=[colors,animalColors,timeColors];
const counts=categories.map((arr,c)=>palettes[c].map((_,i)=>arr.filter(v=>v===i).length));
let zh=false,task=0,color=0,filter=-1,mode='raw',seed=2026,extras=false,pair=true,selected=[0,2],pinned=-1,hover=-1,activeClip=4,settings=false;
const tr=(en,cn)=>zh?cn:en, indiv=i=>tr('Individual ','个体 ')+String(i+1).padStart(2,'0');
const choices=()=>models.slice(0,extras?7:4);
const labels=()=>[calls,animalColors.map((_,i)=>indiv(i)),['< 0.1 s','0.1–0.25 s','0.25–0.5 s','0.5–1 s','1–1.5 s','≥ 1.5 s']][color];
const names=()=>[tr('Call type','叫声类别'),tr('Individual','动物个体'),tr('Duration','录音时长')];
const conditions=()=>[tr('Original','原始特征'),tr('Duration adjusted · equal types','调整时长 · 类别等权'),tr('Duration adjusted · equal clips','调整时长 · 录音等权')];
const variants=()=>tr('Include 48 kHz adaptations','显示 48 kHz 适配版');
const view=()=>task?'animal':mode;
const pointColor=i=>color===2?timeColors[durationBins[i]]:palettes[color][categories[color][i]];
const highlighted=i=>filter<0||categories[color][i]===filter;
const dot=c=>'<i class="dot" style="--color:'+c+'"></i>';
const opt=(id,label,opts,value,display)=>'<span class="select">'+(display||opts[value])+icon('down')+'<select id="'+id+'" aria-label="'+label+'">'+opts.map((t,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+t+'</option>').join('')+'</select></span>';
const btn=(action,ico,label,cl='icon',txt='')=>'<button data-act="'+action+'" class="'+cl+'" aria-label="'+label+'" title="'+label+'">'+icon(ico)+(txt?'<span>'+txt+'</span>':'')+'</button>';
const tog=(act,txt,on)=>'<label class="check"><input type="checkbox" data-check="'+act+'" '+(on?'checked':'')+'>'+txt+'</label>';
const tabset=()=>names().slice(0,2).map((n,i)=>'<button data-act="task'+i+'" aria-pressed="'+(i===task)+'">'+icon(i?'user':'audio')+n+'</button>').join('');
const sound=$('#sound'), example=calls.map(()=>0);
let playing=-1;
function waveform(k){
 const clip=clips[k];
 return '<svg class="wave" viewBox="0 0 288 38" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-width="1.9" d="'+clip.wave.map((v,i)=>'M'+(i*3+1)+' '+(19-v*.21)+'v'+(v*.42)).join('')+'"/></svg>'
}
function playButton(k){
 const live=playing===k;
 return btn('play'+k,live?'pause':'play',(live?tr('Pause ','暂停 '):tr('Play ','播放 '))+calls[k>>1]+' '+(1+k%2),'play'+(live?' playing':''))
}
function player(){
 if(playing>=0&&activeClip!==playing){sound.pause();playing=-1;refreshAudio()}
 const k=activeClip;
 $('#player').innerHTML=playButton(k)+'<div class="track"><small>'+tr('Listen to','试听')+'</small><b>'+calls[k>>1]+'</b></div>'+waveform(k)+'<small>'+secs(clips[k].id)+'</small>'+btn('next','next',tr('Next call type','下一种叫声'));
}
function refreshAudio(){
 $$('button.play').forEach(el=>{const k=+el.dataset.act.slice(4);if((k===playing)!==el.classList.contains('playing')){const focused=document.activeElement===el;const holder=el.parentElement;el.outerHTML=playButton(k);if(focused)holder.querySelector('.play').focus({preventScroll:true})}})
}
function pinExample(id){
 if(!adj.highlighted(id)){
  if(focusRow){focusRow=null;adj.mask=null;matchedTable()}
  adj.filter=-1;adjLegend();adj.panels.forEach(p=>p.sig=null)
 }
 adj.pinned=id;adj.hover=-1;adj.resetZoom();adjEngine.paint()
}
function play(k){
 if(k===playing){sound.pause();playing=-1;refreshAudio();return}
 sound.pause();activeClip=k;playing=k;
 sound.src='audio/'+clips[k].file;
 let id=clips[k].id;pinExample(id);
 if(!highlighted(id))filter=-1;
 pinned=id;hover=-1;resetZoom();keys();paint();player();refreshAudio();
 sound.play().catch(e=>{if(e.name!=='AbortError'){playing=-1;refreshAudio();$('#tipline').textContent=tr('Audio could not be played.','音频播放失败。')}})
}
sound.onended=()=>{playing=-1;refreshAudio()};
function header(){
 document.documentElement.lang=zh?'zh-CN':'en';
 const title=tr('Marmoset Vocalization Foundation Models','狨猴叫声基础模型');
 document.title=title+' | MarmoVocal';
 const sections=['overview','distributions','benchmarks','supplement'];
 const labels=[tr('Explore','探索'),tr('Duration','时长分析'),tr('Benchmarks','模型评估'),tr('Supplement','补充材料')];
 $('nav').innerHTML=sections.map((s,i)=>'<a href="#'+s+'">'+labels[i]+'</a>').join('');
 $('#language').innerHTML=icon('world')+tr('中文','English');
 $('#title').innerHTML='<h1>'+title+'</h1><p>'+tr('9,405 recordings<i></i>10 call types<i></i>8 individuals','9,405 条录音<i></i>10 种叫声<i></i>8 只狨猴')+' <a href="https://doi.org/10.1121/1.4934268" target="_blank" rel="noopener noreferrer">(Agamaite et al. 2015)</a></p>';
 $('#suppTitle').innerHTML='<h2>'+tr('Supplementary material','补充材料')+'</h2><div class="jump">'+['library','methods','explorer'].map((id,i)=>'<a href="#'+id+'">'+[tr('Call library','叫声示例库'),tr('Methods','评估方法'),tr('Original UMAP','原始 UMAP')][i]+'</a>').join('')+'</div>';
 $('#origTitle').innerHTML='<h2>'+tr('Original UMAP','原始 UMAP')+'</h2>';
 $('footer').innerHTML='<span>MarmoFM &nbsp; / &nbsp; MarmoVocal</span><a href="#overview">'+tr('Back to top','返回顶部')+icon('up')+'</a>';
 distributions();
 player()
}
function tools(){
 $('#tasks').innerHTML=tabset();
 let gear=tr('Settings','设置');
 $('#tools').innerHTML='<label for="color">'+tr('Color by','着色')+'</label>'+opt('color',tr('Color by','着色'),names(),color,icon('palette')+names()[color])+btn('settings','sliders',gear,'btn',gear)+btn('save','download',tr('Download PNG','下载 PNG'),'btn','PNG');
 $('[data-act=settings]').setAttribute('aria-expanded',settings);
 const seeds=[2026,42,9]
 $('#settings').hidden=!settings;
 $('#settings').innerHTML=tog('pair',tr('Side by side','并排比较'),pair)+tog('extras',variants(),extras)+'<label>'+tr('Seed','种子')+opt('seed',tr('Seed','种子'),seeds,seeds.indexOf(seed))+'</label>'+(!task?'<label>'+tr('Features','特征')+opt('mode',tr('Features','特征'),conditions(),['raw','equal','uniform'].indexOf(mode))+'</label>':'')+(pair?btn('swap','swap',tr('Swap models','交换模型'),'btn'):'')
}
let panels=[], zoom=[1,1], offsets=[[0,0],[0,0]];
function resetZoom(i){for(let k of [0,1])if(i==null||i===k){zoom[k]=1;offsets[k]=[0,0]}}
const stats=()=>[
 [tr('Call R² · high-D','高维叫声 R²'),tr('Call R² · UMAP','二维叫声 R²'),tr('Same call @15 · high-D','高维同类近邻占比')],
 [tr('Individual R² · high-D','高维个体 R²'),tr('Individual R² · UMAP','二维个体 R²'),tr('Same animal @15 · high-D','高维同个体近邻占比')],
 [tr('Duration R² · high-D','高维时长 R²'),tr('Duration R² · UMAP','二维时长 R²'),tr('Same bin @15 · high-D','高维同时长段近邻占比')]
][color];
function scoresHTML(scores){
 return scores.map((v,j)=>'<div><span>'+stats()[j]+'</span><b>'+pct(v)+'</b></div>').join('')
}
function recolor(){
 panels.forEach((p,i)=>{
  p.scores=models[selected[i]].views[view()][seed][1+color];
  p.canvas.closest('article').querySelector('.stats').innerHTML=scoresHTML(p.scores)
 });
 tools();keys();paint()
}
function charts(){
 observer.disconnect();panels=[];hover=-1;$('#tooltip').hidden=true;
 const stage=$('#charts');stage.className=pair?'':'single';
 stage.innerHTML=selected.slice(0,pair?2:1).map((id,i)=>{
  const m=models[id], row=m.views[view()][seed],index=row[0],scores=row[color+1];
  const label=names()[task]+' · '+fullName(m)+' '+m.hz+' kHz · '+m.layers[task];
  panels.push({coords:raw[id].subarray(index*2*N,(index+1)*2*N),scores,label});
  return '<article class="panel"><div class="plotHead">'+opt('model'+i,tr('Model ','模型 ')+(i+1),choices().map(d=>fullName(d)+' '+d.hz+' kHz'),id,'<span>'+m.name+'<small class="training">'+training(m)+'</small></span>')+'<small>'+m.hz+' kHz &nbsp;·&nbsp; '+m.layers[task]+'</small><div class="zoom">'+btn('minus'+i,'minus',tr('Zoom out','缩小'))+btn('plus'+i,'plus',tr('Zoom in','放大'))+btn('fit'+i,'fit',tr('Reset view','复位'))+'</div></div><div class="graph"><canvas tabindex="0" aria-label="'+label+' UMAP"></canvas><span class="chip">UMAP · '+seed+(!task&&mode!=='raw'?' · '+tr('Adjusted','已调整时长'):'')+'</span><button class="pin" hidden data-act="unpin"></button></div><div class="stats" aria-live="polite">'+scoresHTML(scores)+'</div></article>'
 }).join('');
 $$('#charts canvas').forEach((c,i)=>{panels[i].canvas=c;bind(c,i);observer.observe(c)});
 keys();paint()
}
function keys(){
 const count=filter<0?N:counts[color][filter];
 $('#keys').innerHTML=[tr('All','全部'),...labels()].map((s,j)=>'<button data-act="key'+(j-1)+'" aria-pressed="'+(filter===j-1)+'">'+(j?dot(palettes[color][j-1]):'')+s+' <small>'+fmt(j?counts[color][j-1]:N)+'</small></button>').join('');
 const condition=task?'':mode==='raw'?'':conditions()[['raw','equal','uniform'].indexOf(mode)]+' · ';
 $('#tipline').innerHTML=icon('info')+'<span>'+condition+(color===2?tr('Duration R² uses continuous log duration. Bins are for color and neighbors only. ','时长 R² 用连续对数时长拟合，区间仅用于着色和近邻统计。 '):tr('Select a label to highlight it against the rest in gray. ','点选标签可高亮该组，其余点显示为灰色。 '))+tr('Scores follow the color variable and use all 9,405 recordings.','图下指标随着色变量切换，始终使用全部 9,405 条录音。')+'</span><button data-act="reset">'+tr('Reset view','重置视图')+'</button>';
 $('#keys').setAttribute('aria-label',fmt(count)+tr(' recordings highlighted',' 条高亮录音'))
 const group=$('#group');
 group.hidden=task!==0||color!==0||filter<0;
 if(!group.hidden){
  const i=filter;
  group.innerHTML='<b>'+dot(colors[i])+' '+calls[i]+'</b><span>'+tr('Cross-individual hit rate','跨个体检索命中率')+'</span>'+selected.slice(0,pair?2:1).map(j=>{const m=models[j];return '<span>'+m.name+' '+m.hz+' kHz · '+m.layers[2]+' <strong>'+pct(m.byCall[i])+'</strong></span>'}).join('')+'<small>'+tr('Original features, best retrieval layer','原始特征，检索最佳层')+'</small>';
 }
}
const observer=new ResizeObserver(()=>{resetZoom();paint()});
const {paint,scaleAt,bind}=mapEngine({
 get panels(){return panels},get offsets(){return offsets},get zoom(){return zoom},
 get color(){return color},get filter(){return filter},
 get hover(){return hover},set hover(i){hover=i},get pinned(){return pinned},set pinned(i){pinned=i},
 highlighted,pointColor,resetZoom
});
function mapEngine(state){
const {highlighted,pointColor,resetZoom}=state;
function paint(){
 state.panels.forEach((p,k)=>{
 const c=p.canvas,w=c.clientWidth,h=c.clientHeight,ratio=Math.max(1.5,devicePixelRatio);
 if(!w||!h)return;
 c.style.touchAction=state.zoom[k]>1?'none':'pan-y';
 if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
 const ctx=c.getContext('2d'),z=state.zoom[k],x0=w/2+state.offsets[k][0],y0=h/2+state.offsets[k][1];
 ctx.setTransform(ratio,0,0,ratio,0,0);
 if(!p.extent){
 let mx=1,my=1;
 for(let j=0;j<N;j++){mx=Math.max(mx,Math.abs(p.coords[j*2]));my=Math.max(my,Math.abs(p.coords[j*2+1]))}
 p.extent=[mx,my]
 }
 const scale=Math.min((w-36)/p.extent[0],(h-32)/p.extent[1])*.5*z;
 const sig=[w,h,ratio,scale,x0,y0,state.color,state.filter].join();
 if(sig!==p.sig){
  p.sig=sig;p.x=new Float32Array(N);p.y=new Float32Array(N);
  const layer=document.createElement('canvas');layer.width=c.width;layer.height=c.height;
  const pen=layer.getContext('2d');pen.scale(ratio,ratio);
  const size=Math.min(2.15,Math.max(1.35,h*.005))*Math.pow(z,.32);
  // Paint the entire background first so highlighted recordings always stay on top.
  const foreground=[];
  const emphasize=state.filter>=0 || !!state.mask;
  pen.globalAlpha=emphasize?.53:.76;
  for(let i=0;i<N;i++){
   const x=p.x[i]=x0+p.coords[i*2]*scale,y=p.y[i]=y0-p.coords[i*2+1]*scale;
   if(x< -6||x>w+6||y< -6||y>h+6)continue;
   if(emphasize&&highlighted(i)){foreground.push(i);continue}
   pen.fillStyle=emphasize?'#b8bfc9':pointColor(i);
   pen.beginPath();pen.arc(x,y,size,0,2*Math.PI);pen.fill()
  }
  pen.globalAlpha=.95;
  for(const i of foreground){
   pen.fillStyle=pointColor(i);pen.beginPath();pen.arc(p.x[i],p.y[i],size*1.32,0,2*Math.PI);pen.fill()
  }
  p.layer=layer
 }
 ctx.clearRect(0,0,w,h);ctx.drawImage(p.layer,0,0,w,h);
 const i=state.hover>=0?state.hover:state.pinned;
 if(i>=0&&highlighted(i)){
  ctx.beginPath();ctx.arc(p.x[i],p.y[i],7,0,Math.PI*2);ctx.fillStyle=pointColor(i);ctx.fill();
  ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke();ctx.lineWidth=1.8;ctx.strokeStyle='#142036';ctx.stroke();
 }
 const pin=c.parentNode.querySelector('.pin');
 pin.hidden=state.pinned<0;
 pin.style.top=state.pinned>=0&&p.y[state.pinned]>h-55?'8px':'auto';
 pin.style.bottom=pin.style.top==='auto'?'8px':'auto';
 if(!pin.hidden)pin.innerHTML=dot(pointColor(state.pinned))+calls[db.types[state.pinned]]+' · '+indiv(db.individuals[state.pinned])+' · '+secs(state.pinned)+icon('x')
 })
}
function scaleAt(k,f,x,y){
 const p=state.panels[k].canvas,r=p.getBoundingClientRect(),old=state.zoom[k],now=Math.min(15,Math.max(1,old*f));
 if(now===1)resetZoom(k);
 else{
 state.zoom[k]=now;state.offsets[k]=state.offsets[k].map((o,i)=>o*now/old+(i?(y??r.height/2)-r.height/2:(x??r.width/2)-r.width/2)*(1-now/old))
 }
 paint()
}
function bind(c,k){
 let start=null,drag=false;
 const tooltip=$('#tooltip');
 function hit(e){
  const box=c.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,p=state.panels[k];
  let best=-1,d=e.pointerType==='touch'?256:64;
  for(let i=0;i<N;i++){if(!highlighted(i))continue;const dist=(p.x[i]-x)**2+(p.y[i]-y)**2;if(dist<d){best=i;d=dist}}
  return best
 }
 c.onpointerdown=e=>{start=[e.clientX,e.clientY,...state.offsets[k]];drag=false;c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{
  if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>4)drag=true;
  if(start&&drag){
   if(state.zoom[k]>1){
    const r=c.getBoundingClientRect();
    state.offsets[k]=[start[2]+e.clientX-start[0],start[3]+e.clientY-start[1]].map((v,i)=>{
     const max=(i?r.height:r.width)*(state.zoom[k]-1)/2;
     return Math.max(-max,Math.min(max,v))
    })
   }
   state.hover=-1;tooltip.hidden=true;paint();return
  }
  if(e.pointerType==='touch')return;
  let i=hit(e);tooltip.hidden=i<0;
  if(i!==state.hover){state.hover=i;paint()}
  if(i>=0){
   tooltip.innerHTML=dot(pointColor(i))+calls[db.types[i]]+' · '+indiv(db.individuals[i])+' · '+secs(i);
   tooltip.style.left=Math.min(e.clientX+13,innerWidth-tooltip.offsetWidth-6)+'px';tooltip.style.top=Math.max(4,e.clientY-42)+'px'
  }
 };
 c.onpointerup=e=>{if(start&&!drag){const i=hit(e);state.pinned=state.pinned===i?-1:i;state.hover=-1;tooltip.hidden=true;paint()}start=null};
 c.onpointerleave=c.onpointercancel=()=>{tooltip.hidden=true;state.hover=-1;start=null;paint()};
 c.onkeydown=e=>{
 if(!['+','=','-','0','ArrowLeft','ArrowRight','Escape'].includes(e.key))return;
 e.preventDefault();
 if(e.key.startsWith('Arrow')){const d=e.key==='ArrowRight'?1:-1;do{state.pinned=(state.pinned+d+N)%N}while(!highlighted(state.pinned));paint()}
 else if(e.key==='Escape'){state.pinned=-1;paint()}else scaleAt(k,e.key==='0'?0:e.key==='-'?.75:1.33)
 };
 c.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();scaleAt(k,e.deltaY<0?1.22:.82,e.offsetX,e.offsetY)};
}
return {paint,scaleAt,bind}
}
function benchmarks(){
 const fields=task?['animal_balanced','animal_R2','same_animal15']:['R2','adjusted','top1','match_R2'];
 const heads=task?[tr('R² · equal individuals','个体等权 R²'),tr('R² · equal recordings','录音等权 R²'),tr('Same individual @15','高维同个体近邻占比')]:[tr('Call type R²','高维叫声 R²'),tr('Duration-adjusted R²','时长调整后 R²'),tr('Cross-individual retrieval','跨个体检索命中率'),tr('Matched-duration R²','相近时长二类 R²')];
 const options=choices(),max=fields.map(k=>Math.max(...options.map(m=>m.metrics[k])));
 const table=options.map((m,id)=>'<div class="compare"><div><a href="#explorer" data-show="'+id+'" title="'+tr('View in explorer','查看投影')+'">'+m.name+'</a><small class="training">'+training(m)+'</small><small>'+m.hz+' kHz</small></div>'+fields.map((key,j)=>{
  const v=m.metrics[key],layer=m.layers[task?1:[0,0,2,3][j]];
  return '<div class="'+(v===max[j]?'best':'')+'"><label>'+heads[j]+'</label><strong>'+pct(v)+'</strong><small>'+layer+'</small><i style="--value:'+v*100+'%"></i></div>'
 }).join('')+'</div>').join('');
 $('#benchmarks').innerHTML='<div class="barhead"><h2>'+tr('High-dimensional comparison','高维特征模型对比')+'</h2><div class="switch">'+tabset()+'</div></div>'
  +'<div class="surface" style="--cols:'+fields.length+'"><div class="compare"><div>'+tr('Model','模型')+'</div>'+heads.map(t=>'<div>'+t+'</div>').join('')+'</div>'+table+'</div>'
  +'<div class="barhead legendtext"><small>'+dot('#119387')+' '+tr('Column maximum','列内最高值')+'</small>'+tog('extras',variants(),extras)+'</div>'
  +metricHelp(task,heads)
}
function library(){
 $('#library').innerHTML='<div class="barhead"><h2>'+tr('Call library','叫声示例库')+'</h2>'+btn('locate','pin',tr('Show current clip in explorer','定位当前示例'),'btn',tr('Locate current clip','定位当前示例'))+'</div><p>'+tr('Listen to two examples per call type, each from a different individual. Use the target icon to find a clip in both maps.','每种叫声都有来自不同个体的两段示例。点击定位图标，在投影中找到这段录音。')+'</p><div class="surface library">'+calls.map((c,i)=>{
 const k=i*2+example[i],clip=clips[k];
 return '<div class="item">'+dot(colors[i])+'<b>'+c+'</b>'+opt('sample'+i,c,[tr('Clip 1','示例 1'),tr('Clip 2','示例 2')],example[i])+playButton(k)+waveform(k)+'<small>'+secs(clip.id)+'</small>'+btn('find'+k,'pin',tr('Locate ','定位 ')+c,'locate')+'</div>'
 }).join('')+'</div>'
}
function methods(){
 const qa=[
 [tr('Which recordings and models are included?','数据和模型来自哪里？'),tr('We use the same 9,405 single calls from eight marmosets across all models. The ten call labels are the original annotations. Marmoset-HuBERT uses marmoset pretraining at 48 kHz. The original HuBERT, AVES-bio and BirdMAE use 16, 16 and 32 kHz audio. Settings include their 48 kHz adaptations. HuBERT and AVES-bio change the first convolution, while BirdMAE changes the mel front end. Differences cannot be attributed to sample rate alone.','所有模型使用相同的 9,405 条单叫声录音，来自 8 只狨猴，保留 10 种原始标注。Marmoset-HuBERT 用狨猴录音进行 48 kHz 预训练。原版 HuBERT、AVES-bio、BirdMAE 分别使用 16、16、32 kHz 音频。在设置中可显示三者的 48 kHz 适配版。前两者改动了第一层卷积，BirdMAE 改动了梅尔频谱前端，差异不能单独归因于采样率。')],
 [tr('How do the layer, color and highlighted group differ?','选层、着色和高亮分别改变什么？'),tr('The task chooses the best layer for each model. Color changes the variable used for both R² values and the neighbor score without moving the points. A label highlights one group in both maps. Scores still include all recordings. Select a point to track it across independently fitted maps. Only the UMAP R² describes the projection. All model comparisons and neighbor scores use high-dimensional features.','任务决定各模型的最佳层。切换着色会更新两项 R² 和近邻统计，保持点位不变。点选标签只改变高亮效果，指标仍使用全部录音。点选散点可在独立拟合的两图中定位同一条录音。二维 R² 仅描述当前投影。模型对比与近邻统计全部基于高维特征。')],
 [tr('How are duration R² and neighbor shares calculated?','时长 R² 和近邻占比怎样计算？'),tr('Duration R² measures the variance explained by a cubic spline of continuous log duration with six knots, weighting call types equally. Duration bins only set colors and labels for neighbor matching. Each recording is compared with its 15 nearest other recordings in feature space. Matching proportions are averaged equally across the selected groups.','时长 R² 是用连续对数时长的三次样条（6 个结点）拟合特征后解释的变异比例，叫声类别等权。时长区间仅用于着色及近邻匹配。在高维空间取最近的 15 条其他录音，先计算同标签比例，再按当前着色分组等权平均。')],
 [tr('How are layers selected and R² calculated?','如何选层和计算 R²？'),tr('R² is the fraction of total squared variation explained by differences between group centers. Each call type or individual has equal total weight. For each model, the explorer selects the highest original R² among 14 outputs for the chosen task. Retrieval and duration matching have separate best layers. All layers were selected and evaluated on the same recordings. These descriptive scores do not measure held-out classification accuracy.','R² 是组间平方和占总平方和的比例。每类叫声或每只动物总权重相同。交互图按当前任务，从各模型的 14 个输出中选取原始高维 R² 最高的一层。检索和时长配对各自选层。同一批录音用于选层和评估，结果用于描述当前样本，不能当作独立测试集分类准确率。')],
 [tr('What do duration adjustment and matching test?','时长调整和时长配对分别衡量什么？'),tr('We subtract a cubic spline fit of log duration in each feature dimension and rerun UMAP. The table weights call types equally. The adjusted maps also offer equal recording weights for the fit. Matching averages two-class R² over 18 pairs of call types, using the same animal and durations within a ratio of 1.10. Duration carries real call information too. BirdMAE pads each recording to five seconds and averages all 256 patch tokens, excluding CLS. We cannot separate the effect of padding from duration. The other models average only valid frames.','逐维拟合对数时长的三次样条并减去拟合值，再运行 UMAP。汇总表采用叫声类别等权拟合，调整后投影也可改用录音等权。时长配对在同一动物内选取时长比不超过 1.10 的录音，对 18 组类别对的二类 R² 求均值。时长也包含真实叫声信息。BirdMAE 补零至 5 秒后平均全部 256 个图块，排除 CLS。补零量与时长的影响无法分开。其他模型只平均有效帧。')],
 [tr('How can I explore and listen?','如何操作和试听？'),tr('Choose a model above each map. Select a label again to clear the highlight. Zoom with + or −, then drag. On a keyboard, focus a map and use the arrow keys to move between recordings. Settings change the seed, feature adjustment and comparison layout. The 20 complete examples were resampled to 48 kHz and peak normalized for playback. Individual IDs are anonymous.','从每幅图上方选择模型。再次点选标签即可取消高亮。用加减按钮缩放后可拖动，在键盘上聚焦图表后可用左右键移动。设置中可更改随机种子、时长调整与对照布局。20 条完整示例已重采样至 48 kHz 并调整峰值用于播放。个体编号已匿名化。')]
 ];
 $('#methods').innerHTML='<h2>'+tr('Methods and interpretation','评估方法与解读')+'</h2><div class="surface">'+qa.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'
}
function download(){
 const out=document.createElement('canvas'),pen=out.getContext('2d');
 const span=900;
 out.width=span*panels.length;out.height=1000;
 pen.fillStyle='#fff';pen.fillRect(0,0,out.width,out.height);
 const text=(s,x,y,sz=21,bold=400,ink='#17243e')=>{pen.fillStyle=ink;pen.font=bold+' '+sz+'px Vocal, sans-serif';pen.fillText(s,x,y)};
 text('MarmoVocal  /  '+names()[task]+' UMAP · '+seed,32,46,30,500);
 text((task?tr('Original','原始特征'):conditions()[['raw','equal','uniform'].indexOf(mode)])+'      '+tr('Color by ','着色 ')+names()[color]+'     '+(filter<0?tr('All','全部'):labels()[filter]),32,87);
 panels.forEach((p,j)=>{
  const x=j*span+32;
  text(p.label,x,149,26,500);
  const r=Math.min((span-64)/p.canvas.width,495/p.canvas.height),w=p.canvas.width*r,h=p.canvas.height*r;
  pen.fillStyle='#f7f9fc';pen.fillRect(x,171,span-64,495);
  pen.drawImage(p.canvas,x+(span-64-w)/2,171+(495-h)/2,w,h);
  p.scores.forEach((v,k)=>{text(stats()[k],x+278*k,709,18);text(pct(v),x+278*k,752,32,500,'#354fd1')})
 });
 labels().forEach((name,i)=>{
  const x=32+Math.floor(i%5)*(out.width-64)/5,y=824+52*Math.floor(i/5);
  pen.fillStyle=palettes[color][i];pen.beginPath();pen.arc(x+9,y-7,8,0,2*Math.PI);pen.fill();text(name,x+27,y,19)
 });
 text(tr('All scores use 9,405 recordings. Each UMAP is fitted independently.','指标基于全部 9,405 条录音。各图独立拟合。'),32,958,21);
 const link=document.createElement('a');link.download='MarmoVocal-'+view()+'-'+seed+'.png';link.href=out.toDataURL();link.click()
}
function activeNav(){
 const links=$$('nav a');
 let active=links.filter(a=>$(a.hash).getBoundingClientRect().top<150).at(-1)||links[0];
 if(scrollY>0&&window.scrollY+innerHeight>=document.body.scrollHeight-2)active=links.at(-1);
 links.forEach(a=>a.classList.toggle('active',a===active))
}
function all(){
 header();tools();charts();durationSection();residualSection();benchmarks();library();methods();
 // Keep the illustration out of the first viewport until the plots occupy their space.
 $('#shortcut').hidden=false;
 activeNav()
}
function locate(k){
 activeClip=k;filter=-1;pinned=clips[k].id;hover=-1;resetZoom();keys();paint();player();pinExample(pinned);$('#adjusted').scrollIntoView({block:'start'})
}
$('#language').onclick=()=>{zh=!zh;all()};
window.addEventListener('scroll',activeNav,{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act],[data-show]');if(!b)return;
 if(b.dataset.show!=null){selected=[+b.dataset.show,selected[0]===+b.dataset.show?selected[1]:selected[0]];resetZoom();charts();return}
 const act=b.dataset.act,k=+act.slice(-1);
 if(act.startsWith('play'))return play(+act.slice(4));
 if(act.startsWith('find'))return locate(+act.slice(4));
 if(act==='locate')return locate(activeClip);
 if(act==='next'){const i=((activeClip>>1)+1)%10;return play(i*2+example[i])}
 if(act==='save')return download();
 if(act==='settings'){settings=!settings;tools();return}
 if(act.startsWith('key')){
  const key=+act.slice(3);filter=filter===key?-1:key;
  if(pinned>=0&&!highlighted(pinned))pinned=-1;
  if(!color&&filter>=0){activeClip=2*filter+example[filter];player()}
  keys();paint();return
 }
 if(act==='unpin'){pinned=-1;paint();return}
 if(act.startsWith('task')){task=k;color=k;filter=-1;pinned=-1;mode='raw';resetZoom();tools();charts();benchmarks();return}
 if(act==='swap'){selected.reverse();resetZoom();charts();return}
 if(act==='reset'){color=task;filter=-1;pinned=-1;mode='raw';resetZoom();tools();charts();return}
 if(/^(plus|minus|fit)/.test(act))scaleAt(k,act.startsWith('plus')?1.4:act.startsWith('minus')?1/1.4:0)
});
document.addEventListener('change',e=>{
 const el=e.target,k=+el.value,id=el.id;
 if(id.startsWith('sample')){const i=+id.slice(6);example[i]=k;activeClip=i*2+k;library();player();return}
 if(id==='color'){color=k;filter=-1;recolor();return}
 if(id.startsWith('model'))selected[+id.slice(-1)]=k;
 else if(id==='mode')mode=['raw','equal','uniform'][k];
 else if(id==='seed')seed=[2026,42,9][k];
 else if(el.dataset.check==='pair')pair=el.checked;
 else if(el.dataset.check==='extras'){const origin=el.closest('section'),y=origin.getBoundingClientRect().top;extras=el.checked;selected=selected.map(i=>!extras&&i>3?i-3:i);if(!extras&&sortColumn>=4)sortColumn=0;durationSection();residualSection();benchmarks();requestAnimationFrame(()=>scrollBy(0,origin.getBoundingClientRect().top-y))}
 else return;
 resetZoom();tools();charts()
});
all();
