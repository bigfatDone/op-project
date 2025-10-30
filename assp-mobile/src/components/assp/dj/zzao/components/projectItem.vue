<template>
  <div class="zzProjectItem" @click="toProjectDetail(item)">
    <div class="image">
      <img :src="`${ossPath}${item.icoUrl}`" alt="" @error="imgError()"/>
    </div>
    <div class="projectCon op-nowrap">
      <div class="title">{{ item.name }}</div>
      <div class="jiazhi" :class="`op-${nowrapQty}nowrap`">{{ item.projectCaseDesc }}</div>
    </div>
  </div>
</template>

<script>
import { imgError } from "@/mixins/imgError.js";
export default {
  mixins: [imgError],
  name: "projectItem",
  props: {
    item: {
      type: Object,
      default() {
        return {};
      }
    },
    nowrapQty: {
      type: String,
      default: "",
    }
  },
  data() {
    return {
      ossPath: window.context.oss,
    };
  },
  methods: {
    toProjectDetail(item) {
      this.$router.push({
        name: "zzaoDjProjectDetail",
        query: {
          detailId: item.id,
          title: item.name
        }
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.zzProjectItem {
  background-color: #fff;
  display: flex;
  padding: 13px 0;
  .image {
    height: 44px;
    img {
      height: 44px;
      width: 44px;
      object-fit: cover;
    }
  }
  .projectCon {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-left: 12px;
    .title {
      color: #333;
      font-size: 17px;
    }
    .jiazhi {
      color: #666;
      font-size: 13px;
    }
  }
}
</style>
