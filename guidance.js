const step = (id, value, text) => ({id,value,text});

const forestDirect = [
  step('forest-1','native','Plant a young tree at the Far Gap Above Road.'),
  step('forest-2','native','Plant a young tree at the Tunnel Entrance.'),
  step('forest-4','native','Plant a young tree at the Tunnel Exit.'),
  step('forest-6','native','Plant a young tree in Ada’s Cart Lane.'),
];

const forestWillow = [
  step('forest-7','native','Plant a young tree at Willow Route.'),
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

export const districtPlaces = {
  urban:['bakery','school-crossing','curb-channel','courtyard','site-urban'],
  forest:['brook-watch','deer-start','deer-tunnel','forest-4','deer-exit','forest-6','forest-7'],
  river:['muddy-hill','river-1','reed-basin','clean-spring','river-2','river-3','high-channel','low-bank','ferry-steps','fry-nursery'],
  dry:['roof-pipe','home-tank','plant-tank','gravel-drain'],
  coast:['main-dock','east-dock','coast-7','harbor-stall','dune-watch'],
  metro:['school-walk','metro-1','metro-2','metro-3','metro-4','low-market'],
  finale:['site-finale'],
};

export function projectGuide(region, agreement) {
  switch (region) {
    case 'urban':
      return {
        goal:'Keep the school crossing dry.',
        tip:'Plants and soil on Teo’s Bakery slow rain before it reaches Nia’s School Crossing. Choose where the extra rain goes.',
        steps:[
          {id:'site-urban',text:'From the bottom up: waterproof sheet, drain mat, soil, then plants.'},
          {id:'site-urban',text:'Set the soil to 12–16 cm. Shallow soil holds less water. Deep, wet soil can be too heavy for the roof.'},
          {id:'site-urban',text:agreement==='garden'?'Pick Courtyard Garden. It holds more rain. Teo unloads in the back alley.':'Pick Curb Channel. Teo keeps his front delivery spot.'},
        ],
      };
    case 'forest':
      return {
        goal:'Help the deer cross under the road.',
        tip:'Follow the arrows from Deer Start to the Deer Tunnel and on to Woods Below the Road. Trees on both sides give the deer places to hide.',
        steps:agreement==='brook'?forestDirect:forestWillow,
        caution:agreement==='brook'?'Use four trees. This plan blocks Ada’s Cart Lane.':'Use four trees. Keep Ada’s Cart Lane and the bare rock clear.',
      };
    case 'river':
      return {
        goal:'Keep water clear at Jules’s Ferry Steps.',
        tip:'Turn the three marked gates. Reeds slow muddy rain so mud can settle and fish get cleaner water. After you set the gates, follow the blue arrows to Jules’s Ferry Steps.',
        steps:[
          step('river-1',agreement==='spillway'?'split':'reeds',agreement==='spillway'?
            'At Muddy Water Gate, choose Split the flow.' : 'At Muddy Water Gate, choose Send to the reeds.'),
          step('river-2','landing','At Clean Spring Gate, choose Send to Jules’s Ferry Steps.'),
          step('river-3','spillway','At Extra Water Gate, choose Open the high channel.'),
        ],
        caution:agreement==='spillway'?'Splitting the flow can clear the steps sooner, but more mud passes the reeds.':'Sending all muddy rain through the reeds is better for the fish. The steps take longer to dry.',
      };
    case 'dry':
      return {
        goal:'Fill both tanks with rainwater.',
        tip:'Connect the Roof Pipe to the Home Tank, the Plant Tank, and the Gravel Drain.',
        caution:agreement==='nursery'?'The Plant Tank fills first. Both tanks still need a pipe.':'The Home Tank fills first. Both tanks still need a pipe.',
        steps:dry,
      };
    case 'coast':
      return {
        goal:'Keep waves from washing away the shore.',
        tip:'Plant two mangroves in dark, wet mud by the water. Plant two tufts of beach grass on light, dry sand higher up.',
        steps:agreement==='dunes'?[coast[0],step('coast-7','mangrove','Plant a mangrove at Old Boat Lane.'),...coast.slice(2)]:coast,
        caution:agreement==='dunes'?'Blue arrows show the route to East Dock. The old lane is free for planting.':'Blue arrows show the route to Main Dock. Keep Boat Lane clear.',
      };
    case 'metro': {
      const shade=step('metro-1','trees','At School Walk, plant trees to shade children on the way home.');
      const roof=step('metro-2','roof','At Warehouse Roof, add plants to hold rain before it reaches the street.');
      const garden=step('metro-4','garden','At Low Shop Steps, dig a rain garden to catch downhill rain.');
      return {
        goal:'Shade the school walk and keep the shops dry.',
        tip:agreement==='runoff'?'Send the first crew to hold rain at the roof or Car Park, or catch it in a garden.':'Send the first crew to plant trees along the School Walk.',
        steps:agreement==='runoff'?[roof,garden,shade]:[shade,roof,garden],
        caution:'Yellow arrows show the School Walk. Blue arrows show rain from the Car Park to Orin’s Market Steps. You have three crews. A new or changed job goes last.',
      };
    }
    default:
      return {goal:'Help Greenhaven through the storm.',tip:'Send up to three crews to places that still need help.',steps:[]};
  }
}
