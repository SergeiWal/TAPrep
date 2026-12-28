## The metrics

Core Web Vitals are the user-centric metrics Google uses to describe loading, interactivity and visual stability. Each has thresholds evaluated at the **75th percentile** of page loads, split by mobile and desktop:

| Metric | Measures | Good | Poor |
|---|---|---|---|
| **LCP** — Largest Contentful Paint | When the largest image or text block in the viewport is rendered | ≤ 2.5 s | > 4 s |
| **INP** — Interaction to Next Paint | Latency from an interaction to the next frame, near the worst over the visit | ≤ 200 ms | > 500 ms |
| **CLS** — Cumulative Layout Shift | Unexpected movement of visible content | ≤ 0.1 | > 0.25 |

Values between the two thresholds "need improvement". INP replaced FID as a Core Web Vital in March 2024. Two supporting metrics help diagnose problems:

| Metric | Good | Poor |
|---|---|---|
| **TTFB** — Time to First Byte | ≤ 0.8 s | > 1.8 s |
| **FCP** — First Contentful Paint | ≤ 1.8 s | > 3 s |

## LCP: how rendering strategy affects it

LCP breaks down into four parts: TTFB, resource load delay (time until the browser starts loading the LCP resource), resource load duration, and element render delay.

- **TTFB** grows with blocking SSR and slow data; streaming and the static shell of PPR keep it low.
- **Load delay** grows when the LCP image is discovered late: lazy loaded, set as a CSS background, or inserted by client JavaScript. Use `preload` or `loading="eager"` on the hero image.
- **Render delay** grows with render-blocking CSS and fonts, or when the LCP element appears only after hydration (CSR).

## INP: the cost of JavaScript

INP is measured for clicks, taps and key presses during the whole visit. An interaction is slow when the main thread is busy: long hydration, heavy event handlers, large re-renders. Remedies:

- ship less JavaScript: Server Components, smaller Client Component boundaries;
- split hydration with Suspense, so the part the user touches hydrates first;
- yield in long tasks and mark non-urgent updates with `startTransition`;
- avoid synchronous layout reads after writes in handlers.

## CLS: session windows

Each unexpected layout shift has a score: `impact fraction × distance fraction`. Shifts within 500 ms after user input are expected and excluded (`hadRecentInput`). Shifts are grouped into **session windows**: a window continues while the gap between shifts is under 1 second, up to 5 seconds in total. **CLS is the largest window sum**, not the sum over the whole page life, so a long-lived page is not penalised for many small, separated shifts.

Common causes: images and embeds without dimensions, ads and banners inserted above content, web fonts swapping, Suspense fallbacks of a different size than the content.

## Lab versus field data

| | Lab (Lighthouse, DevTools) | Field (CrUX, RUM) |
|---|---|---|
| Users | One synthetic run | Real users, devices and networks |
| INP | Not available (TBT is a proxy) | Measured |
| Use | Debugging, CI regressions | What Google uses for ranking signals |

In Next.js, `useReportWebVitals` from `next/web-vitals` reports metrics from real sessions to your analytics. Next.js 16 removed the `size` and "First Load JS" columns from `next build` output as inaccurate for Server Components; measure with Lighthouse or field data instead.

## Interview questions

- Name the three Core Web Vitals and their "good" thresholds.
- Which parts make up LCP, and how does SSR affect each?
- Why can a server-rendered page have a poor INP?
- How is CLS computed, and what is a session window?
- What is the difference between lab and field data?
