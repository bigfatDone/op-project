<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">店面整改记录</span>
      </HeaderBar>
    </div>
    <detailPortal class="list_content" @getInfo="getInfo"></detailPortal>
  </div>
</template>

<script>
import detailPortal from "@/views/yiguiShopInfo/detailPortal.vue";

export default {
  components: { detailPortal },
  data() {
    return {
      subject: ""
    };
  },
  mounted() {
    this.$nextTick(() => {
      document.querySelector(".el-main.base-main").style.height = "100%";
      document.querySelector(".el-main.base-main").style.overflow = "hidden";
    });
  },
  methods: {
    getInfo(data) {
      this.subject = data.subject;
    }
  }
};
</script>
<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 46px);
}
</style>
