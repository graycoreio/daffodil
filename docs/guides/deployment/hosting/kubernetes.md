---
description: Run an Angular storefront with server-side rendering on Kubernetes. Deploy it, route its domain and commerce API, and cache its pages.
---

# Kubernetes

This guide runs a Daffodil storefront with server-side rendering (SSR) on [Kubernetes](https://kubernetes.io/). It uses the container image from the [Docker guide](/docs/guides/deployment/hosting/docker.md).

## Overview

If your commerce backend is Magento or Mage-OS, we recommend running it in the same cluster as the storefront, behind one domain. See [deploy Magento to Kubernetes](/docs/guides/platforms/magento.md#deploy-to-kubernetes) or [deploy Mage-OS to Kubernetes](/docs/guides/platforms/mage-os.md#deploy-to-kubernetes).

## Prerequisites

- A storefront with a `Dockerfile` from the [Docker guide](/docs/guides/deployment/hosting/docker.md).
- The setup in the [server rendering guide](/docs/guides/deployment/rendering.md): server route render modes and allowed hosts.
- `kubectl` access to a cluster.
- A container registry that the cluster can pull images from.
- A [Gateway API](https://gateway-api.sigs.k8s.io/) implementation in the cluster, with a gateway that terminates TLS for your domain. To check, list the gateways with `kubectl get gateways -A`. This guide routes traffic with the Gateway API. An Ingress works too, but this guide doesn't cover it.

## Connect a commerce backend

The storefront's deployment only runs the storefront. Your commerce backend, such as Magento or Shopify, runs in the cluster or elsewhere. The [driver](/docs/guides/essentials/drivers.md) in `src/app/app.config.ts` calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

> [!IMPORTANT]
> The driver's configuration is compiled into the image when you build it. The deployment's environment variables can't change it, so decide the URLs and render modes below before you build.

### Choose how the browser reaches the API

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your storefront's domain in the commerce backend's CORS settings. |
| Route through the gateway | If the commerce backend runs in the cluster, route its API path, such as `/graphql`, on your storefront's domain to it. See [route the commerce backend's API](#route-the-commerce-backends-api). |
| Proxy from the storefront's server | Proxy the API path in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). |

See [CORS](/docs/guides/deployment/cors.md) to choose between them.

### Set the server's URL

With the gateway or a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

If the commerce backend runs in the cluster, the server uses its service's in-cluster URL:

| Commerce backend's namespace | URL |
| --- | --- |
| Same as the storefront | `http://my-backend/graphql` |
| Different | `http://my-backend.<namespace>.svc.cluster.local/graphql` |

### Render pages on the server

The in-cluster URL only works inside the cluster. `docker build` runs `npm run build`, which prerenders pages by default, on a machine that can't reach it. Render the pages on the server instead. In `src/app/app.routes.server.ts`:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Server },
];
```

To render cart, checkout, and account pages in the browser, add `RenderMode.Client` entries for them before the `**` entry. Only prerender a page if the build machine can reach a URL for the commerce backend. See the [rendering guide](/docs/guides/deployment/rendering.md).

## Build and push the image

Build the image with your registry's name in the tag, and push it:

```bash
docker build -t registry.example.com/my-storefront:1.0.0 .
docker push registry.example.com/my-storefront:1.0.0
```

If your machine and the cluster's nodes use different CPU architectures, for example an Apple silicon Mac and `amd64` nodes, add `--platform linux/amd64` to `docker build`. Otherwise, the container fails to start with `exec format error`.

## Deploy the storefront

Create a deployment and a service for the image:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: storefront
spec:
  replicas: 2
  selector:
    matchLabels:
      app: storefront
  template:
    metadata:
      labels:
        app: storefront
    spec:
      containers:
        - name: storefront
          image: registry.example.com/my-storefront:1.0.0
          ports:
            - containerPort: 4000
          env:
            - name: NG_ALLOWED_HOSTS
              value: www.example.com
            - name: NG_TRUST_PROXY_HEADERS
              value: x-forwarded-for,x-forwarded-proto
          readinessProbe:
            httpGet:
              path: /healthz
              port: 4000
          livenessProbe:
            httpGet:
              path: /healthz
              port: 4000
---
apiVersion: v1
kind: Service
metadata:
  name: storefront
spec:
  selector:
    app: storefront
  ports:
    - port: 80
      targetPort: 4000
```

Save it as `storefront.yaml` and apply it:

```bash
kubectl apply -f storefront.yaml
```

This deploys to the `default` namespace. To deploy to another namespace, add `-n <namespace>` to every `kubectl` command in this guide.

- If the registry is private, add an `imagePullSecrets` entry to the pod spec. See [pull an image from a private registry](https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/).
- Set resource requests and limits on the container for your traffic. See [resource management for pods and containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/).
- `NG_TRUST_PROXY_HEADERS` is explained in [route the domain](#route-the-domain).
- Daffodil keeps the cart and customer session in the browser, so any replica can serve any request. You don't need sticky sessions.

The probes call the `/healthz` route that `ng add @daffodil/commerce` adds to `src/server.ts`. Without the route, the pods never become ready, and the liveness probe restarts the container about every 30 seconds, which can end in `CrashLoopBackOff`. To check for it or add it yourself, see [add a health check route](/docs/guides/deployment/hosting/docker.md#add-a-health-check-route) in the Docker guide.

## Route the domain

Create an `HTTPRoute` that sends your domain to the storefront's service. The following example attaches to a gateway named `web`, and routes `www.example.com`. Replace them with the gateway in your cluster and your domain. To find the gateway, run `kubectl get gateways -A`. Save the route as `httproute.yaml`:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: storefront
spec:
  parentRefs:
    - name: web
  hostnames:
    - www.example.com
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: storefront
          port: 80
```

Apply it in the same namespace as the deployment:

```bash
kubectl apply -f httproute.yaml
```

> [!NOTE]
> If the gateway is in another namespace, add `namespace: <its namespace>` to the entry in `parentRefs`. A gateway only accepts routes from its own namespace by default, so check that its listener's `allowedRoutes` includes your namespace.

### Allow the domain

Angular only renders requests for domains you allow. Set `NG_ALLOWED_HOSTS` in the deployment to every domain in the route's `hostnames`, separated by commas, for example `www.example.com,example.com`. Angular combines this list with `allowedHosts` in `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

### Trust the gateway's headers

Most gateways add `X-Forwarded-*` headers, such as `X-Forwarded-For` and `X-Forwarded-Proto`, to each request. Angular ignores headers you don't trust. Without a trusted `X-Forwarded-Proto`, canonical links and Open Graph URLs that your app builds from the request URL use `http` instead of `https`.

`NG_TRUST_PROXY_HEADERS` in the deployment lists the headers to trust. If the logs show the following warning, add the header it names to the list:

```text
Received "x-forwarded-..." header but "trustProxyHeaders" was not set up to allow it
```

### Point load balancer health checks at `/healthz`

If a cloud load balancer backs your gateway, it may run its own health checks against the pods, often on `/`. Point them at `/healthz`, which answers whatever `Host` header the check sends. On GKE, for example, set `requestPath` in a [`HealthCheckPolicy`](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/configure-gateway-resources).

## Route the commerce backend's API

The gateway can send the commerce backend's API path to its service, so the browser calls the API on your storefront's domain. This only works if the commerce backend runs in the cluster. Otherwise, use the `src/server.ts` proxy or CORS. See [connect a commerce backend](#connect-a-commerce-backend).

### Add the API route

The following example sends `/graphql` to a service named `my-backend` on port `80`. Replace them with your commerce backend's service and port. Then replace the `rules` in `httproute.yaml` with it:

```yaml
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /graphql
      backendRefs:
        - name: my-backend
          port: 80
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: storefront
          port: 80
```

The gateway picks the longest matching path prefix, so `/graphql` requests go to the commerce backend, and everything else goes to the storefront. Apply the file again:

```bash
kubectl apply -f httproute.yaml
```

### Route more paths

Some commerce backends need more paths than `/graphql`. For example, Magento and Mage-OS also serve product images and other files from `/media` and `/static`. Add a rule like the `/graphql` rule for each path.

Magento and Mage-OS also need their base URLs set to your public domain, so that image URLs don't point at an internal host. For the paths to route and the base URL settings, see [Magento](/docs/guides/platforms/magento.md#serve-magento-and-the-storefront-from-one-domain) or [Mage-OS](/docs/guides/platforms/mage-os.md#serve-mage-os-and-the-storefront-from-one-domain).

### Route to another namespace

If the commerce backend's service is in another namespace than the storefront:

1. Add `namespace: <its namespace>` to the commerce backend's `backendRefs` entry.
2. Create a `ReferenceGrant` in the commerce backend's namespace that allows routes from the storefront's namespace.

The following example allows routes from the `default` namespace to services in the `magento` namespace. Replace `magento` with the commerce backend's namespace, and `default` with the storefront's:

```yaml
apiVersion: gateway.networking.k8s.io/v1beta1
kind: ReferenceGrant
metadata:
  name: storefront-routes
  namespace: magento
spec:
  from:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      namespace: default
  to:
    - group: ''
      kind: Service
```

Without the `ReferenceGrant`, `kubectl describe httproute storefront` shows `ResolvedRefs` as `False`, with the reason `RefNotPermitted`.

## Cache pages

To cache pages, run [Varnish](https://varnish-cache.org/) as its own deployment and service, and point the gateway's `/` rule at it instead of the storefront.

### Store the VCL

1. Save the VCL from [put Varnish in front of the storefront](/docs/guides/deployment/caching.md#put-varnish-in-front-of-the-storefront) as `default.vcl`. Its backend's `.host = "storefront"` already matches the service name in this guide.
2. Change its `.port` to the storefront service's port, `"80"`.
3. Store the VCL in a ConfigMap:

   ```bash
   kubectl create configmap varnish-vcl --from-file=default.vcl
   ```

### Deploy Varnish

The following example creates a deployment and a service for the official `varnish` image, which reads its VCL from `/etc/varnish/default.vcl` and listens on port 80. Save it as `varnish.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: varnish
spec:
  replicas: 1
  selector:
    matchLabels:
      app: varnish
  template:
    metadata:
      labels:
        app: varnish
    spec:
      containers:
        - name: varnish
          image: varnish:7
          ports:
            - containerPort: 80
          volumeMounts:
            - name: vcl
              mountPath: /etc/varnish/default.vcl
              subPath: default.vcl
      volumes:
        - name: vcl
          configMap:
            name: varnish-vcl
---
apiVersion: v1
kind: Service
metadata:
  name: varnish
spec:
  selector:
    app: varnish
  ports:
    - port: 80
      targetPort: 80
```

Apply it:

```bash
kubectl apply -f varnish.yaml
```

### Send traffic to Varnish

In `httproute.yaml`, change the `/` rule's `backendRefs` to the Varnish service:

```yaml
  - matches:
      - path:
          type: PathPrefix
          value: /
    backendRefs:
      - name: varnish
        port: 80
```

Apply the file again:

```bash
kubectl apply -f httproute.yaml
```

Varnish passes the `Host` and `X-Forwarded-Proto` headers through to the storefront, so keep `NG_ALLOWED_HOSTS` and `NG_TRUST_PROXY_HEADERS` as they are.

If you set up a load balancer health check for the storefront service, set one up for the `varnish` service too, on `/healthz`. Varnish passes the request through to the storefront.

### Set cache headers

Without cache headers, Varnish caches a server-rendered page for its default lifetime of 2 minutes. Set a `Cache-Control` header on every route. See [set cache headers per route](/docs/guides/deployment/caching.md#set-cache-headers-per-route).

Each Varnish replica keeps its own cache.

### Update the VCL

The pods don't pick up changes to the ConfigMap. After you edit the VCL, update the ConfigMap and restart Varnish:

```bash
kubectl create configmap varnish-vcl --from-file=default.vcl --dry-run=client -o yaml | kubectl apply -f -
kubectl rollout restart deployment/varnish
```

## Verify the setup

1. Check that the pods are ready:

   ```bash
   kubectl get pods -l app=storefront
   ```

   Each pod should show `Running` under `STATUS` and `1/1` under `READY`. If not, see [fix pod problems](#fix-pod-problems).

2. Check that the gateway accepted the route:

   ```bash
   kubectl describe httproute storefront
   ```

   Under the parent's status, the `Accepted` and `ResolvedRefs` conditions should be `True`.

3. Open `https://www.example.com` and confirm that the storefront loads. If pages return `400 Bad Request`, add the domain to `NG_ALLOWED_HOSTS`.

### Fix pod problems

To read the pod logs, run `kubectl logs -l app=storefront`.

| What you see | Cause and fix |
| --- | --- |
| `Running`, but `0/1` under `READY` | The pod is failing its `/healthz` check. Check that `src/server.ts` has the route from [deploy the storefront](#deploy-the-storefront). |
| A rising `RESTARTS` count, or `CrashLoopBackOff` | The `/healthz` route may be missing, or the server fails to start. Check the logs. |
| `ImagePullBackOff` | Check the registry name in the image, and the pull secret. |
| `ERROR: Bad Request` in the logs | A request's domain isn't in `NG_ALLOWED_HOSTS`. |

## Further reading

- [Gateway API](https://gateway-api.sigs.k8s.io/): how Kubernetes routes traffic from a gateway to services.
- [Mappia](https://www.mappia.io/): a Helm chart that runs Magento and Mage-OS in Kubernetes.
- [Deploy Magento to Kubernetes](/docs/guides/platforms/magento.md#deploy-to-kubernetes): run Magento and the storefront in one cluster.
- [Deploy Mage-OS to Kubernetes](/docs/guides/platforms/mage-os.md#deploy-to-kubernetes): run Mage-OS and the storefront in one cluster.
- [Server rendering](/docs/guides/deployment/rendering.md): choose how pages render, and configure allowed hosts.
- [Caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
