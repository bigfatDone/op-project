<template>
  <div class="portal">
    <el-scrollbar :style="'height:' + formContentHeight + 'px;'">
      <van-tabs v-model="active" @change="onChangeTabs">
        <van-tab title="待办" :disabled="false" :name="0">
          <div class="roadWrapper" v-if="status == 'wait'">
            <div class="road">
              <van-pull-refresh
                v-model="isDownLoading"
                @refresh="onRefresh(true)"
              >
                <van-list
                  v-model="loading"
                  :finished="finished"
                  finished-text="没有更多了"
                  @load="onLoad"
                  :immediate-check="false"
                  :offset="20"
                >
                  <FlowWaitList
                    :waitList="itemList.wait"
                    :status="status"
                    :type="type"
                  ></FlowWaitList>
                </van-list>
              </van-pull-refresh>
            </div>
          </div>
        </van-tab>
        <van-tab title="已办" :disabled="false" :name="1">
          <div class="roadWrapper" v-if="status == 'down'">
            <div class="road">
              <van-pull-refresh
                v-model="isDownLoading"
                @refresh="onRefresh(true)"
              >
                <van-list
                  v-model="loading"
                  :finished="finished"
                  finished-text="没有更多了"
                  @load="onLoad"
                  :immediate-check="false"
                  :offset="20"
                >
                  <van-cell
                    v-for="item in itemList.down"
                    :key="item.id"
                    @click="showItem(item)"
                  >
                    <template slot="title">
                      <div v-if="item.status == 'running'" class="task_state">
                        <em class="task_ongoing"></em>
                        <p class="task_ongoing_word">进行</p>
                      </div>
                      <div
                        v-if="
                          item.status == 'end' || item.status == 'manualend'
                        "
                        class="task_state"
                      >
                        <em class="task_over"></em>
                        <p class="task_over_word">结束</p>
                      </div>
                      <div
                        v-if="
                          item.status == 'revoke' ||
                            item.status == 'revokeToStart'
                        "
                        class="task_state"
                      >
                        <em class="task_over"></em>
                        <p class="task_over_word">撤销</p>
                      </div>
                      <div
                        v-if="
                          item.status == 'backToStart' || item.status == 'back'
                        "
                        class="task_state"
                      >
                        <em class="task_withdraw"></em>
                        <p class="task_withdraw_word">驳回</p>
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
                        </div>
                        <div class="task_list_time">
                          节点：{{ item.taskName }}
                        </div>
                        <div
                          class="task_list_time"
                          v-if="
                            item.status == 'end' || item.status == 'manualend'
                          "
                        >
                          持续时间：{{
                            item.duration && formatDuring(item.duration)
                          }}
                        </div>
                      </div>
                    </template>
                  </van-cell>
                </van-list>
              </van-pull-refresh>
            </div>
          </div>
        </van-tab>
        <van-tab
          title="待阅"
          :disabled="false"
          :name="2"
          v-if="type !== 'dealerExit'"
        >
          <div class="roadWrapper" v-if="status == 'read'">
            <van-pull-refresh
              v-model="isDownLoading"
              @refresh="onRefresh(true)"
            >
              <van-list
                v-model="loading"
                :finished="finished"
                finished-text="没有更多了"
                @load="onLoad()"
                :immediate-check="false"
                :offset="20"
              >
                <van-cell
                  v-for="item in itemList.read"
                  :key="item.id"
                  @click="showItem(item)"
                >
                  <MyNoticeListItem
                    :item="item"
                    status="wait"
                  ></MyNoticeListItem>
                </van-cell>
              </van-list>
            </van-pull-refresh>
          </div>
        </van-tab>
      </van-tabs>
    </el-scrollbar>
    <div
      class="feedback"
      @click="onComplain()"
      v-if="!$asspMobileUtils.getWin().isWechat"
    >
      反馈投诉
    </div>
  </div>
</template>
<script>
import portal from "@/api/portal.js";
import flow from "@/api/flow.js";
import { Tab, Tabs, Search, pullRefresh, List, Cell, Button, Icon } from "vant";
import { getToken } from "@/helper/url.js";

const MyNoticeListItem = () => import("@/components/flow/MyNoticeListItem.vue");
import FlowWaitList from "@/components/flow/components/FlowWaitList.vue";
import CurrentUser from "@/currentUser.js";
import { Notify, Toast } from "vant";

