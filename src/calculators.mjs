// Faresnov Engineering Toolbox. Independent analytical utilities; MIT license.
import {planning} from './planning.mjs';
import {advanced} from './advanced.mjs';
const MAX = 1e12;
export function value(x,name,{min=-MAX,max=MAX,integer=false,positive=false}={}) {
  if (typeof x === 'string' && x.trim() === '') throw Error(name+' is required.');
  if (typeof x !== 'number' && typeof x !== 'string') throw Error(name+' is required.');
  const n = Number(x);
  if (!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n))||(positive&&n<=0)) throw Error(name+' must be '+(integer?'a whole number':'a finite number')+(positive?' greater than zero':'')+' within '+min+' to '+max+'.');
  return n;
}
const pos=(x,name,max=MAX)=>value(x,name,{min:0,max,positive:true});
const count=(x,name,min=0)=>value(x,name,{min,integer:true});
export function oee(v){
  const planned=pos(v.planned,'Planned minutes'),down=value(v.down,'Downtime minutes',{min:0,max:planned}),ideal=pos(v.ideal,'Ideal cycle seconds'),total=count(v.total,'Total pieces'),good=value(v.good,'Good pieces',{min:0,max:total,integer:true});
  const run=planned-down;if(run===0&&total>0)throw Error('Positive output is inconsistent with zero runtime.');
  const availability=run/planned,performance=run?ideal*total/(run*60):null,quality=total?good/total:null;
  return {oee:ideal*good/(planned*60),availability,performance,quality,run,actual:total?run*60/total:null,throughput:total/(planned/60),warning:performance!==null&&performance>1?'Performance exceeds 100%. Verify the ideal cycle, time base and output counts; values are not capped.':''};
}
export function yieldCalc(v){
  const units=count(v.units,'Unique units',1),attempts=count(v.attempts,'Attempts',units),passes=value(v.passes,'Passing attempts',{min:0,max:attempts,integer:true}),first=value(v.first,'First-recorded passing units',{min:0,max:Math.min(units,passes),integer:true}),latest=value(v.latest,'Latest-recorded passing units',{min:0,max:Math.min(units,passes),integer:true});
  if(first+attempts-units<passes||latest+attempts-units<passes||units-first>attempts-passes||units-latest>attempts-passes)throw Error('Pass counts and unique-unit counts are inconsistent with the number of attempts.');
  if(attempts===units&&(first!==passes||latest!==passes))throw Error('When each unit has exactly one attempt, all three pass counts must agree.');
  // Each extra attempt can change at most one unit's first-to-latest status.
  if(Math.abs(latest-first)>attempts-units)throw Error('First/latest counts differ by more than the number of repeat attempts.');
  return {first:first/units,latest:latest/units,attempt:passes/attempts,extra:attempts-units,units,attempts};
}
export function takt(v){
  const minutes=pos(v.minutes,'Net available minutes'),demand=count(v.demand,'Demand',1),cycle=pos(v.cycle,'Observed cycle seconds');
  const seconds=minutes*60,takt=seconds/demand,capacity=Math.floor(seconds/cycle);
  return {takt,capacity,gap:capacity-demand,requiredRate:demand/(minutes/60),actualRate:3600/cycle,load:cycle/takt};
}
export function capability(v){
  const lower=value(v.lower,'Lower specification'),upper=value(v.upper,'Upper specification'),mean=value(v.mean,'Process mean'),sigma=pos(v.sigma,'Standard deviation'),basis=v.basis;
  if(upper<=lower)throw Error('Upper specification must be greater than lower specification.');
  if(!['within','overall'].includes(basis))throw Error('Select the variation basis.');
  const spread=(upper-lower)/(6*sigma),upperIndex=(upper-mean)/(3*sigma),lowerIndex=(mean-lower)/(3*sigma),centered=Math.min(upperIndex,lowerIndex);
  return {spread,centered,upperIndex,lowerIndex,mean,lower,upper,sigma,basis};
}
export function battery(v){
  const voltage=pos(v.voltage,'Nominal cell voltage',1000),ah=pos(v.ah,'Rated cell capacity Ah',1e6),series=value(v.series,'Series count',{min:1,max:10000,integer:true}),parallel=value(v.parallel,'Parallel count',{min:1,max:10000,integer:true}),load=pos(v.load,'Assumed constant load W');
  const packV=voltage*series,packAh=ah*parallel,wh=packV*packAh;
  return {packV,packAh,wh,kwh:wh/1000,idealRuntime:wh/load,cells:series*parallel};
}
export function torque(v){
  const target=pos(v.target,'Target torque'),percent=value(v.percent,'Tolerance percent',{min:0,max:100}),actual=value(v.actual,'Measured torque',{min:0});
  const lo=target*(1-percent/100),hi=target*(1+percent/100),deviation=(actual-target)/target;
  const eps=Number.EPSILON*Math.max(1,Math.abs(target),Math.abs(actual))*4;
  return {lo,hi,deviation,delta:actual-target,within:actual>=lo-eps&&actual<=hi+eps};
}
export function line(v){
  const times=['a','b','c','d'].map((key,i)=>pos(v[key],'Station '+(i+1)+' seconds'));
  const target=value(v.station,'Station to improve',{min:1,max:4,integer:true})-1,cut=value(v.cut,'Cycle-time reduction percent',{min:0,max:90}),minutes=pos(v.minutes,'Available minutes');
  const after=times.map((t,i)=>i===target?t*(1-cut/100):t),max=Math.max(...times),next=Math.max(...after),capacity=3600/max,newCapacity=3600/next;
  return {times,after,max,next,capacity,newCapacity,improvement:newCapacity/capacity-1,baselinePieces:Math.floor(minutes*60/max),improvedPieces:Math.floor(minutes*60/next),bottlenecks:times.map((t,i)=>t===max?i+1:null).filter(Boolean),newBottlenecks:after.map((t,i)=>t===next?i+1:null).filter(Boolean)};
}
export function pareto(v){
  if(typeof v.rows!=='string')throw Error('Enter a reason and minutes on each line.');
  const lines=v.rows.trim().split(/\r?\n/).filter(l=>l.trim());if(!lines.length||lines.length>200)throw Error('Enter 1–200 nonblank reason lines.');
  const totals=new Map();
  for(const [i,l] of lines.entries()){
    const columns=l.split(',');if(columns.length!==2||!columns[0].trim()||columns[0].trim().length>80)throw Error('Line '+(i+1)+': enter one reason (without commas), then minutes.');
    const name=columns[0].trim(),mins=value(columns[1],'Minutes on line '+(i+1),{min:0});totals.set(name,(totals.get(name)||0)+mins);
  }
  const sorted=[...totals].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0));const total=sorted.reduce((s,[,m])=>s+m,0);if(total<=0)throw Error('Enter at least one nonzero duration.');
  let cumulative=0;const ranked=sorted.map(([reason,minutes])=>{cumulative+=minutes;return {reason,minutes,share:minutes/total,cumulative:cumulative/total};});return {total,ranked};
}
export const calculators={oee,yield:yieldCalc,takt,capability,battery,torque,line,pareto,...advanced,...planning};
