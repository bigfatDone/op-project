<template>
  <div>
    <template v-for="(item, index) in appendContentList">
      <div :key="index" class="description">{{ item.appendContent }}</div>
      <AttachmentList
        :key="index"
        :attachment-list="item.attachmentList"
        businessType=""
        @on-preview-view="onVideoPreview"
      ></AttachmentList>
    </template>
  </div>
</template>

<script>
import Vue from "vue";
import AttachmentList from "@/views/consumerService/components/AttachmentList.vue";
import { Cell } from "vant";
Vue.use(Cell);
export default {
  name: "OrderAppendContentList",
  components: { AttachmentList },
  props: {
    appendContentList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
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
