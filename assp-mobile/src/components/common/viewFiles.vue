<template>
  <div class="viewFiles">
    <van-nav-bar
      v-if="showFileView"
      :left-arrow="true"
      class="viewFilesHeader"
      style="background:#fd8a2c;"
      @click-left="closeViewFiles"
    >
      <slot name="title" slot="title">附件查看</slot>
    </van-nav-bar>
    <van-popup v-model="showFileView">
      <div class="iframeUrl">
        <iframe
          :src="filesUrl"
          frameborder="0"
          width="100%"
          height="100%"
        ></iframe>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import { Popup } from "vant";
Vue.use(Popup);
export default {
  name: "viewFiles",
  props: {
    toShowFileView: {
      type: Boolean,
      default: false,
    },
    filesUrl: {
      type: String,
      default: "",
    }
  },
  data() {
    return {
      showFileView: false,
    };
  },
  watch: {
    toShowFileView: {
      handler() {
        this.showFileView = this.toShowFileView;
      },
      deep: true,
    }
  },
  methods: {
    closeViewFiles() {
      this.$emit("closeViewFiles");
    }
  }
}
</script>

<style lang="scss">
.viewFiles {
  position: relative;
  width: 100px;
  overflow: scroll;
  .iframeUrl {
    width: 100vw;
    height: calc(100vh - 46px);
    padding-top: 46px;
  }
  .viewFilesHeader {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 2100;
  }
  .viewFilesHeader .van-nav-bar__left .van-icon-arrow-left {
    color: #fff;
    font-size: 18px;
  }
  .viewFilesHeader .van-nav-bar__title {
    color: #fff;
  }
}
</style>
