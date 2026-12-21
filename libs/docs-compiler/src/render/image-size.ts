/**
 * The size of an image, in pixels.
 */
export interface DaffDocsImageSize {
  width: number;
  height: number;
}

/**
 * Reads the size of a WebP image from its bytes.
 * Returns `undefined` for any other file, and for a file that is cut short.
 */
export const daffDocsWebpSize = (bytes: Buffer): DaffDocsImageSize | undefined => {
  if (bytes.length < 30 || bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') {
    return undefined;
  }
  switch (bytes.toString('latin1', 12, 16)) {
    // the extended format, which has the size of the canvas
    case 'VP8X':
      return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
    // lossless: 14 bits of the width, then 14 bits of the height, each one less than the size
    case 'VP8L': {
      const bits = bytes.readUInt32LE(21);
      // eslint-disable-next-line no-bitwise
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    // lossy
    case 'VP8 ':
      // eslint-disable-next-line no-bitwise
      return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    default:
      return undefined;
  }
};
