<template>
  <div>
    <HeaderBar> <span slot="title">我的点将申请</span> </HeaderBar>
    <van-row class="searchDiv">
      <div class="searchBox">
        <SearchBox
          class="search"
          @getSearchModel="getSearchModel"
          @getSearchData="getSearchData"
          placeholder="请输入编号/点将师姓名关键词进行搜索"
          :keyWords="searchValue"
        ></SearchBox>
      </div>
      <div class="filterBox" @click="showFilter">
        <svg-icon icon-class="shaixuan" class-name="iconClass"></svg-icon>
        <span>筛选</span>
      </div>
    </van-row>
    <el-scrollbar class="scrollBox">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          class="list"
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <van-cell
            class="listItem"
            v-for="(item, index) in list"
            :key="index"
            @click="instDetail(item)"
          >
            <el-container>
              <el-main>
                <el-container>
                  <el-main>
                    <div class="itemBox">
                      <div class="itemBoxLine">
                        <div class="itemLabel">流程编号：</div>
                        <div class="itemName">{{ item.ID_ }}</div>
                      </div>
                      <div class="itemBoxLine">
                        <div class="itemLabel">点将类型：</div>
                        <div class="itemName">
                          <span
                            v-show="item.DJS_TYPE_ == s.key"
                            :type="s.key"
                            v-for="(s, sIdx) in djTypes"
                            :key="sIdx"
                            >{{ s.text }}
                          </span>
                        </div>
                      </div>
                      <div class="itemBoxLine">
                        <div class="itemLabel">点将师：</div>
                        <div class="itemName">{{ item.DJS_NAME_ }}</div>
                      </div>
                      <div class="itemBoxLine">
                        <div class="itemLabel">当前处理人：</div>
                        <div class="itemName">{{ item.ASSIGNEE_NAME_ }}</div>
                      </div>
                      <div class="itemBoxLine">
                        <div class="itemLabel">状态：</div>
                        <div class="itemName">
                          <span
                            v-show="filerStatus(item.STATUS_, s.value)"
                            :type="s.type"
                            v-for="(s, sidx) in statusArray"
                            :key="sidx"
                            >{{ s.text }}
                          </span>
                        </div>
                      </div>
                      <div class="itemBoxLine">
                        <div class="itemLabel">申请时间：</div>
                        <div class="itemName">
                          {{
                            item.CREATE_TIME_
                              | dateformat("yyyy-MM-dd HH:mm:ss")
                          }}
                        </div>
                      </div>
                      <div class="djBtn">
                        <van-button
                          v-if="!$asspMobileUtils.getWin().isWechat"
                          @click.stop="onComplain()"
                          class="complainBtn"
                          >反馈投诉</van-button
                        >
                        <van-button
                          v-if="item.evaluationAppend"
                          @click.stop="addRate(item)"
                          class="evaluationBtn"
                          >追加评价</van-button
                        >
                        <van-button
                          v-if="item.HIDE === 0"
                          @click.stop="toChexiao(item, index)"
                          class="complainBtn"
                          >撤销</van-button
                        >
                      </div>
                    </div>
                  </el-main>
                </el-container>
              </el-main>
            </el-container>
          </van-cell>
        </van-list>
      </van-pull-refresh>
    </el-scrollbar>
    <filter-popup
      :showStatus.sync="showStatus"
      :filerConfig.sync="filerConfig"
      @handleSelect="handleSelect"
    ></filter-popup>
    <DjRequestRevoke ref="DjRequestRevoke" @onRefresh="onRefresh" />
  </div>
</template>

