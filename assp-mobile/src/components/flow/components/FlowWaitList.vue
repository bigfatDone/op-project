<template>
  <div>
    <van-cell v-for="item in waitList" :key="item.id" @click="showItem(item)">
      <template slot="title">
        <div class="task_state">
          <em
            class="task_withdraw"
            v-if="
              item.instStatus == 'backToStart' ||
                item.instStatus == 'back' ||
                item.status == 'BACK'
            "
          ></em>
          <em class="task_ongoing" v-else></em>
          <p
            class="task_withdraw_word"
            v-if="
              item.instStatus == 'backToStart' ||
                item.instStatus == 'back' ||
                item.status == 'BACK'
            "
            type="success"
          >
            驳回
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'NORMAL'"
            type="success"
          >
            待办
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'TRANSFORMED'"
            type="success"
          >
            流转
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'TRANSFORMEDINQU'"
            type="success"
          >
            征询
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'DELIVERTO'"
            type="success"
          >
            转办
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'FOLLOW'"
            type="success"
          >
            跟踪
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'COMMU'"
            type="success"
          >
            沟通
          </p>

          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'ADDSIGN'"
            type="success"
          >
            加签
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'AGENT'"
            type="success"
          >
            委托
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'SHARE'"
            type="success"
          >
            共享
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'BACKSHARE'"
            type="success"
          >
            驳回共享
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'APPROVELINEED'"
            type="success"
          >
            并行审批
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'SIGNSEQUENCEED'"
            type="success"
          >
            顺序签署
          </p>
          <p
            class="task_ongoing_word"
            v-else-if="item.status == 'CLOCKIN'"
            type="success"
          >
            打卡
          </p>
          <p class="task_ongoing_word" v-else type="success">并行签署</p>
        </div>
        <div class="task_list_word">
          <div class="task_list_name">
            <strong>{{ item.subject }}</strong>
          </div>
          <div style="float: left;" class="task_list_name">
            <div style="float: left;">
              <span class="task_list_time">创建：</span>
              <van-tag type="success">{{ item.creator }}</van-tag>
            </div>
            <div style="margin-top: 2px;float: left;">
              -{{ item.createTime | dataFormat }}
            </div>
          </div>
          <div class="task_list_time">
            <div>
              到达： {{ item.createTime | countDate }}
              <span style="float: right;" v-if="item.urgentStateValue == 1">
                <van-tag plain type="danger">非常紧急</van-tag>
              </span>
              <span style="float: right;" v-if="item.urgentStateValue == 2">
                <van-tag plain type="warning">比较紧急</van-tag>
              </span>
              <span style="float: right;" v-if="item.urgentStateValue == 3">
                <van-tag plain type="success">一般</van-tag>
              </span>
            </div>
            <div>
              <span>节点：{{ item.name }}</span>
            </div>
          </div>
        </div>
      </template>
    </van-cell>
  </div>
</template>

<script>
import Vue from "vue";
import { Cell, Notify } from "vant";
import { getToken } from "@/helper/url.js";

