import { drawCharacter, drawSprite } from './sprites.js';
import { PEOPLE } from './content.js';
import { WORK, DRY_PIECES, dryFlow, forestRoute, metroCrewOrder } from './engine.js';

export const MAP_SCALE = 1.5;
const SOURCE_WIDTH = 1440;
const SOURCE_HEIGHT = 976;
export const WORLD_WIDTH = SOURCE_WIDTH * MAP_SCALE;
export const WORLD_HEIGHT = SOURCE_HEIGHT * MAP_SCALE;
export const fromOriginalMap = ({x,y}) => ({x:x*MAP_SCALE,y:y*MAP_SCALE});
export const SPAWN = fromOriginalMap({x:351,y:512});

const districtCenters = [
  { id: 'urban', name: 'Urban City', x: 330, y: 480, color: '#e9a977', stop: { x: 345, y: 477 } },
  { id: 'forest', name: 'Forest Frontier', x: 600, y: 268, color: '#b1d087', stop: { x: 602, y: 325 } },
  { id: 'river', name: 'Riverlands', x: 869, y: 475, color: '#7bc9bd', stop: { x: 866, y: 521 } },
  { id: 'dry', name: 'Drylands', x: 1105, y: 345, color: '#e7bb77', stop: { x: 1092, y: 399 } },
  { id: 'coast', name: 'Coastal Cove', x: 1155, y: 711, color: '#91d5d5', stop: { x: 1150, y: 637 } },
  { id: 'metro', name: 'Eco Metropolis', x: 467, y: 735, color: '#d1b5d9', stop: { x: 456, y: 704 } },
];

export const REGIONS = districtCenters.map(region=>({
  ...region,...fromOriginalMap(region),stop:fromOriginalMap(region.stop),
}));

export function districtAt(position) {
  const {x,y} = position;
  const nearest = REGIONS.reduce((a,b)=>Math.hypot(x-a.x,y-a.y)<Math.hypot(x-b.x,y-b.y)?a:b);
  const eastGreenbelt = x>1000*MAP_SCALE && y>460*MAP_SCALE && y<630*MAP_SCALE;
  if (eastGreenbelt) return {id:'greenbelt',name:'Greenbelt · Olive Ridge'};
  if (Math.hypot(x-nearest.x,y-nearest.y)<117*MAP_SCALE) return nearest;
  if (y<375*MAP_SCALE) return {id:'uplands',name:'North Uplands'};
  if (x>740*MAP_SCALE && y>530*MAP_SCALE) return {id:'estuary',name:'Estuary Trail'};
  return {id:'commons',name:'Greenhaven Commons'};
}

const outline = [
  [136, 149], [248, 106], [343, 111], [402, 131], [488, 99], [549, 67], [648, 77],
  [715, 99], [806, 108], [878, 133], [1004, 102], [1116, 123], [1210, 175],
  [1263, 237], [1312, 325], [1297, 405], [1303, 454], [1359, 529], [1350, 619],
  [1301, 708], [1219, 821], [1123, 876], [1046, 905], [924, 912], [844, 895],
  [757, 889], [672, 920], [533, 891], [411, 883], [311, 866], [222, 816], [145, 752],
  [116, 657], [135, 547], [106, 449], [127, 351], [108, 275],
];

const coastOutline = [...outline, outline[0]];

const roads = [
  { width: 16, points: [[205, 480], [329, 480], [522, 480], [595, 501], [729, 503], [831, 503], [873, 524], [958, 590], [1035, 610], [1168, 644], [1224, 654]] },
  { width: 14, points: [[331, 410], [331, 482], [348, 527], [348, 612], [436, 704], [538, 704], [658, 681], [789, 688], [820, 703], [922, 712], [1027, 762], [1092, 770], [1153, 717], [1168, 644]] },
  { width: 14, points: [[331, 410], [385, 389], [449, 359], [527, 325], [611, 325], [707, 325], [807, 325], [868, 348], [946, 348], [1011, 399], [1092, 399], [1236, 399]] },
  { width: 13, points: [[1011, 399], [992, 505], [958, 590]] },
];

const streets = [
  { width: 10, points: [[224, 479], [224, 565], [226, 610], [348, 612], [509, 612], [528, 586], [526, 479]] },
  { width: 10, points: [[268, 411], [268, 540], [270, 592], [349, 591]] },
  { width: 10, points: [[224, 516], [348, 517], [454, 517], [525, 518]] },
  { width: 10, points: [[406, 478], [407, 516], [406, 580], [404, 611]] },
  { width: 10, points: [[433, 706], [433, 808], [539, 808], [539, 704]] },
  { width: 10, points: [[403, 759], [482, 759], [541, 759], [594, 759], [596, 705]] },
  { width: 10, points: [[1093, 399], [1093, 326], [1150, 319], [1232, 331], [1235, 399]] },
  { width: 9, points: [[1163, 321], [1163, 400], [1160, 450], [1104, 458], [1040, 434]] },
];

const trails = [
  { width: 6, points: [[428, 359], [410, 309], [430, 254], [485, 215], [555, 226], [596, 264], [604, 313], [604, 368], [552, 406], [488, 418], [435, 447]] },
  { width: 5, points: [[482, 215], [506, 176], [574, 160], [634, 182], [660, 225], [636, 258], [596, 264]] },
  { width: 6, points: [[599, 230], [645, 217], [694, 253], [684, 297], [714, 341], [693, 391], [638, 416], [580, 417], [552, 406]] },
  { width: 6, points: [[611, 503], [598, 451], [638, 416], [682, 445], [689, 498], [677, 570], [616, 610], [599, 655], [658, 681]] },
  { width: 7, points: [[873, 524], [859, 480], [868, 427], [901, 389], [948, 348]] },
  { width: 6, points: [[877, 524], [899, 562], [882, 606], [900, 659], [922, 711]] },
  { width: 5, points: [[1005, 435], [1039, 461], [1096, 473], [1160, 451], [1213, 469], [1241, 508], [1206, 556], [1157, 592], [1159, 642]] },
  { width: 6, points: [[1168, 644], [1116, 666], [1099, 708], [1153, 717], [1178, 746], [1217, 748], [1267, 685], [1224, 654]] },
  { width: 5, points: [[1092, 770], [1057, 816], [1081, 847], [1124, 821], [1178, 747]] },
];

const river = [
  [721, 112, 6], [714, 155, 10], [744, 197, 10], [733, 231, 13],
  [752, 264, 15], [751, 323, 19], [774, 370, 19], [769, 416, 23],
  [776, 463, 24], [779, 507, 25], [775, 552, 27], [786, 603, 30],
  [795, 649, 33], [822, 688, 37], [854, 733, 41], [875, 770, 48],
  [915, 794, 54], [940, 839, 58], [965, 898, 70], [971, 946, 75],
];

const brook = [
  [1065, 302, 3], [1022, 342, 5], [983, 355, 5], [943, 384, 6],
  [928, 432, 5], [911, 450, 7], [924, 474, 7], [902, 517, 9],
  [908, 547, 10], [879, 573, 10], [844, 569, 11], [784, 548, 13],
];

const authoredObjects = [
  {id:'iona',kind:'npc',x:535,y:240,region:'forest',palette:'ranger',routine:[[535,240],[538,245]]},
  {id:'remy',kind:'npc',x:910,y:413,region:'river',palette:'student',routine:[[910,413],[907,418]]},
  {id:'vale',kind:'npc',x:1069,y:421,region:'dry',palette:'elder',routine:[[1069,421],[1074,417]]},
  {id:'bea',kind:'npc',x:1171,y:703,region:'coast',palette:'fisher',routine:[[1171,703],[1174,710]]},
  {id:'orin',kind:'npc',x:581,y:761,region:'metro',palette:'merchant',routine:[[581,761],[577,766]]},
  { id: 'mayor', kind: 'npc', label: 'Mayor Green', x: 380, y: 515, region: 'urban', palette: 'mayor', routine: [[380, 515], [382, 523]] },
  { id: 'flora', kind: 'npc', label: 'Dr. Flora', x: 410, y: 542, region: 'urban', palette: 'flora', routine: [[410, 542], [416, 541]], guide: 'site-urban' },
  { id: 'nia', kind: 'npc', label: 'Nia', x: 308, y: 494, region: 'urban', palette: 'nia', routine: [[308, 494], [315, 494], [315, 508]] },
  { id: 'teo', kind: 'npc', label: 'Teo', x: 469, y: 501, region: 'urban', palette: 'teo', routine: [[469, 501], [469, 511], [482, 512]] },
  { id: 'site-urban', kind: 'site', label: 'Roof Workshop', x: 452, y: 469, region: 'urban', sprite: 'terminal' },
  { id: 'side-urban', kind: 'side', label: 'Curb planters', x: 378, y: 551, region: 'urban', sprite: 'flower' },
  { id: 'woody', kind: 'npc', label: 'Woody', x: 599, y: 294, region: 'forest', palette: 'woody', routine: [[599, 294], [592, 287]] },
  { id: 'farmer', kind: 'npc', label: 'Faye', x: 661, y: 355, region: 'forest', palette: 'farmer', routine: [[661, 355], [678, 353], [686, 347]] },
  { id: 'site-forest', kind: 'site', label: 'Deer Test Station', x: 622, y: 296, region: 'forest', sprite: 'sign' },
  { id: 'side-forest', kind: 'side', label: 'Feeding grove', x: 519, y: 252, region: 'forest', sprite: 'sapling' },
  { id: 'river', kind: 'npc', label: 'River', x: 857, y: 478, region: 'river', palette: 'river', routine: [[857, 478], [865, 484]] },
  { id: 'boater', kind: 'npc', label: 'Milo', x: 855, y: 549, region: 'river', palette: 'boater', routine: [[855, 549], [860, 551]] },
  { id: 'site-river', kind: 'site', label: 'River Test Station', x: 877, y: 460, region: 'river', sprite: 'terminal' },
  { id: 'side-river', kind: 'side', label: 'Nursery pool', x: 865, y: 403, region: 'river', sprite: 'reed' },
  { id: 'terra', kind: 'npc', label: 'Terra', x: 1098, y: 359, region: 'dry', palette: 'terra', routine: [[1098, 359], [1103, 369]] },
  { id: 'nurser', kind: 'npc', label: 'Sera', x: 1178, y: 366, region: 'dry', palette: 'nurser', routine: [[1178, 366], [1170, 375]] },
  { id: 'site-dry', kind: 'site', label: 'Tank Test Station', x: 1127, y: 372, region: 'dry', sprite: 'terminal' },
  { id: 'side-dry', kind: 'side', label: 'Nursery mulch', x: 1200, y: 429, region: 'dry', sprite: 'crate' },
  { id: 'coral', kind: 'npc', label: 'Mira', x: 1105, y: 760, region: 'coast', palette: 'coral', routine: [[1105, 760], [1112, 756]] },
  { id: 'captain', kind: 'npc', label: 'Captain Coral', x: 1136, y: 686, region: 'coast', palette: 'captain', routine: [[1136, 686], [1143, 681]] },
  { id: 'site-coast', kind: 'site', label: 'Shore Test Station', x: 1126, y: 701, region: 'coast', sprite: 'sign' },
  { id: 'side-coast', kind: 'side', label: 'Drift litter', x: 1153, y: 806, region: 'coast', sprite: 'trash' },
  { id: 'mayor-metro', kind: 'npc', person: 'mayor', label: 'Mayor Green', x: 507, y: 761, region: 'metro', palette: 'mayor', routine: [[507, 761], [513, 765]] },
  { id: 'student', kind: 'npc', label: 'Lina', x: 467, y: 743, region: 'metro', palette: 'student', routine: [[467, 743], [475, 748], [484, 740]] },
  { id: 'site-metro', kind: 'site', label: 'Eco Metropolis Test Station', x: 516, y: 745, region: 'metro', sprite: 'terminal' },
  { id: 'side-metro', kind: 'side', label: 'School bike racks', x: 555, y: 778, region: 'metro', sprite: 'fence' },
  { id: 'site-finale', kind: 'site', label: 'Storm Response Station', x: 499, y: 806, region: 'finale', sprite: 'terminal' },
];

function addWork(region, placements) {
  for (const [index, [x, y, label, variant, score]] of placements.entries()) {
    const id = `${region}-${index + 1}`;
    authoredObjects.push({ id, kind: 'work', x, y, region, label: WORK[id]?.label || label, variant, score });
  }
}

