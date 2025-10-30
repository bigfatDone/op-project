<template>
  <div class="funEnter">
    <div class="funEnterHeader">
      <van-sidebar>
        <van-sidebar-item :title="title" />
      </van-sidebar>
    </div>
    <van-grid
      :column-num="enterList.length > 3 ? 3 : enterList.length"
      style="padding: 0 6%"
    >
      <van-grid-item
        v-for="item in enterList"
        :key="item.title"
        :text="item.title"
        :badge="item.num"
        @click="toReport(item)"
      >
        <template #icon="props">
          <van-image
            width="20vw"
            height="20vw"
            fit="cover"
            :src="item.img"
            :error-icon="defalutImg"
          />
        </template>
      </van-grid-item>
    </van-grid>
  </div>
</template>

<script>
import Vue from "vue";
import { Sidebar, SidebarItem, Image as VanImage } from "vant";

Vue.use(Sidebar);
Vue.use(SidebarItem);
Vue.use(VanImage);
export default {
  // name: "reportEnter.vue",
  props: ["title", "enterList", "typeId", "type"],
  data() {
    return {
      defalutImg: require("@/assets/img/placeholder.png")
    };
  },
  methods: {
    toReport(item) {
      if (this.type === "homeEnter") {
        this.$router.push({
          path: item.route,
          query: {
            typeId: this.typeId,
            activityType: item.activityType
          }
        });
      } else if (this.type === "activetyReport") {
        this.$router.push({
          path: "activetyReport",
          query: {
            typeId: this.$route.query.typeId,
            activityType: this.$route.query.activityType,
            classify: item.classify, // 事业部
            flowReportType: item.reportType, // 填报类型
            flow: item.flow // 流程
          }
        });
      }
    }
  }
};
</script>

<style scoped>
.funEnter {
  /*box-shadow: 1px 0px 1px 1px #00000059;*/
  border-top: 1px solid #bbb;
  border-bottom: 8px solid #eee;
}
.funEnter >>> [class*="van-hairline"]::after {
  border-color: #ccc;
}
.funEnter >>> .van-sidebar-item--select::before {
  background-color: #ff976a;
}
.funEnterHeader {
  padding-left: 10px;
}
.funEnterHeader >>> .van-sidebar-item {
  padding: 10px 12px;
}
.funEnterHeader >>> .van-sidebar {
  width: auto;
}
</style>
