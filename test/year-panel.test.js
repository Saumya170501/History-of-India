import test from 'node:test';
import assert from 'node:assert/strict';
import { publisherBadge } from '../src/year-panel.js';

test('publisher badges use the short name a reader expects', () => {
  assert.equal(publisherBadge('Encyclopaedia Britannica'), 'Britannica');
  assert.equal(publisherBadge('English Wikipedia, article coordinates'), 'Wikipedia');
  assert.equal(publisherBadge('UNESCO World Heritage Centre'), 'UNESCO');
  assert.equal(publisherBadge('The Metropolitan Museum of Art'), 'Met Museum');
  assert.equal(publisherBadge('Wikidata coordinate'), 'Wikidata');
  assert.equal(publisherBadge('OpenStreetMap Nominatim'), 'OpenStreetMap');
  assert.equal(publisherBadge(''), 'Source');
  assert.equal(publisherBadge('GPL-3.0-only'), 'GPL-3.0');
  assert.equal(publisherBadge('Commons'), 'Commons');
});