addWork('forest', [
  [598, 263, 'Brush at the north approach', 'brush', 2], [611, 281, 'Soft soil by the hoofprints', 'track', 2],
  [606, 303, 'Tunnel mouth clearing', 'stone', 0], [611, 349, 'Sheltered south approach', 'brush', 2],
  [602, 369, 'Old deer trail', 'track', 2], [581, 361, 'Farm lane', 'farm', 0],
  [637, 270, 'Old cedar shade', 'brush', 2],
]);

addWork('river', [
  [874, 434, 'Inlet sluice', 'inlet', 2], [894, 466, 'Spring gate', 'spring', 2],
  [880, 501, 'Spring and overflow fork', 'overflow', 2],
]);

addWork('dry', [
  [1125, 345, 'Roof downspout', 'source', 2], [1143, 345, 'High junction', 'joint', 2],
  [1150, 354, 'Tank junction', 'tank', 2], [1172, 372, 'Plant Tank corner', 'nursery', 2],
  [1189, 419, 'Overflow bed', 'overflow', 2],
]);

addWork('coast', [
  [1095, 676, 'Sheltered mud', 'mud', 2], [1086, 691, 'High tide line', 'mud', 2],
  [1059, 741, 'Wave-cut bank', 'mud', 2], [1091, 751, 'Dry dune', 'dune', 2],
  [1127, 769, 'Dune ridge', 'dune', 2], [1149, 778, 'Covered backshore', 'dune', 2],
  [1072, 783, 'Open boat lane', 'lane', 0],
]);

addWork('metro', [
  [469, 775, 'School walk', 'walk', 2], [517, 719, 'Flat civic roof', 'roof', 2],
  [566, 714, 'Parking courtyard', 'paving', 2], [559, 745, 'Low shop corner', 'garden', 2],
  [447, 729, 'Library sidewalk', 'high', 1], [514, 779, 'Market square', 'lot', 1],
]);

const landmarksToInspect = [
  ['bakery','Teo’s Bakery','urban','metro',469,456,2,'The pipe carries rain off the roof and toward Nia’s School Crossing. Soil and plants could hold some of that rain on the roof.'],
  ['school-crossing','Nia’s School Crossing','urban',null,440,481,0,'Children use this crossing on their way home. Rain from Teo’s Bakery covers it.'],
  ['curb-channel','Curb Channel','urban',null,476,492,0,'This channel carries rain to plants by the street. Teo can still deliver flour at the front door.'],
  ['courtyard','Courtyard Garden','urban','planter',484,537,1,'This garden holds more rain. If the roof drains here, Teo unloads flour in the back alley.'],
  ['orchard-gate','Ada’s Orchard Gate','forest','fence',687,358,1,'Ada takes her apples to market using Ada’s Cart Lane. It passes below the Deer Tunnel.'],
  ['brook-watch','Woods Watch','forest','sign',552,252,1,'Iona watches for tracks along the edge of these woods. Deer turn back when there is no cover near the Deer Tunnel.'],
  ['deer-start','Deer Start','forest','sign',590,246,1,'Deer leave the woods here. Follow the arrows to the Deer Tunnel.'],
  ['deer-tunnel','Deer Tunnel','forest',null,606,301,0,'The deer enter here, walk under the road, and come out at Tunnel Exit.'],
  ['deer-exit','Woods Below the Road','forest','sign',623,385,1,'Deer reach these woods after leaving the Deer Tunnel. The cart-lane and willow plans provide different ways to get here.'],
  ['muddy-hill','Muddy Water from the Hill','river',null,887,426,0,'Heavy rain washes mud down the hill to the Muddy Water Gate.'],
  ['reed-basin','Reed Basin','river',null,861,453,0,'Reeds slow muddy water so the mud can settle. Young fish can hide in the cleaner water.'],
  ['clean-spring','Clean Spring','river',null,918,447,0,'The Clean Spring Gate can send this water down to Jules’s Ferry Steps.'],
  ['high-channel','High Channel','river',null,920,505,0,'Extra water can leave through this channel without spilling over the Low Bank.'],
  ['low-bank','Low Bank','river',null,853,516,0,'Water can spill over this low edge when the Extra Water Gate is set this way.'],
  ['ferry-steps','Jules’s Ferry Steps','river','sign',853,549,1,'This is the Riverlands school ferry dock. Heavy rain can cover the bottom step.'],
  ['fry-nursery','Young Fish Pool','river','reed',892,416,0,'Young fish hide in this quiet pool. Remy checks on them each day.'],
  ['roof-pipe','Roof Pipe','dry',null,1125,338,0,'Rain enters the pipe here. It can reach both tanks when the fittings join all the way down.'],
  ['home-tank','Home Tank','dry',null,1132,395,0,'This tank stores rainwater for the homes.'],
  ['plant-tank','Plant Tank','dry',null,1172,387,0,'Sam uses this water for young trees at the nursery.'],
  ['gravel-drain','Gravel Drain','dry',null,1198,423,0,'Extra rain soaks into the gravel here after it passes the tanks.'],
  ['community-well','Community Well','dry','well',1067,430,0,'People fetch water here when the Home Tank is empty.'],
  ['plant-nursery','Sam’s Nursery','dry','greenhouse',1199,355,1,'The Plant Tank supplies water for the young trees.'],
  ['main-dock','Main Dock','coast',null,1096,761,0,'This Coastal Cove passenger dock is closest to the fish market and Bea’s Harbor Fish Stall.'],
  ['east-dock','East Dock','coast',null,1231,790,0,'The ferry can move here. Passengers have a longer walk to the fish market.'],
  ['harbor-stall','Harbor Fish Stall','coast','cabin',1186,686,2,'Ferry passengers walk past Bea’s stall on the way from Main Dock to the fish market.'],
  ['dune-watch','Mira’s Dunes','coast','sign',1111,786,2,'Look for dark wet mud by the water and light dry sand higher up. Mangrove roots hold mud. Beach grass roots hold sand.'],
  ['low-market','Orin’s Market Steps','metro','metro',594,746,1,'The dark line shows how high the rain reached. Follow the blue arrows uphill to the Car Park.'],
  ['school-walk','School','metro',null,456,742,0,'Yellow arrows follow the School Walk. Leena and her classmates use it to get home.'],
  ['olive-ridge','Olive Ridge Rest Stop','dry','sign',1091,547,2,'Follow the road down from Drylands toward the coast.'],
].map(([id,label,region,sprite,x,y,variant,description])=>({id,label,region,sprite,x,y,variant,description,kind:'landmark'}));
authoredObjects.push(...landmarksToInspect);

export const OBJECTS = authoredObjects.map(object=>({
  ...object,...fromOriginalMap(object),
  routine:object.routine?.map(([x,y])=>[x*MAP_SCALE,y*MAP_SCALE]),
}));

for (const object of OBJECTS) {
  const person = PEOPLE[object.person || object.id];
  if (person) object.label = person.name;
}

const TILE = 8;
const COLUMNS = WORLD_WIDTH / TILE;
const ROWS = WORLD_HEIGHT / TILE;

const OCEAN = 0;
const SHOAL = 1;
const SAND = 2;
const MEADOW = 3;
const FOREST = 4;
const HILL = 5;
const CLAY = 6;
const RIVER = 7;
const TRAIL = 8;
const ROAD = 9;
const STREET = 10;
const PLAZA = 11;
const MUD = 12;
const RIDGE = 13;
const DECK = 14;
const YARD = 15;

const deepWater = new Set([OCEAN, SHOAL, RIVER]);
const hardGround = new Set([ROAD, STREET, PLAZA, DECK]);
const walkTypes = ['water', 'water', 'sand', 'grass', 'grass', 'grass', 'sand', 'water', 'trail', 'pavement', 'pavement', 'pavement', 'sand', 'stone', 'pavement', 'grass'];
const palettes = [
  ['#214953', '#24535c', '#2a5d65', '#1e424d'],
  ['#396d71', '#407a7b', '#478786', '#356269'],
  ['#ae9663', '#bca36c', '#ceb77d', '#9d875b'],
  ['#617b50', '#6a8858', '#789456', '#526c48'],
  ['#385943', '#476b4c', '#527649', '#2f4d3b'],
  ['#63735a', '#718063', '#839174', '#56634d'],
  ['#9c7855', '#ad875f', '#bb976b', '#8b684e'],
  ['#34676b', '#3f7775', '#4e8b83', '#2c5a61'],
  ['#a78b60', '#b49869', '#c2a477', '#937955'],
  ['#6d6365', '#746a6a', '#8c7c76', '#575256'],
  ['#776c6b', '#837775', '#a29382', '#645a5e'],
  ['#b7a885', '#c8b897', '#d5c6a0', '#a5957c'],
  ['#686448', '#76744e', '#89925e', '#57553e'],
  ['#58635d', '#6b776a', '#7a8275', '#47574b'],
  ['#77676a', '#88786e', '#a79783', '#65595e'],
  ['#758753', '#82975e', '#a3a865', '#646f4b'],
];

const atlasColors = [
  '#28515c', '#356d75', '#bda174', '#819365',
  '#4b7258', '#8d9673', '#ab835f', '#4c8491',
  '#ad9272', '#c1ac8f', '#b8a18a', '#a6997d',
  '#898065', '#6c7b64', '#c4b08e', '#909d6e',
];

function noise(x, y, seed = 0) {
  const bits = Math.imul((x | 0) + seed * 913, 1597334677) ^ Math.imul((y | 0) + seed * 413, 3812015801);
  return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296;
}

function inPolygon(x, y, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function segmentPosition(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
}

function pathInfo(x, y, points) {
  let best = { distance: Infinity, width: 0 };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const t = segmentPosition(x, y, a, b);
    const distance = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y);
    if (distance < best.distance) best = { distance, width: (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t };
  }
  return best;
}

function along(x, y, paths) {
  return paths.some(path => pathInfo(x, y, path.points).distance < path.width);
}

function insideEllipse(x, y, cx, cy, rx, ry) {
  return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
}

const urbanBlocks = [
  [180, 409, 336, 582], [325, 416, 494, 590], [368, 440, 535, 529], [227, 527, 491, 608],
];

const metroBlocks = [
  [373, 716, 536, 837], [440, 682, 574, 752], [511, 715, 609, 829],
];

const ridgeBlocks = [
  [434, 170, 65, 39], [562, 114, 65, 27], [622, 148, 45, 18],
  [690, 192, 22, 38], [834, 226, 59, 48], [934, 238, 28, 29],
  [293, 299, 48, 50], [284, 720, 38, 96], [694, 756, 36, 52],
];

function inBlocks(x, y, blocks) {
  return blocks.some(([left, top, right, bottom]) => x >= left && y >= top && x < right && y < bottom);
}

function chooseTile(x, y) {
  const riverDistance = pathInfo(x, y, river);
  const coastDistance = pathInfo(x, y, coastOutline).distance;
  const harbor = insideEllipse(x, y, 1028, 787, 75, 50) || insideEllipse(x, y, 1084, 822, 76, 53);
  if (!inPolygon(x, y, outline)) return coastDistance < 16 + noise(x, y) * 7 ? SHOAL : OCEAN;

  if (along(x, y, roads)) {
    const forestTunnel = x >= 573 && x < 646 && Math.abs(y - 325) < 15;
    const bridge = riverDistance.distance < riverDistance.width + 12 || pathInfo(x, y, brook).distance < 10;
    return forestTunnel || bridge ? DECK : ROAD;
  }
  if (along(x, y, streets)) return STREET;
  if (riverDistance.distance < riverDistance.width - 2 || harbor) return RIVER;
  const minor = pathInfo(x, y, brook);
  if (minor.distance < minor.width && x < 1045) return RIVER;
  if (insideEllipse(x, y, 489, 575, 23, 19)) return RIVER;
  if (insideEllipse(x, y, 490, 573, 32, 24)) return MUD;
  if (along(x, y, trails)) return TRAIL;

  if (inBlocks(x, y, urbanBlocks) || inBlocks(x, y, metroBlocks)) {
    const parks = insideEllipse(x, y, 394, 562, 26, 28) || insideEllipse(x, y, 458, 580, 39, 29)
      || insideEllipse(x, y, 481, 778, 34, 24) || insideEllipse(x, y, 567, 781, 32, 14);
    return parks ? YARD : PLAZA;
  }

  if (ridgeBlocks.some(([cx, cy, rx, ry]) => insideEllipse(x, y, cx, cy, rx, ry))) return RIDGE;
  if (x > 1025 && y > 600) {
    const tideLine = harbor || insideEllipse(x, y, 1060, 784, 105, 108);
    return tideLine || coastDistance < 21 ? SAND : YARD;
  }
  if (coastDistance < 11) return SAND;
  if (riverDistance.distance < riverDistance.width + 20 || minor.distance < minor.width + 17) return MUD;
  const plateau = ((x-1142)/166)**2 + ((y-364)/125)**2;
  if (plateau < .9 + noise(x/29,y/24,11)*.17 && coastDistance>45) return CLAY;
  if (x>1009 && y>435 && y<602 && (insideEllipse(x,y,1110,512,135,87) || insideEllipse(x,y,1220,553,75,70))) {
    return insideEllipse(x,y,1170,528,71,23) ? HILL : YARD;
  }
  if ((x > 380 && x < 720 && y < 462) || insideEllipse(x, y, 646, 679, 101, 113)) return FOREST;
  if (y < 274 || insideEllipse(x, y, 263, 366, 90, 73)) return HILL;
  return MEADOW;
}

