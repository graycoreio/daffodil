import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsParseCliArgs } from './args';

describe('daffDocsParseCliArgs', () => {
  it('should parse the build command', () => {
    expect(daffDocsParseCliArgs(['build'])).toEqual({ command: 'build' });
  });

  it('should parse the watch command', () => {
    expect(daffDocsParseCliArgs(['watch'])).toEqual({ command: 'watch' });
  });

  it('should parse a config file given as the next argument', () => {
    expect(daffDocsParseCliArgs(['build', '--config', 'docs/docs.config.mjs'])).toEqual({ command: 'build', config: 'docs/docs.config.mjs' });
  });

  it('should parse a config file given with an equals sign', () => {
    expect(daffDocsParseCliArgs(['watch', '--config=docs.config.js'])).toEqual({ command: 'watch', config: 'docs.config.js' });
  });

  it('should parse an output folder given as the next argument', () => {
    expect(daffDocsParseCliArgs(['build', '--out-dir', '/tmp/out'])).toEqual({ command: 'build', outDir: '/tmp/out' });
  });

  it('should parse an output folder given with an equals sign', () => {
    expect(daffDocsParseCliArgs(['watch', '--out-dir=/tmp/out'])).toEqual({ command: 'watch', outDir: '/tmp/out' });
  });

  it('should parse --skip-og-images in any position for build', () => {
    expect(daffDocsParseCliArgs(['build', '--skip-og-images', '--out-dir', '/tmp/out'])).toEqual({ command: 'build', outDir: '/tmp/out', skipOgImages: true });
    expect(daffDocsParseCliArgs(['build', '--out-dir=/tmp/out', '--skip-og-images'])).toEqual({ command: 'build', outDir: '/tmp/out', skipOgImages: true });
  });

  it('should fail for --skip-og-images outside of build', () => {
    expect(() => daffDocsParseCliArgs(['watch', '--skip-og-images'])).toThrowError('Unknown argument: --skip-og-images');
  });

  it('should parse --force for build and watch', () => {
    expect(daffDocsParseCliArgs(['build', '--force', '--skip-og-images'])).toEqual({ command: 'build', force: true, skipOgImages: true });
    expect(daffDocsParseCliArgs(['watch', '--force'])).toEqual({ command: 'watch', force: true });
  });

  it('should fail if --out-dir has no folder', () => {
    expect(() => daffDocsParseCliArgs(['build', '--out-dir'])).toThrowError('--out-dir needs a folder');
    expect(() => daffDocsParseCliArgs(['build', '--out-dir', '--skip-og-images'])).toThrowError('--out-dir needs a folder');
  });

  it('should fail without a command', () => {
    expect(() => daffDocsParseCliArgs([])).toThrowError('Missing command');
  });

  it('should fail for an unknown command', () => {
    expect(() => daffDocsParseCliArgs(['serve'])).toThrowError('Unknown command: serve');
  });

  it('should fail if --config has no file', () => {
    expect(() => daffDocsParseCliArgs(['build', '--config'])).toThrowError('--config needs a file');
  });

  it('should fail for an unknown argument', () => {
    expect(() => daffDocsParseCliArgs(['build', '--verbose'])).toThrowError('Unknown argument: --verbose');
  });
});
