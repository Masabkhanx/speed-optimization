# Speed Optimization Plan for esimweb-shop

## 1. Server-Side Optimization (`src/framework/rest/home-pages.ssr.ts`)

The `getServerSideProps` function currently fetches data sequentially, creating a "waterfall" effect where each request must finish before the next begins.

**Current Behavior:**

```typescript
await queryClient.fetchQuery(...) // Settings
await queryClient.fetchQuery(...) // Global Settings
await queryClient.fetchQuery(...) // Shop Details
// ... and so on
```

**Optimization:**
Use `Promise.all` to fetch independent data in parallel. This will significantly reduce the server response time (TTFB).

**Action Items:**

- Refactor `getServerSideProps` to group independent `fetchQuery` and `prefetchInfiniteQuery` calls into `Promise.all`.

## 2. Client-Side Blocking & Hydration (`src/pages/_app.tsx`)

The `AppSettingsWrapper` component blocks the rendering of the entire application until `globalSettings`, `shopDetails`, and `themeSettings` are loaded.

**Current Behavior:**

```typescript
if (isLoading) return <PageLoader />;
```

Even though this data is prefetched on the server, if the hydration doesn't match or if the `staleTime` is 0, it might trigger a re-fetch or show the loader unnecessarily.

**Optimization:**

- Ensure `useGlobalSettings`, `useShopDetails`, and `useThemeSettings` utilize the dehydrated state from `getServerSideProps`.
- Remove the blocking `PageLoader` if data is available (even if stale).
- Increase `staleTime` for these settings to prevent immediate refetching on the client.

## 3. Deduplicate Data Fetching

There are two hooks fetching similar theme/design data with different query keys:

1. `useThemeSettings` in `src/framework/rest/settings.ts` uses key `[API_ENDPOINTS.COMPANY_DESIGN(shopId)]`.
2. `useCompanyDesign` in `src/framework/rest/company-design.ts` uses key `['company-design', shopId]`.

**Optimization:**

- Consolidate these into a single hook using a consistent query key.
- Ensure both use the efficient `client` method instead of raw `fetch`.
- Set a reasonable `staleTime` (e.g., 5-10 minutes) as design settings rarely change.

## 4. Caching Strategy

Several hooks have `staleTime: 0` or `cacheTime: 0`, causing frequent unnecessary network requests.

**Optimization:**

- **Global Settings & Theme:** Set `staleTime` to at least 5 minutes.
- **Products & Categories:** Set `staleTime` to 1-2 minutes.
- **User Details:** Keep short or 0, but others can be cached.

## 5. Enable PWA

The PWA configuration in `next.config.js` is currently disabled/commented out.

**Optimization:**

- Uncomment and properly configure `next-pwa` to enable caching of static assets and offline capabilities.

## 6. Image Optimization

Ensure all images, especially banners and product images, use `next/image` with proper `sizes` and `priority` attributes for LCP (Largest Contentful Paint) elements.

## 7. Bundle Analysis

- Run a bundle analysis to identify any unexpectedly large dependencies.
- Verify that `lodash` and `react-icons` tree-shaking (configured in `next.config.js`) is working effectively.