const terrain = new Uint8Array(COLUMNS * ROWS);

function indexFor(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);
  return col < 0 || col >= COLUMNS || row < 0 || row >= ROWS ? -1 : row * COLUMNS + col;
}

function tileAt(x, y) {
  return terrain[indexFor(x, y)] ?? OCEAN;
}

for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLUMNS; col++) terrain[row * COLUMNS + col] = chooseTile((col * TILE + 4)/MAP_SCALE, (row * TILE + 4)/MAP_SCALE);
}

export function terrainAt(x, y) {
  return walkTypes[tileAt(x, y)];
}

const authoredScenery = [
  ['townhouse', 205, 455, { variant: 0 }, 25, 9], ['planter', 243, 450, { variant: 1 }, 7, 3],
  ['townhouse', 278, 454, { variant: 2 }, 24, 8], ['townhouse', 374, 451, { variant: 1 }, 25, 10],
  ['oak', 403, 442, { variant: 0 }, 6, 5], ['metro', 469, 456, { variant: 2 }, 24, 10],
  ['townhouse', 196, 561, { variant: 2 }, 24, 9], ['townhouse', 252, 567, { variant: 0 }, 25, 9],
  ['planter', 286, 562, { variant: 0 }, 7, 3], ['cabin', 322, 573, { variant: 1 }, 17, 8],
  ['bench', 374, 575, {}, 7, 3], ['bench', 394, 574, {}, 7, 3], ['well', 454, 555, {}, 8, 4],
  ['crate', 480, 514, {}, 6, 4], ['crate', 488, 517, {}, 6, 4], ['sign', 335, 527, {}, 4, 2],
  ['flower', 358, 546, { variant: 1 }], ['flower', 365, 547, { variant: 2 }],
  ['flower', 372, 552, { variant: 0 }], ['flower', 386, 557, { variant: 1 }],
  ['reed', 474, 589, { variant: 1 }], ['reed', 507, 562, { variant: 1 }],
  ['oak', 432, 579, { variant: 1 }, 5, 4], ['oak', 427, 590, { variant: 0 }, 5, 4],
  ['oak', 337, 574, { variant: 0 }, 5, 4], ['oak', 203, 597, { variant: 0 }, 5, 4],
  ['oak', 303, 611, { variant: 2 }, 5, 4], ['oak', 365, 625, { variant: 1 }, 5, 4],
  ['pine', 512, 440, { variant: 0 }, 6, 7], ['pine', 530, 451, { variant: 0 }, 6, 7],
  ['cabin', 504, 264, { variant: 1 }, 17, 8], ['sign', 560, 324, { variant: 0 }],
  ['pine', 567, 292, { variant: 1 }, 6, 5], ['pine', 576, 301, { variant: 2 }, 6, 5],
  ['pine', 565, 374, { variant: 0 }, 6, 5], ['pine', 568, 389, { variant: 1 }, 6, 5],
  ['pine', 643, 404, { variant: 0 }, 6, 5], ['pine', 642, 251, { variant: 2 }, 5, 4],
  ['oak', 628, 253, { variant: 2 }, 5, 4], ['fence', 686, 358, {}], ['fence', 698, 356, {}], ['fence', 710, 355, {}],
  ['cabin', 834, 477, { variant: 1 }, 17, 8], ['cabin', 915, 415, { variant: 2 }, 14, 7],
  ['boat', 813, 552, { facing: 'down', variant: 1 }], ['boat', 828, 571, { facing: 'right', variant: 0 }],
  ['reed', 844, 470, { variant: 0 }], ['reed', 858, 456, { variant: 1 }],
  ['reed', 885, 449, { variant: 2 }], ['reed', 878, 475, { variant: 0 }],
  ['reed', 888, 524, { variant: 1 }], ['reed', 882, 541, { variant: 2 }],
  ['cabin', 1061, 380, { variant: 0 }, 18, 8], ['cabin', 1116, 334, { variant: 2 }, 17, 8],
  ['greenhouse', 1199, 355, { variant: 1 }, 18, 8], ['cabin', 1206, 384, { variant: 1 }, 16, 8],
  ['well', 1067, 430, {}, 8, 4], ['cactus', 1079, 453, {}],
  ['fence', 1207, 444, {}], ['fence', 1219, 446, {}], ['fence', 1227, 448, {}],
  ['mangrove', 1049, 693, { variant: 1 }, 5, 4], ['mangrove', 1062, 704, { variant: 0 }, 5, 4],
  ['mangrove', 1078, 727, { variant: 2 }, 5, 4],
  ['cabin', 1186, 686, { variant: 2 }, 15, 7],
  ['cabin', 1212, 708, { variant: 0 }, 19, 9], ['sign', 1121, 724, {}], ['bench', 1171, 785, {}],
  ['shell', 1086, 768, { variant: 0 }], ['shell', 1070, 732, { variant: 1 }], ['shell', 1113, 796, { variant: 2 }],
  ['metro', 394, 746, { variant: 2 }, 20, 9], ['metro', 444, 712, { variant: 1 }, 20, 9],
  ['metro', 516, 704, { variant: 0 }, 19, 10], ['oak', 583, 685, { variant: 2 }, 6, 5],
  ['metro', 594, 746, { variant: 1 }, 21, 9], ['metro', 409, 799, { variant: 0 }, 20, 9],
  ['oak', 474, 829, { variant: 2 }, 6, 5], ['metro', 510, 826, { variant: 1 }, 19, 8],
  ['metro', 573, 821, { variant: 0 }, 21, 9], ['greenhouse', 452, 801, { variant: 0 }, 15, 7],
  ['bench', 481, 790, {}, 7, 3], ['bench', 561, 808, {}, 7, 3],
];

const scenery = authoredScenery
  .filter(([,x,y])=>!landmarksToInspect.some(landmark=>landmark.x===x&&landmark.y===y))
  .map(([sprite,x,y,options,halfWidth,halfHeight])=>({
    sprite,x:x*MAP_SCALE,y:y*MAP_SCALE,options,halfWidth,halfHeight,
  }));

function populateScenery() {
  for (let y = 108*MAP_SCALE; y < 910*MAP_SCALE; y += 17) {
    for (let x = 115*MAP_SCALE; x < 1350*MAP_SCALE; x += 18) {
      const px = x + Math.floor(noise(x, y, 2) * 10 - 5);
      const py = y + Math.floor(noise(x, y, 3) * 10 - 5);
      const type = tileAt(px, py);
      const variation = noise(px, py, 5);
      const shape = noise(px, py, 6);
      let sprite = '';
      let halfWidth = 0;
      let halfHeight = 0;
      const nearTrail = hardGround.has(tileAt(px - 8, py)) || hardGround.has(tileAt(px + 8, py))
        || hardGround.has(tileAt(px, py - 8)) || hardGround.has(tileAt(px, py + 8))
        || tileAt(px - 8, py) === TRAIL || tileAt(px + 8, py) === TRAIL;
      const reserved = OBJECTS.some(object => Math.hypot(px - object.x, py - object.y) < 17)
        || authoredScenery.some(([, lx, ly, , lw]) => Math.abs(px - lx*MAP_SCALE) < (lw || 7) + 6 && Math.abs(py - ly*MAP_SCALE) < 20);
      const tunnelMouth = px >= 587*MAP_SCALE && px < 628*MAP_SCALE && py >= 333*MAP_SCALE && py < 379*MAP_SCALE;
      if (reserved || tunnelMouth) continue;

      if (type === FOREST && variation < (nearTrail ? .12 : .27)) {
        sprite = shape < .74 ? 'pine' : 'oak';
        halfWidth = 5;
        halfHeight = 4;
      } else if (type === MEADOW && variation < .05 && !nearTrail) {
        sprite = shape < .64 ? 'oak' : 'pine';
        halfWidth = 5;
        halfHeight = 4;
      } else if (type === HILL && variation < .11) {
        sprite = shape < .74 ? 'rocks' : 'pine';
        halfWidth = 5;
        halfHeight = 4;
      } else if (type === CLAY && variation < .16) {
        sprite = shape < .62 ? 'cactus' : 'rocks';
      } else if (type === MUD && variation < .23) {
        sprite = 'reed';
      } else if (type === SAND && variation < .15) {
        sprite = shape < .66 ? 'shell' : 'grass';
      } else if ([FOREST, MEADOW, YARD, HILL].includes(type) && variation > .72) {
        sprite = shape < .7 ? 'grass' : 'flower';
      }

      if (sprite) scenery.push({ sprite, x: px, y: py, options: { variant: Math.floor(shape * 6) }, halfWidth, halfHeight });
    }
  }
}

populateScenery();

// Ground-plane footprints are separate from the visible canopy and roof hit areas.
const solidBases = {
  townhouse:[30,16,2],metro:[25,15,1],cabin:[22,12,2],greenhouse:[26,15,1],
  oak:[5,5,2],pine:[5,5,2],mangrove:[7,4,2],rocks:[8,5,2],cactus:[4,4,2],
  crate:[7,5,1],well:[10,7,2],fence:[7,4,1],bench:[10,4,1],planter:[8,4,1],
  terminal:[6,5,1],sign:[3,3,1],
};
const solids = new Map();
const actorRadius = 2;
for (const feature of [...scenery,...OBJECTS]) {
  if (feature.kind==='npc' || !solidBases[feature.sprite]) continue;
  const [half,depth,south] = solidBases[feature.sprite];
  const bounds={left:feature.x-half-actorRadius,right:feature.x+half+actorRadius,
    top:feature.y-depth-actorRadius,bottom:feature.y+south+actorRadius};
  for (let row=Math.floor(bounds.top/TILE);row<=Math.floor(bounds.bottom/TILE);row++) {
    for (let col=Math.floor(bounds.left/TILE);col<=Math.floor(bounds.right/TILE);col++) {
      const index=row*COLUMNS+col;
      if (!solids.has(index)) solids.set(index,[]);
      solids.get(index).push(bounds);
    }
  }
}

for (const object of OBJECTS) {
  const index = indexFor(object.x, object.y);
  if (index >= 0 && tileAt(object.x, object.y) === RIVER) terrain[index] = MUD;
}

export function isWalkable(x, y) {
  const index = indexFor(x, y);
  if(index<0 || terrain[index]===RIDGE || deepWater.has(terrain[index])) return false;
  return !solids.get(index)?.some(b=>x>b.left && x<b.right && y>b.top && y<b.bottom);
}

function navigable(x, y, roadsOnly) {
  const tile = tileAt(x, y);
  return roadsOnly ? tile === ROAD || tile === DECK : isWalkable(x, y);
}

function nearestCell(point, roadsOnly) {
  let best = -1;
  let distance = Infinity;
  const col = Math.floor(point.x / TILE);
  const row = Math.floor(point.y / TILE);
  const range = roadsOnly ? 36 : 13;

  for (let dy = -range; dy <= range; dy++) {
    for (let dx = -range; dx <= range; dx++) {
      const square = dx * dx + dy * dy;
      if (square >= distance) continue;
      const x = (col + dx) * TILE + 4;
      const y = (row + dy) * TILE + 4;
      if (!navigable(x, y, roadsOnly)) continue;
      distance = square;
      best = indexFor(x, y);
    }
  }
  return best;
}

function position(index) {
  return { x: (index % COLUMNS) * TILE + 4, y: Math.floor(index / COLUMNS) * TILE + 4 };
}

const neighborSteps = [
  [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, -1, Math.SQRT2], [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2], [1, 1, Math.SQRT2],
];

class RouteQueue {
  items = [];

