import {calculators} from './calculators.mjs';
import {catalog} from './catalog.mjs';
const root=document.querySelector('[data-tool]');
if(root){
const tool=catalog.find(t=>t.key===root.dataset.tool),form=root.querySelector('form'),output=document.getElementById('results'),status=document.getElementById('calculation-status'),chart=document.getElementById('visual-result'),exportButton=document.getElementById('export-result');
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const fmt=(v,d=2)=>v===null?'—':Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const pct=v=>v===null?'Undefined':(v*100).toFixed(2)+'%';
const number=v=>fmt(v,4);
let current=null;
function metric(label,v,note){const d=el('div',undefined,'metric');d.append(el('span',label),el('strong',v),el('small',note));return d;}
function cards(items){output.replaceChildren(...items.map(args=>metric(...args)));}
function bars(rows,label,minimumTop=0){
  chart.replaceChildren(el('h3',label));const top=Math.max(0.000001,minimumTop,...rows.map(r=>r[1]));
  for(const [name,val,txt,secondary,warning] of rows){const row=el('div',undefined,'result-bar');const lab=el('div',undefined,'bar-label');lab.append(el('span',name),el('b',txt));const t=el('div',undefined,'bar-track'),b=el('div',undefined,warning?'bar caution':'bar');b.style.width=(100*val/top)+'%';t.append(b);row.append(lab,t);if(secondary)row.append(el('small',secondary));chart.append(row);}
}
function interval(lo,hi,measurement,description){
  chart.replaceChildren(el('h3',description));const min=Math.min(lo,measurement),max=Math.max(hi,measurement),span=max-min||1;
  const scale=el('div',undefined,'interval'),band=el('div',undefined,'interval-band'),marker=el('div',undefined,'interval-marker');
  band.style.left=(100*(lo-min)/span)+'%';band.style.width=(100*(hi-lo)/span)+'%';marker.style.left=(100*(measurement-min)/span)+'%';marker.title='Measurement / mean: '+number(measurement);scale.append(band,marker);chart.append(scale,el('p','Lower '+number(lo)+' · Upper '+number(hi)+' · Value '+number(measurement),'small'));
}
function render(r){chart.replaceChildren();
  switch(tool.key){
    case 'oee':cards([['Overall equipment effectiveness',pct(r.oee),'Ideal productive time / planned time'],['Availability',pct(r.availability),'Runtime / planned time'],['Performance',pct(r.performance),'Ideal output time / runtime'],['Quality',pct(r.quality),'Good pieces / total'],['Effective cycle',r.actual===null?'—':fmt(r.actual)+' s','Aggregate runtime per piece'],['Throughput',fmt(r.throughput)+' /h','Per planned hour']]);bars([['Availability',r.availability,pct(r.availability)],['Performance',r.performance||0,pct(r.performance),'',r.performance>1],['Quality',r.quality||0,pct(r.quality)]],'OEE factors (percentage scale)',1);break;
    case 'yield':cards([['First-pass yield',pct(r.first),'First recorded attempt per unit'],['Latest-pass yield',pct(r.latest),'Latest recorded attempt per unit'],['Attempt pass rate',pct(r.attempt),'All valid test attempts'],['Additional attempts',fmt(r.extra),'Attempts − unique units']]);bars([['First-pass yield',r.first,pct(r.first)],['Latest-pass yield',r.latest,pct(r.latest)],['Attempt pass rate',r.attempt,pct(r.attempt)]],'Same log, different denominators',1);break;
    case 'takt':cards([['Required takt',fmt(r.takt)+' s','Net time / demand'],['Theoretical capacity',fmt(r.capacity)+' pcs','Whole pieces in the period'],['Modeled capacity gap',(r.gap>0?'+':'')+fmt(r.gap)+' pcs','Capacity minus demand'],['Actual modeled rate',fmt(r.actualRate)+'/h','3600 / cycle'],['Required rate',fmt(r.requiredRate)+'/h','Demand / hours'],['Cycle / takt',pct(r.load),'Above 100% → slower than demand']]);bars([['Required rate',r.requiredRate,fmt(r.requiredRate)+'/h'],['Modeled rate',r.actualRate,fmt(r.actualRate)+'/h','',r.actualRate<r.requiredRate]],'Required versus modeled rate');break;
    case 'line':cards([['Current bottleneck','Station '+r.bottlenecks.join(' & '),fmt(r.max)+' s ideal line cycle'],['What-if bottleneck','Station '+r.newBottlenecks.join(' & '),fmt(r.next)+' s modeled cycle'],['Baseline rate',fmt(r.capacity)+'/h',fmt(r.baselinePieces)+' whole theoretical pieces'],['What-if rate',fmt(r.newCapacity)+'/h',fmt(r.improvedPieces)+' whole theoretical pieces'],['Modeled improvement',(r.improvement>0?'+':'')+pct(r.improvement),'Rate change, not measured savings']]);bars(r.times.flatMap((t,i)=>[['Station '+(i+1)+' · baseline',t,fmt(t)+' s','',t===r.max],['Station '+(i+1)+' · what-if',r.after[i],fmt(r.after[i])+' s','',r.after[i]===r.next]]),'Baseline and what-if station cycles');break;
    case 'capability':{const within=r.basis==='within';cards([[within?'Cp':'Pp',number(r.spread),'Specification width / 6 deviations'],[within?'Cpk':'Ppk',number(r.centered),'Minimum of the two side indices'],['Upper index',number(r.upperIndex),'Distance to upper spec / 3 deviations'],['Lower index',number(r.lowerIndex),'Distance to lower spec / 3 deviations']]);interval(r.lower,r.upper,r.mean,'Mean relative to specification band');chart.append(el('p','This band shows centering only; it is not a process distribution or acceptance decision.','small'));break;}
    case 'battery':cards([['Nominal voltage',fmt(r.packV)+' V','Nominal arithmetic'],['Rated capacity',fmt(r.packAh)+' Ah','Identical cell assumption'],['Nominal energy',fmt(r.kwh,4)+' kWh',fmt(r.wh,4)+' Wh'],['Ideal runtime',fmt(r.idealRuntime,3)+' h','Nominal energy / assumed power'],['Cell count',fmt(r.cells),'Abstract series × parallel count']]);chart.append(el('p','Nominal estimate only. Actual usable energy and safe electrical design require separate validated inputs.','small'));break;
    case 'torque':cards([['Lower numerical limit',number(r.lo)+' N·m','Target less tolerance'],['Upper numerical limit',number(r.hi)+' N·m','Target plus tolerance'],['Deviation',(r.delta>0?'+':'')+pct(r.deviation),number(r.delta)+' N·m'],['Range comparison',r.within?'Within range':'Outside range','Numerical check only']]);interval(r.lo,r.hi,r.lo+((r.hi-r.lo)/2)+r.delta,'Supplied tolerance band');break;
    case 'pareto':cards([['Total logged downtime',fmt(r.total)+' min','Sum of supplied durations'],['Largest reason',r.ranked[0].reason,fmt(r.ranked[0].minutes)+' min'],['Largest reason share',pct(r.ranked[0].share),'Proportion of logged minutes'],['Distinct reasons',fmt(r.ranked.length),'Repeated labels grouped']]);bars(r.ranked.slice(0,20).map(x=>[x.reason,x.minutes,fmt(x.minutes)+' min',pct(x.share)+' share · '+pct(x.cumulative)+' cumulative']),'Ranked reason durations'+(r.ranked.length>20?' (top 20)':''));break;
  }
}
function calculate(){
  try{const values=Object.fromEntries(new FormData(form));const r=calculators[tool.key](values);render(r);current={tool:tool.title,version:'1.0.1',inputs:values,results:r};status.textContent=r.warning||'Calculated from the displayed inputs.';status.classList.toggle('error',Boolean(r.warning));exportButton.disabled=false;}
  catch(e){current=null;output.replaceChildren();chart.replaceChildren();status.textContent=e.message;status.classList.add('error');exportButton.disabled=true;}
}
form.addEventListener('submit',e=>{e.preventDefault();calculate();});
form.addEventListener('input',()=>{current=null;exportButton.disabled=true;status.textContent='Inputs changed. Calculate to refresh results.';status.classList.remove('error');output.replaceChildren();chart.replaceChildren();});
document.getElementById('reset-example').onclick=()=>{form.reset();calculate();};
exportButton.onclick=()=>{if(!current)return;const blob=new Blob([JSON.stringify(current,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=tool.slug+'-results.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
document.getElementById('print-result').onclick=()=>window.print();
calculate();
}
