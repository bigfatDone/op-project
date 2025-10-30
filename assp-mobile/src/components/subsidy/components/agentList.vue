<template>
  <div>
    <ul class="list">
      <li v-for="(item, index) in list" :key="index" @click="toDetail(item)">
        <div class="Card">
          <div class="cardTitle">{{ item.title }}</div>
          <div>
            <span class="cardLeft">流程：</span>
            <span v-if="type === 'ducha'" class="color333"
              >{{ item.flowName }}
              {{ item.defName ? "-" + item.defName : "" }}</span
            >
            <span v-else class="color333"
              >{{ businessTypeMap[item.type] }}-{{ item.flowName }}</span
            >
          </div>
          <div class="currentNode">
            <div><span class="cardLeft">当前：</span></div>
            <div>
              <span class="color333"
                >{{
                  item.nodeNames || reportStatusMap[item.reportStatus]
                }}&nbsp;&nbsp;</span
              >
              <span class="color333">{{ item.assigneeName }}</span>
            </div>
          </div>
          <div>
            <span class="cardLeft">申请：</span>
            <span class="color333"
              >{{ item.footerLeft }}&nbsp;&nbsp;{{ item.reportStartTime }}</span
            >
          </div>
          <!--          <div class="reportStatus">{{reportStatusMap[item.reportStatus]}}</div>-->
          <div
            v-if="item.buttunName"
            class="flowBtn"
            @click.stop="toTask(item)"
          >
            <span>{{ item.buttunName }}</span>
          </div>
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
  props: ["list", "type"],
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
      },
      businessTypeMap: {
        1: "营销补贴",
        2: "申报填报",
        3: "稽核填报"
      }
    };
  },
  methods: {
    getClassifyName(classifyCode) {
      if (this.classifyFlowRelation.length) {
        const currentClassifyFlowRelation = this.classifyFlowRelation.find(
          x => x.classify === classifyCode
        );
        return currentClassifyFlowRelation.classifyName;
      }
    },
    toDetail(item) {
      if (item.reportStatus != "draft") {
        this.$router.push({
          path: "/inst/" + item.instId + "/request",
          query: {
            hideProcess: true
          }
        });
      } else {
        this.$router.push({
          path: "/work/startFlow/" + item.flowId + "/" + item.instId,
          query: {
            subject: item.title,
            toPageName: "subsidy",
            hideProcess: true,
            isDraftGetUCData: true
          }
        });
      }
    },
    toTask(item) {
      this.$router.push({
        path: "/task/" + item.taskId + "/0",
        query: {
          hideProcess: true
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
  line-height: 1.8;
}
.cardTitle {
  font-size: 16px;
  font-weight: bold;
  padding-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.reportStatus {
  padding: 4px 0;
}
.vanRight {
  height: 4em;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.flowBtn {
  display: flex;
  justify-content: flex-end;
}
.flowBtn span {
  text-align: center;
  padding: 2px 16px;
  color: rgb(253, 138, 44);
  border: 1px solid rgb(253, 138, 44);
  border-radius: 99px;
}
.currentNode {
  display: flex;
}
.currentNodeLeft {
  width: 3em;
}
.color333 {
  color: #333;
}
.cardLeft {
  color: #999;
}
.vanRight {
  text-align: right;
}
</style>
