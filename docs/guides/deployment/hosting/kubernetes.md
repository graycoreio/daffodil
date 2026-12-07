# Kubernetes

This guide runs a Daffodil storefront with server-side rendering (SSR) on [Kubernetes](https://kubernetes.io/). It uses the container image from the [Docker guide](/docs/guides/deployment/hosting/docker.md).

If your commerce backend is Magento or Mage-OS, we recommend running it in the same cluster as the storefront, behind one domain. See [deploy Magento to Kubernetes](/docs/guides/platforms/magento.md#deploy-to-kubernetes) or [deploy Mage-OS to Kubernetes](/docs/guides/platforms/mage-os.md#deploy-to-kubernetes).

## Prerequisites

- A storefront with a `Dockerfile` from the [Docker guide](/docs/guides/deployment/hosting/docker.md).
- The setup in [server-side rendering and prerendering](/docs/guides/deployment/rendering.md): server route render modes and allowed hosts.
- `kubectl` access to a cluster.
- A container registry that the cluster can pull images from.
- A [Gateway API](https://gateway-api.sigs.k8s.io/) implementation in the cluster, with a gateway that terminates TLS for your domain. To check, list the gateways with `kubectl get gateways -A`. This guide routes traffic with the Gateway API. An Ingress works too, but this guide doesn't cover it.

## Connect a commerce backend

The storefront's deployment only runs the storefront. Your commerce backend, such as Magento or Shopify, runs in the cluster or elsewhere, and the browser has to reach its API. The driver is the part of Daffodil that calls that API. `ng add` sets it up in `src/app/app.config.ts`. To set its URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store). See [drivers](/docs/guides/essentials/drivers.md) for how drivers work.

The driver's configuration is compiled into both the browser and the server code when you build the image. The deployment's environment variables can't change it. Decide the following before you build:

- The URL the browser calls.
- The URL the server calls during server-side rendering.
- The render mode of each page that calls the commerce backend.

Use one of these approaches:

- Configure the driver with the commerce backend's absolute HTTPS URL, and allow your storefront's domain in the commerce backend's CORS settings.
- If the commerce backend runs in the cluster, route its API path, such as `/graphql`, on your storefront's domain to it with the gateway. See [route the commerce backend's API](#route-the-commerce-backends-api).
- Proxy the commerce backend's API path in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server).

See [CORS](/docs/guides/deployment/cors.md) to choose between them.

With the gateway or a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. If the commerce backend runs in the cluster, use its service's in-cluster URL, such as `http://my-backend/graphql`. That short URL only works when the commerce backend is in the same namespace as the storefront. Otherwise, use `http://my-backend.<namespace>.svc.cluster.local/graphql`. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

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

To render cart, checkout, and account pages in the browser, add `RenderMode.Client` entries for them before the `**` entry. Only prerender a page if the build machine can reach a URL for the commerce backend. See [server-side rendering and prerendering](/docs/guides/deployment/rendering.md).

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

Create an `HTTPRoute` that sends your domain to the storefront's service. The following example attaches to a gateway named `web`. Replace `web` with the gateway in your cluster, which you can find with `kubectl get gateways -A`:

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

Save it as `httproute.yaml` and apply it with `kubectl apply -f httproute.yaml`. Use the same namespace as the deployment.

If the gateway is in another namespace, add `namespace: <its namespace>` to the entry in `parentRefs`. By default, a gateway only accepts routes from its own namespace, so check that its listener's `allowedRoutes` includes your namespace.

The gateway forwards the `Host` header it receives, so `NG_ALLOWED_HOSTS` must contain every domain in the route's `hostnames`. Separate several domains with commas, for example `www.example.com,example.com`. The server combines this list with `allowedHosts` in `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

The gateway terminates TLS, and most gateways add `X-Forwarded-*` headers, such as `X-Forwarded-For` and `X-Forwarded-Proto`, to each request. Angular ignores these headers unless you trust them. For each one it doesn't trust, it logs a warning, `Received "x-forwarded-..." header but "trustProxyHeaders" was not set up to allow it`. Without a trusted `X-Forwarded-Proto`, it also builds the request URL with `http://`, so any canonical links or Open Graph URLs your app builds from the request URL use `http` instead of `https`. `NG_TRUST_PROXY_HEADERS` in the deployment lists the headers to trust. If the logs still show the warning, add the header it names to the list. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

If your gateway is backed by a cloud load balancer, the load balancer may run its own health checks against the pods, often on `/`. Point them at `/healthz`, which answers whatever `Host` header the check sends. On GKE, for example, set `requestPath` in a [`HealthCheckPolicy`](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/configure-gateway-resources).

## Route the commerce backend's API

The gateway routes to services in the cluster. If your commerce backend runs outside the cluster, use the `src/server.ts` proxy or CORS instead. See [connect a commerce backend](#connect-a-commerce-backend).

If you route the commerce backend's API with the gateway, the gateway picks the longest matching path prefix, so `/graphql` requests go to the commerce backend and everything else goes to the storefront. Replace the `rules` in `httproute.yaml` with the following. Replace `my-backend` with the commerce backend's service, and `port` with that service's port. Then apply the file again:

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

If the commerce backend's service is in another namespace, add `namespace: <its namespace>` to its `backendRefs` entry. The Gateway API only allows that reference if a `ReferenceGrant` in the commerce backend's namespace allows routes from the storefront's namespace. Otherwise, `kubectl describe httproute storefront` shows `ResolvedRefs` as `False` with the reason `RefNotPermitted`. For example, replace `magento` with the commerce backend's namespace, and `default` with the storefront's:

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

Some commerce backends need more paths than `/graphql`. For example, Magento and Mage-OS also serve product images and other files from `/media` and `/static`. Add a rule like the `/graphql` rule for each path. They also need their base URLs set to your public domain, so that image URLs don't point at an internal host. For the paths to route and the base URL settings, see [Magento](/docs/guides/platforms/magento.md#serve-magento-and-the-storefront-from-one-domain) or [Mage-OS](/docs/guides/platforms/mage-os.md#serve-mage-os-and-the-storefront-from-one-domain).

## Cache pages

To cache pages, run [Varnish](https://varnish-cache.org/) as its own deployment and service, and point the gateway's `/` rule at it instead of the storefront.

Save the VCL from [put Varnish in front of the storefront](/docs/guides/deployment/caching.md#put-varnish-in-front-of-the-storefront) as `default.vcl`. Its backend's `.host = "storefront"` matches the service name in this guide. Change its `.port` to the storefront service's port, `"80"`. Then store the VCL in a ConfigMap:

```bash
kubectl create configmap varnish-vcl --from-file=default.vcl
```

Create a deployment and a service for the official `varnish` image, which reads its VCL from `/etc/varnish/default.vcl` and listens on port 80. Save the following as `varnish.yaml` and apply it with `kubectl apply -f varnish.yaml`:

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

In `httproute.yaml`, change the `/` rule's `backendRefs` to the Varnish service, and apply the file again:

```yaml
    - matches:
        - path:
            type: PathPrefix
            value: /
      backendRefs:
        - name: varnish
          port: 80
```

If you set up a load balancer health check for the storefront service, set one up for the `varnish` service too, on `/healthz`. Varnish passes the request through to the storefront.

Varnish passes the `Host` and `X-Forwarded-Proto` headers through to the storefront, so keep `NG_ALLOWED_HOSTS` and `NG_TRUST_PROXY_HEADERS` as they are. Each Varnish replica keeps its own cache.

Without cache headers, Varnish caches a server-rendered page for its default lifetime of 2 minutes. Set a `Cache-Control` header on every route; see [set cache headers per route](/docs/guides/deployment/caching.md#set-cache-headers-per-route).

The pods don't pick up changes to the ConfigMap, because it's mounted with `subPath`. After you edit the VCL, update the ConfigMap and restart Varnish:

```bash
kubectl create configmap varnish-vcl --from-file=default.vcl --dry-run=client -o yaml | kubectl apply -f -
kubectl rollout restart deployment/varnish
```

## Verify the setup

1. Check that the pods are ready with `kubectl get pods -l app=storefront`. Read the `STATUS` column. A `Running` pod with `0/1` under `READY` is failing its `/healthz` probe, so check that `src/server.ts` has the route from [deploy the storefront](#deploy-the-storefront). A missing route also shows up as a rising `RESTARTS` count or `CrashLoopBackOff`. `ImagePullBackOff` points to the registry name or a missing pull secret. For `CrashLoopBackOff`, check the logs with `kubectl logs -l app=storefront`.
2. Check that the gateway accepted the route with `kubectl describe httproute storefront`. Under the parent's status, the `Accepted` and `ResolvedRefs` conditions should be `True`.
3. Open `https://www.example.com` and confirm that the storefront loads.
4. If pages return `400 Bad Request`, add the domain to `NG_ALLOWED_HOSTS`. The pod logs, from `kubectl logs -l app=storefront`, show `ERROR: Bad Request` for each rejected request.

## Further reading

- [Gateway API](https://gateway-api.sigs.k8s.io/): how Kubernetes routes traffic from a gateway to services.
- [Mappia](https://www.mappia.io/): a Helm chart that runs Magento and Mage-OS in Kubernetes.
- [Deploy Magento to Kubernetes](/docs/guides/platforms/magento.md#deploy-to-kubernetes): run Magento and the storefront in one cluster.
- [Deploy Mage-OS to Kubernetes](/docs/guides/platforms/mage-os.md#deploy-to-kubernetes): run Mage-OS and the storefront in one cluster.
- [Server-side rendering and prerendering](/docs/guides/deployment/rendering.md): choose how pages render, and configure allowed hosts.
- [Caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
