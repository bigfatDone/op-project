<template>
  <div>
    <HeaderBar> <span slot="title">详细信息</span> </HeaderBar>
    <personalInfo :djsAllInfo="djsAllInfo" v-if="isPersonalInfo"></personalInfo>
  </div>
</template>

<script>
const personalInfo = () => import("@/components/assp/dj/personalInfo.vue");
export default {
  name: "MyDjsInfoGet",
  components: {
    personalInfo
  },
  data() {
    return {
      isPersonalInfo: false,
      djsAllInfo: {}
    };
  },
  created() {
    this.djsAllInfo = JSON.parse(
      Base64.decode(decodeURIComponent(this.$route.params.routerObject))
    );
    this.isPersonalInfo = true;
  }
};
</script>

<style scoped></style>
