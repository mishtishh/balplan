const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'score-engine.js'), 'utf8');
const engine = vm.runInNewContext(`${source}\nnew ScoreEngine()`, {}, { filename: 'score-engine.js' });

function evaluate(maximumText, earnedText, targetText) {
  return engine.evaluate({ targetText, works: [{ maximumText, earnedText }] });
}

function errorFields(evaluation) {
  return Array.from(evaluation.errors, ({ field }) => field);
}

test('valid target and score may equal the maximum', () => {
  const { result, errors } = evaluate('20', '20', '20');
  assert.equal(errors, undefined);
  assert.equal(result.earned, 20n);
  assert.equal(result.possibleMax, 20n);
  assert.equal(result.needed, 0n);
  assert.equal(result.status, 'achieved');
});

test('reports both an excessive earned score and an excessive target', () => {
  const evaluation = evaluate('20', '21', '21');
  assert.deepEqual(errorFields(evaluation), ['earned', 'target']);
  assert.equal(evaluation.result, undefined);
});

test('does not compare the target with a partial sum when a maximum is invalid', () => {
  const evaluation = engine.evaluate({
    targetText: '100',
    works: [
      { maximumText: '20', earnedText: '' },
      { maximumText: '0', earnedText: '' },
    ],
  });
  assert.deepEqual(errorFields(evaluation), ['maximum']);
});

test('does not add a target-range error when the list is empty', () => {
  const evaluation = engine.evaluate({ targetText: '10', works: [] });
  assert.deepEqual(errorFields(evaluation), ['works']);
});
