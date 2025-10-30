<template>
  <div>
    <van-cell title="照片附件:" v-if="filterWithType(fileList, 'IMAGE').length">
      <template #label>
        <div class="img-list">
          <van-image
            v-for="img in filterWithType(fileList, 'IMAGE')"
            :key="img.id"
            width="75"
            height="75"
            radius="3"
            fit="scale-down"
            @click="
              onImagePreview(filterWithType(fileList, 'IMAGE').map(_ => _.url))
            "
            :src="img.url"
          />
        </div>
      </template>
    </van-cell>
    <van-cell title="视频附件" v-if="filterWithType(fileList, 'VIDEO').length">
      <template #label>
        <div class="img-list">
          <van-image
            v-for="(video, videoIndex) in filterWithType(fileList, 'VIDEO')"
            :key="videoIndex"
            width="75"
            height="75"
            radius="3"
            fit="scale-down"
            @click="onVideoPreview(video)"
            :src="video.url"
          />
        </div>
      </template>
    </van-cell>
  </div>
</template>
<script>
import { Cell, ImagePreview, Image as VanImage } from "vant";
import Vue from "vue";
Vue.use(Cell);
Vue.use(VanImage);
export default {
  props: {
    attachmentList: {
      type: Array,
      default: () => []
    },
    businessType: {
      type: String,
      default: "MARKET"
    }
  },
  computed: {
    fileList() {
      const attachmentList = this.attachmentList.map(_ => {
        if (_.attachmentType === "IMAGE") {
          _.url = this.fileFullPath(_.ossKey);
          return _;
        } else if (_.attachmentType === "VIDEO") {
          _.src = this.fileFullPath(_.ossKey);
          _.url =
            this.fileFullPath(_.ossKey) +
            "?x-oss-process=video/snapshot,t_10000,m_fast";
          _.title = _.attachmentName;
          _.howl = null;
          return _;
        }
        return _;
      });
      if (this.businessType) {
        return attachmentList.filter(_ => _.businessType === this.businessType);
      }
      return attachmentList;
    }
  },
  methods: {
    onImagePreview(images) {
      ImagePreview({ images, closeable: true });
    },
    fileFullPath(path) {
      return window.context.oss + path;
    },
    filterWithType(list, type) {
      if (!list || !Array.isArray(list)) return [];
      return list.filter(_ => _.attachmentType === type);
    },
    onVideoPreview(item) {
      this.$emit("on-preview-view", item);
    }
  }
};
</script>

<style lang="scss" scoped>
.img-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.description {
  word-break: break-all;
  color: #333333;
  font-size: 14px;
  line-height: 18px;
  background-color: #ededed;
  padding: 10px 5px;
  border-radius: 6px;
  font-weight: bold;
}
</style>
