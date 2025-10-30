<template>
  <iframe :src="`${front}/djBPMSet`" width="100%" frameborder="0"></iframe>
</template>

<script>
export default {
  name: "djBPMSetManage",
  data() {
    return {
      front: window.context.front
    };
  }
};
</script>

<style scoped></style>
