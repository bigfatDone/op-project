<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">{{ subject }}</span>
      </HeaderBar>
    </div>
    <ClosetEnrollPortal
      class="list_content"
      @getInfo="getInfo"
    ></ClosetEnrollPortal>
  </div>
</template>

<script>
import ClosetEnrollPortal from "@/components/closetEnroll/ClosetEnrollPortal.vue";
export default {
  components: { ClosetEnrollPortal },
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
