import { createPersistedState } from 'pinia-plugin-persistedstate';

const store = createPinia();

/* 数据持久化 */
store.use(createPersistedState());

export default store;
