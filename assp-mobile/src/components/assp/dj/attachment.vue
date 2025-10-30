<template>
  <div class="content">
    <div v-for="(item, index) in attachment" :key="index">
      <img
        v-if="isImg(item.filePath)"
        class="atta"
        :style="imgStyle"
        :src="pieceUrl(item.filePath)"
        alt=""
        @click="toViewFiles(item)"
      />
      <img
        v-else
        class="atta"
        :style="imgStyle"
        :src="`${ossPath}CMS/Public/681113307939610624.png`"
        @click="toViewFiles(item)"
      />
    </div>
    <ViewFiles :toShowFileView="toShowFileView" :filesUrl="filesUrl" @closeViewFiles="closeViewFiles"></ViewFiles>
  </div>
</template>

<script>
import ViewFiles from "@/components/common/viewFiles.vue";
import {Base64} from "js-base64";
export default {
  components: {
    ViewFiles,
  },
  props: {
    attachment: {
      type: Array,
      default: () => {
        return [];
      }
    },
    imgStyle: {
      type: String,
      default: () => {
        return "";
      }
    }
  },
  data() {
    return {
      ImgTypeList: ["jpg", "jpeg", "png", "gif", "JPG", "JPEG", "PNG", "GIF"],
      videoList: ["mp4"],
      ossPath: window.context.oss,
      toShowFileView: false,
      filesUrl: ""
    };
  },
  methods: {
    closeViewFiles() {
      this.toShowFileView = false;
      this.$store.dispatch("filesUpload/setIsToGoBack", true);
    },
    isImg(src) {
      let suffixs = src.split(".");
      return this.ImgTypeList.includes(suffixs[suffixs.length - 1]);
    },
    toViewFiles(item) {
      const path = `${this.ossPath}${item.filePath}`;
      this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(path)
      )}`;
      this.$store.dispatch("filesUpload/setIsToGoBack", false);
      this.toShowFileView = true;
    },
    pieceUrl(url) {
      if (url && url.indexOf("http") === -1) {
        return window.context.oss + url;
      }
      return url;
    }
  }
}
</script>

<style scoped>
.content {
  display: flex;
  flex-wrap: wrap;
}
.atta {
  width: 60px;
  height: 60px;
  margin: 5px;
  object-fit: contain;
}
</style>
