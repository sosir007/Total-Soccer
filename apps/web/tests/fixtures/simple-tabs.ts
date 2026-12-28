import { createApp, defineComponent, h, ref } from 'vue';
import { ElTabPane } from 'element-plus';
import 'element-plus/dist/index.css';
import '../../src/styles/_tokens.scss';
import SimpleTabs from '../../src/components/SimpleTabs.vue';
import AppTabs from '../../src/components/AppTabs.vue';

const Fixture = defineComponent({
  setup() {
    const selected = ref('short');
    const panel = ref('form');
    const panelChanges = ref(0);
    const lastChangedPanel = ref('');
    const changes = ref(0);
    const field = ref('');
    const options = ref([
      { label: '短标签', value: 'short' },
      { label: '较长的标签文字', value: 'long' },
      { label: '禁用项', value: 'disabled', disabled: true }
    ]);
    const primary = ref(true);
    return () =>
      h('main', { style: 'max-width:600px;padding:24px;display:grid;gap:24px' }, [
        h(SimpleTabs, {
          modelValue: selected.value,
          options: options.value,
          type: primary.value ? 'primary' : 'default',
          block: true,
          ariaLabel: '组件测试',
          'onUpdate:modelValue': (value: string) => {
            selected.value = value;
          },
          onChange: () => {
            changes.value++;
          }
        }),
        h('output', { 'data-testid': 'events' }, String(changes.value)),
        h(
          'button',
          {
            onClick: () => {
              primary.value = !primary.value;
            }
          },
          '切换配色'
        ),
        h(
          'button',
          {
            onClick: () => {
              options.value = options.value.slice(0, 1);
              selected.value = 'short';
            }
          },
          '更新选项'
        ),
        h(
          'button',
          {
            onClick: () => {
              options.value = [];
            }
          },
          '清空选项'
        ),
        h(
          AppTabs,
          {
            modelValue: panel.value,
            options: [
              { label: '表单', value: 'form' },
              { label: '预览', value: 'preview' }
            ],
            'onUpdate:modelValue': (value: string) => {
              panel.value = value;
            },
            onTabChange: () => {
              panelChanges.value++;
              lastChangedPanel.value = panel.value;
            }
          },
          {
            default: () => [
              h(
                ElTabPane,
                { label: '表单', name: 'form' },
                {
                  default: () =>
                    h('input', {
                      'aria-label': '保留输入',
                      value: field.value,
                      onInput: (event: Event) => {
                        field.value = (event.target as HTMLInputElement).value;
                      }
                    })
                }
              ),
              h(
                ElTabPane,
                { label: '预览', name: 'preview' },
                { default: () => h('p', field.value) }
              )
            ]
          }
        ),
        h(
          'output',
          { 'data-testid': 'panel-events' },
          `${panelChanges.value}:${lastChangedPanel.value}`
        )
      ]);
  }
});

createApp(Fixture).mount('#app');
