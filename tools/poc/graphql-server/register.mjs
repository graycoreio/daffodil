// The packages in dist are partially compiled. The compiler finishes the job as they load,
// so it has to load before any of them.
import '@angular/compiler';

import { register } from 'node:module';

register('./resolve-dist.mjs', import.meta.url);
