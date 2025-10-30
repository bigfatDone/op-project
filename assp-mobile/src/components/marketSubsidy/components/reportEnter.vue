<template>
  <div class="funEnter">
    <div class="funEnterHeader">
      <van-sidebar>
        <van-sidebar-item :title="title" />
        <slot></slot>
      </van-sidebar>
    </div>
    <van-grid :column-num="3">
      <van-grid-item
        v-for="item in enterList"
        :key="item.title"
        :text="item.title"
        :badge="item.num"
        @click="toReport(item)"
      >
        <template #icon="props">
          <van-image
            width="100%"
            height="100%"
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
  props: ["title", "enterList"],
  data() {
    return {
      defalutImg: require("@/assets/img/placeholder.png")
    };
  },
  methods: {
    toReport(item) {
      this.$router.push({
        path: item.route,
        query: {
          activityType: item.activityType
        }
      });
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
  position: relative;
}
</style>
