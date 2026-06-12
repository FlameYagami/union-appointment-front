<script setup>
import useSettingsStore from '@/store/modules/settings.js';
// import { getList } from '@/api/search'

const vFocus = {
  mounted(el) {
    el.querySelector('input')?.focus();
  }
};

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);

let timer = null;
const state = reactive({
  dialogVisible: false,
  queryForm: {
    searchWord: ''
  },
  restaurants: []
});

const loadAll = async () => {
  // const {
  //   data: { list },
  // } = await getList()
  // state.restaurants = list
  state.restaurants = [];
};

onMounted(() => {
  if (theme.value.showSearch) loadAll();
});

const openDialog = () => {
  state.queryForm.searchWord = '';
  state.dialogVisible = true;
};

const querySearchAsync = (queryString, cb) => {
  const restaurants = state.restaurants;
  const results = queryString ? restaurants.filter(createFilter(queryString)) : restaurants;
  clearTimeout(timer);
  timer = setTimeout(() => {
    cb(results);
  }, 500);
};

const createFilter = (queryString) => (state) => state.value.includes(queryString.toLowerCase());
const handleSelect = (item) => {
  if (item.url) {
    window.open(item.url);
  } else {
    window.open(`https://www.baidu.com/s?wd=${item.value}`);
  }
};
</script>

<template>
  <div v-if="theme.showSearch">
    <svg-icon icon="line-search" @click="openDialog" />
    <el-dialog v-model="state.dialogVisible" :width="'40%'">
      <el-autocomplete
        v-model="state.queryForm.searchWord"
        v-focus
        :fetch-suggestions="querySearchAsync"
        select-when-unmatched
        @select="handleSelect"
      >
        <template #prefix>
          <svg-icon icon="search-line" />
        </template>
      </el-autocomplete>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
:deep() {
  .el-dialog {
    &__header {
      display: none;
      border: 0 !important;
    }

    &__body {
      padding: 0;
      border: 0 !important;
    }

    &__footer {
      display: none;
    }
  }

  .el-autocomplete {
    width: 100%;
    transition: none;

    .el-input__inner {
      width: 100%;
      height: 60px;
      line-height: 60px;
      padding-left: $base-gap-lg;
    }
  }
}
</style>
