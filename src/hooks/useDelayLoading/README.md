# useDelayLoading

> useDelayLoading 是一个 Vue Composition API 工具函数，用于优化加载状态（Loading）的显示体验。它通过延迟显示和最小持续时间两个维度，有效防止网络状况良好时加载动画导致的视觉闪烁。

### 配置选项 (UseDelayLoadingOptions)

该 Hook 接受一个可选的配置对象, 具体内容参考 `UseDelayLoadingOptions` 类型

### 用法示例

#### 方式 A：手动控制（传统方式）

```typescript
const { loading, start, stop } = useDelayLoading();

const fetchData = async () => {
  start();
  await api.getUsers();
  stop();
};
```

#### 方式 B：使用 `run` 包装器（推荐）

这种方式最简洁，且能自动处理异步抛出的错误，确保 `stop` 始终被调用。

```typescript
const { loading, runLoading } = useDelayLoading({ delay: 300 });

const list = ref([]);

const fetchData = async () => {
  // run 会自动推断并返回 api 的结果类型
  const res = await runLoading(() => api.getUsers()); 
  list.value = res.data;
};
```