  push(value) {
    let index = this.items.push(value) - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].cost <= value.cost) break;
      this.items[index] = this.items[parent];
      index = parent;
    }
    this.items[index] = value;
  }

  pop() {
    const result = this.items[0];
    const tail = this.items.pop();
    if (this.items.length) {
      let index = 0;
      let child = 1;
      while (child < this.items.length) {
        if (this.items[child + 1]?.cost < this.items[child].cost) child++;
        if (tail.cost <= this.items[child].cost) break;
        this.items[index] = this.items[child];
        index = child;
        child = index * 2 + 1;
      }
      this.items[index] = tail;
    }
    return result;
  }
}

function direct(from, to, roadsOnly) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(length / 3));
  for (let i = 1; i <= steps; i++) {
    const x = from.x + (to.x - from.x) * i / steps;
    const y = from.y + (to.y - from.y) * i / steps;
    if (!navigable(x, y, roadsOnly)) return false;
  }
  return true;
}

function simplify(points, roadsOnly) {
  const route = [points[0]];
  let from = 0;
  while (from < points.length - 1) {
    let to = from + 1;
    while (to < points.length - 1 && direct(points[from], points[to + 1], roadsOnly)) to++;
    route.push(points[to]);
    from = to;
  }
  return route;
}

export function routePath(from, to, { roadsOnly = false } = {}) {
  const start = nearestCell(from, roadsOnly);
  const end = nearestCell(to, roadsOnly);
  if (start < 0 || end < 0) return [];

  const scores = new Float32Array(terrain.length).fill(Infinity);
  const previous = new Int32Array(terrain.length).fill(-1);
  const visited = new Uint8Array(terrain.length);
  const queue = new RouteQueue();
  const goal = position(end);
  scores[start] = 0;
  queue.push({ index: start, cost: 0 });

  while (queue.items.length) {
    const { index } = queue.pop();
    if (visited[index]) continue;
    visited[index] = 1;

    if (index === end) {
      const points = [];
      for (let cursor = end; cursor >= 0; cursor = previous[cursor]) points.unshift(position(cursor));
      if (direct(from, points[0], roadsOnly) && navigable(from.x, from.y, roadsOnly)) points.unshift({ ...from });
      if (direct(points[points.length - 1], to, roadsOnly)) points.push({ ...to });
      return simplify(points, roadsOnly);
    }

    const { x, y } = position(index);
    for (const [dx, dy, step] of neighborSteps) {
      const nx = x + dx * TILE;
      const ny = y + dy * TILE;
      if (!navigable(nx, ny, roadsOnly)) continue;
      if (dx && dy && (!navigable(nx, y, roadsOnly) || !navigable(x, ny, roadsOnly))) continue;
      const next = indexFor(nx, ny);
      const pathCost = hardGround.has(terrain[next]) || terrain[next] === TRAIL ? .9 : 1;
      const score = scores[index] + step * pathCost;
      if (score >= scores[next]) continue;
      scores[next] = score;
      previous[next] = index;
      const distance = Math.hypot(nx - goal.x, ny - goal.y) / TILE;
      queue.push({ index: next, cost: score + distance * .9 });
    }
  }
  return [];
}

const rect = (ctx, x, y, w, h, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
};

function pixelLine(ctx, x1, y1, x2, y2, thickness, color, dashed = false) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    if (dashed && i % 18 > 7) continue;
    const x = Math.round(x1 + (x2 - x1) * i / steps);
    const y = Math.round(y1 + (y2 - y1) * i / steps);
    ctx.fillRect(x, y, thickness, thickness);
  }
}

function paintTile(ctx, x, y, type) {
  const [base, light, glint, dark] = palettes[type];
  const density = noise(x, y, 10);
  if (type === OCEAN) {
    const swell = Math.floor((y + Math.sin(x / 94) * 8) / 21);
    ctx.fillStyle = swell % 4 === 0 ? '#234d57' : base;
    ctx.fillRect(x, y, TILE, TILE);
  } else {
    rect(ctx, x, y, TILE, TILE, density < .16 ? light : base);
  }

  if (hardGround.has(type)) {
    if (type === PLAZA) {
      rect(ctx, x, y, TILE, 1, '#9f927a');
      const joint = y / TILE % 2 === 0 ? 0 : 4;
      rect(ctx, x + joint, y + 1, 1, 7, '#a7987e');
      rect(ctx, x + 1 + joint, y + 1, 2, 1, '#c2b394');
      if (density > .93) rect(ctx, x + 3, y + 4, 2, 1, '#9c8c72');
    } else if (density > .71) {
      rect(ctx, x + 3, y + 2, density > .87 ? 3 : 2, 1, density > .93 ? glint : light);
      rect(ctx, x, y + 5, 2, 1, dark);
    }
    return;
  }

  if (deepWater.has(type)) {
    if (density > .67) {
      rect(ctx, x + 2, y + 1, 4, 1, light);
      rect(ctx, x + 4, y + 4, 3, 1, dark);
      if (type === SHOAL && density > .9) rect(ctx, x + 1, y + 5, 3, 1, glint);
    }
    return;
  }

  if (type === RIDGE) {
    const layer = (Math.floor(y / 6) + Math.floor(x / 11)) % 4;
    rect(ctx, x, y + layer, TILE, 2, dark);
    rect(ctx, x, y + Math.max(0, layer - 1), TILE - 2, 1, glint);
    if (density > .4) rect(ctx, x + 3, y + 5, 4, 2, light);
    return;
  }

  const a = Math.floor(noise(x, y, 11) * 6);
  const b = Math.floor(noise(x, y, 12) * 6);
  if (density > .25) {
    rect(ctx, x + a, y + b, 2, 1, light);
    if (type !== SAND && type !== TRAIL && density > .55) rect(ctx, x + a + 1, y + b - 1, 1, 2, glint);
    if (density > .64) rect(ctx, x + (a + 4) % 7, y + (b + 5) % 7, 2, 1, dark);
  }
  if (density < .13) rect(ctx, x, y + 5, 4, 1, dark);
  if (type === CLAY && density > .81) {
    rect(ctx, x + 3, y + 3, 3, 1, dark);
    rect(ctx, x + 6, y + 4, 1, 2, dark);
  }
}

function groundCanvas(width, height) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function paintBorders(ctx, x, y, type) {
  const east = tileAt(x + TILE, y);
  const south = tileAt(x, y + TILE);
  const water = deepWater.has(type);
  if (water !== deepWater.has(east) && east !== DECK && type !== DECK) {
    rect(ctx, x + 7, y, 1, TILE, water ? '#8aa389' : '#435443');
    rect(ctx, x + 6, y + 2, 1, 4, water ? '#6e8b77' : '#a4996e');
  }
  if (water !== deepWater.has(south) && south !== DECK && type !== DECK) {
    rect(ctx, x, y + 7, TILE, 1, water ? '#91a98b' : '#435545');
    rect(ctx, x + 2, y + 6, 4, 1, water ? '#6f927f' : '#a89772');
  }
  if (type === RIDGE) {
    if (east !== RIDGE) rect(ctx, x + 6, y, 2, TILE, '#60695a');
    if (south !== RIDGE) {
      rect(ctx, x, y + 3, TILE, 2, '#8a8c73');
      rect(ctx, x, y + 5, TILE, 3, '#47584a');
      rect(ctx, x + 1, y + 6, 3, 1, '#63705e');
    }
  }
  if (!hardGround.has(type) || type === DECK) return;
  if (!hardGround.has(east)) rect(ctx, x + 7, y, 1, TILE, '#c5ad89');
  if (!hardGround.has(south)) rect(ctx, x, y + 7, TILE, 1, '#a68e74');
}

function crosswalk(ctx, x, y, vertical = false) {
  for (let i = 0; i < 5; i++) {
    rect(ctx,x+(vertical?i*3:-7),y+(vertical?-7:i*3),vertical?2:23,vertical?23:2,'#c5ba9e');
  }
}

function paintCityDetails(ctx) {
  for (const road of roads) {
    for (let i = 1; i < road.points.length; i++) {
      const [x1, y1] = road.points[i - 1];
      const [x2, y2] = road.points[i];
      pixelLine(ctx, x1, y1, x2, y2, 1, '#a38c79', true);
    }
  }

  crosswalk(ctx, 323, 472, true);
  crosswalk(ctx, 398, 473, true);
  crosswalk(ctx, 434, 471, true);
  crosswalk(ctx, 341, 519);
  crosswalk(ctx, 220, 493);
  crosswalk(ctx, 449, 697, true);
  crosswalk(ctx, 530, 753);
  crosswalk(ctx, 1086, 392, true);
  crosswalk(ctx, 1154, 395, true);

  for (const [x, y] of [[245, 569], [328, 566], [389, 491], [448, 494], [473, 496], [409, 533], [467, 755], [550, 722], [575, 723]]) {
    rect(ctx, x, y, 6, 3, '#67635c');
    rect(ctx, x + 1, y, 1, 3, '#b8a98f');
    rect(ctx, x + 3, y, 1, 3, '#a69981');
  }

  for (const [x, y, length] of [[457, 490, 37], [183, 489, 28], [548, 708, 45]]) {
    rect(ctx, x, y, length, 1, '#d1bea0');
    for (let i = 0; i < length; i += 9) rect(ctx, x + i, y, 1, 7, '#c6b394');
  }

  for (const [x, y] of [[252, 491], [310, 510], [372, 496], [418, 500], [481, 530], [430, 725], [548, 745], [581, 793]]) {
    rect(ctx, x - 2, y, 5, 2, '#716653');
    rect(ctx, x, y - 13, 2, 14, '#4d5048');
    rect(ctx, x - 3, y - 14, 5, 2, '#695e50');
    rect(ctx, x - 3, y - 13, 3, 2, '#dec68f');
  }

  for (let x = 553; x < 589; x += 8) {
    rect(ctx, x, 706, 1, 12, '#d6ba8a');
    rect(ctx, x, 706, 8, 1, '#c3ad84');
  }
  rect(ctx, 547, 741, 19, 8, '#8b7d69');
  rect(ctx, 548, 741, 17, 1, '#cbb68d');
  rect(ctx, 550, 747, 14, 1, '#9d866c');
  for (let x = 441; x < 488; x += 6) rect(ctx, x, 770, 3, 1, '#d8c59a');

  for (const [x, y] of [[288, 497], [314, 542], [437, 555], [459, 579], [507, 533], [537, 781], [463, 803]]) {
    rect(ctx, x - 5, y - 4, 12, 7, '#766750');
    rect(ctx, x - 4, y - 4, 10, 5, '#8f7756');
    rect(ctx, x - 3, y - 3, 8, 3, '#616c48');
  }
}

function paintForestDetails(ctx) {
  rect(ctx, 573, 304, 74, 42, '#4b554b');
  rect(ctx, 573, 307, 74, 4, '#a09a78');
  rect(ctx, 573, 312, 74, 20, '#75696a');
  rect(ctx, 573, 316, 74, 13, '#827471');
  rect(ctx, 573, 332, 74, 4, '#b19d7c');
  rect(ctx, 573, 336, 74, 10, '#766a5b');
  rect(ctx, 573, 346, 74, 2, '#4e5146');
  for (let x = 576; x < 646; x += 9) {
    rect(ctx, x, 338, 6, 1, '#a49376');
    rect(ctx, x + 3, 342, 6, 1, '#9a886c');
    rect(ctx, x, 313, 1, 17, '#645b59');
  }
  rect(ctx, 596, 335, 24, 12, '#a79a7a');
  rect(ctx, 597, 337, 23, 12, '#353c36');
  rect(ctx, 600, 333, 17, 14, '#2d3531');
  rect(ctx, 602, 346, 13, 4, '#4c4f42');
  rect(ctx, 595, 348, 4, 3, '#a49a75');
  rect(ctx, 618, 348, 4, 3, '#a49a75');
  rect(ctx, 603, 350, 11, 10, '#9e885e');
  rect(ctx, 575, 308, 71, 2, '#c2ad89');
  rect(ctx, 575, 330, 71, 2, '#c2ad89');
  rect(ctx, 596, 332, 25, 2, '#9a896e');
  pixelLine(ctx, 575, 322, 645, 322, 1, '#a99580', true);

}

