import { NEW_RESIDENTS } from './consultations.js';

export const PEOPLE = {
  ...NEW_RESIDENTS,
  flora: {
    name: 'Dr. Flora', role: 'Roof engineer', color: '#80c986',
    hello: ['Rain from the bakery roof floods the school crossing.'],
    tour: ['I was here when it rained. I can show you where it went.', 'There’s the dark line I was talking about. The water was still halfway across the stripes when Nia came through with her grandmother.'],
    after: {
      excellent: 'I stood by the bakery through the whole shower. The water went around us, and Nia didn’t have to stop at the crossing.',
      mixed: 'I saw less water come across the stripes. There’s still a puddle by the curb, right where Gran likes to step.',
      poor: 'I watched the water take the same path across the street. There’s a wet mark on the bakery wall now, too.'
    }
  },
  nia: {
    name: 'Nia', role: 'School commuter', color: '#ffd07a',
    hello: ['I have to walk through a puddle to get home.'],
    after: {
      excellent: 'Gran and I walked straight across after school. We got to her house early enough to finish the cake before dinner.',
      mixed: 'We stayed on the dry edge. Gran went first and told me which part of the curb wasn’t slippery.',
      poor: 'We took the long way again. Gran says she likes the walk, but she sat down as soon as we got in.'
    }
  },
  teo: {
    name: 'Teo', role: 'Bakery supplier', color: '#d5a177',
    hello: ['I bring flour to the bakery. I need somewhere to park.'],
    after: {
      excellent: 'I got all the flour in with dry cuffs. The baker was still waiting for the oven to warm up when I finished.',
      mixed: 'We managed to get the flour in. I had to hold the trolley steady while one wheel went through the puddle.',
      poor: 'I put the sacks on crates until the water went down. I can’t leave them on a wet floor or we’ll lose the whole delivery.'
    }
  },
  woody: {
    name: 'Woody', role: 'Forest ranger', color: '#b3bd74',
    hello: ['Deer need a safe way to cross this road.'],
    tour: ['I know the stretch where she stopped. It’s just past these trees.', 'Those tracks bend back toward the woods. From here I can see the tunnel is clear, but there’s open ground on both sides. Crossing the road above it would leave her right out in the open.'],
    after: {
      excellent: 'I watched the doe disappear under the road. A moment later she came out below and headed straight into the woods.',
      mixed: 'She got quite close this time. Then she looked out across the bare patch and went back the way she came.',
      poor: 'The tracks stop in the same place as before. I waited another hour, but she never came as far as the entrance.'
    }
  },
  farmer: {
    name: 'Ada', role: 'Orchard keeper', color: '#f0bf80',
    hello: ['I need this lane open for my apple cart.'],
    after: {
      excellent: 'My cart got through, and so did the deer.',
      mixed: 'My cart still fits. The deer need more cover.',
      poor: 'I can still get through, but the deer use the road.'
    }
  },
  river: {
    name: 'River', role: 'Wetland steward', color: '#6fc7bd',
    hello: ['Muddy rain and clean spring water flow past each other here.'],
    tour: ['The two streams are easier to tell apart from the gates. I always come here after a storm.', 'See the clear water by the landing? That’s from the spring. There was brown water all along this bank yesterday, except in the quiet patch behind the reeds.'],
    after: {
      excellent: 'The reeds caught mud. The ferry water stayed clear.',
      mixed: 'The reeds caught some mud. Water still spilled in one spot.',
      poor: 'Mud went past the reeds. We’ll use the other landing.'
    }
  },
  boater: {
    name: 'Jules', role: 'Ferry hand', color: '#89b7e8',
    hello: ['The ferry needs clear water and a landing that stays open.'],
    after: {
      excellent: 'The water was clear enough to see the stones.',
      mixed: 'We can still launch from the lower step.',
      poor: 'I moved the ferry to the other landing.'
    }
  },
  terra: {
    name: 'Terra', role: 'Water mechanic', color: '#e9a577',
    hello: ['It rained, but both tanks are still empty.'],
    tour: ['I’ll show you where I found the puddle. It’s right beside the tanks.', 'The rain came off that roof and missed both tanks. The home tank sits near the path, and Sam’s is up by the young trees. The gravel down there was the only place the puddle finally drained away.'],
    after: {
      excellent: 'I heard rain start last night and went out with a lantern. Both tanks were filling, and the gravel got the water that spilled over.',
      mixed: 'There’s enough water in one tank to use. A pipe on the other side stayed dry even when the rain was at its heaviest.',
      poor: 'I checked both tanks before breakfast. There was a puddle on the ground again and hardly anything in either tank.'
    }
  },
  nurser: {
    name: 'Sam', role: 'Seedling grower', color: '#e4c374',
    hello: ['I need rainwater to keep the young trees alive.'],
    after: {
      excellent: 'I watered all the trees. There’s water left for the houses.',
      mixed: 'I’ll move the smallest trees into the shade to save water.',
      poor: 'We’ll water the smallest trees first.'
    }
  },
  captain: {
    name: 'Captain Coral', role: 'Coastal ferry skipper', color: '#f6b082',
    hello: ['Waves are wearing away the shore next to our ferry.'],
    tour: ['I can show you the step we lost. It’s where I tie up in the mornings.', 'That dark mark is where the tide came up last night. The sand higher up was still dry. The roots behind the dock held, but there’s bare mud here where the ferry turns.'],
    after: {
      excellent: 'The ferry got in safely. The shore held.',
      mixed: 'The ferry got in slowly. Some sand still washed away.',
      poor: 'I’m using the east steps while we clear the landing.'
    }
  },
  coral: {
    name: 'Mira', role: 'Dune keeper', color: '#f1ca88',
    hello: ['I have trees for the wet mud and grass for the dry sand.'],
    after: {
      excellent: 'The trees and grass held the sand in place.',
      mixed: 'Some plants held. We can save a few others.',
      poor: 'Many plants washed out. I marked how high the tide came.'
    }
  },
  mayor: {
    name: 'Mayor Green', role: 'Island coordinator', color: '#d7aee3',
    hello: ['I’m glad you’re here. Last time it rained, I saw Nia and her gran turn back at the crossing. Flora was out there watching where the water went.'],
    tour: ['I’ve been meaning to walk that block with someone who can see both sides of it.', 'The children come this way from school. Whoever built the street gave rain a very easy path downhill. It ends right where Orin sets out his fruit boxes.'],
    after: {
      excellent: 'The walk is cooler and the shops stayed dry.',
      mixed: 'Part of the block is better. We know where to help next.',
      poor: 'The shops still need sandbags when it rains.'
    }
  },
  student: {
    name: 'Leena', role: 'Student organizer', color: '#e2a2aa',
    hello: ['Our walk home from school has almost no shade.'],
    after: {
      excellent: 'We stopped under the trees on the way home. Nobody had to squeeze under the bus shelter this time.',
      mixed: 'Part of the walk was cooler. We still hurried across the last bit because the pavement was so hot.',
      poor: 'We’re still stopping at the bus shelter. Our teacher asked why we didn’t take the bus, so we told her.'
    }
  }
};

