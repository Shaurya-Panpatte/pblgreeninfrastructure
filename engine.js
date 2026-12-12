import { AGREEMENT_EFFECTS, CONSULTATIONS } from './consultations.js';
import { evaluateFinale, evaluateRoof } from './challenges.js';
import { PROJECTS } from './content.js';

export const REGION_IDS = ['urban', 'forest', 'river', 'dry', 'coast', 'metro'];
export const METRICS = [
  { id:'biodiversity', name:'Biodiversity', icon:'leaf', color:'#a9de83' },
  { id:'water', name:'Water Quality', icon:'drop', color:'#80cce4' },
  { id:'air', name:'Air Quality', icon:'wind', color:'#f1d496' },
  { id:'resilience', name:'Climate Resilience', icon:'sun', color:'#f3ab79' },
];

const placement = (label, description, options) => ({label, description, options});
const sapling = (label, description) => placement(label, description, [['native','Plant a young tree'],['none','Remove tree']]);
const shore = (label, description) => placement(label, description, [['mangrove','Plant mangrove'],['grass','Plant beach grass'],['none','Clear this spot']]);
const pipe = (label, description) => placement(label, description, [['straight','Fit straight pipe'],['elbow','Fit bent pipe'],['tee','Fit T-shaped pipe'],['none','Remove fitting']]);
const crew = (label, description) => placement(label, description, [['trees','Plant shade trees'],['roof','Add a planted roof'],['paving','Lay water-draining paving'],['garden','Dig rain garden'],['none','Remove work order']]);

export const WORK = {
  'forest-1':sapling('Far Gap Above Road','Deer start in the woods above this gap. Plant a tree here.'),
  'forest-2':sapling('Tunnel Entrance','This gap is just before the tunnel. Plant a tree here.'),
  'forest-3':sapling('Bare rock','The ground is too rocky for a good planting spot.'),
  'forest-4':sapling('Tunnel Exit','Deer come out here. Plant a tree near the exit.'),
  'forest-5':sapling('Far Gap Below Road','A tree here leads the deer back to the woods.'),
  'forest-6':sapling('Ada’s Cart Lane','A tree here gives deer cover after the tunnel. It also blocks Ada’s cart.'),
  'forest-7':sapling('Willow Route','The willow gives deer shelter. Plant here instead of the far gap above the road if you chose the willow route.'),
  'river-1':placement('Muddy Water Gate','Send the muddy rain through the reeds or split it between two paths.', [['reeds','Send to the reeds'],['main','Send to the main river'],['split','Split the flow']]),
  'river-2':placement('Clean Spring Gate','The school ferry dock gets clean water from this spring.', [['landing','Send to Jules’s Ferry Steps'],['basin','Send to the reeds'],['closed','Close the gate']]),
  'river-3':placement('Extra Water Gate','Open the high channel so extra rain can flow out.', [['spillway','Open the high channel'],['bank','Open toward the low bank'],['closed','Close the gate']]),
  'dry-1':pipe('Roof corner','The pipe turns from down to sideways. Use a bent pipe.'),
  'dry-2':pipe('Straight stretch','The two ends face each other. Use a straight pipe.'),
  'dry-3':pipe('Split to both tanks','One pipe goes in and two come out. Use a T-shaped pipe.'),
  'dry-4':pipe('Plant tank corner','The pipe turns to reach the plant tank. Use a bent pipe.'),
  'dry-5':pipe('Extra water drain','A straight pipe carries extra water to the gravel.'),
  'coast-1':shore('Mud patch 1','Plant a mangrove in this wet mud.'),
  'coast-2':shore('Mud patch 2','Plant a mangrove in this wet mud.'),
  'coast-3':shore('Mud patch 3','This wet patch can also hold a mangrove.'),
  'coast-4':shore('Sand hill 1','Plant beach grass in this dry sand.'),
  'coast-5':shore('Sand hill 2','Plant beach grass in this dry sand.'),
  'coast-6':shore('Sand hill 3','This dry patch can also hold beach grass.'),
  'coast-7':shore('Boat Lane','The ferry needs an open path. Leave this spot clear.'),
  'metro-1':crew('School Walk','Plant trees so children have shade on their walk.'),
  'metro-2':crew('Warehouse Roof','A planted roof will catch rain before it hits the street.'),
  'metro-3':crew('Car Park','Water-draining paving can help rain soak in here.'),
  'metro-4':crew('Low Shop Steps','Dig a rain garden here to catch water before it reaches the shops.'),
  'metro-5':crew('Library Walk','Trees here can also shade the school route.'),
  'metro-6':crew('Market Square','Rain can soak through new paving or collect in a rain garden.'),
};

