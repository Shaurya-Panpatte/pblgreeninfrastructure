import assert from 'node:assert/strict';
import { test } from 'node:test';
import { districtAt, fromOriginalMap, isWalkable, REGIONS, routePath } from '../world.js';

test('the taxi can reach a walkable stop inside Eco Metropolis', () => {
  const start = REGIONS.find(region => region.id === 'urban').stop;
  const {stop} = REGIONS.find(region => region.id === 'metro');
  const end = routePath(start, stop, {roadsOnly:true}).at(-1);

  assert.deepEqual(end, stop);
  assert.equal(districtAt(end).id, 'metro');
  assert.ok(isWalkable(end.x, end.y), 'the player can stand where the taxi stops');
  const school = fromOriginalMap({x:470,y:743});
  assert.deepEqual(routePath(end, school).at(-1), school);
});
