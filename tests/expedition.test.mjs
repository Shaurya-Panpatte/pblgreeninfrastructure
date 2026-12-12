import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyAction, createProgress, dryFlow, metroCrewOrder, REGION_IDS } from '../engine.js';
import { CONSULTATIONS } from '../consultations.js';
import { PROJECTS, residentOutcome } from '../content.js';
import { projectGuide } from '../guidance.js';

function act(progress, event) {
  const response = applyAction(progress, event);
  assert.ok(response.ok, response.error);
  return response.progress;
}

function choose(region, choice, progress = createProgress()) {
  for (const resident of Object.keys(CONSULTATIONS[region])) {
    progress = act(progress, {type:'consult', region, resident});
  }
  return act(progress, {type:'promise', region, choice});
}

function build(progress, region, steps) {
  for (const {id,value} of steps) {
    progress = act(progress, {type:'work', region, id, value});
  }
  return progress;
}

for (const region of REGION_IDS) {
  for (const {id:choice} of PROJECTS[region].agreements) {
    test(`${region} ${choice} can pass using Show steps`, () => {
      const chosen = choose(region, choice);
      const ready = region === 'urban'
        ? act(chosen, {type:'roof-plan', plan:{layers:['membrane','mat','soil','plants'],depth:14,outlet:choice}})
        : build(chosen, region, projectGuide(region, choice).steps);
      assert.equal(act(ready, {type:'test', region}).results[region].quality, 1);
    });
  }
}

test('Ada reacts to the route built even when the player promised the other route', () => {
  for (const [choice, built] of [['brook','orchard'],['orchard','brook']]) {
    const ready = build(choose('forest', choice), 'forest', projectGuide('forest', built).steps);
    const progress = act(ready, {type:'test', region:'forest'});
    const result = progress.results.forest;
    assert.equal(result.deerCrossed, true);
    assert.equal(result.quality, .82);
    assert.equal(result.route, built);
    assert.equal(result.cartBlocked, built === 'brook');
    assert.match(residentOutcome('forest', 'farmer', result, progress),
      built === 'brook' ? /long way to market/ : /still take my apple cart/);
  }
});

test('drylands water stops at the first disconnected pipe', () => {
  const dry = projectGuide('dry', 'households').steps;
  const chosen = choose('dry', 'households');
  const disconnected = build(chosen, 'dry', dry.slice(1));
  assert.equal(dryFlow(disconnected.plans.dry).count, 0);
  assert.match(act(disconnected, {type:'test', region:'dry'}).results.dry.detail,
    /Both tanks stayed empty. Water spilled at Roof corner/);
  const oneTank = build(chosen, 'dry', [...dry.slice(0, 3), {id:'dry-4',value:'straight'}, dry[4]]);
  const result = act(oneTank, {type:'test', region:'dry'}).results.dry;
  assert.equal(result.home, true);
  assert.equal(result.plant, false);
  assert.equal(result.drain, false);
  assert.match(result.detail, /Water spilled at Plant tank corner because the pipe did not fit/);
});

test('changed crews go to the end, including a job restored to its original slot', () => {
  const ready = build(choose('metro', 'runoff'), 'metro', projectGuide('metro', 'runoff').steps);
  const changed = build(ready, 'metro', [{id:'metro-2',value:'trees'},{id:'metro-2',value:'roof'}]);
  assert.deepEqual(metroCrewOrder(changed), ['metro-4','metro-1','metro-2']);
  const reordered = build(changed, 'metro', [{id:'metro-4',value:'none'},{id:'metro-4',value:'garden'}]);
  assert.deepEqual(metroCrewOrder(reordered), ['metro-1','metro-2','metro-4']);
  assert.equal(act(reordered, {type:'test', region:'metro'}).results.metro.keptPromise, false);
  const {metroCrewOrder: savedOrder, ...oldSave} = ready;
  assert.deepEqual(metroCrewOrder(oldSave), savedOrder);
});

test('a strong storm average still names a district that needs repairs', () => {
  const results = Object.fromEntries(REGION_IDS.map(region => [region, {quality:region==='dry' ? .5 : 1}]));
  const prepared = act({...createProgress(),results}, {type:'finale-plan', crews:['urban']});
  const {finale} = act(prepared, {type:'finish'});
  assert.ok(finale.quality >= .9);
  assert.match(finale.detail, /Repairs are still needed in Drylands/);
});
