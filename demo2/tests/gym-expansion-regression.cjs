'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const demo=process.argv[2]||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(demo,'index.html'),'utf8');
const actual=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const cat=actual.slice(0,actual.indexOf("function cardioChoice("));
const engine=actual.slice(actual.indexOf("const trainingMethods="),actual.indexOf("function exerciseDose("));
const bridge=actual.slice(actual.indexOf('function strideInstallGymExpansion(){'),actual.indexOf('strideInstallExerciseGallery();strideBindWakeEvents();'));
const moduleScript=fs.readFileSync(path.join(demo,'stride-gym-expansion.js'),'utf8');
new Function(actual);
const source=[
 moduleScript,cat,
 "let d={history:[],level:'regular'},gyms={test:{absent:[],present:[]}},techniqueGuides={};function gymName(){return 'test'}function available(k){return (equipmentDeps[k]||[]).every(equipmentAvailable)&&!gyms.test.absent.includes(k)&&!(d.excluded||[]).includes(k)}",
 "function strideAtHome(){return d.venue==='home'}function strideJunior(){return !!d.junior}function strideMannequinEntry(){}function strideQuickAbsent(){}",
 engine,bridge,
 "return {E,techniqueGuides,set(x,present=[],absent=[]){d=x;gyms.test={present,absent}},available,safeAvailable,sessionTemplate,resolveGymTemplate,exercisePresent,coachPrescription,weekKinds,strideMannequinEntry,equivalents}"
].join('\n');
const h=new Function(source)();
let checks=0;function equal(got,want,label){assert.deepEqual(got,want,label);checks++}function ok(condition,label){assert.ok(condition,label);checks++}
const base={history:[],level:'regular'}, now=Date.UTC(2026,11,10,12), gears=['eq_smith','eq_bench','eq_fixedbar'];
const p={focus:'balanced',secondary:[],frequency:2,weeks:6,completed:0,id:'p'};
const fresh=id=>Object.hasOwn(StrideGymExpansion.entries,id);
h.set(base);
equal(Object.keys(h.E).filter(fresh).sort(),['barpullover','smithbench','smithsquat']);
equal(Object.keys(StrideGymExpansion.entries).every(k=>h.techniqueGuides[k].length===3&&h.strideMannequinEntry(k).images.length===2),true);
equal(h.safeAvailable('smithsquat'),false);
equal(h.safeAvailable('smithbench'),false);
equal(h.safeAvailable('barpullover'),false);
h.set(base,['eq_smith']);
equal(h.safeAvailable('smithsquat'),true);
equal(h.safeAvailable('smithbench'),false);
h.set(base,['eq_smith','eq_bench','eq_barbell']);
equal(h.safeAvailable('smithbench'),true);
equal(h.safeAvailable('barpullover'),true);
h.set(base,gears,['eq_fixedbar']);
equal(h.safeAvailable('barpullover'),false);
h.set(base,[...gears,'eq_barbell'],['eq_fixedbar']);
equal(h.safeAvailable('barpullover'),true);
h.set(base,gears,['eq_smith']);
equal(h.safeAvailable('smithbench'),false);
equal(h.safeAvailable('smithsquat'),false);
h.set({...base,venue:'home'},gears);
equal(h.safeAvailable('smithsquat'),false);
h.set({...base,junior:true},gears);
equal(h.safeAvailable('smithbench'),false);
h.set({...base,movementRestrictions:['knee','push','overhead']},gears);
equal(['smithsquat','smithbench','barpullover'].some(h.safeAvailable),false);
h.set(base,gears);
equal(h.resolveGymTemplate(['lat','cablelatbar']),['lat']);
equal(h.resolveGymTemplate(['smithbench','press']),['smithbench']);
equal(h.resolveGymTemplate(['barpullover','straightpull']),['barpullover']);
ok(!h.equivalents('lat',['lat','cablelatbar']).includes('cablelatbar'),'no duplicate in replacement');
ok(h.equivalents('lat',['lat']).includes('cablelatbar'),'a single alternative is still possible');
ok(h.equivalents('pullover',['pullover']).includes('barpullover'),'pull-over alternative uses free bar');
const lower={...p,frequency:3,focus:'glutes'}, upper={...p,frequency:3,focus:'upper'};
equal(h.weekKinds(lower),['lowerA','upperA','lowerB']);
equal(h.weekKinds(upper),['upperA','lowerA','upperB']);
const a=h.sessionTemplate(upper,0),b=h.sessionTemplate(upper,2),lo=h.sessionTemplate(lower,2);
ok(a.includes('press')&&!a.some(fresh),'stable first day');
ok(b.includes('smithbench')&&b.includes('barpullover')&&!b.includes('press'),'upper B rotates exercise and accessory');
ok(lo.includes('smithsquat')&&!lo.includes('leg'),'lower B rotates exercise');
const fullPlan=h.coachPrescription(75,{...upper,completed:2},now);
ok(fullPlan.valid&&fullPlan.plan.includes('smithbench'),'real prescription uses Smith chest press');
ok(!fullPlan.plan.includes('press'),'real prescription avoids both presses');
ok(h.coachPrescription(75,{...lower,completed:2},now).plan.includes('smithsquat'),'real prescription uses Smith squat');
const active={gym:'test',plan:['leg','press'],i:1};
h.set({...base,active},gears);
h.sessionTemplate(upper,2);
equal(active.plan,['leg','press'],'active plan untouched');
h.set(base,['eq_bench','eq_barbell','eq_rack']);
ok(h.sessionTemplate(upper,2).includes('barbench'),'existing bench press now planned when confirmed');
h.set(base);
ok(h.sessionTemplate(upper,2).includes('press'),'machine fallback without confirmed gear');
console.log(JSON.stringify({checks,exampleUpperPlan:fullPlan.plan}));
