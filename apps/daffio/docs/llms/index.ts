import type { DaffDocsBuilder } from '@daffodil/docs-compiler';

import { llms } from './plugin';

export interface DaffioLlmsOptions {
  /**
   * The origin of the site, without a trailing slash, such as `https://www.daff.io`.
   * The links to docs start with it.
   */
  siteUrl: string;
}

/**
 * Builds `llms.txt`, a short description of the site for AI assistants, from the text file that `source` names.
 * The file links to docs the way docs link to each other, by the path of a source file from the root,
 * and the compiler resolves those links to the URLs of the pages. A link that no doc resolves is a dead link of the build.
 * A line such as `<!-- pages: /docs/packages -->` becomes a list of the pages directly below that path,
 * each with its title and description.
 * The file is written to the output's path, such as `/llms.txt`.
 */
const llmsBuilder: DaffDocsBuilder<DaffioLlmsOptions, string> = {
  name: 'llms',
  cacheable: true,
  setup: (output, context) => {
    if (typeof output.source !== 'string') {
      throw new Error(`The llms.txt output ${output.path} needs one text file as its source`);
    }

    return {
      plugins: [llms({ source: output.source, siteUrl: output.siteUrl, output: context.outputFolder })],
    };
  },
};

export default llmsBuilder;
