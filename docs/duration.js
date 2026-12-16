"use strict";
const fold=(q,a)=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>';
function metricHelp(individual,heads){
 const notes=individual?[
  tr('How much of the feature variation separates the eight individuals? Each animal carries one eighth of the weight, regardless of its number of recordings. The proportion is computed between animal centers relative to all feature variation. This score selects the layer for all three columns.','八只狨猴的特征中心差异能解释多少变异？每只动物各占 1/8 权重，以个体间平方和除以总平方和。表中三列都采用这一指标最高的层。'),
  tr('Each recording counts once. Animals with more calls contribute more to both the overall center and the variance. Compare this with the first column to see the effect of unequal sample counts.','每条录音权重相同，录音较多的动物对总体中心和变异的影响更大。与第一列比较，可以看出不同个体样本量对 R² 的影响。'),
  tr('For each recording, we find the 15 closest other recordings in the original features and count the share from the same animal. We average first within each animal, then across animals. Differences in call type composition can also affect this score.','在原始高维空间中找最近的 15 条其他录音，计算其中来自同一只动物的比例。先在各动物内求均值，再对八只动物等权平均。各动物叫声构成的差异也可能影响结果。')
 ]:[
  tr('How much variation is explained by differences between the centers of the ten call types? We divide the between-type sum of squares by the total sum of squares, weighting the ten types equally. Each model uses its best layer for this score.','十种叫声的特征中心差异能解释多少变异？把类别间平方和除以总平方和，每种叫声各占 1/10 权重。每个模型都取这一指标最高的层。'),
  tr('At the same layer, we subtract the fitted trend in each feature using a cubic spline of log duration, with equal weights per call type. We calculate call type R² again using the remaining variation as the denominator. This differs from the extra share of original variation shown above.','保留原始叫声最佳层，对每一维拟合对数时长的三次样条，按叫声类别等权减去拟合趋势。重新计算类别 R² 时分母是剩余特征的总变异。上方分解图的分母是调整前的总变异，因此两处数值不同。'),
  tr('For each query, we search only the other seven animals for its closest neighbor by Euclidean distance. A hit means that both calls share a type. We average hit rates equally across types and select the layer with the highest hit rate. This describes retrieval on this dataset, not held-out classifier accuracy.','每条录音只在其他七只动物的录音中按欧氏距离找最近的一条，叫声类别相同即命中。先逐类计算命中率，再对十类等权平均。每个模型选命中率最高的层。该分数用于描述本数据集的检索表现，不能当作独立分类测试准确率。'),
  tr('Within each animal, pair two different types one to one when the longer clip is at most 1.10 times the shorter. Compute two-type R² for each of 18 eligible type pairs, then average them equally. We choose the layer maximizing this mean. The summary always uses 1.10, regardless of the rule selected in the matching table.','同一只动物内，将两种不同叫声一对一匹配，较长录音不超过较短录音的 1.10 倍。对达标的 18 组类别对分别计算二类 R²，再等权平均，选均值最高的层。此处固定使用 1.10 条件，不受上方配对表筛选影响。')
 ];
 return '<div class="surface metricHelp">'+heads.map((h,i)=>fold(tr('What does “'+h+'” measure?',h+' 是如何计算的？'),notes[i])).join('')+'</div>'
}
db.analysis.matched.push(durations.far);
let ruleIndex=3,sortColumn=0,descending=true,focusRow=null;
const modelLabel=(m,l)=>'<b>'+m.name+'</b><small class="training">'+training(m)+'</small><small>'+m.hz+' kHz · '+m.layers[l]+'</small>';
function durationSection(){
 const f=db.analysis,ms=choices();
 const legend=['#057d79','#edb660'].map((c,i)=>'<span>'+dot(c)+[tr('Extra variation explained by call type','拟合时长后类别额外解释的部分'),tr('Shared by type and duration','类别与时长共同解释的部分')][i]+'</span>').join('');
 const headings=[tr('Model','模型'),tr('Call type R²','叫声类别 R²'),tr('Extra','额外解释'),tr('Shared','共同解释'),tr('Duration R²','时长 R²'),tr('Similar duration @15','近邻时长相近占比')];
 const body=ms.map((m,i)=>{
  const d=f.components[i];
  return '<div class="decomp"><div>'+modelLabel(m,0)+'</div><div class="stacked"><div class="trackbar"><i style="width:'+d.extra*100+'%"></i><i style="width:'+d.shared*100+'%"></i></div><b>'+pct(d.call)+'</b></div>'+
    ['extra','shared','duration','near'].map((v,k)=>'<span><em>'+headings[k+2]+'</em>'+pct(d[v])+'</span>').join('')+'</div>'
 }).join('');
 $('#duration').innerHTML='<div class="barhead"><h2>'+tr('How much variation do call type and duration share?','叫声类别与时长共同解释了多少变异？')+'</h2>'+tog('extras',variants(),extras)+'</div>'+
 '<p>'+tr('How much of the difference between call types also tracks duration? Each bar shows the call type R² at that model’s best call layer. All values use the original high-dimensional features.','不同叫声之间的表征差异，有多少也与时长相关？每条横柱表示该模型在叫声最佳层的类别 R²。所有数值都来自原始高维特征。')+'</p>'+
 '<div class="surface"><div class="durationLegend">'+legend+'</div><div class="decomp labels">'+headings.map(x=>'<span>'+x+'</span>').join('')+'</div>'+body+
 fold(tr('How do the two parts add up?','怎样理解横柱的两部分？'),tr('We fit duration alone, call type alone and both together. The extra share is the joint R² minus duration R². The overlap is the remainder of the call type R². Both use the original total variation, weighting types equally. Overlap does not tell us which variable caused the difference. BirdMAE pads clips to five seconds, so padding and duration cannot be separated.','分别用时长、类别以及二者共同拟合高维特征。联合 R² 减去时长 R² 得到类别额外解释的部分，类别 R² 再减去这一项得到共同解释的部分。两者都以原始总变异为分母，十类等权。重叠部分不能归因于某一个变量。BirdMAE 补零到 5 秒，补零量与时长的影响无法分开。'))+
 fold(tr('How do duration R² and similar-duration neighbors differ?','时长 R² 和近邻时长相近占比分别衡量什么？'),tr('Duration R² uses a cubic spline of continuous log duration on all 9,405 calls. For the last column, fix both animal and call type. Among the 15 nearest other recordings, count the share with a duration ratio up to 1.10. Groups need at least 16 recordings, leaving '+fmt(f.n)+' calls. Rates are averaged equally over types. Random pairing within these groups gives '+pct(f.baseline)+'.','时长 R² 在全部 9,405 条录音上用连续对数时长的三次样条拟合。最后一列固定动物和叫声类别，计算 15 个最近邻中时长比不超过 1.10 的比例。每组至少有 16 条录音，共纳入 '+fmt(f.n)+' 条，按类别等权汇总。同组内随机配对的期望比例为 '+pct(f.baseline)+'。'))+
 '</div>';
 matchedTable()
}
function matchedTable(){
 const block=db.analysis.matched[ruleIndex],ms=choices();
 const tabs=[tr('Ratio ≤ 1.10','时长比 ≤ 1.10'),tr('Ratio ≤ 1.05','时长比 ≤ 1.05'),tr('≤ 1.10 + same frames','≤ 1.10 且同帧'),tr('Ratio ≥ 1.50','时长比 ≥ 1.50')];
 const ordered=block.rows.map((row,id)=>({row,id})).sort((a,b)=>(descending?-1:1)*(a.row.scores[sortColumn]-b.row.scores[sortColumn]));
 const averages=ms.map((_,i)=>block.rows.reduce((a,b)=>a+b.scores[i],0)/block.rows.length);
 const medians=ms.map((_,i)=>{
   const arr=block.rows.map(row=>row.scores[i]).sort((a,b)=>a-b);
   return (arr[Math.floor((arr.length-1)/2)]+arr[Math.floor(arr.length/2)])/2
 });
 const summaryValue=(arr,i)=>'<span class="'+(arr[i]===Math.max(...arr)?'win':'')+'">'+pct(arr[i])+'</span>';
 const summary=ms.map((m,i)=>'<td>'+summaryValue(averages,i)+' / '+summaryValue(medians,i)+'</td>').join('');
 const values=scores=>ms.map((m,i)=>{
   const v=scores[i],best=v===Math.max(...scores.slice(0,ms.length));
   return '<td class="'+(best?'rowBest':'')+'" style="--shade:'+Math.min(.28,v*.65)+'">'+pct(v)+'</td>'
 }).join('');
 const head=ms.map((m,i)=>'<th scope="col" aria-sort="'+(sortColumn!==i?'none':descending?'descending':'ascending')+'"><button data-sort="'+i+'">'+modelLabel(m,3)+(sortColumn===i?icon(descending?'down':'up'):'')+'</button></th>').join('');
 const body=ordered.map(({row,id})=>'<tr class="'+(focusRow===row?'chosen':'')+'"><th scope="row"><button data-pick="'+id+'" aria-pressed="'+(focusRow===row)+'">'+row.pair.join(' / ')+'</button></th><td>'+fmt(row.n)+'</td><td>'+row.animals+'</td>'+values(row.scores)+'</tr>').join('');
 $('#matched').innerHTML='<div class="barhead"><h2>'+(ruleIndex===3?tr('Different calls, same individual, different durations','同一个体内，比较时长不同的叫声'):tr('Different calls, same individual, similar durations','同一个体内，比较时长相近的叫声'))+'</h2>'+tog('extras',variants(),extras)+'</div><div class="switch rules">'+[3,0,1,2].map(i=>'<button data-rule="'+i+'" aria-pressed="'+(ruleIndex===i)+'">'+tabs[i]+'</button>').join('')+'</div>'+
 '<p>'+tr(block.rows.length+' of 45 type pairs qualify. '+fmt(block.n)+' matches use '+fmt(block.unique)+' distinct recordings. The median duration difference is '+block.median.toFixed(2)+'%.','45 组类别对中有 '+block.rows.length+' 组达标。共匹配 '+fmt(block.n)+' 对，涉及 '+fmt(block.unique)+' 条不同录音，中位时长差为 '+block.median.toFixed(2)+'%。')+'</p>'+
 '<div class="surface matrix"><div class="matrixInfo">'+tr('Two-type R² in the original feature space','原始高维空间的二类 R²')+'<small>'+tr('Sort by a model or select a pair to locate its matched recordings in the maps above.','点模型名排序，点类别对在上方投影中定位实际匹配的录音。')+'</small></div>'+
 '<div class="scrollTable" tabindex="0"><table><thead><tr><th scope="col">'+tr('Call types','类别对')+'</th><th scope="col">'+tr('Matches','配对数')+'</th><th scope="col">'+tr('Animals','动物数')+'</th>'+head+'</tr></thead>'+
 '<tbody><tr class="mean"><th scope="row">'+tr('Mean / Median R²','均值 / 中位数 R²')+'</th><td colspan="2">'+block.rows.length+tr(' type pairs',' 组类别对')+'</td>'+summary+'</tr>'+body+'</tbody></table></div>'+
 fold(tr('How are the pairs and summary scores computed?','如何配对和选层？'),tr('For each pair of call types we maximize one-to-one matches within each individual, then minimize differences in log duration. Recordings can recur across type pairs. We require 30 matches and at least three animals contributing three or more matches each. The same-frame option also requires equal valid frame counts in the reference 48 kHz pipeline. The ratio is longer divided by shorter. All models share matches and keep their respective best layers from the ≤ 1.10 condition. The summary gives the mean and median across qualifying type pairs. Each row below has one two-type R². Eligible pairs vary by rule, so the difference between summaries cannot be attributed to duration alone.','每个类别对内按动物一对一匹配，先最大化配对数，再最小化对数时长差。同一录音可以用于不同类别对。要求至少 30 对，且至少 3 只动物各贡献 3 对或以上。同帧条件按原 48 kHz 管线的有效帧数判定。时长比为长录音除以短录音。各模型共用配对，固定在时长比 ≤ 1.10 的最佳配对层。每个达标类别对产生一个二类 R²，汇总行展示这些 R² 的均值和中位数。各条件纳入的类别对不同，汇总差异不能单独归因于时长。'))+'</div>'
}
let adjEngine,adjObserver;
const adj={mode:'equal',seed:2026,color:0,filter:-1,hover:-1,pinned:-1,panels:[],zoom:[],offsets:[],mask:null,
 highlighted:i=>adj.mask?adj.mask.has(i):adj.filter<0||categories[adj.color][i]===adj.filter,
 pointColor:i=>palettes[adj.color][categories[adj.color][i]],
 resetZoom(k){adj.panels.forEach((p,i)=>{if(k==null||k===i){adj.zoom[i]=1;adj.offsets[i]=[0,0]}})}
};
function residualSection(){
 adj.mask=focusRow?new Set(focusRow.ids):null;
 adj.hover=-1;
 if(adj.pinned>=0&&!adj.highlighted(adj.pinned))adj.pinned=-1;
 if(!adjEngine){
  adjEngine=mapEngine(adj);
  adjObserver=new ResizeObserver(()=>adjEngine.paint())
 }
 adjObserver.disconnect();
 const ms=choices(),modes=['equal','uniform'],seeds=[2026,42,9];
 const options='<div class="adjustOptions"><label>'+tr('Fit weights','拟合权重')+opt('aMode',tr('Fit weights','拟合权重'),[tr('Equal call types','类别等权'),tr('Equal recordings','录音等权')],modes.indexOf(adj.mode))+'</label><label>'+tr('Color by','着色')+opt('aColor',tr('Color by','着色'),names(),adj.color)+'</label><label>'+tr('Seed','种子')+opt('aSeed',tr('Seed','种子'),seeds,seeds.indexOf(adj.seed))+'</label>'+btn('aSave','download',tr('Download adjusted UMAP','下载调整后投影'),'btn','PNG')+'</div>';
 const cards=ms.map((m,i)=>{
  const row=m.views[adj.mode][adj.seed],score=row[adj.color+1];
  const label=m.name+' '+m.hz+' kHz · '+m.layers[0];
  const variable=[tr('Call','叫声'),tr('Individual','个体'),tr('Duration','时长')][adj.color];
  const statsText=[tr(variable+' R² · high-D','高维'+variable+' R²'),tr(variable+' R² · UMAP','二维'+variable+' R²')];
  return '<article class="panel"><div class="plotHead"><div>'+modelLabel(m,0)+'</div><div class="zoom">'+btn('aminus'+i,'minus',tr('Zoom out','缩小'))+btn('aplus'+i,'plus',tr('Zoom in','放大'))+btn('afit'+i,'fit',tr('Reset view','复位'))+'</div></div><div class="graph"><canvas aria-label="'+label+' UMAP" tabindex="0"></canvas><button class="pin" data-act="aUnpin" hidden></button></div><div class="stats">'+statsText.map((t,j)=>'<div><span>'+t+'</span><b>'+pct(score[j])+'</b></div>').join('')+'</div></article>'
 }).join('');
 $('#adjusted').innerHTML='<div class="barhead"><h2>'+tr('UMAP after removing the duration trend','去除时长趋势后的 UMAP')+'</h2>'+tog('extras',variants(),extras)+'</div>'+
 '<p>'+tr('Each dot is a recording. Select a label to highlight it, or a dot to find the same call across models.','每个点代表一条录音。点选标签高亮一组，或点选散点在各模型中定位同一条录音。')+'</p>'+options+
 '<div id="adjLegend" role="group"></div><div id="adjGrid">'+cards+'</div>';
 adj.panels=$$('#adjGrid canvas').map((canvas,i)=>{
  const index=ms[i].views[adj.mode][adj.seed][0];
  adjEngine.bind(canvas,i);adjObserver.observe(canvas);
  return {canvas,coords:raw[i].subarray(index*2*N,(index+1)*2*N)}
 });
 adj.resetZoom();adjLegend();adjEngine.paint()
}
function adjLegend(){
 const text=[calls,animalColors.map((_,i)=>indiv(i)),['< 0.1 s','0.1–0.25 s','0.25–0.5 s','0.5–1 s','1–1.5 s','≥ 1.5 s']][adj.color];
 $('#adjLegend').innerHTML=(focusRow?'<button class="focusTag" data-focus="-1">'+focusRow.pair.join(' / ')+' · '+fmt(focusRow.n)+tr(' matches',' 对')+icon('x')+'</button>':'')+
 [tr('All','全部'),...text].map((s,j)=>'<button data-focus="'+(j-1)+'" aria-pressed="'+(!focusRow&&adj.filter===j-1)+'">'+(j?dot(palettes[adj.color][j-1]):'')+s+'</button>').join('')
}
function exportAdjusted(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),rows=Math.ceil(adj.panels.length/2);
 canvas.width=1600;canvas.height=158+rows*560;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 const line=(s,x,y,size=25)=>{ctx.fillStyle='#17243e';ctx.font='500 '+size+'px Vocal, sans-serif';ctx.fillText(s,x,y)};
 line('MarmoVocal   /   '+$('#adjusted h2').textContent+'   ·   '+adj.seed,34,44,30);
 line(conditions()[adj.mode==='equal'?1:2]+'   ·   '+names()[adj.color]+'   ·   '+$('#adjLegend .focusTag,#adjLegend [aria-pressed=true]').textContent,34,85,23);
 let x=34;
 $$('#adjLegend .dot').forEach(el=>{ctx.fillStyle=getComputedStyle(el).backgroundColor;ctx.fillRect(x,113,13,13);const name=el.parentNode.textContent;line(name,x+21,126,20);x+=ctx.measureText(name).width+50});
 adj.panels.forEach((p,i)=>{
  const m=models[i],xx=34+800*(i%2),yy=197+560*Math.floor(i/2);
  line(fullName(m)+' · '+m.hz+' kHz · '+m.layers[0],xx,yy,22);
  const r=Math.min(720/p.canvas.width,420/p.canvas.height),w=p.canvas.width*r,h=p.canvas.height*r;
  ctx.fillStyle='#f8fafc';ctx.fillRect(xx,yy+20,720,420);ctx.drawImage(p.canvas,xx+(720-w)/2,yy+20+(420-h)/2,w,h);
  const sc=m.views[adj.mode][adj.seed][1+adj.color];
  line(tr('High-D R² ','高维 R² ')+pct(sc[0])+'     '+tr('UMAP R² ','二维 R² ')+pct(sc[1])+'     n = 9,405',xx,yy+481,22)
 });
 const link=document.createElement('a');link.download='MarmoVocal-adjusted-'+adj.seed+'.png';link.href=canvas.toDataURL();link.click()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {rule,sort,pick,focus,act}=b.dataset;
 if(rule!=null){
  ruleIndex=+rule;focusRow=null;adj.filter=-1;matchedTable();residualSection()
 }else if(sort!=null){
  descending=sortColumn===+sort?!descending:true;sortColumn=+sort;
  const el=$('.scrollTable'),[x,y]=[el.scrollLeft,el.scrollTop];matchedTable();$('.scrollTable').scrollTo(x,y)
 }else if(pick!=null){
  const row=db.analysis.matched[ruleIndex].rows[+pick];
  focusRow=focusRow===row?null:row;adj.filter=-1;adj.color=0;adj.pinned=-1;
  matchedTable();residualSection();$('#adjusted').scrollIntoView({block:'start'})
 }else if(focus!=null){
  if(focusRow){focusRow=null;adj.mask=null;matchedTable()}
  adj.filter=adj.filter===+focus?-1:+focus;
  if(!adj.highlighted(adj.pinned))adj.pinned=-1;
  adjLegend();adj.panels.forEach(p=>p.sig=null);adjEngine.paint()
 }else if(act==='aSave')exportAdjusted();
 else if(act==='aUnpin'){adj.pinned=-1;adjEngine.paint()}
 else if(/^a(plus|minus|fit)/.test(act))adjEngine.scaleAt(+act.slice(-1),act.startsWith('aplus')?1.4:act.startsWith('aminus')?1/1.4:0)
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='aMode')adj.mode=['equal','uniform'][value];
 else if(id==='aSeed')adj.seed=[2026,42,9][value];
 else if(id==='aColor'){adj.color=+value;adj.filter=-1}
 else return;
 residualSection()
});
