// Minimal types for what the build scripts use. `@types/jsdom` is not among the approved packages.
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string);
    readonly window: { readonly document: Document };
  }
}