export const projectLimits = {forest:4, coast:4, metro:3};
const scoreByRegion = {
  urban:[5,14,5,10],forest:[17,5,13,8],river:[10,15,3,8],
  dry:[5,12,4,14],coast:[16,8,6,12],metro:[7,5,17,7],
};
const sideScores = {
  urban:[1,3,2,2],forest:[4,1,3,2],river:[3,4,2,2],
  dry:[2,4,3,4],coast:[4,3,2,4],metro:[2,2,5,3],
};
const currentSideScores = {
  urban:[1,2,1,1],forest:[2,1,2,1],river:[2,2,2,1],
  dry:[1,3,2,3],coast:[3,2,1,3],metro:[1,1,4,3],
};
export const createProgress = () => ({
  scoringVersion:2,consultations:{},agreements:{},plans:{},results:{},sides:{},finale:null,
});
const good = quality => quality >= 0.9 ? 'excellent' : quality >= 0.48 ? 'mixed' : 'poor';
const resultFrom = ({quality,detail,...rest}) => ({quality,grade:good(quality),detail,...rest});

export function getStats(progress) {
  const current = progress.scoringVersion===2;
  const values = current ? [24,26,33,25] : [30,32,39,31];
  for (const region of REGION_IDS) {
    const result = progress.results[region];
    if (result) scoreByRegion[region].forEach((score,i) => {
      values[i] += Math.round(score * result.quality) + (result.agreementEffect?.[i] || 0);
    });
    if (progress.sides[region]) (current ? currentSideScores : sideScores)[region].forEach((score,i) => values[i] += score);
  }
  if (progress.finale) [4,5,5,6].forEach((score,i) => values[i] += Math.round(score * progress.finale.quality));
  return Object.fromEntries(METRICS.map(({id},i) => [id,Math.min(100,values[i])]));
}

export function computeEnding(progress) {
  const total = Object.values(getStats(progress)).reduce((sum,value) => sum + value,0);
  return total >= 389 ? 'recovery' : total >= 283 ? 'mixed' : 'fragile';
}

export const DRY_PIECES = [
  {id:'dry-1', shape:'elbow', paths:[[[1125,338],[1125,345],[1135,345]]]},
  {id:'dry-2', shape:'straight', paths:[[[1135,345],[1150,345]]]},
  {id:'dry-3', shape:'tee', paths:[[[1150,345],[1172,345]],[[1150,345],[1150,382],[1132,382],[1132,392]]]},
  {id:'dry-4', shape:'elbow', paths:[[[1172,345],[1172,375],[1189,375]]]},
  {id:'dry-5', shape:'straight', paths:[[[1189,375],[1189,419]]]},
];

export function dryFlow(plan) {
  const fault = DRY_PIECES.findIndex(({id,shape}) => plan[id] !== shape);
  const count = fault < 0 ? DRY_PIECES.length : fault;
  return {count, fault:DRY_PIECES[fault], home:count >= 3, plant:count >= 4, drain:count === 5};
}

export function metroCrewOrder(progress) {
  const plan = progress.plans?.metro || {};
  return (progress.metroCrewOrder || Object.keys(plan)).filter(id => Object.hasOwn(plan,id));
}

export function forestRoute(plan) {
  const has = i => plan['forest-'+i] === 'native';
  if (!has(2) || !has(4)) return null;
  if (has(1) && has(6)) return 'brook';
  if (has(7) && has(5)) return 'orchard';
  if (has(1) && has(5)) return 'original';
  return null;
}

