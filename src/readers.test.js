import fs from 'fs';
import path from 'path';
import {describe, it} from 'node:test';
import assert from 'node:assert';
import * as Converters from './index.js';

describe('readers', () => {
  const fixturesPath = path.resolve(import.meta.dirname, '..', 'test-fixtures');
  const fixtures = {
    AlephSequential: 'aleph-sequential/from1',
    ISO2709: 'iso2709/from1',
    MARCXML: 'marcxml/from1',
    OAI_MARCXML: 'oai-marcxml/multiByteCharacters',
    Text: 'text/from1'
  };

  Object.entries(fixtures).forEach(([name, fixture]) => {
    it(`${name}: Should decode multi-byte characters that are split between chunks`, async () => {
      const filePath = path.resolve(fixturesPath, fixture);
      const expectedRecords = await readRecords(name, fs.createReadStream(filePath, {encoding: 'utf8'}));
      const records = await readRecords(name, fs.createReadStream(filePath, {highWaterMark: 1}));

      assert.equal(expectedRecords.length, 1);
      assert.deepEqual(records, expectedRecords);
    });
  });

  function readRecords(name, stream) {
    return new Promise((resolve, reject) => {
      const records = [];
      const reader = Converters[name].reader(stream, {subfieldValues: false});

      reader.on('error', reject);
      reader.on('data', record => records.push(record.toObject()));
      reader.on('end', () => resolve(records));
    });
  }
});
