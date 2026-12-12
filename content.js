import { NEW_RESIDENTS } from './consultations.js';

export const PEOPLE = {
  ...NEW_RESIDENTS,
  flora: {
    name: 'Dr. Flora', role: 'Roof engineer', color: '#80c986',
    hello: ['Rain from the bakery roof floods the school crossing.'],
    tour: ['I watched the rain run off Teo’s Bakery. Come see where it went.', 'See the dark line? Rain covered half the crossing when Nia and her grandmother came here.']
  },
  nia: {
    name: 'Nia', role: 'Student', color: '#ffd07a',
    hello: ['I have to walk through a puddle to get home.']
  },
  teo: {
    name: 'Teo', role: 'Bakery supplier', color: '#d5a177',
    hello: ['I bring flour to the bakery. I need somewhere to park.']
  },
  woody: {
    name: 'Woody', role: 'Forest ranger', color: '#b3bd74',
    hello: ['Deer need a safe way to cross this road.'],
    tour: ['I know where the deer stopped. Follow me.', 'The deer turned back here. The Deer Tunnel is open. Deer need trees to hide behind on both sides. Crossing on the road is dangerous.']
  },
  farmer: {
    name: 'Ada', role: 'Orchard keeper', color: '#f0bf80',
    hello: ['I need this lane open for my apple cart.']
  },
  river: {
    name: 'River', role: 'Wetland keeper', color: '#6fc7bd',
    hello: ['Muddy rain and clean spring water flow past each other here.'],
    tour: ['I look at both kinds of water from the gates after every storm.', 'The clear water comes from the Clean Spring. The reeds in the Reed Basin slow muddy rain so the mud can drop to the bottom.']
  },
  boater: {
    name: 'Jules', role: 'Ferry hand', color: '#89b7e8',
    hello: ['The ferry needs clear water and a landing that stays open.']
  },
  terra: {
    name: 'Terra', role: 'Water mechanic', color: '#e9a577',
    hello: ['It rained, but both tanks are still empty.'],
    tour: ['I will show you where I found the puddle. It is right beside the tanks.', 'Rain from the roof missed both tanks. One tank is for homes and one is for Sam’s trees. Extra water can drain into the gravel.']
  },
  nurser: {
    name: 'Sam', role: 'Tree grower', color: '#e4c374',
    hello: ['I need rainwater to keep the young trees alive.']
  },
  captain: {
    name: 'Captain Coral', role: 'Ferry captain', color: '#f6b082',
    hello: ['Waves are wearing away the shore next to our ferry.'],
    tour: ['I used to tie up beside a step at Main Dock. Waves washed it away.', 'The tide reached that dark mark. Mud held where mangrove roots grew. Water washed away the bare patches.']
  },
  coral: {
    name: 'Mira', role: 'Shore keeper', color: '#f1ca88',
    hello: ['I have trees for the wet mud and grass for the dry sand.']
  },
  mayor: {
    name: 'Mayor Green', role: 'Mayor', color: '#d7aee3',
    hello: ['I am glad you are here. Last time it rained, I saw Nia and her grandmother turn back at Nia’s School Crossing. Dr. Flora was there watching where the rain went.'],
    tour: ['Follow me. I will show you both problems.', 'Children walk here after school. Rain flows downhill from the car park and floods Orin’s shop.']
  },
  student: {
    name: 'Leena', role: 'Student organizer', color: '#e2a2aa',
    hello: ['Our walk home from school has almost no shade.']
  }
};

