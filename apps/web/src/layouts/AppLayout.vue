<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import IconFont from '@/components/IconFont.vue';
import appLogo from '@/assets/images/app-logo.svg';
import { useAppStore } from '@/stores/app';
import { FIXED_TAB_PATH, useRouteTabsStore } from '@/stores/route-tabs';
import { useRouteScroll } from '@/composables/use-route-scroll';

const appStore = useAppStore();
const route = useRoute();
const router = useRouter();
const routeTabsStore = useRouteTabsStore();
useRouteScroll();
const navRef = ref<HTMLElement | null>(null);
const routeTabListRef = ref<HTMLElement | null>(null);
const workspaceHeaderRef = ref<HTMLElement | null>(null);
const workspaceHeaderHeight = ref(0);
let headerResizeObserver: ResizeObserver | undefined;

const navItems = [
  {
    label: '天下纵览',
    icon: 'overview',
    children: [
      { path: '/overview/world', label: '世界概览' },
      { path: '/overview/forbidden-summit', label: '紫禁之巅' }
    ]
  },
  {
    label: '国家圣殿',
    icon: 'flag',
    children: [
      { path: '/nations/overview', label: '国家概览' },
      { path: '/nations/honors', label: '国家荣誉' }
    ]
  },
  {
    label: '豪门殿堂',
    icon: 'team',
    children: [
      { path: '/clubs/overview', label: '豪门概览' },
      { path: '/clubs/honors', label: '豪门荣誉' }
    ]
  },
  {
    label: '巨星殿堂',
    icon: 'star',
    children: [
      { path: '/stars/overview', label: '巨星概览' },
      { path: '/stars/honors', label: '巨星荣誉' },
      { path: '/stars/calculation', label: '巨星演算' },
      { path: '/stars/workshop', label: '巨星工坊' }
    ]
  },
  {
    label: '天机阁',
    icon: 'setting',
    children: [
      { path: '/tianji/honor-rules', label: '荣誉规则' },
      { path: '/tianji/competitions', label: '赛事管理' },
      { path: '/tianji/awards', label: '奖项管理' },
      { path: '/tianji/base', label: '基础配置' },
      { path: '/tianji/colors', label: '色彩体系' },
      { path: '/tianji/remarks', label: '备注管理' },
      { path: '/tianji/permissions', label: '权限管理' },
      { path: '/tianji/import', label: '数据导入' }
    ]
  }
];

const pageTitle = computed(() => String(route.meta.title ?? '世界概览'));
const currentTabPath = computed(() => route.fullPath);
const activeMenuPath = computed(() => String(route.meta.activeMenu ?? route.path));

function scrollActiveNavIntoView() {
  void nextTick(() => {
    const activeItem = navRef.value?.querySelector('.nav-item.router-link-active');

    const container = navRef.value;
    if (container && activeItem instanceof HTMLElement) {
      const bounds = container.getBoundingClientRect();
      const itemBounds = activeItem.getBoundingClientRect();
      if (itemBounds.top < bounds.top) container.scrollTop += itemBounds.top - bounds.top;
      else if (itemBounds.bottom > bounds.bottom)
        container.scrollTop += itemBounds.bottom - bounds.bottom;
    }
  });
}

function scrollActiveTabIntoView() {
  void nextTick(() => {
    const activeTab = routeTabListRef.value?.querySelector('.route-tab.active');

    const container = routeTabListRef.value;
    if (container && activeTab instanceof HTMLElement) {
      const bounds = container.getBoundingClientRect();
      const tabBounds = activeTab.getBoundingClientRect();
      if (tabBounds.left < bounds.left) container.scrollLeft += tabBounds.left - bounds.left;
      else if (tabBounds.right > bounds.right)
        container.scrollLeft += tabBounds.right - bounds.right;
    }
  });
}

function findNextTabPath(closedPath: string) {
  const tabs = routeTabsStore.tabs;
  const index = tabs.findIndex((tab) => tab.fullPath === closedPath);
  const nextTab = tabs[index + 1] ?? tabs[index - 1] ?? tabs.find((tab) => tab.fixed);

  return nextTab?.fullPath ?? FIXED_TAB_PATH;
}

function openTab(path: string) {
  void router.push(path);
}