Vue.use(Cell);
Vue.use(Notify);
export default {
  name: "FlowWaitList",
  props: ["waitList", "status", "hideProcess", "type"],
  mounted() {
    console.log(this.type);
  },
  methods: {
    //进入审批页面
    showItem(row) {
      let hideProcess = false;
      if (["1"].includes(row.dataType)) {
        this.$router.push({
          path: "/flowTask",
          query: {
            taskId: row.taskId,
            instId: row.procInstId
          }
        });
      } else if (["3"].includes(row.dataType)) {
        this.$router.push({
          name: "appTaskDetailHandle",
          params: {
            id: row.id,
            dataId: row.boId
          }
        });
      } else if (["4", "5", "2"].includes(row.dataType)) {
        this.$router.push(`/insitutionExamine?dataType=${row.dataType}`);
      } else if (["6"].includes(row.dataType)) {
        let token = getToken();
        this.$router.push(
          `/IframePage/${row.subject}/${encodeURIComponent(
            row.urlApp + "&token=" + token + `&haveHeader=no`
          )}`
        );
      } else if (["8"].includes(row.dataType)) {
        this.$router.push(
          `/IframePage/${row.subject}/${encodeURIComponent(
            row.urlApp + `&haveHeader=no`
          )}`
        );
      } else {
        if (this.hideProcess) hideProcess = this.hideProcess;
        if (this.status == "wait") {
          if (row.status == "CLOCKIN") {
            if (window === top) {
              this.$router.push({
                path: "/djsClockin/" + row.procInstId + "/" + row.id,
                query: {
                  hideProcess: hideProcess
                }
              });
            } else {
              const goRouter = `${window.location.origin}/djsClockin/${row.procInstId}/${row.id}?hideProcess=${hideProcess}`;
              window.parent.location.href = goRouter;
            }
            return;
          }

          if (row.status == "SHARE" || row.status == "BACKSHARE") {
            if (row.identityList && row.identityList.length == 1) {
              this.$router.push({
                path: "/task/" + row.id + "/" + row.identityList[0].id,
                query: {
                  hideProcess: hideProcess
                }
              });
            } else {
              let html =
                "<select ref=" +
                Math.random() +
                ' id="approvalLeaderSelect" style="width: 200px;height: 30px;border-radius: 4px;margin: 20px 70px;" ><option value="">请选择</option>';
              row.identityList.forEach(identity => {
                html +=
                  '<option value="' +
                  identity.id +
                  '">' +
                  identity.name +
                  "</option>";
              });
              html += "</select>";
              let this_ = this;
              this.$alert(html, "请选择一个领导代为审批", {
                dangerouslyUseHTMLString: true,
                beforeClose: function(action, instance, done) {
                  if (action == "confirm") {
                    let se = document.getElementById("approvalLeaderSelect");
                    if (se.selectedIndex == 0) {
                      Notify({
                        type: "warning",
                        message: "请选择代为审批的领导"
                      });
                    } else {
                      instance.close();
                      this_.$router.push({
                        path:
                          "/task/" + row.id + "/" + se[se.selectedIndex].value,
                        query: {
                          hideProcess: hideProcess
                        }
                      });
                    }
                  } else {
                    instance.close();
                  }
                }
              });
            }
          } else {
            this.$router.push({
              path: "/task/" + row.taskId + "/0",
              query: {
                hideProcess: hideProcess
              }
            });
          }
        } else if (this.status == "down") {
          //判断是否显示撤回按钮
          if (row.revoke) {
            this.$router.push("/inst/" + row.id + "/done");
          } else {
            this.$router.push("/inst/" + row.id);
          }
        } else if (this.status == "read") {
          this.$router.push("/inst/" + row.procInstId + "/read/" + row.id);
        }
      }
    }
  }
};
</script>

<style scoped>
.van-cell__title {
  width: 100%;
}

.van-search {
  padding: 5px 2px;
}

.task_list {
  display: block;
  padding: 10px 15px 10px 0;
  border-bottom: 1px solid #e9e9e9;
}

.task_list_word {
  width: calc(100% - 46px);
  padding-left: 10px;
  float: left;
  min-height: 54px;
}

.task_list_name {
  width: 100%;
  font-size: 15px;
  color: #252525;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  line-height: 19px;
  margin: 0;
}

.task_list_time {
  font-size: 12px;
  color: #a8a8a8;
  padding-top: 3px;
}

.task_state {
  width: 35px;
  float: left;
  font-size: 12px;
  text-align: center;
  margin-top: 2px;
}

.task_ongoing {
  display: block;
  width: 100%;
  height: 35px;
  background: url(../../../assets/img/task_ongoing.png) no-repeat center top;
  background-size: 35px 35px;
}

.task_ongoing_word {
  color: #7ec311;
  padding-top: 3px;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  margin: 0;
}

.task_over {
  display: block;
  width: 100%;
  height: 35px;
  background: url(../../../assets/img/task_over.png) no-repeat center top;
  background-size: 35px 35px;
}

.task_over_word {
  color: #c1c1c1;
  padding-top: 3px;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  margin: 0;
}

.task_withdraw {
  display: block;
  width: 100%;
  height: 35px;
  background: url(../../../assets/img/task_withdraw.png) no-repeat center top;
  background-size: 35px 35px;
}

.task_withdraw_word {
  color: #f36060;
  padding-top: 3px;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  margin: 0;
}

.task_draft {
  display: block;
  width: 100%;
  height: 35px;
  background: url(../../../assets/img/task_draft.png) no-repeat center top;
  background-size: 35px 35px;
}

.task_draft_word {
  color: #5e8cca;
  padding-top: 3px;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  margin: 0;
}

.task_undo {
  display: block;
  width: 100%;
  height: 35px;
  background: url(../../../assets/img/task_undo.png) no-repeat center top;
  background-size: 35px 35px;
}

.task_undo_word {
  color: #a68d93;
  padding-top: 3px;
  word-break: break-all;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  margin: 0;
}
</style>