export default {
  name: "MyFlowPortal",
  props: {
    // 流程分类 key  { default：点将支持 } 如果组件有传 typekey 流程分类，才传对应的 typeId , 否则返回全部的数据
    typeKey: {
      type: String
    },
    // 列表需要减去的高度，默认减去了头部的50px
    subtractHeight: {
      type: Number,
      default: 50
    },
    type: String
  },
  components: {
    Notify,
    [Tabs.name]: Tabs,
    [Tab.name]: Tab,
    [Search.name]: Search,
    [pullRefresh.name]: pullRefresh,
    [List.name]: List,
    [Cell.name]: Cell,
    [Button.name]: Button,
    [Icon.name]: Icon,
    [Toast.name]: Toast,
    MyNoticeListItem,
    FlowWaitList
  },
  data() {
    return {
      isAgent: false,
      isPointWillDivision: false,
      disabledWait: false,
      disabledDown: false,
      disabledRead: false,
      formContentHeight: 300,
      active: 0,
      status: "wait",
      searchValue: "",
      flag_scroll: false,
      loading: false,
      finished: false,
      isLoading: false,
      isDownLoading: false,
      typeId: "",
      pageBeanList: {
        wait: {
          pageBean: { page: 1, pageSize: 10, showTotal: true, total: 1 }
        },
        down: {
          pageBean: { page: 1, pageSize: 10, showTotal: true, total: 1 }
        },
        read: { pageBean: { page: 1, pageSize: 10, showTotal: true, total: 1 } }
      },
      itemList: { wait: [], down: [], read: [] },
      isOnRefresh: { wait: true, down: true, read: true }, //下拉刷新是否加载数据
      idsMap: {}
    };
  },
  destroyed() {
    this.$root.localStorageActive = undefined;
  },
  mounted() {
    // 使用根节点缓存tab状态
    this.active = this.$root.$data[this.$route.name + "_TAB"] || 0;
    this.onChangeTabs(this.active);
  },
  created() {
    if (this.typeKey) {
      this.loadTypeId();
    } else {
      this.onRefresh();
    }
    this.isPointWillDivision = CurrentUser.isPointWillDivision(); //
    this.isAgent = CurrentUser.isAgent(); //经销商
    if (
      this.$root.localStorageActive != undefined &&
      this.$root.localStorageActive != ""
    ) {
      this.active = this.$root.localStorageActive;
      this.setStatus();
    }
    this.initHeight();
  },
  watch: {
    status: function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.searchValue = "";
        this.onRefresh(true);
      }
    }
  },
  methods: {
    // 通过流程typeKey获取typeId
    loadTypeId() {
      portal.getSysTypeByCatIdNoDeal("6").then(data => {
        data.map(child => {
          if (child.typeKey == this.typeKey) {
            this.typeId = child.id;
            this.onRefresh("", this.typeId);
          }
        });
      });
    },
    initHeight() {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
      this.formContentHeight = this.formContentHeight - this.subtractHeight;
    },
    formatDuring(mss) {
      let days = Math.floor(mss / (1000 * 60 * 60 * 24));
      let hours = Math.floor((mss % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      let minutes = Math.floor((mss % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.round((mss % (1000 * 60)) / 1000);
      return days + "天" + hours + "小时" + minutes + "分钟" + seconds + "秒";
    },
    setStatus() {
      switch (this.active) {
        case 0:
          this.status = "wait";
          break;
        case 1:
          this.status = "down";
          break;
        case 2:
          this.status = "read";
          break;
        default:
          this.status = "wait";
          break;
      }
    },
    onChangeTabs(event) {
      // 根节点缓存tab状态
      this.$root.$data[this.$route.name + "_TAB"] = event;
      this.setStatus();
    },
    onSearchChange(event) {
      this.onRefresh();
    },
    onSearch(event) {
      this.onRefresh();
    },
    //上拉加载
    //异步请求数据 ，我们的项目时封装好的方法，此处只是调用
    onLoad(obj, typeId) {
      if (
        this.itemList[this.status].length >=
          this.pageBeanList[this.status].pageBean.total &&
        !obj
      ) {
        this.finished = true;
        return;
      }
      if (obj) {
        this.pageBeanList[this.status].pageBean.page = 1;
      }
      // 通过流程typeKey获取typeId
      let params = {
        pageBean: this.pageBeanList[this.status].pageBean,
        querys: []
      };
      if (this.typeKey) {
        // 如果组件有传 typekey 流程分类，才传对应的 typeId , 否则返回全部的数据
        params.querys.push({
          property: "TYPE_ID_",
          value: [typeId ? typeId : this.typeId],
          group: "groupUrgent",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.searchValue) {
        params.querys.push({
          property: "subject_",
          value: this.searchValue,
          operation: "LIKE",
          relation: "OR",
          group: "quickSearch"
        });
        params.querys.push({
          property: "proc_def_name_",
          value: this.searchValue,
          operation: "LIKE",
          relation: "OR",
          group: "quickSearch"
        });
      }
      let _self = this;
      let _params = {};
      if (this.type === "vMarketingTaskCenter") {
        _params = { ignoreData: "workFlow,taskNotice" };
      }
      if (this.type === "dealerExit") {
        params.querys = [
          {
            property: "TYPE_ID_",
            value: "WORKFLOW_jxstclc",
            group: "groupUrgent",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
      }
      if (this.status === "wait") {
        flow
          .getMobileTodoList(params, _params)
          .then(response => {
            _self.loadData(response, _self, obj);
          })
          .catch(error => {
            Notify({
              type: "danger",
              message: "获取资源列表异常{" + error + "}"
            });
          })
          .finally(() => {
            _self.isDownLoading = false;
            _self.isUpLoading = false;
          });
      } else if (this.status == "down") {
        flow
          .getMobileDoneList(params, _params)
          .then(response => {
            _self.loadData(response, _self, obj);
          })
          .catch(error => {
            Notify({
              type: "danger",
              message: "获取资源列表异常{" + error + "}"
            });
          })
          .finally(() => {
            _self.isDownLoading = false;
          });
      } else if (this.status === "read") {
        flow
          .getNoticesList(params, "getNoticeTodoReadList", _params)
          .then(response => {
            _self.loadData(response, _self, obj);
          })
          .catch(error => {
            Notify({
              type: "danger",
              message: "获取资源列表异常{" + error + "}"
            });
          })
          .finally(() => {
            _self.isDownLoading = false;
          });
      }
    },
    loadData(response, _self, obj) {
      if (_self.status == "wait") {
        _self.disabledWait = true;
        _self.disabledDown = false;
        _self.disabledRead = false;
      } else if (_self.status == "down") {
        _self.disabledWait = false;
        _self.disabledDown = true;
        _self.disabledRead = false;
      } else if (_self.status == "read") {
        _self.disabledWait = false;
        _self.disabledDown = false;
        _self.disabledRead = true;
      }
      let rows = response.rows;
      _self.loading = false; //数据请成功后
      _self.isDownLoading = false; //数据请成功后
      if (rows == null || rows.length === 0) {
        // 加载结束
        _self.finished = true;
        return;
      }
      if (obj) {
        _self.itemList[_self.status] = [];
      }
      // 将新数据与老数据进行合并
      _self.itemList[_self.status] = _self.itemList[_self.status].concat(rows);
      //如果列表数据条数>=总条数，不再触发滚动加载
      _self.pageBeanList[_self.status].pageBean.page =
        _self.pageBeanList[_self.status].pageBean.page + 1;
      _self.pageBeanList[_self.status].pageBean.total = response.total;
    },
    onRefresh(obj, typeId) {
      //下拉刷新
      if (
        this.itemList[this.status].length >=
          this.pageBeanList[this.status].pageBean.total &&
        !obj
      ) {
        this.loading = false;
        this.isDownLoading = false;
        this.finished = true;
        if (!obj) {
          Toast("没有更多了");
        }
        return;
      }
      this.finished = false;
      this.loading = true;
      this.onLoad(obj, typeId); //正常的请求数据的方法，数组重新赋值
    },
    //进入审批页面
    showItem(row) {
      if (["1"].includes(row.dataType)) {
        this.$router.push({
          name: "flowDone",
          query: {
            instId: row.id
          }
        });
      } else if (["3"].includes(row.dataType)) {
        this.$router.push({
          name: "appTaskDetailView",
          params: {
            id: row.id,
            dataId: row.boId
          }
        });
      } else if (["2", "4", "5"].includes(row.dataType)) {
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
      } else if (this.status == "wait") {
        if (row.status == "CLOCKIN") {
          this.$router.push("/djsClockin/" + row.procInstId + "/" + row.id);
          return;
        }

        if (row.status == "SHARE" || row.status == "BACKSHARE") {
          if (row.identityList && row.identityList.length == 1) {
            this.$router.push("/task/" + row.id + "/" + row.identityList[0].id);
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
                    this_.$router.push(
                      "/task/" + row.id + "/" + se[se.selectedIndex].value
                    );
                  }
                } else {
                  instance.close();
                }
              }
            });
          }
        } else {
          this.$router.push("/task/" + row.id + "/0");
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
    },
    // 反馈投诉
    onComplain() {
      let token = getToken();
      const url = `${window.context.mtdsApp}/feedback/#/pages/feedback/feedbackApply?categoryType=feedback_complaint&token=${token}&channelType=assp__channel&applicationType=business`;
      window.location.href = url;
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
  background: url(../../assets/img/task_ongoing.png) no-repeat center top;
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
  background: url(../../assets/img/task_over.png) no-repeat center top;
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
  background: url(../../assets/img/task_withdraw.png) no-repeat center top;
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
  background: url(../../assets/img/task_draft.png) no-repeat center top;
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
  background: url(../../assets/img/task_undo.png) no-repeat center top;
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
.portal {
  position: relative;
}
.feedback {
  position: fixed;
  bottom: 55px;
  right: 15px;
  width: 34px;
  height: 63px;
  padding: 0 16px;
  font-weight: 650;
  font-size: 16px;
  color: #ffffff;
  background-color: rgba(245, 154, 35, 0.8);
  border-radius: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
