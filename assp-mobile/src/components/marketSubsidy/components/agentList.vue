<template>
  <div>
    <ul class="list">
      <li v-for="(item, index) in list" :key="index" @click="toDetail(item)">
        <div class="Card">
          <div>
            <span class="cardLeft">流程：</span>
            <span
              class="color333"
              v-if="item.businessType == 13 || showTitle(item)"
            >
              {{ item.instSubject }}
            </span>
            <span class="color333" v-else
              >{{
                !item.businessTypeName || item.businessTypeName === "null"
                  ? ""
                  : item.businessTypeName + "-"
              }}{{ item.processName }}</span
            >
          </div>
          <div class="currentNode">
            <div><span class="cardLeft">当前：</span></div>
            <div>
              <span class="color333"
                >{{ showStatusName(item) }}&nbsp;&nbsp;</span
              >
              <!-- <span class="color333">{{ item.assigneeName }}</span> -->
            </div>
            <div
              v-if="item.instStatus == 'draft' || item.dataType == '2'"
              class="draf"
              @click.stop="deleteDraf(item, index)"
            >
              删除草稿
            </div>
            <div
              v-if="
                item.instStatus == 'running' &&
                  item.processKey.indexOf('ZDSJSDJTZ_') == 0
              "
              class="draf"
              @click.stop="stopDraf(item, index)"
            >
              撤销
            </div>
            <div class="get_money" v-if="item.bpmOrderStatus == 2">
              <img src="@/assets/icon/get_money.svg" alt="" />
              <div class="get_money_txt">已到账</div>
            </div>
          </div>
          <div>
            <span class="cardLeft">申请：</span>
            <span class="color333">
              <span v-if="reportRecordType != 3"
                >{{ item.instCreater }}&nbsp;&nbsp;</span
              >
              <span>{{
                item.instCreateTime | dateformat("yyyy-MM-dd HH:mm:ss")
              }}</span></span
            >
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import Vue from "vue";
import { Dialog, Toast } from "vant";
import marketSubsidy from "@/api/marketSubsidy.js";
import PageBus from "@/components/eipControl/bus/PageBus.js";

Vue.use(Dialog);
Vue.use(Toast);

export default {
  name: "agentList",
  props: ["list", "type", "reportRecordType", "onRefresh"],
  data() {
    return {};
  },
  methods: {
    showTitle(item) {
      return item.processKey.indexOf("ZYTGNGBBLC") != -1;
    },
    showStatusName(item) {
      if (item.instStatus == "draft" || item.dataType == "2") {
        return "草稿";
      } else if (
        item.nodeId &&
        (item.nodeId.indexOf("Activity_064vchw") !== -1 ||
          item.nodeId.indexOf("UserTask1") !== -1)
      ) {
        return "发起节点";
      } else {
        let nodeNames;
        switch (item.instStatus) {
          case "end":
            nodeNames = "办结";
            break;
          case "manualend":
            nodeNames = "终止";
            break;
          default:
            nodeNames = "集团审批中";
            break;
        }
        return nodeNames;
      }
    },
    toDetail(item) {
      if (item.isGroup) {
        // 集团
        this.$router.push({
          path: "/groupDetail"
        });
        setTimeout(() => {
          PageBus.$emit("groupGetDetail", item.origin);
        }, 100);
      } else if (item.dataType == 0) {
        // wfms
        if (item.instStatus != "draft") {
          this.$router.push({
            path: "/inst/" + item.instId + "/request",
            query: {
              hideProcess: true
            }
          });
        } else {
          this.$router.push({
            path: "/work/startFlow/" + item.processId + "/" + item.instId,
            query: {
              subject: item.instSubject,
              toPageName: "subsidy",
              hideProcess: true,
              isDraftGetUCData: true
            }
          });
        }
      } else {
        // 中台
        if (item.dataType == 2 || item.instStatus == "draft") {
          sessionStorage.removeItem("flowQueryOb");
          this.$router.push({
            path: "/flowStart",
            query: {
              flowKey: item.processKey,
              businessKey: item.businessKey,
              draftId: item.instId
            }
          });
        } else {
          if (this.$route.path.includes("marketSubsidyReport")) {
            // 从填报记录点击列表 -> 查看详情
            this.$router.push({
              name: "flowDone",
              query: {
                instId: item.instId
              }
            });
            return;
          }
        }
      }
    },
    deleteDraf(item, index) {
      Dialog.confirm({
        title: "系统提示",
        message: "删除后不可恢复，确定继续操作？"
      }).then(() => {
        if (item.dataType == "0") {
          // wfms
          marketSubsidy.removeWfmsDraft({ ids: item.instId }).then(() => {
            this.list.splice(index, 1);
            Toast.success("删除成功");
          });
        } else {
          // 中台
          marketSubsidy.deleteProcessDraft({ id: item.instId }).then(() => {
            this.list.splice(index, 1);
            Toast.success("删除成功");
          });
        }
      });
    },
    stopDraf(item, index) {
      Dialog.confirm({
        title: "系统提示",
        message: "撤销后不可恢复，确定继续操作？"
      }).then(() => {
        if (item.dataType == "0") {
          // wfms
        } else {
          // 中台
          marketSubsidy.stopProcessDraft({ id: item.instId }).then(() => {
            this.onRefresh && this.onRefresh();
            Toast.success("撤销成功");
          });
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
  position: relative;
}
.currentNodeLeft {
  width: 3em;
}
.color333 {
  color: #333;
}
.draf {
  position: absolute;
  right: 10px;
  background-color: rgb(253, 138, 44);
  border-radius: 5px;
  padding: 2px 8px 0px;
  color: white;
}
.get_money {
  position: absolute;
  right: 10px;
  border-radius: 5px;
  padding: 2px 8px 0px;
  text-align: center;
}
.get_money_txt {
  margin-top: -4px;
  font-size: 12px;
  color: rgb(231 135 57);
}
.cardLeft {
  color: #999;
}
.vanRight {
  text-align: right;
}
</style>
