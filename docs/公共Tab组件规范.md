# 公共 Tab 组件

页面视图切换统一使用 `apps/web/src/components/SimpleTabs.vue`，有 Element Plus 内容面板的页面使用 `AppTabs.vue`。不要为单个页面另写选中背景、滑块或覆盖 Element Plus Tab 导航样式。

## 样式和数据

- 参考浅灰底槽、2px 内边距与间隔、8px 外圆角和6px选中块；选中块默认使用主题绿色，文字白色。
- 颜色沿用项目变量，底槽和边框为 `--color-tabs-track`、`--color-tabs-border`；`type="default"` 为白色选中块、绿色文字。
- `v-model` 值支持字符串、数字、布尔值；`options` 为 `{ label, value, disabled? }[]`。
- 默认按文本自适应，最小宽度80px；`tabWidth` 设置最小宽度以避免长中文挤压，`block` 等分可用宽度，`wrap` 用于年代/赛季等可换行选项。
- 滑块按真实选项尺寸与位置计算，支持不等宽、换行和容器缩放；支持减少动画偏好。
- `change` 只在用户选择不同的可用选项时触发。初始化或选项更新不主动写入模型，也不触发业务请求；默认选项及异步数据回退由页面控制。
- 提供禁用、空选项、键盘方向键和 Home/End 导航。重复点击当前项、点击禁用项均不触发变更。

```vue
<SimpleTabs
  v-model="mode"
  :options="[
    { label: '效力时间线', value: 'service' },
    { label: '出生时间线', value: 'birth' }
  ]"
  aria-label="时间线类型"
/>
```

## 带面板的页面

`AppTabs` 使用同一个 `SimpleTabs` 导航，内部保留 `el-tab-pane` 的挂载、切换及状态管理，仅隐藏原导航。`options` 与面板的 `name` 必须一致；原有 `tab-change` 可继续使用。表格、弹框表单不因更换导航而销毁重建。

不替换顶部带关闭按钮的路由标签，也不把录入表单中的“现行/停办”等字段改成 Tab；它们分别属于路由管理和表单输入，不是内容视图切换。

## 验证入口

- 单元测试：在 `apps/api` 下运行 `node --import tsx --test ../web/tests/simple-tabs.test.ts`。
- 浏览器测试页：开发服务运行时打开 `/tests/fixtures/simple-tabs.html`，可检查禁用项、重复点击、等分宽度、两种选中配色、动态/空选项，以及切换面板后输入保留；此页不接业务接口、不写数据库，也不会作为生产入口打包。