export const PROJECTS = {
  urban: {
    id: 'urban', title: 'Keep the Crossing Dry', region: 'Urban City',
    lead: 'flora', neighbors: ['nia', 'teo'],
    problem: 'Rain from Teo’s Bakery floods Nia’s School Crossing. A planted roof can hold some rain and slow the rest.',
    agreements: [
      {id: 'curb', title: 'Drain to the Curb Channel', reply: 'Let us send water by the curb.', line: 'Teo can still unload flour out front. I want to see how much rain the Curb Channel can carry in a storm.'},
      {id: 'garden', title: 'Drain to the Courtyard Garden', reply: 'Let us send water to the courtyard.', line: 'The Courtyard Garden can hold more rain. I will tell Teo to give himself extra time to unload in the back alley.'}
    ],
    objective: 'Build a planted roof and send rain away from the crossing.',
    fieldNote: 'Open the Roof Workshop. Add the sheet, drain mat, soil and plants from bottom to top. Set soil to 12–16 cm and pick the agreed drain.',
    side: {
      title: 'Flowers for Bees', description: 'Plant flowers in the empty planter by the bakery.',
      action: 'Plant flowers', success: 'The planter is blooming.'
    }
  },
  forest: {
    id: 'forest', title: 'Help Deer Cross', region: 'Forest Frontier',
    lead: 'woody', neighbors: ['farmer'],
    problem: 'The Deer Tunnel goes under the road. Deer turn back because there are too few trees to hide behind on the way to the woods.',
    agreements: [
      {id: 'brook', title: 'Plant along the tunnel and cart lane', reply: 'Let us plant along the tunnel and cart lane.', line: 'This gives deer more shelter as they use the tunnel. Ada will lose her cart lane and will need to take a longer route.'},
      {id: 'orchard', title: 'Use the willow route', reply: 'Let us use the willow route.', line: 'Ada can keep her cart lane. The willow gives the deer some shelter, but they still need trees near the tunnel.'}
    ],
    objective: 'Plant four young trees so deer can cross through the tunnel.',
    fieldNote: 'Follow Show steps for your chosen route. Add shelter on both sides of the tunnel.',
    side: {
      title: 'Food for Deer', description: 'Plant a shrub so deer can stop and eat after crossing.',
      action: 'Plant a food shrub', success: 'Deer have a place to stop and eat.'
    }
  },
  river: {
    id: 'river', title: 'Keep the Ferry Water Clear', region: 'Riverlands',
    lead: 'river', neighbors: ['boater'],
    problem: 'Rain washes mud from the hill toward Jules’s Ferry Steps, the Riverlands school ferry dock. The young fish need cleaner water too.',
    agreements: [
      {id: 'bend', title: 'Send rain through reeds', reply: 'Let us send the muddy rain through the reeds.', line: 'Remy will be glad to hear that. I will let Jules know the ferry steps might stay wet a little longer after a storm.'},
      {id: 'spillway', title: 'Split the rain flow', reply: 'Let us split the muddy rain between two paths.', line: 'I can see why Jules wants the steps clear. I will check on Remy’s fish after the next storm and see how much mud went past the reeds.'}
    ],
    objective: 'Turn three gates to keep the ferry water clean.',
    fieldNote: 'Send muddy rain through the reeds or split it, as agreed. Send the clean spring to the ferry. Open the high channel for extra rain.',
    side: {
      title: 'Shelter for Fish', description: 'Plant reeds at the edge of the small pool.',
      action: 'Plant reeds', success: 'Small fish have a place to hide.'
    }
  },
  dry: {
    id: 'dry', title: 'Fill the Rain Tanks', region: 'Drylands',
    lead: 'terra', neighbors: ['nurser'],
    problem: 'Rain misses the Home Tank and the Plant Tank. People carry water from the well, and Sam’s young trees dry out.',
    agreements: [
      {id: 'households', title: 'Fill the Home Tank first', reply: 'Let us fill the home tank first.', line: 'Vale will be relieved. I will explain to Sam that the first of a small shower will go to the houses.'},
      {id: 'nursery', title: 'Fill the Plant Tank first', reply: 'Let us fill the plant tank first.', line: 'Sam’s young trees are drying out. I will tell Vale that people may still need the well if it only rains a little.'}
    ],
    objective: 'Fit five pipes to fill both tanks and drain extra rain.',
    fieldNote: 'Start at the roof and follow the pipe markers. Use bent pipes at corners, a T-shaped pipe where the line splits, and straight pipes between them.',
    side: {
      title: 'Keep the Soil Damp', description: 'Cover the soil around Sam’s young trees so it stays damp.',
      action: 'Cover the soil', success: 'The young trees need less watering.'
    }
  },
  coast: {
    id: 'coast', title: 'Protect the Shore', region: 'Coastal Cove',
    lead: 'captain', neighbors: ['coral'],
    problem: 'Waves wash away mud and sand near Main Dock and the fish market. Plants can hold the shore while leaving space for the ferry.',
    agreements: [
      {id: 'landing', title: 'Keep the ferry at Main Dock', reply: 'Let us keep the ferry at its main dock.', line: 'I am glad my passengers can keep the short walk. I will talk to Mira about the part of the bank that has to stay open for the ferry.'},
      {id: 'dunes', title: 'Move the ferry to East Dock', reply: 'Let us move the ferry to the east dock.', line: 'I will tell my passengers that I am moving to East Dock. They will have a longer walk to the fish market. The plants can help hold the bank where I used to tie up.'}
    ],
    objective: 'Plant two mangroves in wet mud and two beach grasses in dry sand.',
    fieldNote: 'Pick two Mud patches for mangroves and two Sand hills for beach grass. Leave the ferry path open.',
    side: {
      title: 'Pick Up Fishing Line', description: 'Pick up the tangled fishing line by the shore.',
      action: 'Pick up the line', success: 'Shorebirds can look for food safely.'
    }
  },
  metro: {
    id: 'metro', title: 'Cool the Walk and Protect Shops', region: 'Eco Metropolis',
    lead: 'mayor', neighbors: ['student'],
    problem: 'Children walk home in the sun along the School Walk. Rain runs downhill from the Car Park into Orin’s shop.',
    agreements: [
      {id: 'shade', title: 'Shade the school first', reply: 'Let us shade the school walk first.', line: 'I will tell Leena the first crew is planting trees on the School Walk. I will stop by Orin’s shop and tell him his rain work is still on the list.'},
      {id: 'runoff', title: 'Protect the shops first', reply: 'Let us protect the shops first.', line: 'I will tell Orin that the first crew is working on the rain. I will tell Leena when a crew can plant trees along the School Walk.'}
    ],
    objective: 'Use three crews to shade the walk and catch rain before it floods the shops.',
    fieldNote: 'Put trees by the school, plants on the warehouse roof and a rain garden by the low shop steps. Send the first crew to the job you promised.',
    side: {
      title: 'Add a Bike Rack', description: 'Put a bike rack beside the school path.',
      action: 'Add the bike rack', success: 'Students have a place to park their bikes.'
    }
  }
};

