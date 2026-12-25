// Independent educational analyses, no external dependencies.
const finite=(v,name,min=-1e12,max=1e12,integer=false)=>{if(String(v??'').trim()==='')throw Error(name+' is required.');const n=Number(v);if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw Error(name+' must be '+(integer?'a whole number':'a finite number')+' from '+min+' to '+max+'.');return n;};
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
const sq=x=>x*x;
export function imrCalc(v){
  const tokens=String(v.values??'').trim().split(/[\s,;]+/).filter(Boolean);if(tokens.length<2||tokens.length>500)throw Error('Enter 2–500 ordered measurements.');
  const values=tokens.map((t,i)=>finite(t,'Observation '+(i+1))),center=mean(values),ranges=values.slice(1).map((x,i)=>Math.abs(x-values[i])),mrbar=mean(ranges),sigma=mrbar/1.128,lower=center-3*sigma,upper=center+3*sigma,mrUpper=3.267*mrbar;
  const flags=values.flatMap((x,i)=>x<lower||x>upper?[i+1]:[]),mrFlags=ranges.flatMap((x,i)=>x>mrUpper?[i+2]:[]);
  return {values,ranges,center,mrbar,sigma,lower,upper,mrUpper,flags,mrFlags,warning:mrbar===0?'Moving ranges are zero: estimated limits collapse. Investigate measurement resolution.':values.length<20?'Preliminary limits: fewer than 20 observations. Establish a representative baseline before monitoring.':''};
}

// Balanced, fully crossed random-effects ANOVA, retaining part × operator interaction.
export function grrCalc(v){
  const rows=String(v.rows??'').trim().split(/\r?\n/).filter(x=>x.trim());if(rows.length<8||rows.length>2500)throw Error('Enter 8–2500 part,operator,reading rows.');
  const parts=new Map(),ops=new Map(),cells=new Map(); const all=[];
  for(let i=0;i<rows.length;i++){const col=rows[i].split(',').map(x=>x.trim());if(col.length!==3||!col[0]||!col[1]||col[0].length>50||col[1].length>50)throw Error('Row '+(i+1)+': expected part,operator,reading.');const [part,op]=col,x=finite(col[2],'Reading '+(i+1));if(!parts.has(part))parts.set(part,[]);if(!ops.has(op))ops.set(op,[]);parts.get(part).push(x);ops.get(op).push(x);const key=JSON.stringify([part,op]);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(x);all.push(x);}
  const p=parts.size,o=ops.size,r=cells.values().next().value.length;if(p<2||o<2||r<2||cells.size!==p*o||[...cells.values()].some(x=>x.length!==r))throw Error('Balanced crossed design required: at least two parts, two operators, and the same two or more repeats in every part/operator cell.');
  const grand=mean(all),pm=new Map([...parts].map(([k,x])=>[k,mean(x)])),om=new Map([...ops].map(([k,x])=>[k,mean(x)]));
  const ssP=o*r*[...pm.values()].reduce((s,x)=>s+sq(x-grand),0),ssO=p*r*[...om.values()].reduce((s,x)=>s+sq(x-grand),0);let ssI=0,ssE=0;
  for(const [key,x] of cells){const [part,op]=JSON.parse(key),m=mean(x);ssI+=r*sq(m-pm.get(part)-om.get(op)+grand);ssE+=x.reduce((s,y)=>s+sq(y-m),0);}
  const msP=ssP/(p-1),msO=ssO/(o-1),msI=ssI/((p-1)*(o-1)),msE=ssE/(p*o*(r-1));
  const raw={part:(msP-msI)/(o*r),operator:(msO-msI)/(p*r),interaction:(msI-msE)/r,repeatability:msE};const variances=Object.fromEntries(Object.entries(raw).map(([k,x])=>[k,Math.max(0,x)]));
  const reproducibility=variances.operator+variances.interaction,grr=variances.repeatability+reproducibility,total=grr+variances.part,sd=Math.sqrt(grr),totalSD=Math.sqrt(total),tolerance=finite(v.tolerance,'Specification width',0,1e12);return {parts:p,operators:o,repeats:r,raw,variances,reproducibility,grr,total,sd,totalSD,study:total>0?sd/totalSD:null,percentTolerance:tolerance>0?6*sd/tolerance:null,ndc:grr>0?Math.floor(1.41*Math.sqrt(variances.part/grr)):null,warning:total===0?'All observations are identical; variation ratios are undefined.':Object.values(raw).some(x=>x<0)?'Negative variance estimates were truncated to zero; review study design and ANOVA assumptions.':''};
}

