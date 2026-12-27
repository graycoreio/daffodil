import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const landingServerRoutes: Array<ServerRoute> = [
  'landing/ecommerce-api',
  'landing/ecommerce-template',
  'landing/ecommerce-starter',
].map((path) => ({
  path,
  renderMode: RenderMode.Prerender,
}));