function paintWetlandDetails(ctx) {
  const ponds = [[866, 420, 14, 14], [895, 448, 11, 13], [895, 480, 15, 9], [862, 502, 9, 10]];
  for (const [x, y, width, height] of ponds) {
    rect(ctx, x - 2, y, width + 4, height, '#696a4d');
    rect(ctx, x, y - 2, width, height + 4, '#696a4d');
    rect(ctx, x, y, width, height, '#647962');
    rect(ctx, x + 3, y + 2, width - 5, height - 4, '#568578');
    rect(ctx, x + 3, y + 4, 6, 1, '#719683');
  }

  for (const [left, top, width] of [[809, 546, 43], [837, 560, 18], [1045, 758, 67], [1220, 790, 36]]) {
    rect(ctx, left, top, width, 8, '#504d43');
    rect(ctx, left, top + 1, width, 5, '#a78b64');
    rect(ctx, left, top + 1, width, 1, '#c8a579');
    for (let x = left + 3; x < left + width; x += 4) rect(ctx, x, top + 1, 1, 5, '#806b52');
    for (let x = left; x < left + width; x += 13) rect(ctx, x, top + 4, 2, 7, '#625143');
  }

  for (const [left, right, top] of [[727, 777, 325], [744, 816, 503], [775, 864, 696]]) {
    rect(ctx, left, top - 8, right - left, 2, '#b29c80');
    rect(ctx, left, top + 8, right - left, 2, '#584f4f');
    for (let x = left; x < right; x += 7) {
      rect(ctx, x, top - 12, 2, 5, '#b8ad8e');
      rect(ctx, x, top + 6, 2, 5, '#8a7a6a');
    }
    rect(ctx, left, top - 11, right - left, 1, '#c0ae8c');
    rect(ctx, left, top + 7, right - left, 1, '#b29e7d');
  }
  pixelLine(ctx, 942, 722, 1029, 768, 2, '#a69c7c');
  pixelLine(ctx, 945, 717, 1030, 762, 2, '#ceb18b');
  for (let index = 0; index < 8; index++) {
    const x = 949 + index * 10, y = 720 + Math.floor(index * 5.3);
    rect(ctx, x, y - 3, 2, 7, '#b9a082');
    rect(ctx, x + 1, y + 4, 2, 2, '#685d53');
  }
}

function paintDryDetails(ctx) {
  const soil = [[1128, 362, 23, 18], [1174, 406, 39, 30], [1198, 390, 26, 15]];
  for (const [x, y, width, height] of soil) {
    rect(ctx, x, y, width, height, '#926c4c');
    rect(ctx, x + 1, y + 2, width - 2, height - 2, '#ab845b');
    for (let offset = 4; offset < height; offset += 4) {
      rect(ctx, x + 3, y + offset, width - 5, 1, '#8a694b');
      if (width > 25) rect(ctx, x + 4 + offset % 10, y + offset - 1, 2, 2, '#b8a05f');
    }
  }
}

function paintCoastDetails(ctx) {
  for (const [x, y] of [[1064, 701], [1068, 716], [1077, 743], [1080, 759], [1090, 782], [1099, 805], [1110, 821]]) {
    rect(ctx, x, y, 9, 1, '#d0ba83');
    rect(ctx, x + 9, y + 1, 4, 1, '#d7c489');
    rect(ctx, x + 2, y + 3, 4, 1, '#84795a');
  }
  for (const [x, y] of [[1119, 700], [1138, 726], [1165, 764], [1176, 792], [1137, 811]]) {
    rect(ctx, x - 5, y + 6, 22, 2, '#9c8c60');
    rect(ctx, x - 4, y + 4, 20, 2, '#baaa70');
    rect(ctx, x + 2, y + 3, 10, 2, '#ccb97d');
    rect(ctx, x + 4, y + 2, 6, 1, '#d1bf88');
  }
}

let cachedGround;
function baseLandscape() {
  if (cachedGround) return cachedGround;
  cachedGround = groundCanvas(WORLD_WIDTH, WORLD_HEIGHT);
  const ctx = cachedGround.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLUMNS; col++) {
      const x = col * TILE;
      const y = row * TILE;
      paintTile(ctx, x, y, terrain[row * COLUMNS + col]);
    }
  }
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLUMNS; col++) {
      paintBorders(ctx, col * TILE, row * TILE, terrain[row * COLUMNS + col]);
    }
  }

  ctx.save();
  ctx.scale(MAP_SCALE,MAP_SCALE);
  paintCityDetails(ctx);
  paintForestDetails(ctx);
  paintWetlandDetails(ctx);
  paintDryDetails(ctx);
  paintCoastDetails(ctx);
  for (const [x,y] of [[1072,540],[1094,556],[1115,567],[1137,579]]) {
    rect(ctx,x-4,y-1,9,2,'#a3a675');
    rect(ctx,x-2,y+1,5,1,'#687853');
  }
  ctx.restore();
  return cachedGround;
}

function onCamera(x, y, camera, margin = 28) {
  return x >= camera.x - margin && y >= camera.y - margin
    && x < camera.x + camera.w + margin && y < camera.y + camera.h + margin;
}

const streetLife = [
  {points:[[279,500],[348,500],[392,497],[427,496]],palette:'elder',speed:16},
  {points:[[351,533],[387,538],[429,531],[478,527]],palette:'merchant',speed:20},
  {points:[[297,529],[300,511],[300,495],[277,495]],palette:'student',speed:28},
  {points:[[230,505],[249,506],[278,507]],palette:'fisher',speed:21},
  {points:[[220,542],[243,540],[260,550]],palette:'farmer',speed:19},
  {points:[[338,591],[374,593],[405,594]],palette:'engineer',speed:19},
  {points:[[404,762],[442,760],[480,754],[510,756]],palette:'merchant',speed:20},
  {points:[[520,780],[539,767],[559,757],[583,762]],palette:'student',speed:23},
  {points:[[440,698],[469,696],[488,694]],palette:'elder',speed:15},
  {points:[[530,721],[550,722],[577,735]],palette:'engineer',speed:20},
  {points:[[1139,409],[1142,422],[1149,434]],palette:'elder',speed:14},
  {points:[[1171,728],[1192,733],[1217,740]],palette:'fisher',speed:18},
  {points:[[1074,547],[1091,547],[1124,552]],palette:'child',speed:24},
];
let pedestrianRoutes;