export const THREADS = [
  {id:'welcome', title:'Mayor Green', kind:'Direct', unread:true,
    entries:[
      {sender:'Mayor Green',text:'Welcome to Greenhaven. I have been helping at Teo’s Bakery after the rain.'},
      {sender:'Mayor Green',text:'Dr. Flora is by Nia’s School Crossing. She stayed to see where the rain went.'},
    ],
    replies:[{id:'start',text:'I will see what she found.',response:'I think Nia was there too. She and her grandmother had to go the long way.'}]},
  {id:'urban', title:'Urban City · School Crossing', kind:'Group', unread:true,
    entries:[
      {sender:'Nia',text:'My grandmother and I went the long way home again. We could see her house from Nia’s School Crossing, but rain covered all the stripes.'},
      {sender:'Teo',text:'I saw you from the truck. My truck was full of flour. I had no room to give you a ride.'},
    ],
    replies:[{id:'photo',text:'Where does all that water come from?',response:'Nia: The pipe on Teo’s Bakery. It gets louder as the rain gets heavier. Then the puddle covers more of the crossing.'}]},
  {id:'teo', title:'Teo', kind:'Direct', unread:false,
    entries:[
      {sender:'Teo',text:'I tried unloading from the back alley this morning. My cart fits around the corner if I take one sack at a time.'},
    ],
    replies:[{id:'bay',text:'Could you do that on a busy morning?',response:'It would slow me down. I would have to start work earlier, but I could still get the flour there.'}]},
  {id:'forest', title:'Deer Tunnel', kind:'Group', unread:false,
    entries:[
      {sender:'Woody',text:'I saw a deer leave the woods above the road and turn back at the Deer Tunnel. It had nowhere to hide.'},
      {sender:'Ada',text:'I take my apples to market on Ada’s Cart Lane below the Deer Tunnel. Trees will help deer, but I cannot get my cart through if they grow across my lane.'},
    ],
    replies:[{id:'tracks',text:'Where was the deer going?',response:'Woody: The deer was trying to reach the trees on the other side. The tunnel is the safe way across.'}]},
  {id:'river', title:'Riverlands · School Ferry', kind:'Group', unread:false,
    entries:[
      {sender:'Jules',text:'The bottom step at Jules’s Ferry Steps was underwater on my first trip. That is the school ferry dock in Riverlands. I picked up the children higher up the dock.'},
      {sender:'River',text:'I could see stones in the Clean Spring. Rain coming down the hill past the Muddy Water Gate was so brown I could not see my boots.'},
    ],
    replies:[{id:'spring',text:'Why is the spring clear and the rain brown?',response:'River: Rain brings mud down from the hill. When it slows in the Reed Basin, the mud drops to the bottom.'}]},
  {id:'dry', title:'Rain Tanks', kind:'Group', unread:false,
    entries:[
      {sender:'Sam',text:'I moved the smallest trees into the shade again. I only had enough water for two trays.'},
      {sender:'Terra',text:'After last night’s rain I hoped we would have enough for all of them. I found both tanks empty this morning.'},
    ],
    replies:[{id:'overflow',text:'Where did the rain go?',response:'Terra: It spilled from the Roof Pipe onto the ground. None made it to the Home Tank or the Plant Tank.'}]},
  {id:'coast', title:'Coastal Cove · Ferry', kind:'Group', unread:false,
    entries:[
      {sender:'Captain Coral',text:'Waves washed away another step at Main Dock. People asked if I would move the Coastal Cove ferry to East Dock, farther from the fish market.'},
      {sender:'Mira',text:'The mud beside Main Dock is washing away. The patch with mangrove roots has stayed in place.'},
    ],
    replies:[{id:'lane',text:'Would the trees have more room if the ferry moved east?',response:'Mira: They could grow across the old boat lane. I know some passengers would miss the shorter walk.'}]},
  {id:'metro', title:'School & Shops', kind:'Group', unread:false,
    entries:[
      {sender:'Leena',text:'We stopped under the bus shelter on our way home again. The School Walk past the Car Park is hot in the afternoon.'},
      {sender:'Mayor Green',text:'I saw rain run downhill from the Car Park to Orin’s Market Steps. Orin was already lifting boxes off his bottom shelf.'},
    ],
    replies:[{id:'walk',text:'Are the shops and the school walk on the same street?',response:'Leena: Yes. We leave the school, pass the Car Park, and walk by the shops at the bottom of the hill.'}]},
];

