import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsWebpSize } from './image-size';

describe('daffDocsWebpSize', () => {
  it('should read the size of a lossless WebP', () => {
    // RIFF, WEBP, VP8L, the signature byte 0x2f, then 14 bits of width - 1 and 14 bits of height - 1
    const bytes = Buffer.from('524946461a000000574542505650384c0d0000002fc3428c000000000000', 'hex');

    expect(daffDocsWebpSize(bytes)).toEqual({ width: 708, height: 562 });
  });

  it('should read the size of a lossy WebP', () => {
    const bytes = Buffer.from('524946461a0000005745425056503820 0e000000 000000 9d012a c402 3202 0000'.replaceAll(' ', ''), 'hex');

    expect(daffDocsWebpSize(bytes)).toEqual({ width: 708, height: 562 });
  });

  it('should read the size of an extended WebP', () => {
    const bytes = Buffer.from('524946461a0000005745425056503858 0a000000 10000000 c30200 310200'.replaceAll(' ', ''), 'hex');

    expect(daffDocsWebpSize(bytes)).toEqual({ width: 708, height: 562 });
  });

  it('should not read the size of a file that is not a WebP', () => {
    // a PNG
    expect(daffDocsWebpSize(Buffer.from('89504e470d0a1a0a0000000d49484452000002c4000002320806000000000000', 'hex'))).toBeUndefined();
  });

  it('should not read the size of a WebP that is cut short', () => {
    expect(daffDocsWebpSize(Buffer.from('524946461a000000574542505650384c0d000000', 'hex'))).toBeUndefined();
  });
});