export const PROJECTS = {
  urban: {
    id: 'urban', title: 'Keep the Crossing Dry', region: 'Urban City',
    lead: 'flora', neighbors: ['nia', 'teo'],
    problem: 'Rain from a bakery roof floods the crossing children use to get home from school.',
    agreements: [
      {id: 'curb', title: 'Water by the curb', reply: 'Let’s send water by the curb.', line: 'I think that can work. Teo gets to keep his space, and the rain has somewhere to go. I’m curious how much that curb can hold when we get a really heavy shower.'},
      {id: 'garden', title: 'Water to the courtyard', reply: 'Let’s send water to the courtyard.', line: 'Nia will be glad to hear it. I’ll tell Teo we’ve settled on the courtyard so he has time to work out his deliveries.'}
    ],
    objective: 'Build a planted roof and send rain away from the crossing.',
    fieldNote: 'Open the Roof Workshop. Add the sheet, drain mat, soil and plants from bottom to top. Set soil to 12–16 cm and pick the agreed drain.',
    side: {
      title: 'Flowers for Bees', description: 'Plant flowers in the empty planter by the bakery.',
      action: 'Plant flowers', success: 'The planter is blooming.'
    },
    outcomes: {
      excellent: 'The roof worked. The crossing is dry.',
      mixed: 'Less water reached the crossing. There’s still a puddle.',
      poor: 'Rain still reached the crossing. I marked where it went.'
    }
  },
  forest: {
    id: 'forest', title: 'Help Deer Cross', region: 'Forest Frontier',
    lead: 'woody', neighbors: ['farmer'],
    problem: 'Deer turn back at the open ground around a tunnel meant to get them safely under the road.',
    agreements: [
      {id: 'brook', title: 'Plant by the stream', reply: 'Let’s plant along the stream.', line: 'I’ve seen enough tracks along the water to feel good about that route. I’ll tell Ada we’re working near the stream so she knows why the wet-weather path is tight.'},
      {id: 'orchard', title: 'Plant by the orchard', reply: 'Let’s plant along the orchard.', line: 'Ada will be relieved about the gate. I’ll come back at first light and see if the deer are following the orchard edge.'}
    ],
    objective: 'Plant four young trees so deer can cross through the tunnel.',
    fieldNote: 'Follow the dotted arrows. Plant at both gaps above the tunnel and both below. Leave the cart lane clear.',
    side: {
      title: 'Food for Deer', description: 'Plant a shrub so deer can stop and eat after crossing.',
      action: 'Plant a food shrub', success: 'Deer have a place to stop and eat.'
    },
    outcomes: {
      excellent: 'The deer went straight through the tunnel.',
      mixed: 'They made it partway, then turned back at a gap.',
      poor: 'They turned back before reaching the tunnel.'
    }
  },
  river: {
    id: 'river', title: 'Keep the Ferry Water Clear', region: 'Riverlands',
    lead: 'river', neighbors: ['boater'],
    problem: 'Muddy water from the hills reaches the dock where the school ferry picks up passengers.',
    agreements: [
      {id: 'bend', title: 'Send rain through reeds', reply: 'Let’s send the muddy rain through the reeds.', line: 'Remy will be glad to hear that. I’ll let Jules know the ferry steps might stay wet a little longer after a storm.'},
      {id: 'spillway', title: 'Split the rain flow', reply: 'Let’s split the muddy rain between two paths.', line: 'I can see why Jules wants the steps clear. I’ll check on Remy’s fish after the next storm and see how much mud went past the reeds.'}
    ],
    objective: 'Turn three gates to keep the ferry water clean.',
    fieldNote: 'Send muddy rain through the reeds or split it, as agreed. Send the clean spring to the ferry. Open the high channel for extra rain.',
    side: {
      title: 'Shelter for Fish', description: 'Plant reeds at the edge of the small pool.',
      action: 'Plant reeds', success: 'Small fish have a place to hide.'
    },
    outcomes: {
      excellent: 'The reeds caught mud. The ferry water stayed clear.',
      mixed: 'The reeds caught some mud. Water still spilled in one spot.',
      poor: 'Mud went past the reeds. We’ll use the other landing.'
    }
  },
  dry: {
    id: 'dry', title: 'Fill the Rain Tanks', region: 'Drylands',
    lead: 'terra', neighbors: ['nurser'],
    problem: 'Rainwater misses two storage tanks, leaving homes and a tree nursery short of water.',
    agreements: [
      {id: 'households', title: 'Fill homes first', reply: 'Let’s fill the home tank first.', line: 'Vale will be relieved. I’ll explain to Sam that the first of a small shower will go to the houses.'},
      {id: 'nursery', title: 'Fill the plant tank first', reply: 'Let’s fill the plant tank first.', line: 'Those young trees have had a rough summer. I’ll let Vale know the well might still get some use after a light shower.'}
    ],
    objective: 'Fit five pipes to fill both tanks and drain extra rain.',
    fieldNote: 'Start at the roof and follow the pipe markers. Use bent pipes at corners, a T-shaped pipe where the line splits, and straight pipes between them.',
    side: {
      title: 'Keep the Soil Damp', description: 'Cover the soil around Sam’s young trees so it stays damp.',
      action: 'Cover the soil', success: 'The young trees need less watering.'
    },
    outcomes: {
      excellent: 'Both tanks filled. Extra water went into the gravel.',
      mixed: 'We saved some water. Check the pipes that stayed dry.',
      poor: 'Most of the rain missed the tanks again.'
    }
  },
  coast: {
    id: 'coast', title: 'Protect the Shore', region: 'Coastal Cove',
    lead: 'captain', neighbors: ['coral'],
    problem: 'Waves are washing away the shore beside the passenger ferry dock and fish market.',
    agreements: [
      {id: 'landing', title: 'Keep the main dock', reply: 'Let’s keep the ferry at its main dock.', line: 'I’m glad my passengers can keep the short walk. I’ll talk to Mira about the part of the bank that has to stay open for the ferry.'},
      {id: 'dunes', title: 'Move the ferry east', reply: 'Let’s move the ferry to the east dock.', line: 'I’ll tell the morning passengers we’re moving east. It’ll be strange tying up somewhere else, but I’d like that bank to be here for the next ferry captain.'}
    ],
    objective: 'Plant two mangroves in wet mud and two beach grasses in dry sand.',
    fieldNote: 'Pick two Mud patches for mangroves and two Sand hills for beach grass. Leave the ferry path open.',
    side: {
      title: 'Pick Up Fishing Line', description: 'Pick up the tangled fishing line by the shore.',
      action: 'Pick up the line', success: 'Shorebirds can look for food safely.'
    },
    outcomes: {
      excellent: 'The ferry got in safely. The shore held.',
      mixed: 'The ferry got in slowly. Some sand still washed away.',
      poor: 'I’m using the east steps while we clear the landing.'
    }
  },
  metro: {
    id: 'metro', title: 'Cool the Walk and Protect Shops', region: 'Eco Metropolis',
    lead: 'mayor', neighbors: ['student'],
    problem: 'Children have little shade on the walk home from school, and rain from a parking lot floods nearby shops.',
    agreements: [
      {id: 'shade', title: 'Shade the school first', reply: 'Let’s shade the school walk first.', line: 'Leena will have some good news to take back to school. I’ll stop by Orin’s and let him know when the second crew can come.'},
      {id: 'runoff', title: 'Protect the shops first', reply: 'Let’s protect the shops first.', line: 'Orin can stop watching the sky every time he puts out a new crate. I’ll tell Leena the school’s shade is still on the list.'}
    ],
    objective: 'Use three crews to shade the walk and catch rain before it floods the shops.',
    fieldNote: 'Put trees by the school, plants on the warehouse roof and a rain garden by the low shop steps. Send the first crew to the job you promised.',
    side: {
      title: 'Add a Bike Rack', description: 'Put a bike rack beside the school path.',
      action: 'Add the bike rack', success: 'Students have a place to park their bikes.'
    },
    outcomes: {
      excellent: 'The walk is cooler and the shops stayed dry.',
      mixed: 'Part of the block is better. We know where to help next.',
      poor: 'The shops still need sandbags when it rains.'
    }
  }
};

