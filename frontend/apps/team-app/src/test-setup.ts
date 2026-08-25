// jsdom does not implement window.matchMedia. Ionic 9's <ion-split-pane>
// (used by the app shell, app.ts) calls it on connectedCallback to decide
// whether to render split or single-pane, which throws
// "window.matchMedia is not a function" and surfaces as an unhandled
// rejection in every spec that renders <ion-app>/<ion-split-pane> — a false
// negative risk vitest itself warns about. Stub a minimal MediaQueryList so
// the component's media-query listener wiring has something to call.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
