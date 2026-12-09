import { join } from 'node:path/posix';

import {
  Rule,
  SchematicContext,
  Tree,
} from '@angular-devkit/schematics';

/**
 * The guide that documents the health check route.
 */
const HEALTH_CHECK_DOCS = 'https://www.daff.io/docs/guides/deployment/hosting/docker#add-a-health-check-route';

/**
 * The route added to the server entry point.
 */
const HEALTH_CHECK_ROUTE = `/**
 * Respond to health checks from container platforms and load balancers.
 */
app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store').send('ok');
});

`;

/**
 * Finds the SSR server entry point of a project, if it has one.
 */
const getServerEntry = (project: any): string => {
  const entry = project.targets?.get?.('build')?.options?.ssr?.entry;

  return typeof entry === 'string'
    ? join('/', entry)
    : join('/', project.sourceRoot, 'server.ts');
};

/**
 * Finds where to insert the health check route: before the middleware that
 * passes requests to the Angular app, including its leading doc comment.
 * Returns -1 when the server doesn't match the layout the Angular CLI generates.
 */
const findInsertPosition = (content: string): number => {
  const handlerCall = content.search(/angularApp\s*\.handle\(/);

  if (handlerCall === -1) {
    return -1;
  }

  const appUse = content.lastIndexOf('\napp.use(', handlerCall);

  if (appUse === -1) {
    return -1;
  }

  const statementStart = appUse + 1;
  const preceding = content.slice(0, statementStart).trimEnd();

  if (preceding.endsWith('*/')) {
    const commentStart = preceding.lastIndexOf('/**');
    if (commentStart !== -1 && (commentStart === 0 || content[commentStart - 1] === '\n')) {
      return commentStart;
    }
  }

  return statementStart;
};

/**
 * Adds a `/healthz` route to the project's SSR server, so that container
 * platforms can tell when the server is ready.
 * Does nothing for projects without SSR or that already have the route.
 */
export const addHealthCheckRoute = (project: any): Rule => (tree: Tree, context: SchematicContext) => {
  const serverPath = getServerEntry(project);
  const content = tree.read(serverPath)?.toString();

  if (content === undefined || content.includes('/healthz')) {
    return tree;
  }

  const position = findInsertPosition(content);

  if (position === -1) {
    context.logger.warn(
      `Could not add a /healthz route to ${serverPath}. To add one yourself, see ${HEALTH_CHECK_DOCS}`,
    );
    return tree;
  }

  const recorder = tree.beginUpdate(serverPath);
  recorder.insertLeft(position, HEALTH_CHECK_ROUTE);
  tree.commitUpdate(recorder);

  return tree;
};