export function reliabilityCalc(v){
  const exposure=finite(v.exposure,'Total exposure hours',1e-9),failures=finite(v.failures,'Observed failures',0,1e9,true),mission=finite(v.mission,'Mission hours',0),rate=failures/exposure,mtbf=failures?1/rate:null;
  const zeroUpper=failures===0?-Math.log(.05)/exposure:null;return {exposure,failures,mission,rate,mtbf,reliability:failures?Math.exp(-rate*mission):null,zeroUpper,zeroLowerReliability:zeroUpper===null?null:Math.exp(-zeroUpper*mission),curve:failures?Array.from({length:9},(_,i)=>({hours:mission*i/8,reliability:Math.exp(-rate*mission*i/8)})):[],warning:failures===0?'Zero observed failures do not prove infinite MTBF. Only the one-sided 95% upper rate bound is reported.':''};
}

// Three serial stations, saturated input, FIFO finite intermediate buffers, blocking after service.
// Uniform service time deviations, seeded independent streams, initially empty line.
export function flowCalc(v){
  const seconds=['a','b','c'].map((k,i)=>finite(v[k],'Station '+(i+1)+' mean seconds',.1,3600)),jitter=finite(v.jitter,'Variation percent',0,80)/100,buffer=finite(v.buffer,'Buffer capacity per link',0,100,true),horizon=finite(v.minutes,'Simulation minutes',1,1440)*60,seed=finite(v.seed,'Seed',1,2147483647,true);
  if(horizon/Math.min(...seconds)>500000)throw Error('Reduce the horizon or increase cycle times; maximum modeled work is 500,000 cycles per station.');
  let state=seed>>>0;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  const end=[Infinity,Infinity,Infinity],blocked=[false,false,false],queues=[0,0],busy=[0,0,0],waiting=[0,0,0],completed=[0,0,0];let time=0,output=0,wipArea=0,bufferPeak=[0,0],events=0;
  const start=i=>{end[i]=time+seconds[i]*(1+jitter*(2*rand()-1));};
  const idle=i=>end[i]===Infinity&&!blocked[i];
  function settle(){let changed=true;while(changed){changed=false;
    for(let i=2;i>=1;i--){if(idle(i)&&queues[i-1]>0){queues[i-1]--;start(i);changed=true;}}
    for(let i=1;i>=0;i--){if(blocked[i]){if(idle(i+1)){blocked[i]=false;start(i+1);changed=true;}else if(queues[i]<buffer){queues[i]++;bufferPeak[i]=Math.max(bufferPeak[i],queues[i]);blocked[i]=false;changed=true;}}}
    if(idle(0)){start(0);changed=true;}
  }}
  settle();while(time<horizon){const next=Math.min(horizon,...end),dt=next-time;for(let i=0;i<3;i++){if(end[i]!==Infinity)busy[i]+=dt;else if(blocked[i])waiting[i]+=dt;}wipArea+=dt*(end.filter(x=>x!==Infinity).length+blocked.filter(Boolean).length+queues[0]+queues[1]);time=next;
    const due=end.flatMap((x,i)=>x===time?[i]:[]);for(const i of due){end[i]=Infinity;completed[i]++;if(i===2)output++;else blocked[i]=true;}
    if(time<horizon)settle();if(++events>1600000)throw Error('Simulation event limit exceeded. Reduce the horizon.');
  }
  return {seconds,buffer,horizon,seed,output,rate:output*3600/horizon,idealRate:3600/Math.max(...seconds),busy:busy.map(x=>x/horizon),blocked:waiting.map(x=>x/horizon),idle:busy.map((x,i)=>Math.max(0,1-(x+waiting[i])/horizon)),completed,meanWip:wipArea/horizon,bufferPeak,warning:''};
}

export const advanced={imr:imrCalc,grr:grrCalc,reliability:reliabilityCalc,flow:flowCalc};
