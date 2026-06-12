<template></template>

<script setup>
const router = useRouter();
/**
 * 使用方法:
 * window.open('/redirect?redirect=/entrance/entrance-page');
 */
const route = useRoute();
onMounted(() => {
  router.push(route.query.redirect || '/');
});
</script>

<style lang="scss" scoped></style>
