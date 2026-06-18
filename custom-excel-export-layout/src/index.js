import { defineComponent, h, toRefs } from 'vue';
import { useApi } from '@directus/extensions-sdk';
import LayoutComponent from './layout.vue';

const EmptySlot = defineComponent({
  setup() {
    return () => null;
  },
});

export default {
  id: 'excel-export-layout',
  name: 'Excel Export Layout',
  icon: 'download',
  component: LayoutComponent,

  options: [],

  slots: {
    options: EmptySlot,
    sidebar: EmptySlot,
    actions: EmptySlot,
  },

  setup(props) {
    const api = useApi();

    return {
      ...toRefs(props),
      api,
    };
  },
};