function trace(points) {
  return points.slice(1).map((to,index)=>{
    const from=points[index];
    const dx=to.x-from.x, dy=to.y-from.y;
    return {from,to,length:Math.hypot(dx,dy),
      facing:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'};
  }).filter(step=>step.length>0);
}

function alongRoute(segments, offset) {
  let distance=offset;
  for(const step of segments) {
    if(distance<=step.length) {
      const t=distance/step.length;
      return {x:step.from.x+(step.to.x-step.from.x)*t,y:step.from.y+(step.to.y-step.from.y)*t,
        facing:step.facing};
    }
    distance-=step.length;
  }
  return {...segments.at(-1).to,facing:segments.at(-1).facing};
}

function pedestrians(time) {
  pedestrianRoutes ||= streetLife.map(person=>{
    const stops=person.points.map(([x,y])=>fromOriginalMap({x,y}));
    const path=stops.slice(1).flatMap((stop,index)=>routePath(stops[index],stop));
    const segments=trace(path);
    return {...person,segments,length:segments.reduce((sum,step)=>sum+step.length,0)};
  }).filter(person=>person.length>0);
  return pedestrianRoutes.map((person,index)=>{
    const pace=(time/1000*person.speed+index*193)%(person.length*2+95);
    const outbound=pace<person.length+55;
    const position=outbound?Math.min(pace,person.length):Math.max(0,2*person.length+55-pace);
    const moving=pace<person.length || pace>person.length+55 && position>0;
    const actor=alongRoute(person.segments,position);
    const reverse={left:'right',right:'left',up:'down',down:'up'};
    return {...actor,facing:outbound?actor.facing:reverse[actor.facing],kind:'bystander',palette:person.palette,walking:moving};
  });
}

const carRoutes = [
  [[210,485],[332,485],[437,485],[515,485],[565,502],[680,508],[750,508],[825,508],[873,529],[956,596],[1028,615],[1164,648],[1150,721],[1090,775],[1025,767],[918,717],[817,708],[784,693],[658,686],[538,709],[433,709],[344,615],[342,527],[325,481],[325,423],[349,405],[330,409],[320,479],[210,475],[199,480],[210,485]],
  [[258,485],[325,485],[342,527],[342,608],[220,606],[220,519],[220,485],[258,485]],
  [[482,708],[533,708],[537,755],[592,755],[592,699],[533,698],[482,698],[475,703],[482,708]],
  [[534,699],[655,676],[792,683],[824,698],[926,707],[1030,756],[1090,764],[1148,713],[1163,641],[1042,605],[958,584],[876,519],[833,498],[752,498],[595,496],[522,475],[340,475],[354,529],[354,612],[438,699],[534,699]],
].map(route=>trace(route.map(([x,y])=>fromOriginalMap({x,y}))));

export function createTraffic() {
  const fleet=['clay','cream','green','blue','blue','clay','cream','green','blue','clay'];
  return fleet.map((color,index)=>{
    const route=carRoutes[index%carRoutes.length];
    const length=route.reduce((sum,step)=>sum+step.length,0);
    const fraction=(Math.floor(index/carRoutes.length)+.19)/(Math.ceil(fleet.length/carRoutes.length));
    const distance=(fraction+index%4*.022)*length;
    return {route,length,distance,color,...alongRoute(route,distance)};
  });
}

export function advanceTraffic(fleet,dt,player,taxi) {
  for(const car of fleet) {
    const nextDistance=(car.distance+dt*76)%car.length;
    const ahead=alongRoute(car.route,(car.distance+25)%car.length);
    if([player,taxi].some(actor=>actor && Math.hypot(actor.x-ahead.x,actor.y-ahead.y)<17)) continue;
    car.distance=nextDistance;
    Object.assign(car,alongRoute(car.route,nextDistance));
  }
}

export function trafficBlocks(fleet,x,y) {
  return fleet.some(car=>{
    const sideways=car.facing==='left'||car.facing==='right';
    return Math.abs(x-car.x)<(sideways?15:9) && y>car.y-(sideways?8:13) && y<car.y+2;
  });
}

function waterAnimation(ctx, camera, time) {
  const minX = Math.max(0, Math.floor(camera.x / 13));
  const minY = Math.max(0, Math.floor(camera.y / 11));
  const maxX = Math.min(Math.floor(WORLD_WIDTH / 13), Math.ceil((camera.x + camera.w) / 13));
  const maxY = Math.min(Math.floor(WORLD_HEIGHT / 11), Math.ceil((camera.y + camera.h) / 11));
  for (let row = minY; row <= maxY; row++) {
    for (let col = minX; col <= maxX; col++) {
      const phase = Math.floor(time / 230 + noise(col, row, 21) * 29) % 8;
      if (phase > 4) continue;
      const x = col * 13 + 3 + phase;
      const y = row * 11 + Math.floor(noise(col, row, 22) * 6);
      const type = tileAt(x, y);
      if (!deepWater.has(type) || !deepWater.has(tileAt(x + 5, y))) continue;
      const colors = type === OCEAN ? ['#2d5b62', '#35656b'] : ['#61938a', '#7da79a'];
      rect(ctx, x, y, phase + 2, 1, colors[phase % 2]);
    }
  }
}

function urbanRunoff(ctx, state, time) {
  const result = state.results?.urban;
  const outlet = result ? state.plans?.urban?.outlet : state.plans?.urban?.outlet || state.agreements?.urban;
  const routes = {
    garden:[[455,460],[465,478],[484,504],[484,537]],
    curb:[[455,460],[455,487],[476,492],[494,492]],
    crossing:[[455,460],[448,467],[440,481]],
  };
  if (outlet && routes[outlet]) drawRoute(ctx,routes[outlet],'#9ed3ce',result ? time : undefined);
  const healthy = result && (result.safeOutlet ?? (result.quality === undefined ? !['D', 'F', 'poor'].includes(result.grade) : result.quality >= .67));
  const water = healthy ? '#578479' : '#6b7774';
  const shine = healthy ? '#8ea896' : '#a7a993';
  for (const [x, y, w, h] of healthy ? [[448, 463, 10, 3], [446, 466, 5, 3]]
    : [[445, 463, 10, 4], [440, 467, 16, 3], [438, 470, 11, 3], [434, 473, 15, 4], [428, 477, 24, 4], [421, 481, 30, 4], [426, 485, 17, 2]]) {
    rect(ctx, x, y, w, h, water);
    rect(ctx, x + Math.floor((time / 120 + y) % Math.max(2, w - 3)), y, 3, 1, shine);
  }

}

function tank(ctx, x, y, full, color) {
  rect(ctx, x - 11, y - 5, 24, 7, '#826b53');
  rect(ctx, x - 8, y - 17, 17, 17, '#5d6155');
  rect(ctx, x - 6, y - 16, 13, 3, '#848273');
  rect(ctx, x - 7, y - 13, 15, 11, '#777365');
  for (let ry = y - 12; ry <= y - 3; ry += 4) rect(ctx, x - 6, ry, 13, 1, '#96907b');
  rect(ctx, x + 1, y - 12, 3, 10, '#546054');
  rect(ctx, x + 1, y - 2 - full, 3, full, color);
  rect(ctx, x + 8, y - 7, 3, 2, '#bba278');
}

function forestDeer(ctx, x, y, time, crossing) {
  const step = Math.floor(time / 115) % 2;
  const shade = '#433c37';
  rect(ctx, x - 5, y + 1, 12, 2, '#3d5945');
  rect(ctx, x - 5, y - 5, 12, 6, '#8f664a');
  rect(ctx, x - 4, y - 6, 9, 2, '#af845f');
  rect(ctx, x - 3, y - 4, 8, 2, '#9a6d4f');
  const neck = crossing ? x + 5 : x - 6;
  rect(ctx, neck, y - 9, 4, 7, '#a77a55');
  rect(ctx, neck - 1, y - 10, 6, 4, '#b08760');
  rect(ctx, neck + 1, y - 12, 2, 2, '#9a7658');
  rect(ctx, neck + 3, y - 8, 1, 1, shade);
  rect(ctx, x - 4, y + step, 1, 3, '#71533d');
  rect(ctx, x + 4, y + 1 - step, 1, 3, '#71533d');
  rect(ctx, crossing ? x - 6 : x + 6, y - 5, 2, 2, '#d0b088');
}

function planValue(state, object) {
  const plan = state.plans?.[object.region];
  const index = Number(object.id.split('-').at(-1)) - 1;
  const options = [plan?.nodes, plan?.placements, plan?.work, plan?.slots, plan?.choices, state.work?.[object.region]];
  for (const table of options) {
    if (!table) continue;
    const value = table[object.id] ?? table[index];
    if (value !== undefined) return value;
  }
  return plan?.[object.id];
}

function testProgress(state, region) {
  const test = state.visualTest;
  if (test?.region !== region) return null;
  return Math.max(0, Math.min(1, (performance.now() - test.started) / test.duration));
}

function visualGrade(result) {
  if (!result) return 0;
  if (typeof result.quality === 'number') return result.quality > 1 ? result.quality / 100 : result.quality;
  if (['S', 'A', 'excellent', 'great'].includes(result.grade)) return 1;
  if (['B', 'C', 'mixed'].includes(result.grade)) return .55;
  return .2;
}

function paintWorkNode(ctx, object, state, time) {
  const { x, y, region, variant, id } = object;
  const value = planValue(state, object);
  const planted = value && !['empty', 'None', 'none', 'remove', '0'].includes(value);
  const outcome = visualGrade(state.results?.[region]);

  if (region === 'forest') {
    if (variant === 'stone') {
      rect(ctx, x - 7, y - 2, 13, 4, '#787b6a');
      rect(ctx, x - 4, y - 4, 7, 3, '#94917a');
      rect(ctx, x - 2, y - 4, 4, 1, '#b0a28a');
    } else if (variant === 'farm') {
      rect(ctx, x - 7, y - 4, 14, 9, '#9e895f');
      rect(ctx, x - 4, y - 3, 1, 9, '#806d51');
      rect(ctx, x + 3, y - 4, 1, 8, '#806d51');
    } else {
      rect(ctx, x - 5, y - 2, 10, 3, '#726747');
      rect(ctx, x - 3, y - 4, 6, 2, '#8b7d56');
    }
    if (planted) drawSprite(ctx, outcome > .64 ? 'sapling' : 'seedling', x, y, { variant: 2, time: time / 1000 });
  } else if (region === 'river') {
    rect(ctx, x - 7, y - 4, 14, 5, '#8c8270');
    rect(ctx, x - 6, y - 5, 2, 8, '#b2a181');
    rect(ctx, x + 4, y - 5, 2, 8, '#b2a181');
    rect(ctx, x - 3, y - 6, 6, 6, planted ? '#698c77' : '#695e55');
    rect(ctx, x - 3, y + 1, 6, 2, '#557d72');
    const reverse = typeof value === 'number' ? value % 2 : /west|left|direct|main/i.test(String(value));
    pixelLine(ctx, x, y - 4, x + (reverse ? -4 : 4), y - 8, 1, '#d2b785');
  } else if (region === 'dry') {
    rect(ctx, x - 3, y - 3, 6, 6, planted ? '#d7bb88' : '#8b7053');
    rect(ctx, x - 1, y - 1, 2, 2, '#50493f');
  } else if (region === 'coast') {
    const mud = variant === 'mud' || (variant === 'lane' && state.agreements?.coast === 'dunes');
    const sand = variant === 'dune';
    if (mud || sand) {
      rect(ctx,x-8,y-2,17,5,mud?'#59664f':'#caba84');
      rect(ctx,x-6,y-4,13,2,mud?'#59664f':'#caba84');
      rect(ctx,x-5,y+1,4,1,mud?'#8aa99a':'#ead69b');
      rect(ctx,x+2,y-2,4,1,mud?'#8aa99a':'#e9d59a');
    } else {
      rect(ctx,x-5,y-2,10,3,'#6c9d98');
    }
    rect(ctx, x - 2, y - 3, 5, 1, mud ? '#b0b49a' : '#bcaa76');
    if (planted) {
      const wet = value === 'mangrove';
      const tookHold = wet ? mud : sand;
      if (outcome && !tookHold && (variant !== 'lane' || mud)) {
        rect(ctx, x - 4, y - 2, 9, 2, '#807b58');
        rect(ctx, x + 2, y - 2, 3, 1, '#c3ac71');
      } else {
        drawSprite(ctx, wet && outcome ? 'mangrove' : wet ? 'seedling' : 'grass', x, y, { variant: 1, time: time / 1000 });
      }
    }
  } else if (region === 'metro') {
    rect(ctx, x - 6, y - 4, 13, 8, '#968770');
    rect(ctx, x - 5, y - 4, 10, 1, '#d1bf95');
    rect(ctx, x - 5, y + 3, 10, 1, '#ad9b7c');
    if (planted) {
      const kind = value === 'trees' ? 'oak' : 'flower';
      if (['roof', 'paving'].includes(value)) {
        for (let i = 0; i < 4; i++) rect(ctx, x - 7 + i * 4, y - 5, 3, 9, i % 2 ? '#7d8867' : '#a1a585');
      } else {
        drawSprite(ctx, kind, x, y, { variant: id.endsWith('4') ? 2 : 0, time: time / 1000 });
      }
    }
  }
}

function cityDownspout(ctx, time, restored) {
  const roofX = 451;
  rect(ctx, roofX, 427, 3, 32, '#5c6a61');
  rect(ctx, roofX, 428, 1, 30, '#b6b49a');
  rect(ctx, roofX + 1, 429, 2, 1, '#858572');
  rect(ctx, roofX + 1, 441, 2, 1, '#858572');
  rect(ctx, roofX + 1, 454, 2, 1, '#858572');
  rect(ctx, roofX + 1, 458, 6, 3, '#8e907a');
  rect(ctx, roofX + 5, 460, 2, 2, '#525f57');
  if (!restored) {
    const drift = Math.floor(time / 95) % 5;
    rect(ctx, roofX + 5 - drift, 462 + drift, 2, 2, '#8ba69a');
    rect(ctx, roofX + 3 - drift, 468 + drift, 2, 1, '#b2b6a2');
  }
}

function turfRoof(ctx) {
  rect(ctx, 450, 422, 36, 4, '#384e40');
  rect(ctx, 452, 420, 34, 5, '#648960');
  rect(ctx, 454, 419, 7, 2, '#779962');
  rect(ctx, 471, 419, 10, 3, '#75925b');
  for (let i = 0; i < 7; i++) rect(ctx, 453 + i * 4, 420 + i % 2, 5, 1, i % 3 ? '#98a76c' : '#a2a96c');
  rect(ctx, 452, 425, 32, 1, '#9d9a78');
  rect(ctx, 454, 421, 2, 29, '#aaa78a');
  rect(ctx, 451, 449, 5, 2, '#aaa78a');
}

function deliveryVan(ctx, x, y) {
  rect(ctx, x - 16, y - 2, 34, 4, '#4f514f');
  rect(ctx, x - 17, y - 15, 22, 14, '#353d39');
  rect(ctx, x - 15, y - 14, 19, 11, '#9c6e56');
  rect(ctx, x - 14, y - 14, 17, 2, '#cc996f');
  rect(ctx, x - 13, y - 11, 11, 5, '#d2ac7f');
  rect(ctx, x - 11, y - 9, 6, 1, '#8d775a');
  rect(ctx, x + 4, y - 11, 10, 10, '#39413d');
  rect(ctx, x + 5, y - 10, 8, 7, '#b48866');
  rect(ctx, x + 6, y - 9, 5, 3, '#547773');
  rect(ctx, x + 7, y - 9, 4, 1, '#8aab99');
  rect(ctx, x + 13, y - 5, 4, 4, '#94866d');
  rect(ctx, x + 15, y - 4, 2, 1, '#e2c68d');
  rect(ctx, x - 12, y - 3, 5, 4, '#333b38');
  rect(ctx, x + 8, y - 3, 5, 4, '#333b38');
  rect(ctx, x - 11, y - 2, 3, 2, '#79796d');
  rect(ctx, x + 9, y - 2, 3, 2, '#79796d');
}

function drawRoute(ctx, points, color, time, options = {}) {
  const {dashed = true, arrows = true} = options;
  for (let i = 1; i < points.length; i++) {
    const [x,y] = points[i-1];
    const [tx,ty] = points[i];
    pixelLine(ctx,x,y,tx,ty,2,color,dashed);
    const length = Math.hypot(tx-x,ty-y);
    if (arrows && length >= 10) {
      const dx = (tx-x)/length, dy = (ty-y)/length;
      const mx = (x+tx)/2, my = (y+ty)/2;
      pixelLine(ctx,mx-dx*4-dy*3,my-dy*4+dx*3,mx,my,1,color);
      pixelLine(ctx,mx-dx*4+dy*3,my-dy*4-dx*3,mx,my,1,color);
    }
    if (time !== undefined) {
      const phase = (time/15)%length;
      rect(ctx,x+(tx-x)*phase/length,y+(ty-y)*phase/length,3,2,'#d9f3dc');
    }
  }
}

function drawChannels(ctx, state, time) {
  const plan = state.plans?.river || {};
  const routes = [
    ['river-1',['reeds','split'],'#dec08c',[[874,434],[866,446],[863,455],[858,474],[838,482],[791,487]]],
    ['river-1',['main','split'],'#c99870',[[874,434],[888,449],[889,481],[866,499],[824,504],[789,511]]],
    ['river-2',['landing'],'#a2e2e0',[[894,466],[900,489],[890,517],[874,537],[853,549]]],
    ['river-2',['basin'],'#add9cc',[[894,466],[884,462],[863,455]]],
    ['river-3',['spillway'],'#cddfab',[[880,501],[894,503],[912,510],[914,530]]],
    ['river-3',['bank'],'#d9ab7b',[[880,501],[864,511],[853,516]]],
  ];
  drawRoute(ctx,[[887,421],[881,426],[874,434]],'#dec08c');
  drawRoute(ctx,[[918,447],[907,458],[894,466]],'#a2e2e0');
  for (const [id,values,color,points] of routes) {
    if (values.includes(plan[id])) drawRoute(ctx,points,color,state.results?.river ? time : undefined);
  }
  if (state.results?.river && !state.results.river.spill && !['spillway','bank'].includes(plan['river-3'])) {
    rect(ctx,872,497,10,4,'#8cac9e');
  }
}

function drawDryNetwork(ctx, state, time) {
  const plan = state.plans?.dry || {};
  const completed = state.results?.dry;
  const flow = dryFlow(plan);
  drawRoute(ctx,[[1125,323],[1125,338]],'#dbbc93',completed ? time : undefined,{dashed:false,arrows:false});
  for (const [index, {id,shape,paths}] of DRY_PIECES.entries()) {
    const fit = plan[id] === shape;
    for (const points of paths) {
      drawRoute(ctx,points,fit ? '#dbbc93' : '#a68a64',undefined,{dashed:!fit,arrows:false});
      if (completed && index < flow.count) drawRoute(ctx,points,'#89baa9',time,{dashed:false,arrows:false});
    }
    if (plan[id] && !fit) {
      const [x,y] = paths[0][0];
      const wrong = plan[id] === 'straight' ? [[x-4,y],[x+5,y]] : [[x,y-4],[x,y],[x+5,y]];
      drawRoute(ctx,wrong,'#e5a388',undefined,{dashed:false,arrows:false});
      if (plan[id] === 'tee') pixelLine(ctx,x,y,x,y+4,1,'#e5a388');
    }
  }
  if (completed && flow.fault) {
    const [x,y] = flow.fault.paths[0][0];
    const pulse = Math.floor(time / 130)%5;
    rect(ctx,x-4,y+4,9,3,'#6a9f9a');
    rect(ctx,x-2+pulse,y+5,3,1,'#b3ded0');
  }
  const tested = testProgress(state,'dry');
  const first = state.agreements?.dry === 'nursery' && flow.plant ? 'plant' : 'home';
  for (const [key,x,y] of [['home',1132,395],['plant',1172,387]]) {
    const start = first === key ? .12 : .43;
    const fill = completed && flow[key] ? tested === null ? 9 : Math.floor(9*Math.max(0,Math.min(1,(tested-start)/.45))) : 0;
    tank(ctx,x,y,fill,key === 'home' ? '#7caaa3' : '#9db69d');
    if (state.agreements?.dry && first === key) rect(ctx,x-2,y-17,4,1,'#ebcb83');
  }
}

const ferryRoutes = {
  east:[[1307,825],[1250,798]],
  main:[[1048,864],[1075,768]],
};

function deerRoute(route) {
  const willow = route === 'orchard';
  const cart = route === 'brook';
  return [[willow?637:598,261],[611,281],[606,306],[606,345],[611,349],[cart?581:602,cart?361:369],[623,386]];
}

function showAgreementOnSite(ctx,state,camera,time) {
  const agree=state.agreements || {};
  if(agree.urban && onCamera(467,482,camera)) {
    if(agree.urban==='garden') {
      rect(ctx,470,533,29,16,'#846b55');
      rect(ctx,472,535,25,12,'#637b50');
      for(let x=475;x<495;x+=5) {
        rect(ctx,x,537+x%2*4,3,4,'#a1b366');
        rect(ctx,x,539-x%2*4,2,1,'#d2bd8b');
      }
      pixelLine(ctx,484,525,484,533,2,'#7ba19a');
    } else {
      rect(ctx,450,493,42,5,'#65784f');
      for(let x=451;x<491;x+=5) rect(ctx,x,493,2,2,'#a7ad68');
    }
  }
  if(onCamera(618,326,camera)) {
    const actual = forestRoute(state.plans?.forest || {});
    const route = actual || agree.forest || 'original';
    const points = deerRoute(route);
    const color = route === 'brook' ? '#a8e0cb' : '#f3d98f';
    drawRoute(ctx,[[687,358],[657,359],[631,363],[608,363],[581,361],[565,370]],'#c1a180',undefined,{arrows:false});
    drawRoute(ctx,[[590,248],...points.slice(0,3)],color);
    drawRoute(ctx,points.slice(3),color);
    if (agree.forest || actual) for (const [x,y] of [points[0],points[1],points[4],points[5]]) {
      rect(ctx,x,y-5,1,6,'#755643');
      rect(ctx,x+1,y-5,4,2,color);
    }
  }
  if (onCamera(1160,771,camera,150)) {
    const route = agree.coast === 'dunes' ? ferryRoutes.east : ferryRoutes.main;
    drawRoute(ctx,route,'#9ad9d7');
    const [x,y] = route.at(-1);
    drawRoute(ctx,[[x,y],agree.coast==='dunes'?[1231,790]:[1096,761]],'#9ad9d7');
  }
  if (onCamera(527,749,camera)) {
    const children = [[466,741],[462,771],[490,782],[533,782],[558,765]];
    const downhill = [[566,714],[565,729],[559,745],[574,752],[594,746]];
    const test = testProgress(state,'metro');
    const result = state.results?.metro;
    drawRoute(ctx,children,'#edd18c',test===null ? undefined : time);
    drawRoute(ctx,downhill,'#9bdedc');
    if (test!==null) {
      drawRoute(ctx,result?.shopDry ? downhill.slice(0,3) : downhill,'#86bcc2',time);
      if (!result?.shopDry) rect(ctx,582,748,13,3,'#759eab');
    }

  }
  if(agree.river && onCamera(874,448,camera)) {
    const spill=agree.river==='spillway';
    rect(ctx,870,432,7,2,spill?'#d6bc82':'#86b8a0');
    rect(ctx,spill?888:863,spill?492:423,8,2,spill?'#d6bc82':'#9cbc8c');
  }
  if(agree.metro && onCamera(527,753,camera)) {
    const first = metroCrewOrder(state)[0];
    const shade=first ? state.plans.metro[first]==='trees' : agree.metro==='shade';
    const object = first && authoredObjects.find(item=>item.id===first);
    const [x,y] = object ? [object.x+7,object.y-5] : shade ? [476,768] : [552,742];
    rect(ctx,x,y-9,2,10,'#695a48');
    rect(ctx,x+1,y-9,8,5,shade?'#8cab78':'#8dafac');
    rect(ctx,x+1,y-9,8,1,shade?'#b9c391':'#b4c7b7');
  }
}

function paintSiteAftermath(ctx, state, camera, time) {
  if (onCamera(468, 457, camera)) {
    const result = state.results?.urban;
    cityDownspout(ctx, time, result?.safeOutlet ?? visualGrade(result) >= .67);
    if (result?.rooted ?? visualGrade(result) >= .67) turfRoof(ctx);
  }
  if (onCamera(376, 551, camera) && state.sides?.urban) {
    for (let i = 0; i < 3; i++) drawSprite(ctx, 'planter', 358 + i * 12, 555 + i % 2 * 5, { variant: i });
  }
  if (onCamera(519, 252, camera) && state.sides?.forest) {
    drawSprite(ctx, 'seedling', 513, 250, { stage: true });
    drawSprite(ctx, 'crate', 524, 252, { variant: 2 });
    rect(ctx, 518, 247, 7, 2, '#bd9663');
  }
  if (onCamera(865, 403, camera) && state.sides?.river) {
    rect(ctx, 859, 403, 14, 6, '#75a197');
    rect(ctx, 861, 402, 8, 2, '#80b5a3');
    rect(ctx, 867, 406, 3 + Math.floor(time / 230) % 3, 1, '#a5c1a4');
  }
  if (onCamera(1200, 429, camera) && state.sides?.dry) {
    for (let i = 0; i < 3; i++) {
      rect(ctx, 1186 + i * 9, 432, 5, 4, '#846745');
      drawSprite(ctx, 'seedling', 1189 + i * 9, 434, { stage: 0, variant: i });
    }
  }
  if (onCamera(555, 778, camera) && state.sides?.metro) {
    for (let i = 0; i < 3; i++) {
      const x = 548 + i * 9;
      rect(ctx, x, 775, 7, 2, '#6c827a');
      rect(ctx, x, 776, 1, 4, '#536558');
      rect(ctx, x + 6, 776, 1, 4, '#536558');
    }
  }
}

function ferryActor(state, time) {
  const east = state.agreements?.coast === 'dunes';
  const blocked = !east && state.results?.coast && state.plans?.coast?.['coast-7'];
  const test = testProgress(state, 'coast');
  const ambient = 1 - Math.abs(time % 17000 / 8500 - 1);
  const [start,dock] = east ? ferryRoutes.east : ferryRoutes.main;
  const stop = blocked ? [1065,804] : dock;
  const t = test ?? ambient;
  const x = start[0] + (stop[0] - start[0]) * t;
  const y = start[1] + (stop[1] - start[1]) * t;
  return { x, y, kind: 'ferry', options: { facing: east ? 'left' : 'up', variant: 1 } };
}

function deerActor(state, time) {
  const result = state.results?.forest;
  const crossing = result?.deerCrossed ?? (visualGrade(result) >= .7);
  const cycle = time % 8300;
  const tested = testProgress(state, 'forest');
  const northReady = (state.plans?.forest?.['forest-1'] || state.plans?.forest?.['forest-7']) && state.plans?.forest?.['forest-2'];
  const turn = result ? (northReady ? 304 : 280) : 290;
  const y = tested === null
    ? crossing ? 266 + cycle / 68 : 262 + (turn - 262) * (1 - Math.abs(cycle / 4150 - 1))
    : crossing ? 261 + tested * 125 : 262 + (turn - 262) * (1 - Math.abs(tested * 2 - 1));
  if (y >= 306 && y <= 345) return null;
  const route = deerRoute(result?.route || forestRoute(state.plans?.forest || {}) || state.agreements?.forest || 'original');
  let x = route[0][0];
  for (let i=1;i<route.length;i++) {
    const [x0,y0]=route[i-1], [x1,y1]=route[i];
    if (y>=y0) x=x0+(x1-x0)*Math.min(1,(y-y0)/(y1-y0));
    if (y<y1) break;
  }
  x=Math.round(x);
  return { x, y, kind: 'deer', crossing };
}

function landscapeConsequences(ctx, state, camera, time) {
  if (onCamera(437, 477, camera)) urbanRunoff(ctx, state, time);

  if (onCamera(1144, 381, camera)) drawDryNetwork(ctx, state, time);

  if (onCamera(863, 471, camera)) {
    drawChannels(ctx, state, time);
    const result = state.results?.river;
    const score = visualGrade(result);
    const test = testProgress(state, 'river');
    const splash = test === null ? 12 : 12 + Math.floor(Math.sin(Math.PI * test) * 24);
    if (test !== null) {
      const stormTint = score >= .7 ? '#8e9670' : '#a29666';
      for (let i = 0; i < 23; i++) {
        const t = (i + Math.floor(test * 50)) % 23;
        const y = 386 + t * 6;
        const x = 771 + Math.floor(Math.sin(i / 3) * 13);
        if (tileAt(x*MAP_SCALE,y*MAP_SCALE) === RIVER) rect(ctx, x, y, 2 + t % 4, 1, stormTint);
      }
    }
    for (let i = 0; i < splash; i++) {
      const phase = (Math.floor(time / 160) + i * 7) % 63;
      const x = 781 + Math.floor(Math.sin(i * 2 + phase / 23) * 13);
      const y = 423 + phase;
      rect(ctx, x, y, 4, 1, score > .64 ? '#74a49a' : i % 5 < 2 ? '#8c8c63' : '#77907b');
    }
  }

  if (onCamera(1144, 750, camera)) {
    const result = state.results?.coast;
    const test = testProgress(state, 'coast');
    const swell = test === null ? 0 : Math.floor(Math.sin(Math.PI * test) * (visualGrade(result) > .7 ? 6 : 17));
    const length = result ? 29 + swell : 39;
    for (let i = 0; i < length; i++) {
      const x = 1064 + Math.floor(i * 1.35 + Math.sin(time / 700 + i / 10) * 4) + swell;
      const y = 764 + Math.floor(i * 1.4) - swell;
      const tile = tileAt(x*MAP_SCALE,y*MAP_SCALE);
      if ((tile === RIVER || swell > 8 && tile === SAND) && i % 5 < 3) rect(ctx, x, y, swell > 6 ? 5 : 3, 1, '#96b8a2');
    }
    if (test !== null) {
      const intensity = Math.sin(Math.PI * test);
      for (let band = 0; band < 3; band++) {
        for (let i = 0; i < 19; i++) {
          const x = 1044 + i * 4 + Math.floor(swell * .75) - band * 5;
          const y = 773 + i * 3 - Math.floor(Math.sin(i / 4) * 7) + band * 7 - swell;
          if (tileAt(x*MAP_SCALE,y*MAP_SCALE) === RIVER && (i + band * 2) % 6 !== 5) {
            rect(ctx, x, y, 2 + Math.floor(intensity * (4 - band)), 1, band === 0 ? '#c2cfaa' : '#87b3a5');
          }
        }
      }
    }
  }
}

const hitMasks = new Map();
const MASK_X = 48;
const MASK_Y = 64;
const MASK_W = 96;
const MASK_H = 70;

function interactionMask(object,state,time) {
  const placed=state.actorPositions?.[object.id] || object;
  const {x,y}=placed;
  const facing=placed.facing || 'down';
  const phase=placed.walking?Math.floor(time/100)%4:0;
  const result=state.results?.[object.region];
  const value=state.plans?.[object.region]?.[object.id];
  const key=[object.id,facing,phase,value,result?.grade,Boolean(state.sides?.[object.region])].join('|');
  let mask=hitMasks.get(key);
  if(!mask) {
    const canvas=groundCanvas(MASK_W,MASK_H);
    const surface=canvas.getContext('2d',{willReadFrequently:true});
    if(object.kind==='npc') {
      drawCharacter(surface,MASK_X,MASK_Y,{palette:object.palette,facing,walking:placed.walking,time:phase/10+.005});
    } else if(object.kind==='work') {
      paintWorkNode(surface,{...object,x:MASK_X,y:MASK_Y},state,0);
    } else if(object.sprite) {
      const done=Boolean(state.sides?.[object.region]);
      drawSprite(surface,object.id==='side-coast'&&done?'shell':object.sprite,MASK_X,MASK_Y,
        {variant:object.variant ?? Math.abs(Math.round(x)*7+Math.round(y)*13)%12,stage:done||Boolean(result)});
    } else {
      surface.fillRect(MASK_X-12,MASK_Y-14,29,16);
    }
    const pixels=surface.getImageData(0,0,MASK_W,MASK_H).data;
    const shape=new Uint8Array(MASK_W*MASK_H);
    let top=MASK_Y;
    for(let row=0;row<MASK_H;row++) {
      for(let col=0;col<MASK_W;col++) {
        const index=row*MASK_W+col;
        if(pixels[index*4+3]<160) continue;
        shape[index]=1;
        top=Math.min(top,row);
      }
    }
    const border=groundCanvas(MASK_W,MASK_H);
    const ink=border.getContext('2d');
    ink.fillStyle='#f6dd93';
    for(let row=1;row<MASK_H-1;row++) {
      for(let col=1;col<MASK_W-1;col++) {
        const index=row*MASK_W+col;
        if(!shape[index] && (shape[index+1]||shape[index-1]||shape[index+MASK_W]||shape[index-MASK_W])) ink.fillRect(col,row,1,1);
      }
    }
    mask={shape,top,border};
    hitMasks.set(key,mask);
  }
  return {...mask,x:Math.round(x)-MASK_X,y:Math.round(y)-MASK_Y};
}

export function hitsObject(object,point,state,time) {
  const placed=state.actorPositions?.[object.id] || object;
  if(Math.abs(point.x-placed.x)>42 || point.y<placed.y-62 || point.y>placed.y+5) return false;
  const mask=interactionMask(object,state,time);
  const x=Math.floor(point.x)-mask.x,y=Math.floor(point.y)-mask.y;
  for(let row=Math.max(0,y-1);row<=Math.min(y+1,MASK_H-1);row++) {
    for(let col=Math.max(0,x-1);col<=Math.min(x+1,MASK_W-1);col++) {
      if(mask.shape[row*MASK_W+col]) return true;
    }
  }
  return false;
}

export function interactionTop(object,state,time) {
  const mask=interactionMask(object,state,time);
  return mask.y+mask.top;
}

export function drawInteractionOutline(ctx,object,state,time) {
  const mask=interactionMask(object,state,time);
  ctx.drawImage(mask.border,mask.x,mask.y);
}

function objectOnScreen(object, camera) {
  return onCamera(object.x, object.y, camera, object.kind === 'npc' ? 25 : 55);
}

export function drawWorld(ctx, camera, player, state = {}, time = 0) {
  const viewX = Math.round(camera.x);
  const viewY = Math.round(camera.y);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(-viewX, -viewY);
  ctx.drawImage(baseLandscape(), 0, 0);
  waterAnimation(ctx, camera, time);
  const legacyCamera = {
    x:camera.x/MAP_SCALE,y:camera.y/MAP_SCALE,w:camera.w/MAP_SCALE,h:camera.h/MAP_SCALE,
  };
  ctx.save();
  ctx.scale(MAP_SCALE,MAP_SCALE);
  landscapeConsequences(ctx,state,legacyCamera,time);
  ctx.restore();

  const renderable = scenery.filter(object => objectOnScreen(object, camera));
  if (onCamera(1163, 765, legacyCamera, 140)) {
    const ferry = ferryActor(state,time);
    renderable.push({...ferry,...fromOriginalMap(ferry)});

  }
  for (const object of OBJECTS) {
    const location = state.actorPositions?.[object.id] || state.npcPositions?.[object.id];
    const placed = location ? { ...object, ...location } : object;
    if (objectOnScreen(placed, camera)) renderable.push(placed);
  }
  for(const resident of pedestrians(time)) {
    if(objectOnScreen(resident,camera)) renderable.push(resident);
  }
  for(const car of state.traffic || []) {
    if(objectOnScreen(car,camera)) renderable.push({...car,kind:'traffic',sprite:'taxi'});
  }
  for (const object of state.extraActors || []) {
    if (objectOnScreen(object, camera)) renderable.push(object);
  }
  if (state.taxiVisual) renderable.push({ ...state.taxiVisual, sprite: 'taxi', kind: 'vehicle' });
  if (onCamera(605, 323, legacyCamera)) {
    const deer = deerActor(state, time);
    if (deer) renderable.push({...deer,...fromOriginalMap(deer)});
  }
  if (onCamera(490, 487, legacyCamera)) {
    const cycle = time % 15000;
    const vanX = cycle < 3700 ? 152 + cycle / 10 : cycle > 12000 ? 522 + (cycle - 12000) / 13 : 522;
    renderable.push({ x: vanX*MAP_SCALE, y: (vanX > 520 ? 486 + (vanX - 520) * .24 : 486)*MAP_SCALE, kind: 'delivery' });
  }
  if (player && !state.taxiVisual?.aboard) renderable.push({ ...player, kind: 'player' });
  renderable.sort((a, b) => a.y - b.y);
  for (const object of renderable) {
    const { x, y } = object;
    if (object.kind === 'delivery') {
      deliveryVan(ctx, x, y);
      if (x > 417*MAP_SCALE && x < 460*MAP_SCALE && visualGrade(state.results?.urban) < .67) {
        rect(ctx, x - 5, y + 1, 3, 1, '#99ac9a');
        rect(ctx, x - 10, y + 4, 2, 1, '#9aaa98');
      }
    } else if (object.kind === 'deer') {
      forestDeer(ctx, x, y, time, object.crossing);
    } else if (object.kind === 'ferry') {
      const east = object.options.facing === 'left';
      for (let i = 0; i < 4; i++) {
        const offset = Math.floor(time / 160 + i * 4) % 15;
        rect(ctx, x + (east ? 18 + offset : -5 + i * 3), y + (east ? -i * 2 : offset), 3, 1, '#85ada1');
      }
      drawSprite(ctx, 'boat', x, y, object.options);
    } else if (object.kind === 'work') {
      paintWorkNode(ctx, object, state, time);
    } else if (object.kind === 'npc' || object.kind === 'player' || object.kind==='bystander') {
      drawCharacter(ctx, x, y, { facing: object.facing || 'down', walking: object.walking, palette: object.palette || 'guardian', time: time / 1000 });
    } else if (object.sprite) {
      const done = object.kind === 'side' && (state.sides?.[object.region] || state.sideDone?.[object.region]);
      const sprite = done && object.id === 'side-coast' ? 'shell' : object.sprite;
      drawSprite(ctx, sprite, x, y, { taxi:object.kind!=='traffic', ...object.options, ...object, variant: object.options?.variant ?? object.variant, stage: done || Boolean(state.results?.[object.region]), time: time / 1000 });
    }
  }
  ctx.save();
  ctx.scale(MAP_SCALE,MAP_SCALE);
  paintSiteAftermath(ctx,state,legacyCamera,time);
  showAgreementOnSite(ctx,state,legacyCamera,time);
  ctx.restore();
  ctx.restore();
}

function atlasTransform(width, height) {
  const pad = Math.min(width, height) * .034;
  const scale = Math.min((width - pad * 2) / WORLD_WIDTH, (height - pad * 2) / WORLD_HEIGHT);
  return { scale, left: (width - WORLD_WIDTH * scale) / 2, top: (height - WORLD_HEIGHT * scale) / 2 };
}

export function worldPoint(point, width, height) {
  const { scale, left, top } = atlasTransform(width, height);
  return { x: left + point.x * scale, y: top + point.y * scale };
}

export function atlasPoint(x, y, width, height) {
  const { scale, left, top } = atlasTransform(width, height);
  const worldX = (x - left) / scale;
  const worldY = (y - top) / scale;
  if (worldX < 0 || worldY < 0 || worldX > WORLD_WIDTH || worldY > WORLD_HEIGHT) return null;
  return { x: worldX, y: worldY };
}

let cachedAtlas;
function atlasMap() {
  if (cachedAtlas) return cachedAtlas;
  cachedAtlas = groundCanvas(COLUMNS, ROWS);
  const ctx = cachedAtlas.getContext('2d');
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLUMNS; col++) {
      const tile = terrain[row * COLUMNS + col];
      const vary = noise(col, row, 28) > .64;
      if (tile === OCEAN && vary) ctx.fillStyle = '#2a5560';
      else if (tile === FOREST && vary) ctx.fillStyle = '#55795a';
      else if (tile === MEADOW && vary) ctx.fillStyle = '#899d70';
      else ctx.fillStyle = atlasColors[tile];
      ctx.fillRect(col, row, 1, 1);
    }
  }
  return cachedAtlas;
}

