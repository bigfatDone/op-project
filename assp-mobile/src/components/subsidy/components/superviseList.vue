<template>
  <div>
    <ul class="list">
      <li v-for="(item, index) in list" :key="index" @click="toDetail(item)">
        <div class="Card">
          <van-row type="flex" justify="space-between">
            <van-col span="20">
              <div class="cardContentTitle">{{ item.title }}</div>
              <div>
                <span class="color999">填报开始时间：</span>
                <span class="color333">{{ item.reportStartTime }}</span>
              </div>
              <div>
                <span class="color999">填报结束时间：</span>
                <span class="color333">{{ item.reportEndTime }}</span>
              </div>
              <div class="cardContentSubTitle">
                <span class="color999">所属流程：</span>
                <p class="color333">
                  {{ item.processName }}
                  <span v-if="item.processKey === 'dcrwtb'"
                    >-{{ item.defName }}</span
                  >
                </p>
              </div>
            </van-col>
            <van-col span="4" class="cardContentBtns">
              <div :class="{ doedReport: !item.isFill }">
                {{ item.isFill ? "已填报" : "未填报" }}
              </div>
            </van-col>
          </van-row>
          <!-- <van-row class="cardFoot">
            <van-col span="24">
              <span class="color999">填报时间：</span>
              <span class="color333"
                >{{ item.reportStartTime }} 至 {{ item.reportEndTime }}</span
              >
            </van-col>
          </van-row> -->
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import Vue from "vue";
import { Col, Row, Button } from "vant";

Vue.use(Col);
Vue.use(Row);
Vue.use(Button);
export default {
  name: "agentList.vue",
  props: ["list"],
  data() {
    return {
      reportStatusMap: {
        running: "运行中",
        end: "结束",
        draft: "草稿",
        back: "驳回",
        backToStart: "驳回到发起人",
        revoke: "撤回",
        revokeToStart: "撤回到发起人",
        manualend: "人工结束",
        adminmanualend: "管理员结束"
      }
    };
  },
  methods: {
    toDetail(item) {
      this.$router.push({
        path: "activityDetail",
        query: {
          detailId: item.id,
          instId: item.instId,
          processKey: item.processKey,
          formKey: item.formKey,
          name: item.title,
          boAlias: item.boAlias
        }
      });
    }
  }
};
</script>

<style scoped>
.list {
  padding-top: 10px;
}
.Card {
  box-shadow: 1px 2px 5px #00000059;
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 5px;
}
.cardContentTitle {
  font-size: 16px;
  font-weight: bold;
  padding-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.color333 {
  color: #333;
  margin: 0;
}
.color999 {
  color: #999;
}
.cardContentSubTitle {
  color: #999;
  font-size: 12px;
  padding: 5px 0;
  display: flex;
}
.cardContentBtns {
  display: flex;
  text-align: right;
  justify-content: space-around;
  flex-direction: column;
  color: #02a7f0;
}
.cardContentBtns .flowBtn {
  color: rgb(253, 138, 44);
}
.cardFoot {
  font-size: 12px;
  padding-top: 10px;
}
.doedReport {
  color: #ff976a;
}
</style>
