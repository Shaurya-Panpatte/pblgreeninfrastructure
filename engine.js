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
  'forest-6':sapling('Cart lane','Plant here only if you chose the tunnel and cart lane plan. A tree blocks Ada’s cart.'),
  'forest-7':sapling('Willow route','The willow gives deer shelter. Plant here instead of the far gap above the road if you chose the willow route.'),
  'river-1':placement('Muddy Water Gate','Send the muddy rain through the reeds or split it between two paths.', [['reeds','Send to the reeds'],['main','Send to the main river'],['split','Split the flow']]),
  'river-2':placement('Clean Spring Gate','The ferry needs this clean water.', [['landing','Send to the ferry'],['basin','Send to the reeds'],['closed','Close the gate']]),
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

function evaluateField(region, plan, choice) {
  const is = (index, value) => plan[region + '-' + index] === value;
  const contains = (index) => Boolean(plan[region + '-' + index]);
  if (region === 'forest') {
    const cartBlocked = is(6,'native');
    const direct = is(1,'native') && is(2,'native') && is(4,'native') && cartBlocked;
    const willow = is(7,'native') && is(2,'native') && is(4,'native') && is(5,'native');
    const oldRoute = is(1,'native') && is(2,'native') && is(4,'native') && is(5,'native');
    if (direct || willow || oldRoute) {
      const keptPlan = choice === 'brook' ? direct : willow;
      return {quality:keptPlan ? 1 : .82, deerCrossed:true, cartBlocked,
        detail:'The deer crossed safely through the tunnel. '+(cartBlocked ? 'Trees block Ada’s cart lane. She must take a longer route.' : 'Ada can still use her cart lane.')+(keptPlan ? '' : ' You did not follow the plan you chose.')};
    }
    const nearTunnel = is(2,'native') || is(4,'native');
    return {quality:nearTunnel ? .57 : .22,deerCrossed:false,cartBlocked,
      detail:(nearTunnel ? 'The deer reached the tunnel but turned back at an open gap.' : 'The deer stopped before the tunnel. Add trees on both sides.')+(cartBlocked ? ' Ada’s cart lane is blocked.' : ' Ada can still use her cart lane.')};
  }
  if (region === 'river') {
    const reed = is(1,'reeds') || is(1,'split');
    const spring = is(2,'landing');
    const spill = is(3,'spillway');
    if (reed && spring && spill) {
      const keptPromise = is(1, choice === 'spillway' ? 'split' : 'reeds');
      return keptPromise
        ? {quality:1,detail:'Muddy rain slowed in the reeds. Clean water reached the ferry, and extra rain flowed out the high channel.'}
        : {quality:.82,detail:'The ferry got clean water, but the Muddy Water Gate used a route you had not agreed to.'};
    }
    if ([reed,spring,spill].filter(Boolean).length >= 2) return {quality:.59,detail:!spring ? 'The reeds slowed the rain, but the ferry lost its clean spring water.' : !reed ? 'Clean water reached the ferry. Most of the muddy rain went past the reeds.' : 'The reeds caught mud, but extra rain spilled over the bank.'};
    return {quality:.22,detail:'Muddy rain took the wrong path. Check all three gates.'};
  }
  if (region === 'dry') {
    const matches = [is(1,'elbow'),is(2,'straight'),is(3,'tee'),is(4,'elbow'),is(5,'straight')];
    const count = matches.filter(Boolean).length;
    if (count === 5) return {quality:1,detail:choice === 'nursery' ? 'The plant tank filled first, then the homes got water. Extra rain reached the gravel.' : 'The home tank filled first, then the plant tank. Extra rain reached the gravel.'};
    if (count >= 3) return {quality:.6,detail:!matches[4] ? 'Some rain reached the tanks. Extra water missed the gravel drain.' : 'One pipe did not fit. Some rain still reached a tank.'};
    return {quality:.2,detail:'Rain leaked where pipes did not fit. The tanks got little water.'};
  }
  if (region === 'coast') {
    const movedLanding = choice === 'dunes';
    const mud = (movedLanding ? [1,2,3,7] : [1,2,3]).filter(n => is(n,'mangrove')).length;
    const dune = [4,5,6].filter(n => is(n,'grass')).length;
    const blocked = !movedLanding && contains(7);
    if (mud >= 2 && dune >= 2 && !blocked) return {quality:1,detail:movedLanding ? 'The ferry used the east route. The new plants held the old bank in place.' : 'Mangroves held the mud and beach grass held the sand. The ferry had a clear path.'};
    if (mud + dune >= 2) return {quality:.58,detail:blocked ? 'Some plants held the shore. Plants in the boat lane got in the ferry’s way.' : 'Some plants held. Waves washed sand away where plants were missing.'};
    return {quality:.21,detail:'Waves washed the shore away. Use mangroves in wet mud and beach grass in dry sand.'};
  }
  const shade = is(1,'trees') || is(5,'trees');
  const source = is(2,'roof') || is(3,'paving') || is(6,'paving');
  const sink = is(4,'garden') || is(6,'garden');
  if (shade && source && sink) {
    const firstJob = Object.values(plan)[0];
    const keptPromise = choice === 'shade' ? firstJob === 'trees' : firstJob !== 'trees';
    return keptPromise
      ? {quality:1,detail:'Trees cooled the school walk. The other two jobs kept the shop steps dry.'}
      : {quality:.86,detail:'The block cooled and the garden caught rain. The job you promised first had to wait.'};
  }
  if ([shade,source,sink].filter(Boolean).length >= 2) return {quality:.58,detail:!shade ? 'The shops stayed drier. The school walk still needs shade.' : 'Children found shade. Rain still reached some shops.'};
  return {quality:.23,detail:'The new work helped in one spot. The heat and rain still reached other places.'};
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
    if (event.id === 'forest-6' && next.agreements.forest === 'orchard' && event.value !== 'none') return fail('The willow plan keeps Ada’s cart lane open.');
    const plan = next.plans[region] ||= {};
    if (event.value === 'none') delete plan[event.id];
    else plan[event.id] = event.value;
    if (projectLimits[region] && Object.keys(plan).length > projectLimits[region]) return fail('You have used all your supplies. Remove one item before placing another.');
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
    const balance = region === 'urban' ? evaluateRoof(plan,next.agreements.urban) : evaluateField(region,plan,next.agreements[region]);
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