// Spoken at the site and sent in the phone chat, so both reflect the same work.
export function residentOutcome(region, id, result, progress) {
  const plan = progress.plans[region] || {};
  if (region === 'urban') {
    const dry = result.safeOutlet ?? ['curb','garden'].includes(plan.outlet);
    if (id === 'teo') return plan.outlet === 'garden'
      ? 'I took the flour through the back alley. It took longer, but I got every sack inside.'
      : plan.outlet === 'curb'
        ? 'I could unload the flour at my usual spot out front. I saw water flow along the Curb Channel.'
        : 'Rain still ran past my delivery spot. I kept the flour off the wet ground.';
    if (id === 'nia') return dry
      ? 'My grandmother and I could use Nia’s School Crossing. We got to her house without going the long way.'
      : 'Rain still covered Nia’s School Crossing. My grandmother and I went around.';
    return (result.rooted && result.depthWorks
      ? 'I saw the plants and soil hold some of the rain.'
      : 'The roof still needs work before it can hold enough rain.')+
      (dry ? ' The drain carried extra water away from the crossing.' : ' Rain still reached Nia’s School Crossing.');
  }
  if (region === 'forest') {
    const blocked = result.cartBlocked ?? plan['forest-6']==='native';
    const crossed = result.deerCrossed ?? result.quality>=.7;
    if (id==='farmer') return (crossed ? 'I saw the deer reach the woods below the road. ' : 'I still have not seen deer reach the woods below the road. ')+
      (blocked ? 'Trees block Ada’s Cart Lane. I have to take the long way to market.' : 'I can still take my apple cart to market along my lane.');
    if (id==='woody') return crossed
      ? 'The deer went through the Deer Tunnel and got back to the woods. '+(blocked ? 'The trees helped, but Ada lost her cart lane.' : 'Ada can still get through with her cart.')
      : 'The deer turned back. They still need more trees to hide behind near the Deer Tunnel.';
    return crossed
      ? 'I found tracks below the Deer Tunnel. '+(blocked ? 'The trees along the cart lane gave the deer cover.' : 'The deer made it without trees across Ada’s lane.')
      : 'I found tracks above the road, but none in the woods below.';
  }
  if (region === 'river') {
    const split = result.split ?? plan['river-1']==='split';
    const reed = result.reed ?? (split || plan['river-1']==='reeds');
    const clean = result.spring ?? plan['river-2']==='landing';
    if (id==='boater') return (clean ? 'Clean spring water reached my dock. ' : 'I did not see any clean spring water at Jules’s Ferry Steps. ')+
      (split ? 'The bottom step cleared sooner. I could meet the children lower down.' : 'I checked the bottom step before picking up the children.');
    if (id==='remy') return split ? 'Some mud still passed the reeds. I could see a few young fish in the clearer part of the pool.'
      : reed ? 'Mud settled in the Reed Basin. I could see young fish in the shallows again.' : 'Too much mud went past the reeds. I could not see the young fish.';
    return (reed ? 'I saw mud settle among the reeds.' : 'The reeds did not get a chance to slow the muddy rain.')+
      (clean ? ' I saw clean water reach Jules’s Ferry Steps.' : ' The Clean Spring did not feed Jules’s Ferry Steps.');
  }
  if (region === 'dry') {
    const home = result.home ?? (plan['dry-1']==='elbow' && plan['dry-2']==='straight' && plan['dry-3']==='tee');
    const plant = result.plant ?? (home && plan['dry-4']==='elbow');
    if (id==='nurser') return plant ? 'The Plant Tank got rain. I could water the young trees.' : 'The Plant Tank stayed empty. I moved the smallest trees into the shade.';
    if (id==='vale') return home ? 'The Home Tank got rain. Some of my neighbors did not need to walk to the well.' : 'The Home Tank stayed empty. I left a jug out for my neighbors.';
    return home && plant ? 'I saw rain reach both tanks from the Roof Pipe.' :
      home ? 'Rain got to the Home Tank. The pipe to the Plant Tank was still dry.' : 'Rain spilled onto the ground before it reached either tank.';
  }
  if (region === 'coast') {
    const east = result.movedLanding ?? progress.agreements.coast==='dunes';
    const blocked = result.blocked ?? (!east && Boolean(plan['coast-7']));
    if (id==='bea') return east
      ? 'The walk from East Dock is longer. Most passengers come in from the east and miss Harbor Fish Stall. I will take a basket of fish out to meet them.'
      : blocked ? 'Plants slowed the ferry down at Main Dock. I waited longer for people to reach my stall.' : 'People still pass my stall on the way from Main Dock to the fish market.';
    if (id==='captain') return east ? 'I tied up at East Dock. Old Boat Lane is free for plants now.' :
      blocked ? 'I could not bring the ferry all the way in. Plants are blocking Boat Lane.' : 'I could still tie up at Main Dock. The boat lane was clear.';
    return (result.heldShore ?? result.quality>=.9)
      ? 'The mangrove roots held the wet mud. The beach grass kept the dry sand in place.'
      : 'I saw waves wash away bare parts of the shore. Some spots still need plants that can grow there.';
  }
  if (region === 'metro') {
    const shade = result.shade ?? (plan['metro-1']==='trees' || plan['metro-5']==='trees');
    const dry = result.shopDry ?? ((plan['metro-2']==='roof' || plan['metro-3']==='paving' || plan['metro-6']==='paving') &&
      (plan['metro-4']==='garden' || plan['metro-6']==='garden'));
    if (id==='student') return shade ? 'We had shade on the School Walk. Nobody had to squeeze under the bus shelter.' : 'We still stopped at the bus shelter to get out of the sun.';
    if (id==='orin') return dry ? 'It rained, but my shop stayed dry. I did not have to move my boxes.' : 'Rain still reached my shop. We kept the boxes off the floor.';
    return (shade ? 'The School Walk had shade. ' : 'Children still needed shade on the School Walk. ')+
      (dry ? 'Orin’s shop stayed dry.' : 'Rain still reached Orin’s shop.');
  }
  return result.detail;
}

