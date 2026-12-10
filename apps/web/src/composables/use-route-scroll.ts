import { nextTick, onBeforeUnmount, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useRouteTabsStore } from '@/stores/route-tabs';

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' '
]);

export function useRouteScroll() {
  const router = useRouter();
  const tabs = useRouteTabsStore();
  let cancelRestore: (() => void) | undefined;
  let navigationId = 0;
  let previousScrollRestoration: ScrollRestoration;
  let previousOverflowAnchor: string;

  function stopRestoring() {
    cancelRestore?.();
    cancelRestore = undefined;
  }

  async function restore(fullPath: string) {
    const requestId = ++navigationId;
    stopRestoring();
    await nextTick();
    if (requestId !== navigationId) return;

    const position = tabs.tabs.find((tab) => tab.fullPath === fullPath)?.scrollPosition ?? {
      left: 0,
      top: 0
    };
    let frame = 0;
    let timer = 0;
    const observer = new ResizeObserver(schedule);

    function cleanup() {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('wheel', onInteraction);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('pointerdown', onInteraction);
      window.removeEventListener('keydown', onKeydown);
    }

    function onInteraction() {
      stopRestoring();
    }

    function onKeydown(event: KeyboardEvent) {
      if (SCROLL_KEYS.has(event.key)) onInteraction();
    }

    function attempt() {
      frame = 0;
      window.scrollTo({ ...position, behavior: 'instant' });
      // Uncached detail pages may still be showing their loading placeholder.
      if (
        Math.abs(window.scrollY - position.top) <= 1 &&
        Math.abs(window.scrollX - position.left) <= 1
      )
        stopRestoring();
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(attempt);
    }

    cancelRestore = cleanup;
    observer.observe(document.documentElement);
    observer.observe(document.body);
    window.addEventListener('wheel', onInteraction, { passive: true });
    window.addEventListener('touchstart', onInteraction, { passive: true });
    window.addEventListener('pointerdown', onInteraction, { passive: true });
    window.addEventListener('keydown', onKeydown);
    timer = window.setTimeout(stopRestoring, 10000);
    attempt();
  }

  const removeBeforeGuard = router.beforeEach((_to, from) => {
    // Keep the requested position if a loading page has not reached it yet.
    if (!cancelRestore)
      tabs.saveScrollPosition(from.fullPath, { left: window.scrollX, top: window.scrollY });
  });
  const removeAfterHook = router.afterEach((to, _from, failure) => {
    if (!failure) void restore(to.fullPath);
  });

  onMounted(() => {
    previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    // Route replacement must not shift the position via native scroll anchoring.
    previousOverflowAnchor = document.documentElement.style.overflowAnchor;
    document.documentElement.style.overflowAnchor = 'none';
    void restore(router.currentRoute.value.fullPath);
  });

  onBeforeUnmount(() => {
    navigationId += 1;
    stopRestoring();
    removeBeforeGuard();
    removeAfterHook();
    window.history.scrollRestoration = previousScrollRestoration;
    document.documentElement.style.overflowAnchor = previousOverflowAnchor;
  });
}
