import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { distTag } from './dist-tag.mjs';

describe('distTag', () => {
  it('sends a pre-release to the tag named by its identifier', () => {
    assert.equal(distTag('2.0.0-hoodi.1', '1.2.0'), 'hoodi');
    assert.equal(distTag('2.0.0-RC.0', '1.2.0'), 'rc');
  });

  it('never sends a pre-release to latest', () => {
    assert.throws(() => distTag('2.0.0-latest.0', '1.2.0'));
    assert.throws(() => distTag('2.0.0-0', '1.2.0'));
  });

  it('moves latest forward for a newer stable version', () => {
    assert.equal(distTag('1.2.1', '1.2.0'), 'latest');
    assert.equal(distTag('2.0.0', '1.2.9'), 'latest');
    assert.equal(distTag('1.0.0', undefined), 'latest');
  });

  it('keeps latest in place for a patch to an older line', () => {
    assert.equal(distTag('1.2.1', '2.0.0'), 'release-1.x');
    assert.equal(distTag('2.0.1', '2.1.0'), 'release-2.0.x');
  });

  it('refuses versions it cannot place', () => {
    assert.throws(() => distTag('1.2.0', '1.2.0'));
    assert.throws(() => distTag('v1.2.1', '1.2.0'));
    assert.throws(() => distTag('1.2.1', '2.0.0-hoodi.0'));
  });
});
