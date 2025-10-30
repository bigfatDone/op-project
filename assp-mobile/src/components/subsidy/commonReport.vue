<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">常用填报</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <van-tabs v-if="isShowVanTabs">
        <van-tab
          v-for="(item, index) in classifyList"
          :key="index"
          :title="item.classifyName"
        >
          <template v-for="(it, idx) in item.classifyEnterArr">
            <reportEnter
              :key="idx"
              :title="it.title"
              :enterList="it.enterArr"
              type="activetyReport"
            ></reportEnter>
          </template>
        </van-tab>
      </van-tabs>
      <div v-else class="noFlowRelation">暂无常用填报流程</div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs } from "vant";
import { CLASSIFY_SORT } from "@/helper/constant.js";
Vue.use(Tab);
Vue.use(Tabs);
import reportEnter from "@/components/subsidy/components/reportEnter.vue";
export default {
  name: "commonReport.vue",
  components: { reportEnter },
  data() {
    return {
      classifyFlowRelation: []
    };
  },
  methods: {},
  computed: {
    isShowVanTabs() {
      let isShowVanTabsStatus = false;
      this.classifyFlowRelation.forEach(item => {
        if (item.classifyEnterArr.length) isShowVanTabsStatus = true;
      });
      return isShowVanTabsStatus;
    },
    classifyList() {
      let classifyList = [];
      this.classifyFlowRelation.forEach(item => {
        if (item.classifyEnterArr.length) {
          item.sort =
            CLASSIFY_SORT.indexOf(item.classify) > -1
              ? CLASSIFY_SORT.indexOf(item.classify)
              : 100;
          classifyList.push(item);
        }
      });
      classifyList.sort((a, b) => {
        return a.sort - b.sort;
      });
      return classifyList;
    }
  },
  async mounted() {
    this.classifyFlowRelation = await this.$store.dispatch(
      "oftenFlow/getClassifyFlowRelation",
      {
        activityType: 1,
        type: 0
      }
    );
  }
};
</script>

<style scoped>
.list_content >>> .van-tabs__nav {
  overflow-x: auto;
  overflow-y: hidden;
}
.list_content >>> .van-tab {
  flex: 1 0 auto;
  padding: 0 12px;
}
.noFlowRelation {
  text-align: center;
  padding: 2em;
}
</style>
