<template>
  <svg v-if="onlyRenderSvg" :class="svgClass">
    <use :xlink:href="xLineHref" :fill="color" />
  </svg>
  <i v-else :style="{ '--var-icon-size': size ? size + 'px' : '1rem' }" class="svg-icon" aria-hidden="true">
    <component :is="iconName" v-if="isElementPlusIcon(iconName)" :class="svgClass" :fill="color" />
    <svg v-else :class="svgClass">
      <use :xlink:href="xLineHref" :fill="color" />
    </svg>
  </i>
</template>

<script>
import { isElementPlusIcon } from '@/utils/icon/loadElementIcon.js';

export default defineComponent({
  name: 'SvgIcon',
  props: {
    icon: { type: String, default: '' },
    className: { type: String, default: '' },
    color: { type: String, default: '' },
    size: { type: Number, default: 16 },
    /* 是否仅渲染svg图标，不渲染i标签 */
    onlyRenderSvg: { type: Boolean, default: false }
  },
  setup(props) {
    const iconName = computed(() => props.icon);
    const xLineHref = computed(() => `#icon-${iconName.value}`);
    const svgClass = computed(() => props.className || '');

    return {
      iconName,
      xLineHref,
      svgClass
    };
  },
  methods: { isElementPlusIcon }
});
</script>

<style lang="scss" scoped>
.svg-icon {
  --icon-size: var(--var-icon-size);

  display: inline-flex;
  justify-content: center;
  align-items: center;
  font-size: var(--icon-size);
  line-height: 1;
  color: inherit;
  vertical-align: text-bottom;

  svg {
    width: 1em;
    height: 1em;
    line-height: 1em;
    fill: currentcolor;
  }
}
</style>
