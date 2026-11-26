import test from 'node:test';
import assert from 'node:assert/strict';
import { formatVideoDuration, readFileVideoDuration } from '../src/services/videoDuration.js';

test('formats the real duration without rounding up to a full minute', () => {
  assert.equal(formatVideoDuration(37), '0:37');
  assert.equal(formatVideoDuration(90), '1:30');
  assert.equal(formatVideoDuration(3661), '1:01:01');
  for (const value of [null, undefined, 0, NaN, Infinity]) assert.equal(formatVideoDuration(value), 'Duración pendiente');
});

test('reads file metadata and releases the temporary URL', async () => {
  const oldDocument = globalThis.document;
  const oldCreate = URL.createObjectURL;
  const oldRevoke = URL.revokeObjectURL;
  let video, revoked;
  globalThis.document = { createElement: () => video = { duration: 97.3, removeAttribute() {} } };
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = value => { revoked = value; };
  try {
    const result = readFileVideoDuration({});
    video.onloadedmetadata();
    assert.equal(await result, 97);
    assert.equal(revoked, 'blob:test');
    const controller = new AbortController();
    controller.abort();
    assert.equal(await readFileVideoDuration({}, controller.signal), null);
  } finally {
    globalThis.document = oldDocument;
    URL.createObjectURL = oldCreate;
    URL.revokeObjectURL = oldRevoke;
  }
});
