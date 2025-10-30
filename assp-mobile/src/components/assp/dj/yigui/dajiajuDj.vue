<template>
  <HomePage :pageMsg="pageMsg" />
</template>
<script>
import HomePage from "./yiguiDj.vue";
export default {
  components: {
    HomePage
  },
  data() {
    return {
      pageMsg: { classify: "OP-DJG1", title: "欧派营销第三事业部点将" }
    };
  }
};
</script>
