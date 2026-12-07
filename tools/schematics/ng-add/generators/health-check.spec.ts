import {
  SchematicContext,
  Tree,
} from '@angular-devkit/schematics';

import { addHealthCheckRoute } from './health-check';

describe('addHealthCheckRoute', () => {
  let tree: Tree;
  let context: SchematicContext;
  let warn: jasmine.Spy;

  beforeEach(() => {
    tree = Tree.empty();
    warn = jasmine.createSpy('warn');
    context = <any>{ logger: { warn }};
  });

  describe('when the server matches the Angular CLI layout', () => {
    beforeEach(() => {
      tree.create('/projects/test-app/src/server.ts', `import express from 'express';

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});
`);
    });

    it('should add the route before the Angular request handler and its comment', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(tree.read('/projects/test-app/src/server.ts')?.toString()).toEqual(`import express from 'express';

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Respond to health checks from container platforms and load balancers.
 */
app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store').send('ok');
});

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});
`);
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('when the Angular request handler has no comment', () => {
    beforeEach(() => {
      tree.create('/projects/test-app/src/server.ts', `const app = express();

app.use((req, res, next) => {
  angularApp.handle(req).then((response) => (response ? writeResponseToNodeResponse(response, res) : next()));
});
`);
    });

    it('should add the route directly before the handler', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(tree.read('/projects/test-app/src/server.ts')?.toString()).toEqual(`const app = express();

/**
 * Respond to health checks from container platforms and load balancers.
 */
app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store').send('ok');
});

app.use((req, res, next) => {
  angularApp.handle(req).then((response) => (response ? writeResponseToNodeResponse(response, res) : next()));
});
`);
    });
  });

  describe('when the build target sets an SSR entry', () => {
    beforeEach(() => {
      tree.create('/projects/test-app/server/main.ts', `const app = express();

app.use((req, res, next) => {
  angularApp.handle(req).then((response) => (response ? writeResponseToNodeResponse(response, res) : next()));
});
`);
    });

    it('should add the route to that entry', () => {
      const project = {
        sourceRoot: 'projects/test-app/src',
        targets: new Map([['build', { options: { ssr: { entry: 'projects/test-app/server/main.ts' }}}]]),
      };

      addHealthCheckRoute(project)(tree, context);

      expect(tree.read('/projects/test-app/server/main.ts')?.toString()).toContain(`app.get('/healthz'`);
    });
  });

  describe('when the server already has a health check route', () => {
    beforeEach(() => {
      tree.create('/projects/test-app/src/server.ts', `const app = express();

app.get('/healthz', (_req, res) => res.send('up'));

app.use((req, res, next) => {
  angularApp.handle(req).then((response) => (response ? writeResponseToNodeResponse(response, res) : next()));
});
`);
    });

    it('should not change the server', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(tree.read('/projects/test-app/src/server.ts')?.toString()).toEqual(`const app = express();

app.get('/healthz', (_req, res) => res.send('up'));

app.use((req, res, next) => {
  angularApp.handle(req).then((response) => (response ? writeResponseToNodeResponse(response, res) : next()));
});
`);
    });
  });

  describe('when the project has no server', () => {
    it('should not create one', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(tree.exists('/projects/test-app/src/server.ts')).toBeFalse();
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('when the server has no Angular request handler', () => {
    beforeEach(() => {
      tree.create('/projects/test-app/src/server.ts', `const server = express();

server.get('**', (req, res) => commonEngine.render({ url: req.url }).then((html) => res.send(html)));
`);
    });

    it('should not change the server', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(tree.read('/projects/test-app/src/server.ts')?.toString()).toEqual(`const server = express();

server.get('**', (req, res) => commonEngine.render({ url: req.url }).then((html) => res.send(html)));
`);
    });

    it('should warn with a link to the docs', () => {
      addHealthCheckRoute({ sourceRoot: 'projects/test-app/src' })(tree, context);

      expect(warn.calls.mostRecent().args[0]).toContain('/docs/guides/deployment/hosting/docker#add-a-health-check-route');
    });
  });
});
