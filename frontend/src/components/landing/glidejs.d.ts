declare module '@glidejs/glide' {
  export interface GlideOptions {
    type?: 'slider' | 'carousel';
    startAt?: number;
    perView?: number;
    focusAt?: number | 'center';
    gap?: number;
    autoplay?: number | false;
    hoverpause?: boolean;
    keyboard?: boolean;
    bound?: boolean;
    swipeThreshold?: number | false;
    dragThreshold?: number | false;
    animationDuration?: number;
    rewind?: boolean;
    direction?: 'ltr' | 'rtl';
  }

  export default class Glide {
    constructor(selector: string | HTMLElement, options?: GlideOptions);
    mount(extensions?: Record<string, unknown>): this;
    destroy(): void;
    go(pattern: string): this;
    readonly index: number;
  }
}
