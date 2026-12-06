export const regions = [
  ['Urban City','Dr. Flora','The Concrete Crisis','Rooftop Revolution','Slate Gardener','#818b80','#b9af90','Feel the heat at the plaza and follow the runoff downhill.',[
    ['Hot plaza','Dark pavement absorbs sunlight. Shade and plant cover can cool this block.'],
    ['Flooded curb','Rain rushes off sealed surfaces and collects at this low point.']
  ],[3,10,11,10],['Green roofs','Rain gardens','Permeable pavements','Urban forests']],
  ['Forest Frontier','Woody','The Lost Forest','Connect the Wildlife','Corridor Keeper','#647b3d','#c0aa65','Two forest patches remain. Find out what separates them.',[
    ['Clear-cut slope','Bare soil washes away more easily when roots are lost.'],
    ['Road crossing','The exposed road breaks up habitat and makes crossings risky.']
  ],[17,4,4,7],['Wildlife corridors','Reforestation']],
  ['Riverlands','River','The Troubled River','Wetland Wonders','Wetland Steward','#658767','#acb889','Walk upstream from the bare bank to find the source of the cloudy water.',[
    ['Eroding bank','Without roots to bind soil, high flows cut into the bank.'],
    ['Cloudy outfall','Runoff carries sediment into the river. A wetland can slow and treat it.']
  ],[10,17,2,9],['Constructed wetlands','Riparian buffers']],
  ['Drylands','Terra','The Drought','Catch the Rain','Rain Keeper','#bd8b50','#e3ba78','Check where the settlement loses the little rain it gets.',[
    ['Bare catchment','Hard, compacted soil sheds rain before it can soak in.'],
    ['Disconnected gutter','Roof runoff drains away even though the settlement needs water later.']
  ],[6,6,3,14],['Rainwater harvesting','Groundwater recharge']],
  ['Coastal Cove','Captain Coral','The Changing Shore','Mangrove Mission','Shore Warden','#c5ae70','#e1ca89','Inspect the tide line and the dunes before choosing where to plant.',[
    ['Eroded tidal bank','Where mangroves were lost, waves can reach the exposed bank more directly.'],
    ['Broken dune','Gaps in dune grass let wind move sand away from the ridge.']
  ],[14,5,2,11],['Mangroves','Coastal dunes']],
  ['Eco Metropolis','Mayor Green','The Big Picture','The Master Plan','Green Planner','#668677','#b5b191','Survey the heat and drainage problems before the next block opens.',[
    ['Sunlit walkway','Pedestrians get little shade along this route.'],
    ['Sealed parking court','Parking runoff joins the flow from nearby roofs.'],
    ['Low drainage basin','Runoff from the whole neighborhood reaches this low point.']
  ],[12,14,15,12],[]]
].map(([name,npc,survey,project,badge,ground,path,brief,sites,gains,entries])=>({name,npc,survey,project,badge,ground,path,brief,sites,gains,entries}));

export const encyclopedia = {
  'Green infrastructure':['A network of natural and engineered green spaces.','Uses plants, soils and water to provide services.','Can cool neighborhoods, manage runoff and support habitat.','Streets, roofs, riverbanks and connected parks.','Needs space, design and ongoing care.'],
  'Green roofs':['Vegetated roof systems.','Layers protect the roof, drain excess water and support plants.','Slow runoff and can cool the roof.','Buildings with suitable structure and drainage.','Weight, upkeep and saturated soil limit performance.'],
  'Rain gardens':['Shallow planted depressions.','Catch runoff and let it soak or drain slowly.','Reduce small runoff peaks and trap sediment.','Downhill of roofs, sidewalks or parking.','Need safe overflow and suitable soils or underdrains.'],
  'Permeable pavements':['Surfaces that let water through.','Pores or joints pass water into a stone reservoir.','Reduce surface runoff and pooling.','Many paths and low-speed parking areas.','Sediment can clog openings.'],
  'Urban forests':['The trees and woody vegetation in a town or city.','Canopies shade surfaces and release moisture.','Provide shade, habitat and local cooling.','Streets, parks and yards.','Need root space and climate-appropriate species.'],
  'Wildlife corridors':['Habitat links between patches.','Provide cover or safe passage for particular species.','Improve movement and access to resources.','Fragmented forests, streams and road crossings.','A link suitable for one species may fail for another.'],
  'Reforestation':['Re-establishing trees on formerly forested land.','Supports regrowth or plants site-appropriate trees.','Can rebuild habitat and stabilize soils.','Degraded sites that naturally support forest.','Recovery takes time and depends on species and site.'],
  'Constructed wetlands':['Designed shallow water and vegetation systems.','Slow water and support settling and biological treatment.','Can reduce some pollutants and provide habitat.','Stormwater treatment and managed water systems.','Treatment varies with flow and pollutant type.'],
  'Riparian buffers':['Vegetated strips alongside streams.','Roots hold soil and foliage shades the channel.','Reduce bank erosion and can intercept runoff.','Rivers, streams and drainage channels.','Performance depends on width and flow paths.'],
  'Rainwater harvesting':['Collection and storage of rain.','Gutters and pipes deliver runoff to protected storage.','Supplies water for suitable uses and slows runoff.','Homes, schools and community gardens.','Supply depends on rainfall and storage. Drinking uses require treatment.'],
  'Groundwater recharge':['Water entering an aquifer.','Infiltrated water moves downward through suitable soil and rock.','Can replenish groundwater and reduce surface runoff.','Suitable basins and protected recharge areas.','Poor soil or contaminated runoff can make infiltration unsuitable.'],
  'Mangroves':['Salt-tolerant trees and shrubs of warm intertidal coasts.','Roots trap sediment and slow water movement.','Support fisheries and can reduce shoreline erosion.','Suitable sheltered tidal shores.','Planting fails if tidal conditions or sediment are unsuitable.'],
  'Coastal dunes':['Ridges of windblown sand along the coast.','Native grasses catch sand and help stabilize it.','Provide habitat and a buffer against coastal storms.','Sandy shores with room for dunes to develop.','Severe storms can erode dunes and recovery takes space.']
};
export const metricNames = ['Biodiversity','Water quality','Air quality','Climate resilience'];