function evaluateField(region, plan, choice, crewOrder) {
  const is = (index, value) => plan[region + '-' + index] === value;
  const contains = (index) => Boolean(plan[region + '-' + index]);
  if (region === 'forest') {
    const cartBlocked = is(6,'native');
    const route = forestRoute(plan);
    if (route) {
      const keptPlan = choice === route;
      return {quality:keptPlan ? 1 : .82, deerCrossed:true, cartBlocked, route,
        detail:'The deer crossed through the Deer Tunnel and reached the woods. '+(cartBlocked ? 'Trees block Ada’s Cart Lane after the tunnel. She has to take the long way.' : 'Ada can still use her cart lane.')+(keptPlan ? '' : ' The trees follow a different route from the plan you chose.')};
    }
    const nearTunnel = is(2,'native') || is(4,'native');
    const reachedTunnel = (is(1,'native') || is(7,'native')) && is(2,'native');
    return {quality:nearTunnel ? .57 : .22,deerCrossed:false,cartBlocked,reachedTunnel,
      detail:(reachedTunnel ? 'The deer reached the tunnel but turned back at an open gap.' : 'The deer stopped before the tunnel. Add trees on both sides.')+(cartBlocked ? ' Ada’s cart lane is blocked.' : ' Ada can still use her cart lane.')};
  }
  if (region === 'river') {
    const reed = is(1,'reeds') || is(1,'split');
    const spring = is(2,'landing');
    const spill = is(3,'spillway');
    const split = is(1,'split');
    const keptPlan = is(1,choice === 'spillway' ? 'split' : 'reeds');
    const mud = split ? 'The steps drained sooner. Some mud went past the reeds toward the fish.' : reed
      ? 'The reeds slowed the rain so mud could settle. The fish got cleaner water, but the steps took longer to dry.'
      : is(1,'main') ? 'Mud went straight into the main river, past the reeds.' : 'The Muddy Water Gate was unset, so the rain did not reach the reeds.';
    const clean = spring ? 'Clean spring water reached Jules’s Ferry Steps.' : is(2,'basin')
      ? 'Clean spring water went into the reeds instead of reaching Jules’s Ferry Steps.'
      : 'Clean spring water did not reach Jules’s Ferry Steps.';
    const high = spill ? 'Extra water left through the High Channel.' : is(3,'bank')
      ? 'Extra water spilled over the Low Bank.' : 'The High Channel was shut, so extra water backed up at the gate.';
    const quality = reed && spring && spill ? keptPlan ? 1 : .82 : [reed,spring,spill].filter(Boolean).length >= 2 ? .59 : .22;
    return {quality,split,reed,spring,spill,detail:[mud,clean,high,reed && !keptPlan ? 'The Muddy Water Gate used a different route from the plan you chose.' : ''].filter(Boolean).join(' ')};
  }
  if (region === 'dry') {
    const {home,plant,drain,fault} = dryFlow(plan);
    if (drain) return {quality:1,home,plant,drain,detail:choice === 'nursery'
      ? 'The Plant Tank filled first, then the Home Tank. Extra water reached the Gravel Drain.'
      : 'The Home Tank filled first, then the Plant Tank. Extra water reached the Gravel Drain.'};
    const tanks = plant ? 'Both tanks got water.' : home ? 'The Home Tank got water. The Plant Tank stayed empty.' : 'Both tanks stayed empty.';
    return {quality:home ? .6 : .2,home,plant,drain,detail:tanks+' Water spilled at '+WORK[fault.id].label+' because '+(plan[fault.id] ? 'the pipe did not fit.' : 'a pipe was missing.')};
  }
  if (region === 'coast') {
    const movedLanding = choice === 'dunes';
    const mud = (movedLanding ? [1,2,3,7] : [1,2,3]).filter(n => is(n,'mangrove')).length;
    const dune = [4,5,6].filter(n => is(n,'grass')).length;
    const blocked = !movedLanding && contains(7);
    const heldShore = mud >= 2 && dune >= 2;
    const quality = heldShore && !blocked ? 1 : mud + dune >= 2 ? .58 : .21;
    const oldLane = is(7,'mangrove') ? ' A mangrove now grows in Old Boat Lane.' : ' Old Boat Lane is open for planting.';
    const lane = movedLanding ? 'The ferry used the lane to East Dock.'+oldLane
      : blocked ? 'Plants in Boat Lane blocked the ferry’s way to Main Dock.'
        : 'The ferry had a clear route to Main Dock.';
    const shore = heldShore ? 'Mangroves held the wet mud and beach grass held the dry sand.'
      : 'Waves still washed away parts of the shore. It needs at least two mangroves in wet mud and two patches of beach grass in dry sand.';
    return {quality,heldShore,blocked,movedLanding,detail:lane+' '+shore};
  }
  const shade = is(1,'trees') || is(5,'trees');
  const source = is(2,'roof') || is(3,'paving') || is(6,'paving');
  const sink = is(4,'garden') || is(6,'garden');
  const firstJob = plan[crewOrder[0]];
  const firstKeepsRainBack = (crewOrder[0]==='metro-2' && firstJob==='roof') ||
    (['metro-3','metro-6'].includes(crewOrder[0]) && firstJob==='paving') ||
    (['metro-4','metro-6'].includes(crewOrder[0]) && firstJob==='garden');
  const keptPromise = choice === 'shade' ? ['metro-1','metro-5'].includes(crewOrder[0]) && firstJob === 'trees' : firstKeepsRainBack;
  const quality = shade && source && sink ? keptPromise ? 1 : .86 : [shade,source,sink].filter(Boolean).length >= 2 ? .58 : .23;
  const first = 'The first crew worked at '+WORK[crewOrder[0]].label+'.';
  const shadeResult = shade ? 'Children had shade on the School Walk.' : 'Children still walked home in the sun.';
  const rain = source && sink ? 'Less rain ran downhill, and the rain garden kept Orin’s shop dry.'
    : source ? 'Less rain ran downhill, but water still reached Orin’s shop.'
      : sink ? 'The garden caught some rain, but water still reached Orin’s shop.' : 'Rain still ran downhill into Orin’s shop.';
  return {quality,shade,shopDry:source && sink,keptPromise,detail:[first,shadeResult,rain,keptPromise ? '' : 'The job you promised first had to wait.'].filter(Boolean).join(' ')};

}

