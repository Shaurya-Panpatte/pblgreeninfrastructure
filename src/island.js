export const TILE=16, COLS=106, ROWS=76;
export const centers=[[23,21],[53,21],[83,21],[23,53],[83,53],[53,53]];
export const pt=(x,y)=>({x:x*TILE+8,y:y*TILE+8});
const relative=(i,x,y)=>pt(centers[i][0]+x,centers[i][1]+y);
const sites=[
  [[-8,0],[6,4]], [[-5,-4],[1,4]], [[3,-4],[-5,4]],
  [[-8,2],[5,4]], [[6,3],[-5,4]], [[-8,0],[0,4],[8,4]]
];
const workers=[
  ['Nia','Teo'],['Lark','Rowan'],['Mira','Finn'],['Ada','Sol'],['Kit','Pearl'],['Inez','Bo','June']
];
const work=[
  null,
  {supply:'Native saplings', art:'sapling', hint:'A gap between the saplings matters. Imagine following the deer all the way to the opening and out the other side.', plots:[[-3,1],[-2,1],[-1,1],[1,1],[2,1],[-2,-2],[1,-2],[3,3]],need:[0,1,2,3,4]},
  {supply:'Wetland materials',art:'reed',hint:'The heaviest grit drops out first if you slow the inlet. The young reeds can take root in the shallow middle basin.',tools:['Settling gravel','Native reeds','Outlet pool'],plots:[[-5,-1],[-2,-1],[1,-1]],need:[0,1,2]},
  null,
  {supply:'Nursery plants',art:'sapling',hint:'Check which plants get flooded at high tide. Mangroves can take it. The grasses belong up where the sand stays dry.',tools:['Mangrove seedlings','Dune grass'],plots:[[2,0],[5,0],[8,0],[4,5]],need:[0,0,null,1]},
  null
];
export const mapPoints=i=>({
  npc:relative(i,-10,-2),
  sites:sites[i].map(([x,y])=>relative(i,x,y)),
  project:relative(i,10,1),
  supply:relative(i,-8,5),
  spots:work[i]?.plots.map(([x,y])=>relative(i,x,y))??[]
});
export {workers,work};
export const spawn=relative(0,-12,2);
export const regionAt=({x,y})=>centers.reduce((best,[cx,cy],i)=>{
  const d=Math.hypot(x/TILE-cx,y/TILE-cy);
  return d<best.distance?{index:i,distance:d}:best;
},{index:0,distance:Infinity}).index;
export const local=(i,x,y)=>relative(i,x,y);

export const conversations=[
  {
    lead:['The plaza still feels hot long after sunset. And the last shower left water halfway up my boots at the east curb.','Nia was working in the plaza. Teo saw where the water ended up. I could use another pair of eyes.'],
    sites:[
      ['I carry my lunch across this plaza, but there’s nowhere to sit in the shade. Try standing on the pale stones and then over by the dark paving.'],
      ['I swept the drain yesterday. The water was still coming faster than it could get away. It ran off the roofs and straight down this street.']
    ],
    plan:['Those rooftops are feeding the flood. The building owner left a cutaway model here so we can see what would happen if we planted one.'],
    after:['Look up. The roof has a garden now. When it rains, watch how much less water rushes down to Teo’s curb.']
  },
  {
    lead:['We used to see deer on both sides of this road. Now they turn around as soon as they run out of cover.','Lark saw the cleared slope. Rowan keeps an eye on the culvert near the road.'],
    sites:[
      ['After the last clearing, mud reached all the way to the path. Look at the stumps. There’s almost nothing left to hold the slope.'],
      ['I’ve seen tracks at the old tunnel. The deer walk right up to the opening, but the bare ground on each side sends them back.']
    ],
    plan:['The tunnel is still open. The nursery brought native saplings, so there’s a chance to bring the cover right up to both mouths.'],
    after:['Look toward the tunnel. The deer are using it now that there’s cover on both sides.']
  },
  {
    lead:['The channel turns brown whenever the uphill drains spill. Downstream, the river starts eating away at the bank.','Mira watches the banks. Finn knows which pipe starts running first.'],
    sites:[
      ['This footpath used to have another meter of bank beside it. Without roots the chunks of soil just peel away.'],
      ['The water comes out fast. I watched sand blow right past that first basin and end up in the river.']
    ],
    plan:['We have three shallow basins between Finn’s pipe and the river. If we can slow the water and give the sediment somewhere to settle, the outlet should run clearer.'],
    after:['The outlet is running clearer. Those shallow roots should also give young fish somewhere to shelter.']
  },
  {
    lead:['We went weeks without rain. When it finally came, almost all of it ran out of the settlement.','Ada checked the ground by the ridge. Sol watched the runoff from the roof.'],
    sites:[
      ['The ground here is hard from foot traffic. The puddles move downhill long before they have time to soak in.'],
      ['This roof sheds a lot of water in a storm. It all falls from the gutter right now. The nearest well takes hours to reach.']
    ],
    plan:['We have a roof, a spare cistern and a patch of suitable soil downhill. If we catch the next shower, we can keep some for the dry days.'],
    after:['There’s water in the cistern now. The planted basin will take the overflow when the tank fills.']
  },
  {
    lead:['High tide reaches closer to the houses than it used to. The dune has a gap where walkers cut through.','Kit follows the tidal edge. Pearl remembers what used to grow up on the ridge.'],
    sites:[
      ['I used to find young fish among roots in these shallows. The sheltered mud is still here. Out past the sandbar the current is much stronger.'],
      ['The wind opens that gap a little wider every week. There’s grass on the higher part of the ridge where the tide can’t reach it.']
    ],
    plan:['A nursery boat left mangroves and dune grass by the path. The open channel has to keep carrying the tide.'],
    after:['The new plants have roots in the right places. Look at the sheltered mud and then at the grass up on the ridge.']
  },
  {
    lead:['The new district is busy, but the sidewalks bake and the drains struggle. Everything uphill feeds the same low basin.','Inez walks to school here. Bo works by the parking court, and June measures the water downslope.'],
    sites:[
      ['The short way to school crosses this sidewalk. By afternoon I always go around the block for shade.'],
      ['Look at the parking court in the rain. The whole thing drains onto the street. The library roof adds even more.'],
      ['Water from the entire neighborhood reaches this basin. It rises too quickly for the outflow pipe to keep up.']
    ],
    plan:['The town model includes the roofs, the sidewalk, the parking court and the outlet. We can see where each improvement would actually help.'],
    after:['The walk to school is cooler. The roofs, parking court and planted basin share the load when it rains.']
  }
];
export const locals=[
  ['Mae','We get runoff here, but my brother in Riverlands says the water near his dock goes brown first. The east road will take you there.'],
  ['Fern','Terra is in the dry settlement southwest of here. They can go weeks without enough rain.'],
  ['Eli','The dunes at Coastal Cove have a gap in them. You can get there by following the river road south.'],
  ['Ren','The forest north of the central road has an old underpass. Woody says the deer hardly use it anymore.'],
  ['Skye','Over in Eco Metropolis, Inez takes the long way to school just to find some shade. It’s west along the coast road.'],
  ['Ollie','Dr. Flora in Urban City can tell you which curb floods first. Follow the central road northwest.']
];
