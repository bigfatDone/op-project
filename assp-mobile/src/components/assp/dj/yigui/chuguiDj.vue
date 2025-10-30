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
      pageMsg: { classify: "OP-CG0", title: "欧派营销第二事业部点将" }
    };
  }
};
</script>