export function applyAction(progress, event) {
  const fail = error => ({ok:false,error});
  if (!event || typeof event !== 'object') return fail('Choose an expedition action.');
  if (progress.finale) return fail('This expedition has already ended.');
  const {type,region} = event;
  const project = REGION_IDS.includes(region) ? PROJECTS[region] : null;
  const next = structuredClone(progress);
  let result;
  if (type === 'consult') {
    if (!project || typeof event.resident !== 'string' || !Object.hasOwn(CONSULTATIONS[region],event.resident)) return fail('You cannot discuss this plan with that person.');
    if (next.agreements[region]) return fail('You have already chosen a plan.');
    const heard = (next.consultations ||= {})[region] ||= [];
    if (!heard.includes(event.resident)) heard.push(event.resident);
  } else if (type === 'promise') {
    if (!project?.agreements.some(({id}) => id === event.choice)) return fail('That agreement is unavailable.');
    if (next.agreements[region]) return fail('You have already chosen a plan.');
    if (!Object.keys(CONSULTATIONS[region]).every(resident => next.consultations?.[region]?.includes(resident))) {
      return fail('Talk to all three people before choosing a plan.');
    }
    next.agreements[region] = event.choice;
  } else if (type === 'work') {
    if (!next.agreements[region] || next.results[region]) return fail('This work site is closed.');
    const work = typeof event.id === 'string' && event.id.startsWith(region + '-') && WORK[event.id];
    if (!work?.options.some(([value]) => value === event.value)) return fail('That tool cannot be used here.');
    const plan = next.plans[region] ||= {};
    if (region === 'metro' && plan[event.id] !== event.value) {
      next.metroCrewOrder = metroCrewOrder(next).filter(id => id !== event.id);
      if (event.value !== 'none') next.metroCrewOrder.push(event.id);
    }
    if (event.value === 'none') delete plan[event.id];
    else plan[event.id] = event.value;
    if (projectLimits[region] && Object.keys(plan).length > projectLimits[region]) return fail('You have used all your supplies. Open a marked work spot to remove or replace something before adding more.');
  } else if (type === 'roof-plan') {
    if (!next.agreements.urban || next.results.urban) return fail('The roof work is already closed.');
    const {layers,depth,outlet} = event.plan || {};
    if (!Array.isArray(layers) || layers.length > 4 || new Set(layers).size !== layers.length ||
        layers.some(layer => !['membrane','mat','soil','plants'].includes(layer)) ||
        !Number.isInteger(depth) || depth < 6 || depth > 24 ||
        ![null,'garden','curb','crossing'].includes(outlet)) return fail('The roof plan includes an unavailable part.');
    next.plans.urban = {layers,depth,outlet};
  } else if (type === 'test') {
    if (!project || !next.agreements[region] || next.results[region]) return fail('Choose a plan first. You can only run the test once.');
    const plan = next.plans[region] || {};
    if (region === 'urban' ? !plan.layers?.length : !Object.keys(plan).length) return fail('Do at least one job before running the test.');
    const balance = region === 'urban' ? evaluateRoof(plan,next.agreements.urban) : evaluateField(region,plan,next.agreements[region],metroCrewOrder(next));
    const effect = AGREEMENT_EFFECTS[region][next.agreements[region]];
    result = next.results[region] = resultFrom({
      ...balance,
      agreementEffect:effect.metrics.map(value=>Math.sign(value)*Math.round(Math.abs(value)*balance.quality)),
    });
  } else if (type === 'side') {
    if (!project?.side || !next.results[region] || next.sides[region]) return fail('Finish the main test before doing this extra job.');
    next.sides[region] = true;
  } else if (type === 'finale-plan') {
    const crews = event.crews;
    if (!REGION_IDS.every(id => next.results[id]) || !Array.isArray(crews) || crews.length > 3 ||
        new Set(crews).size !== crews.length || crews.some(id => !REGION_IDS.includes(id))) return fail('Assign up to three crews after the six regional tests.');
    next.plans.finale = {crews};
  } else if (type === 'finish') {
    if (!REGION_IDS.every(id => next.results[id])) return fail('Each of the six regions needs a recorded test.');
    if (!next.plans.finale?.crews.length) return fail('Send at least one crew before the storm.');
    result = next.finale = resultFrom(evaluateFinale(next.plans.finale,next.results));
  } else {
    return fail('That action is unavailable.');
  }
  return {ok:true,progress:next,result};
}
