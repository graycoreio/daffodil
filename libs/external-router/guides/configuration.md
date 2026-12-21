---
description: Configure how @daffodil/external-router resolves URLs from your ecommerce platform to routes in your Angular app.
---

# Configuration

`@daffodil/external-router` can be configured by passing a `DaffExternalRouterConfiguration` to `provideExternalRouter`.

## Usage

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),
    ...
    provideExternalRouter({ failedResolutionPath: '/error' }),
  ],
};
```

## Configuration options

| Property             | Purpose                                                       | Default Value |
| -------------------- | ------------------------------------------------------------- | ------------- |
| failedResolutionPath | The path to redirect to when external route resolution fails. | '/'           |

For more information, see `DaffExternalRouterConfiguration`.
