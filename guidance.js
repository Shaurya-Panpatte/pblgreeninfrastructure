const step = (id, value, text) => ({id,value,text});

const forestDirect = [
  step('forest-1','native','Plant a young tree at the Far Gap Above Road.'),
  step('forest-2','native','Plant a young tree at the Tunnel Entrance.'),
  step('forest-4','native','Plant a young tree at the Tunnel Exit.'),
  step('forest-6','native','Plant a young tree in Ada’s cart lane.'),
];

const forestWillow = [
  step('forest-7','native','Plant a young tree at Willow route.'),
  step('forest-2','native','Plant a young tree at the Tunnel Entrance.'),
  step('forest-4','native','Plant a young tree at the Tunnel Exit.'),
  step('forest-5','native','Plant a young tree at the Far Gap Below Road.'),
];

const dry = [
  step('dry-1','elbow','Fit a bent pipe at the Roof corner.'),
  step('dry-2','straight','Fit a straight pipe at the Straight stretch.'),
  step('dry-3','tee','Fit a T-shaped pipe at the Split to both tanks.'),
  step('dry-4','elbow','Fit a bent pipe at the Plant tank corner.'),
  step('dry-5','straight','Fit a straight pipe at the Extra water drain.'),
];

const coast = [
  step('coast-1','mangrove','Plant a mangrove at Mud patch 1.'),
  step('coast-2','mangrove','Plant a mangrove at Mud patch 2.'),
  step('coast-4','grass','Plant beach grass at Sand hill 1.'),
  step('coast-5','grass','Plant beach grass at Sand hill 2.'),
];

export function projectGuide(region, agreement) {
  switch (region) {
    case 'urban':
      return {
        goal:'Keep the school crossing dry.',
        tip:'Open the Roof Workshop beside the crossing.',
        steps:[
          {id:'site-urban',text:'From the bottom up: waterproof sheet, drain mat, soil, then plants.'},
          {id:'site-urban',text:'Set the soil to 12–16 cm.'},
          {id:'site-urban',text:agreement==='garden'?'Pick Courtyard garden.':'Pick Curb channel.'},
        ],
      };
    case 'forest':
      return {
        goal:'Help the deer cross under the road.',
        tip:'Deer start above the road and cross through the tunnel. Plant trees on both sides so they can hide.',
        steps:agreement==='brook'?forestDirect:forestWillow,
        caution:agreement==='brook'?'Use four trees. This plan blocks Ada’s cart lane.':'Use four trees. Keep Ada’s cart lane and the bare rock clear.',
      };
    case 'river':
      return {
        goal:'Send clean water to the ferry.',
        tip:'Turn the three marked gates. Keep muddy rain separate from the clean spring.',
        steps:[
          step('river-1',agreement==='spillway'?'split':'reeds',agreement==='spillway'?
            'At Muddy Water Gate, choose Split the flow.' : 'At Muddy Water Gate, choose Send to the reeds.'),
          step('river-2','landing','At Clean Spring Gate, choose Send to the ferry.'),
          step('river-3','spillway','At Extra Water Gate, choose Open the high channel.'),
        ],
      };
    case 'dry':
      return {
        goal:'Fill both tanks with rainwater.',
        tip:'Start at the roof. Follow the five pipe markers down to the drain.',
        steps:dry,
      };
    case 'coast':
      return {
        goal:'Keep waves from washing away the shore.',
        tip:'Plant two mangroves in wet mud and two tufts of beach grass on dry sand.',
        steps:coast,
        caution:agreement==='dunes'?'Keep the new east ferry route clear.':'Keep the marked Boat Lane clear.',
      };
    case 'metro': {
      const shade=step('metro-1','trees','At School Walk, plant shade trees.');
      const roof=step('metro-2','roof','At Warehouse Roof, add a planted roof.');
      const garden=step('metro-4','garden','At Low Shop Steps, dig a rain garden.');
      return {
        goal:'Shade the school walk and keep the shops dry.',
        tip:agreement==='runoff'?'Send the first crew to a job that keeps rain away from the shops.':'Send the first crew to shade the school walk.',
        steps:agreement==='runoff'?[roof,garden,shade]:[shade,roof,garden],
        caution:'You have three crews. Click one job at each marked spot.',
      };
    }
    default:
      return {goal:'Help Greenhaven through the storm.',tip:'Send up to three crews to places that still need help.',steps:[]};
  }
}