export const THREADS = [
  {id:'welcome', title:'Mayor Green', kind:'Direct', unread:true,
    entries:[
      {sender:'Mayor Green',text:'Welcome to Greenhaven. I had planned to meet you at the ferry, but I’ve been helping the bakery clean up after the rain.'},
      {sender:'Mayor Green',text:'Flora is out by the crossing. She stayed to watch where the water went.'},
    ],
    replies:[{id:'start',text:'I’ll see what she found.',response:'I think Nia was there too. She and her gran had to go the long way.'}]},
  {id:'urban', title:'Bakery Crossing', kind:'Group', unread:true,
    entries:[
      {sender:'Nia',text:'Gran and I went the long way home again. We could see her house from the crossing, but the water went all the way across.'},
      {sender:'Teo',text:'I saw you from the truck. I would have offered a lift if the back seat hadn’t been full of flour.'},
    ],
    replies:[{id:'photo',text:'Where does all that water come from?',response:'Nia: The pipe on the bakery. It gets louder as the rain gets heavier, then the puddle keeps getting wider.'}]},
  {id:'teo', title:'Teo', kind:'Direct', unread:false,
    entries:[
      {sender:'Teo',text:'I tried unloading from the alley this morning. I can get the trolley around the corner if I take one sack at a time.'},
    ],
    replies:[{id:'bay',text:'Could you do that on a busy morning?',response:'It’d slow me down. I’d have to leave the depot earlier, but I could still get the flour there.'}]},
  {id:'forest', title:'Deer Tunnel', kind:'Group', unread:false,
    entries:[
      {sender:'Woody',text:'I saw the doe come down from the upper woods again. She made it as far as the tunnel entrance and turned back.'},
      {sender:'Ada',text:'I heard a car go by just after dawn. I’d be jumpy too with nothing to hide behind.'},
    ],
    replies:[{id:'tracks',text:'Where was she trying to go?',response:'Woody: There are trees below the road. The tunnel leads straight to that side, if she can make herself go in.'}]},
  {id:'river', title:'Ferry Water', kind:'Group', unread:false,
    entries:[
      {sender:'Jules',text:'The lowest step was under water on my first trip. I had four children waiting there before someone saw me at the next dock.'},
      {sender:'River',text:'I could still see stones in the spring channel. The rain coming down the hill was brown enough to hide my boots.'},
    ],
    replies:[{id:'spring',text:'Do those two streams always look so different?',response:'River: They do after rain. Where the brown water slows among the reeds, it starts to clear again.'}]},
  {id:'dry', title:'Rain Tanks', kind:'Group', unread:false,
    entries:[
      {sender:'Sam',text:'I moved the smallest trees into the shade again. I only had enough water for two trays.'},
      {sender:'Terra',text:'After last night’s rain I hoped we’d have enough for all of them. I found both tanks empty this morning.'},
    ],
    replies:[{id:'overflow',text:'Where did the rain go?',response:'Terra: Most of it pooled under the roof. By afternoon it had all drained into the gravel down the slope.'}]},
  {id:'coast', title:'The Ferry Dock', kind:'Group', unread:false,
    entries:[
      {sender:'Captain Coral',text:'The step I used to tie up beside has dropped again. Two people asked if I’d be moving the ferry farther from the market.'},
      {sender:'Mira',text:'The mud next to it is washing away. The little patch behind the mangrove roots is about the same size it was last week.'},
    ],
    replies:[{id:'lane',text:'Would the trees have more room if the ferry moved east?',response:'Mira: They could grow across the old boat lane. I know some passengers would miss the shorter walk.'}]},
  {id:'metro', title:'School & Shops', kind:'Group', unread:false,
    entries:[
      {sender:'Leena',text:'We stopped under the bus shelter on the way home again. The walk through the lot feels twice as long in the afternoon.'},
      {sender:'Mayor Green',text:'I was down by the shops when the rain started. Orin was already lifting boxes off his bottom shelf.'},
    ],
    replies:[{id:'walk',text:'Are the shops and the school walk on the same street?',response:'Leena: Yes. We go from the school, across the hot lot, and past the shops at the bottom.'}]},
];