function mapMarker(ctx, point, color, size = 5) {
  rect(ctx, point.x - size / 2 - 1, point.y - size / 2 - 1, size + 2, size + 2, '#283a36');
  rect(ctx, point.x - size / 2, point.y - size / 2, size, size, color);
  rect(ctx, point.x - 1, point.y - 1, 2, 2, '#334a42');
}

export function drawAtlas(ctx, width, height, player, { waypoint, stop, route } = {}) {
  const { scale, left, top } = atlasTransform(width, height);
  const pixelSize = Math.max(1, Math.floor(width / 250));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  rect(ctx, 0, 0, width, height, '#28515c');
  ctx.drawImage(atlasMap(), Math.round(left), Math.round(top), Math.ceil(WORLD_WIDTH * scale), Math.ceil(WORLD_HEIGHT * scale));

  for (let y = 4; y < height; y += 11 * pixelSize) {
    for (let x = 4; x < width; x += 15 * pixelSize) {
      const world = atlasPoint(x, y, width, height);
      if (!world || tileAt(world.x, world.y) !== OCEAN || noise(x, y, 33) < .44) continue;
      rect(ctx, x, y, 4 * pixelSize, pixelSize, '#35636c');
      rect(ctx, x + 2 * pixelSize, y + 2 * pixelSize, 3 * pixelSize, pixelSize, '#2d5b65');
    }
  }

  if (route?.length > 1) {
    for (let i = 1; i < route.length; i++) {
      const a = worldPoint(route[i - 1], width, height);
      const b = worldPoint(route[i], width, height);
      pixelLine(ctx, a.x, a.y, b.x, b.y, pixelSize, '#efd783');
    }
  }

  const big = width >= 400;
  ctx.font = `bold ${big ? 12 : 8}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (const region of REGIONS) {
    const point = worldPoint(region, width, height);
    mapMarker(ctx, point, region.color, 5 * pixelSize);
    const name = region.name.toUpperCase();
    const lines = big ? [name] : name.split(' ');
    const lineHeight = big ? 13 : 9;
    const y = Math.round(point.y - 5 * pixelSize);
    const x = Math.round(point.x);
    const labelWidth = Math.max(...lines.map(line=>ctx.measureText(line).width))+5;
    rect(ctx,x-labelWidth/2,y-lines.length*lineHeight,labelWidth,lines.length*lineHeight+1,'#293d3a');
    ctx.fillStyle = '#fff0cf';
    for (const [index,line] of lines.entries()) {
      ctx.fillText(line,x,y-(lines.length-index-1)*lineHeight);
    }
  }

  if (waypoint) mapMarker(ctx, worldPoint(waypoint, width, height), '#f1a57c', 7 * pixelSize);
  if (stop) mapMarker(ctx, worldPoint(stop, width, height), '#f6d97e', 7 * pixelSize);
  if (player) mapMarker(ctx, worldPoint(player, width, height), '#e7f2ce', 5 * pixelSize);
  ctx.restore();
}
