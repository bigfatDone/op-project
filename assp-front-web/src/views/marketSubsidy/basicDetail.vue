<template>
  <div style="margin: 0 50px;">
    <detail-one></detail-one>
  </div>
</template>
<script>
import detailOne from "./detailOne.vue";
export default {
  name: "marketSubsidyBasicDetail",
  components: { detailOne },
  data() {
    return {};
  },
  beforeCreate() {
    this.$route.params.action = "view";
  }
};
</script>
