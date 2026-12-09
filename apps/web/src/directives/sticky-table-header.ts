import type { ObjectDirective } from 'vue';

// Opt in on page tables only; keep dialog and internally scrolling tables unchanged.
export const vStickyTableHeader: ObjectDirective<HTMLElement, boolean | undefined> = {
  mounted(el, { value }) {
    el.classList.toggle('has-sticky-header', value !== false);
  },
  updated(el, { value }) {
    el.classList.toggle('has-sticky-header', value !== false);
  },
  beforeUnmount(el) {
    el.classList.remove('has-sticky-header');
  }
};