export const ENCYCLOPEDIA = [
  {
    title: 'A roof that holds rain',
    body: 'Plants and soil hold some rain. The sheet keeps water out of the building. The mat sends extra rain to the drain.',
    quiz: {
      question: 'A planted roof keeps plants alive, but stains appear on the ceiling after rain. What should you inspect first?',
      options: ['The waterproof layer', 'The tree canopy', 'The curb paint'], answer: 0
    }
  },
  {
    title: 'Helping deer cross',
    body: 'The tunnel lets deer cross under the road. Trees give them cover on the way in and out.',
    quiz: {
      question: 'Deer turn back at a bare spot before the tunnel. What helps?',
      options: ['A wider road', 'A patch of cover at the gap', 'More shelter well behind the deer'], answer: 1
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
      question: 'A storage tank fills before a heavy shower ends. Where can its excess water go?',
      options: ['A low gravel bed', 'A capped pipe', 'Uphill to the roof'], answer: 0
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
    'I can see the storm from here. I’ve got three crews ready, and I don’t want to guess which towns will need them most.'
  ],
  objective: 'Send up to three crews before the storm starts.',
  fieldNote: 'Send help to places where your test went poorly.',
  stages: [
    {title: 'Hilltops', line: 'Rain starts on the ridge and reaches the roofs, tanks and woodland.'},
    {title: 'River and towns', line: 'The river rises and rain runs down the streets.'},
    {title: 'The shore', line: 'The tide rises at the ferry dock.'}
  ]
};

export const ENDINGS = {
  recovery: {
    title: 'An Island in Bloom',
    line: 'You can walk the whole island and see how the pieces fit. The work carries on, and Greenhaven has room to breathe.',
    mayor: 'Tomorrow, come back to the crossing. Nia says we owe you a dry walk and a bun.'
  },
  mixed: {
    title: 'The Next Green Season',
    line: 'The island came through in patches. Some paths have new life. In other places, rain left a clear line to work from.',
    mayor: 'We’re keeping what held and making a list from what didn’t. The next crew will know where to start.'
  },
  fragile: {
    title: 'A Place to Begin Again',
    line: 'After the storm, Greenhaven is still putting things in order. Neighbors share dry steps, safe routes and what they saw.',
    mayor: 'The island still needs hands. Your field notes will stay with the crews who come after you.'
  }
};