<script>
import req from "@/request.js";
import { Search, PullRefresh, List, Row, Col, Image, Cell, Toast } from "vant";
import FilterPopup from "./FilterPopup.vue";
import { getToken } from "@/helper/url";
import SearchBox from "./components/search.vue";
import { mapState } from "vuex";
import DjRequestRevoke from "./components/DjRequestRevoke.vue";
export default {
  name: "selectDjList",
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Cell.name]: Cell,
    [Toast.name]: Toast,
    [Col.name]: Col,
    [Image.name]: Image,
    FilterPopup,
    SearchBox,
    DjRequestRevoke
  },
  data() {
    return {
      searchValue: "",
      bpmRunTime: req.getContext().bpmRunTime,
      queryDjType: "",
      queryStatus: "",
      query: {
        pageBean: { page: 1, pageSize: 10, total: 1 },
        querys: [],
        sorter: [
          {
            direction: "DESC",
            property: "CREATE_TIME_"
          }
        ]
      },
      list: [],
      djTypes: [
        { key: "PXDJ", text: "培训点将" },
        { key: "ZDYXDJ", text: "主动营销点将" }
      ],
      statusArray: [
        { text: "全部", value: "", type: "success" },
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        },
        { text: "草稿", value: "draft", type: "info" },
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤销", value: "cancel", type: "warning" },
        {
          text: "人工结束",
          value: "manualend",
          type: "info"
        }
      ],
      filerConfig: {
        title: "筛选点将申请",
        dataList: []
      },
      loading: false,
      finished: false,
      refreshing: false,
      showStatus: false,
      showChexiaoBtn: false,
      chexiaoObj: {
        item: {},
        index: null
      }
    };
  },
  created() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.djTypes = res["djlx"];
    });
    this.initStatus();
  },
  computed: mapState({
    currentUser: state => state.login.currentUser
  }),
  methods: {
    toChexiao(item) {
      this.$refs.DjRequestRevoke.openPage(item);
    },
    async taskToEndProcess() {
      this.$store.dispatch("login/validAndCompletedCurrent").then(() => {
        let data = {
          taskId: this.chexiaoObj.item.bpmTaskId,
          endReason: "经销商已终止此单",
          messageType: "inner",
          account: this.currentUser.account,
          files: ""
        };
        this.$loading({ fullscreen: true });
        req
          .post(
            req.getContext().bpmRunTime + "/runtime/instance/v1/doEndProcess",
            data
          )
          .then(response => {
            const res = response.data;
            if (res.state) {
              this.$loading().close();
              this.showChexiaoBtn = false;
              this.list[this.chexiaoObj.index].HIDE = 1;
              this.list[this.chexiaoObj.index].ASSIGNEE_NAME_ = "";
              this.list[this.chexiaoObj.index].STATUS_ = "manualend";
              this.$toast("已撤销此流程单");
              // 自动传阅此流程单给到该单点将师
              this.transToDjs(this.list[this.chexiaoObj.index]);
              // 改变经销商评价状态
              this.changeEvaluationStatus(this.list[this.chexiaoObj.index]);
            } else {
              this.$loading().close();
              this.showChexiaoBtn = false;
              this.$toast(res.message);
            }
          });
      });
    },
    transToDjs(item) {
      let data = {
        copyToType: "0",
        messageType: "inner,WeChatWork",
        opinion: "请后面的同事审批",
        userId: item.DJS_ID_,
        instanceId: item.ID_,
        taskId: item.bpmTaskId,
        files: "",
        selectNodeId: ""
      };
      req.post(
        req.getContext().bpmRunTime + "/runtime/instance/v1/transToMore",
        data
      );
    },
    changeEvaluationStatus(item) {
      req.post(
        req.getContext().bpmRunTime +
          "/runtime/instance/v1/updateMainField?defCode=djsqjb&field=evaluation_status&value=0&instId=" +
          item.ID_
      );
    },
    instDetail(item) {
      if (item.STATUS_ != "draft") {
        this.$router.push("/inst/" + item.ID_ + "/request");
      } else {
        this.$router.push(
          "/work/startFlow/" + item.PROC_DEF_ID_ + "/" + item.ID_
        );
      }
    },
    onLoad() {
      if (this.query.pageBean.page === 1) this.list = [];
      this.query.querys = [];
      if (this.searchValue) {
        let searchValueParams = [
          {
            property: "ID_",
            value: this.searchValue,
            group: "queryStr",
            operation: "LIKE",
            relation: "OR"
          },
          {
            property: "ASSIGNEE_NAME_",
            value: this.searchValue,
            group: "queryStr",
            operation: "LIKE",
            relation: "OR"
          }
        ];
        this.query.querys = this.query.querys.concat(searchValueParams);
      }
      if (this.queryStatus) {
        const queryStatusParams = [
          {
            property: "STATUS_",
            value: this.queryStatus,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
        this.query.querys = this.query.querys.concat(queryStatusParams);
      }
      if (this.queryDjType) {
        const queryDjTypeParams = [
          {
            property: "DJS_TYPE_",
            value: this.queryDjType,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ];
        this.query.querys = this.query.querys.concat(queryDjTypeParams);
      }
      req
        .post(
          this.bpmRunTime +
            "/runtime/instance/v1/getMyDjRequestList?flowCode=djjbsq",
          this.query
        )
        .then(response => {
          if (this.query.pageBean.page === 1) {
            this.list = response.data.rows;
          } else {
            this.list = this.list.concat(response.data.rows);
          }
          this.query.pageBean.page = this.query.pageBean.page + 1;
          if (response.data.total == this.list.length) {
            this.finished = true;
          } else {
            this.finished = false;
          }
        })
        .finally(() => {
          this.loading = false;
          this.refreshing = false;
        });
    },
    onRefresh() {
      // 清空列表数据
      // this.finished = false;
      this.query.pageBean.page = 1;
      this.onLoad();
    },
    getSearchModel(val) {
      this.searchValue = val;
    },
    getSearchData() {
      this.query.pageBean.page = 1;
      this.onLoad();
    },
    // 追加评价
    addRate(item) {
      this.$router.push({
        path: "/DjAddRate",
        query: {
          id: item.ID_,
          djsId: item.DJS_ID_,
          instSubject: item.SUBJECT_,
          instId: item.ID_,
          djType: item.DJS_TYPE_,
          orgNo: item.ORG_ID_,
          orgName: item.ORG_NAME_
        }
      });
    },
    // 反馈投诉
    onComplain() {
      let token = getToken();
      const url = `${window.context.mtdsApp}/feedback/#/pages/feedback/feedbackApply?categoryType=feedback_complaint&token=${token}&channelType=assp__channel&applicationType=business`;
      window.location.href = url;
    },
    // 初始化状态选项
    initStatus() {
      let config = {
        label: "状态选择",
        key: "queryStatus",
        list: []
      };
      this.statusArray.forEach(item => {
        config.list.push({
          name: item.text,
          value: item.value,
          selected: item.value === "" ? true : false
        });
      });
      this.filerConfig.dataList.push(config);
    },
    filerStatus(STATUS_, value) {
      if (Array.isArray(value)) {
        return value.some(item => item == STATUS_);
      } else {
        return STATUS_ == value;
      }
    },
    showFilter() {
      this.showStatus = true;
    },
    /**
     * @param (Boolean) status true:确定 false:取消
     */
    handleSelect(status) {
      if (!status) return;
      this.filerConfig.dataList[0].list.forEach(item => {
        if (item.selected) {
          this.queryStatus = item.value;
        }
      });
      this.query.pageBean.page = 1;
      this.onLoad();
    }
  }
};
</script>
<style lang="scss" scoped>
.searchDiv {
  height: 50px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  background-color: #fff;
  .searchBox {
    flex: 1;
  }
  .filterBox {
    font-size: 16px;
    color: #666;
    .iconClass {
      padding: 0 5px;
    }
  }
}
.scrollBox {
  height: calc(100vh - 96px - 8px);
  background-color: #f5f5f5;
  padding: 8px 12px 0 12px;
  .list {
    .listItem {
      margin-bottom: 8px;
      border-radius: 4px;
      .itemBox {
        .itemBoxLine {
          display: flex;
          justify-content: space-between;
          .itemLabel {
            color: #333;
          }
          .itemName {
            color: #666;
          }
        }
        .djBtn {
          display: flex;
          flex-direction: row-reverse;
          margin-top: 5px;
          .evaluationBtn,
          .complainBtn {
            height: 34px;
            background-color: #ff7f26;
            color: #fff;
            border-radius: 4px;
            margin-left: 10px;
          }
        }
      }
    }
  }
}
.img {
  border-width: 0px;
  position: absolute;
  left: 0px;
  top: 0px;
  width: 80px;
  height: 96px;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
  text-align: center;
}

.span {
  line-height: 25px;
  font-family: "PingFang-SC-Regular", "PingFang SC";
  text-decoration: none;
  color: #aaaaaa;
  text-align: left;
}

.radioButton {
  padding: 0px 3px;
}

.spanP {
  padding: 0px 0px 0px 10px;
  color: #333;
}

.filter {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  font-size: 15px;
}
</style>