function closeTab(path: string) {
  const nextPath = findNextTabPath(path);
  routeTabsStore.remove(path);

  if (path === route.fullPath) {
    void router.push(nextPath);
  }
}

function closeOtherTabs() {
  routeTabsStore.removeOthers(route.fullPath);
}

function closeAllTabs() {
  routeTabsStore.removeAll();

  if (route.fullPath !== FIXED_TAB_PATH) {
    void router.push(FIXED_TAB_PATH);
  }
}

watch(
  () => route.fullPath,
  () => {
    routeTabsStore.ensureRoute(route);
    scrollActiveNavIntoView();
    scrollActiveTabIntoView();
  },
  { immediate: true }
);

onMounted(() => {
  const header = workspaceHeaderRef.value;
  if (header) {
    const updateHeaderHeight = () => {
      workspaceHeaderHeight.value = header.getBoundingClientRect().height;
    };
    updateHeaderHeight();
    headerResizeObserver = new ResizeObserver(updateHeaderHeight);
    headerResizeObserver.observe(header);
  }
  scrollActiveNavIntoView();
  scrollActiveTabIntoView();
});

onBeforeUnmount(() => headerResizeObserver?.disconnect());
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <img class="brand-mark" :src="appLogo" alt="" aria-hidden="true" />
        <div>
          <div class="brand-name">{{ appStore.projectName }}</div>
          <div class="brand-subtitle">Total Soccer DB</div>
        </div>
      </div>

      <nav ref="navRef" class="nav">
        <div v-for="group in navItems" :key="group.label" class="nav-section">
          <div class="nav-group">
            <span class="nav-icon">
              <IconFont :name="group.icon" />
            </span>
            {{ group.label }}
          </div>
          <RouterLink
            v-for="item in group.children"
            :key="item.path"
            class="nav-item sub"
            :class="{ 'router-link-active': item.path === activeMenuPath }"
            :to="item.path"
          >
            {{ item.label }}
          </RouterLink>
        </div>
      </nav>

      <div class="sidebar-card">
        <div class="sidebar-card-title">当前数据版本</div>
        <div class="sidebar-card-main">{{ appStore.dataVersion }}</div>
        <div class="sidebar-card-meta">等待接入天机阁导入</div>
      </div>
    </aside>

    <main class="workspace" :style="{ '--workspace-sticky-top': `${workspaceHeaderHeight}px` }">
      <div ref="workspaceHeaderRef" class="workspace-header">
        <header class="global-header">
          <div>
            <div class="eyebrow">WORLD FOOTBALL ARCHIVE</div>
            <h1>{{ pageTitle }}</h1>
          </div>
          <div class="global-header-actions">
            <div class="search-box">搜索巨星 / 国家 / 豪门</div>
            <button class="icon-button" type="button" title="全局搜索">
              <IconFont name="search" title="全局搜索" :decorative="false" />
            </button>
            <button class="header-tool" type="button" title="切换语言">
              <IconFont name="translate" />
              中文
            </button>
            <div class="avatar-placeholder" title="当前用户">
              <IconFont name="user" />
            </div>
          </div>
        </header>

        <div class="route-tabs">
          <div ref="routeTabListRef" class="route-tab-list">
            <button
              v-for="tab in routeTabsStore.tabs"
              :key="tab.fullPath"
              class="route-tab"
              :class="{ active: tab.fullPath === currentTabPath, fixed: tab.fixed }"
              type="button"
              @click="openTab(tab.fullPath)"
            >
              <span>{{ tab.title }}</span>
              <button
                v-if="!tab.fixed"
                class="route-tab-close"
                type="button"
                title="关闭"
                @click.stop="closeTab(tab.fullPath)"
              >
                <IconFont name="close" title="关闭" :decorative="false" :size="12" />
              </button>
            </button>
          </div>

          <div class="route-tab-actions">
            <button type="button" @click="closeOtherTabs">关闭其他</button>
            <button type="button" @click="closeAllTabs">关闭全部</button>
          </div>
        </div>
      </div>

      <RouterView v-slot="{ Component, route: viewRoute }">
        <KeepAlive :max="24" :exclude="/DetailView$/">
          <component :is="Component" :key="viewRoute.fullPath" />
        </KeepAlive>
      </RouterView>
    </main>
  </div>
</template>
