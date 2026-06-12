<template>
  <ul class="el-dropdown-menu dropdown-toolbar" @click="handleCommand">
    <template v-for="item in buttonList" :key="item[keyAlias]">
      <slot :data="item" name="dropdown-menu-item" menu-item-class-name="el-dropdown-menu__item">
        <li :data-key="item[keyAlias]" class="el-dropdown-menu__item">
          {{ item.label }}
        </li>
      </slot>
    </template>
  </ul>
</template>

<script setup>
defineOptions({ name: 'DropdownToolbar' });

const props = defineProps({
  buttonList: {
    type: Array,
    required: true
  },
  keyAlias: {
    type: String,
    default: 'key'
  }
});

const emit = defineEmits(['command']);

const handlerMap = new Map();

watchEffect(() => {
  handlerMap.clear();
  props.buttonList.forEach((item) => {
    handlerMap.set(item[props.keyAlias], item.handler);
  });
});

const handleCommand = (event) => {
  const target = event.target.closest('.el-dropdown-menu__item');
  if (!target) return;
  const command = target.dataset.key;
  if (handlerMap.get(command) instanceof Function) {
    handlerMap.get(command)({ command, target, event });
  }
  emit('command', command, target, event);
};
</script>

<style scoped lang="scss">
@use 'sass:color';

.el-dropdown-menu {
  position: relative;
  top: 0;
  left: 0;
  z-index: var(--el-dropdown-menu-index);
  margin: 0;
  padding: 5px 0;
  background-color: var(--el-bg-color-overlay);
  border: none;
  border-radius: var(--el-border-radius-base);
  box-shadow: none;
  list-style: none;
  outline: none;

  :deep(.el-dropdown-menu__item) {
    display: flex;
    align-items: center;
    margin: 0;
    padding: 5px 16px;
    font-size: var(--el-font-size-base);
    line-height: 22px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    list-style: none;
    outline: none;
    white-space: nowrap;

    &:not(.is-disabled) {
      $color: $base-color-primary;

      --ct-dropdown-menuItem-hover-fill: #{color.mix(#fff, $color, 90%)};
      --ct-dropdown-menuItem-hover-color: #{$color};

      &:hover {
        color: var(--ct-dropdown-menuItem-hover-color);
        background-color: var(--ct-dropdown-menuItem-hover-fill);
      }

      &:focus {
        color: var(--ct-dropdown-menuItem-hover-color);
        background-color: var(--ct-dropdown-menuItem-hover-fill);
      }
    }
  }
}
</style>