export const ENCYCLOPEDIA = [
  {
    title: 'A roof that holds rain',
    body: 'Plants and soil hold some rain. The sheet keeps water out of the building. The mat sends extra rain to the drain.',
    quiz: {
      question: 'A planted roof keeps plants alive, but stains appear on the ceiling after rain. What should you check first?',
      options: ['The waterproof layer', 'The tree tops', 'The curb paint'], answer: 0
    }
  },
  {
    title: 'Helping deer cross',
    body: 'The tunnel lets deer cross under the road. Trees give them cover on the way in and out.',
    quiz: {
      question: 'Deer turn back at a bare spot before the tunnel. What helps?',
      options: ['A wider road', 'Trees at the open gap', 'More shelter well behind the deer'], answer: 1
    }
  },
  {
    title: 'Cleaning muddy water',
    body: 'Slow muddy rain in shallow water so mud can sink. Keep the clean spring on its own path to the ferry.',
    quiz: {
      question: 'Rain made one channel muddy. How can the spring stay clear?',
      options: ['Join both above the landing', 'Block the spring until summer', 'Keep the spring in a separate channel'], answer: 2
    }
  },
  {
    title: 'Saving rain in tanks',
    body: 'Pipes bring rain from the roof to the tanks. A low drain sends extra water to gravel, where it can soak in.',
    quiz: {
      question: 'A storage tank fills before a heavy shower ends. Where can the extra water go?',
      options: ['A low gravel bed', 'A closed pipe', 'Uphill to the roof'], answer: 0
    }
  },
  {
    title: 'Plants for mud and sand',
    body: 'Mangrove trees grow in wet mud. Beach grass grows in dry sand. Both can stop waves from washing the shore away.',
    quiz: {
      question: 'Where should beach grass go?',
      options: ['In the boat lane', 'In dry sand', 'In wet mud'], answer: 1
    }
  },
  {
    title: 'Shade and dry shops',
    body: 'Trees shade the walk. A planted roof or paving that drains can catch some rain. A low garden catches water before it reaches shops.',
    quiz: {
      question: 'What should you check before digging a garden to catch rain from a car park?',
      options: ['Where rain from the car park flows', 'The school lunch menu', 'The tallest tree in the region'], answer: 0
    }
  }
];

export const FINALE = {
  title: 'The Greenhaven Project',
  introduction: [
    'A storm is coming. We have three teams ready. Send them to the places that need the most help.'
  ],
  objective: 'Check the six district test results. Send up to three crews to clear drains and paths or make small repairs.',
  fieldNote: 'Send help to places where your test went poorly.',
  stages: [
    {title: 'Hilltops', line: 'Rain starts on the ridge and reaches the roofs, tanks and woodland.'},
    {title: 'River and towns', line: 'The river rises and rain runs down the streets.'},
    {title: 'The shore', line: 'The tide rises at the ferry dock.'}
  ]
};

export const ENDINGS = {
  recovery: {
    title: 'A Greener Island',
    line: 'Your work helped the island recover. Explore Greenhaven to see the changes.',
    mayor: 'People are checking what held and what still needs work.'
  },
  mixed: {
    title: 'The Next Green Season',
    line: 'Some districts recovered, but others still need help.',
    mayor: 'The next crew can use your test results to see where to start.'
  },
  fragile: {
    title: 'A Place to Begin Again',
    line: 'The storm caused damage. People are helping each other rebuild.',
    mayor: 'Our crews still have work to do. I will share your test results with them.'
  }
};
