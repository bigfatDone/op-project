<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">
          <span>{{ title }}</span>
          <span v-if="noEleSignature">({{ countObj[this.activeKey] }})</span>
        </span>
      </HeaderBar>
      <van-tabs
        v-if="!noEleSignature"
        v-model="active"
        title-active-color="#F58E18"
        color="#F58E18"
        @click="onTab"
      >
        <van-tab
          :title="`${item.label}(${countObj[item.key]})`"
          v-for="(item, index) in tabList"
          :key="index"
        ></van-tab>
      </van-tabs>
      <van-search
        v-model="searchFilter.docKey"
        show-action
        placeholder="请输入文档标题/流程ID关键字搜索"
        @search="onSearch"
      >
        <template #action>
          <div @click="onSearch">搜索</div>
        </template>
      </van-search>
    </van-sticky>
    <van-pull-refresh
      v-model="isLoading"
      success-text="刷新成功"
      @refresh="onRefresh"
    >
      <van-list
        style="min-height: calc(100vh - 144px)"
        v-model="loading"
        :finished="finished"
        :immediate-check="false"
        finished-text="没有更多了"
        @load="onLoad"
        ref="vanList"
      >
        <div
          class="item"
          v-for="(item, index) in list"
          :key="index"
          @click="onItem(item, index)"
        >
          <div class="title">
            {{ item.docTitle }}
          </div>
          <div class="itemFlex">
            <div class="itemLeft">
              <div class="cell">
                <div class="label">流程编号：</div>
                <div class="value">
                  {{ item.id }}
                </div>
              </div>
              <div class="cell">
                <div class="label">事业部：</div>
                <div class="value">
                  {{ item.belongMarketClassifyName }}
                </div>
              </div>
              <div class="cell">
                <div class="label">发起时间：</div>
                <div class="value">
                  {{ item.flowStartDt | dateformat }}
                </div>
              </div>
            </div>
            <div class="itemRight">
              <span class="flowStatus" :class="item.flowStatus">{{
                flowStatusDic[item.flowStatus]
              }}</span>
            </div>
          </div>
          <div class="cell cellButton">
            <van-button
              v-if="getSignBtnAuth(item)"
              type="primary"
              size="small"
              @click.stop="toSign(item)"
              >签署</van-button
            >
            <van-button
              type="primary"
              size="small"
              @click.stop="toPreview(item)"
              >预览</van-button
            >
            <van-button
              type="primary"
              size="small"
              @click.stop="toSignProcess(item)"
              >签署进度</van-button
            >
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      :dialogTitle="dialogTitle"
    ></fullViewPdf>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, PullRefresh, List, Sticky, Grid, GridItem } from "vant";
import req from "@/request";
import dayjs from "dayjs";
import fullViewPdf from "./components/fullViewPdf";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Grid);
Vue.use(GridItem);
export default {
  name: "list",
  components: {
    fullViewPdf
  },
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      list: [],
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      title: "合同签署通知",
      active: 0,
      activeKey: "",
      tabList: [
        {
          label: "待我签署",
          value: "",
          key: "NOT_PROCESS"
        },
        {
          label: "我签署的",
          value: "",
          key: "PROCESSED"
        }
      ],
      countObj: {
        NOT_PROCESS: 0,
        PROCESSED: 0
      },
      flowStatusDic: {
        null: "签署中",
        SIGNING: "签署中",
        SIGNED: "签署完成",
        FREEZE: "已冻结",
        CANCEL: "已作废"
      },
      searchFilter: {
        nodeStatusList: [],
        docKey: "",
        sendStatusList: ["SUCCESS"],
        orderDescs: [{ col: "last_update_dt", desc: true }]
      },
      pdfUrl: "",
      dialogTitle: ""
    };
  },
  filters: {
    dateformat(date) {
      if (date) {
        return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
      } else {
        return "";
      }
    }
  },
  mounted() {
    if (this.noEleSignature) {
      this.active = this.$route.meta.active;
      this.activeKey = this.tabList[this.active].key;
      this.title = this.tabList[this.active].label;
      this.searchFilter.nodeStatusList = [this.tabList[this.active].key];
    }
    this.fetchData();
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    },
    isMarket() {
      return this.userInfo.attributes.departmentType.toLowerCase() !== "oppein";
    },
    noEleSignature() {
      if (["waitMyEleSignature", "myEleSignature"].includes(this.$route.name)) {
        return true;
      } else {
        return false;
      }
    }
  },
  methods: {
    async onTab(index) {
      this.active = index;
      this.pageInfo.pageNo = 1;
      await this.fetchData();
    },
    async onLoad() {
      this.pageInfo.pageNo++;
      this.loading = true;
      await this.fetchData();
      this.loading = false;
    },
    async onRefresh() {
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    onSearch() {
      this.pageInfo.pageNo = 1;
      this.fetchData();
    },
    onItem(item) {
      sessionStorage.setItem("eleSignatureDetail", JSON.stringify(item));
      this.$router.push({
        path: "/eleSignatureDetail",
        query: {
          detailId: item.id
        }
      });
    },
    toSignProcess(item) {
      this.$router.push({
        path: "/eleSignProcess",
        query: {
          detailId: item.id
        }
      });
    },
    async toPreview(item) {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/org/preAndDown`,
        {
          id: item.id
        }
      );
      if (status) {
        this.pdfUrl = `${data.data}&t=${new Date().getTime()}`;
        this.dialogTitle = "预览";
        this.$refs.fullViewPdf.openDialog();
      }
    },
    getSignBtnAuth(row) {
      let hadAuth = false;
      if (this.isMarket) {
        if (
          row.flowStatus === "SIGNING" &&
          row.signerMobile &&
          row.signerMobile.length === 11
        ) {
          hadAuth = true;
        }
      } else {
        if (
          row.flowStatus === "SIGNING" &&
          row.signerMobile === this.userInfo.account
        ) {
          hadAuth = true;
        }
      }
      return hadAuth;
    },
    async toSign(item) {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/current/signUrl`,
        {
          id: item.id
        }
      );
      if (status) {
        this.pdfUrl = data.data;
        this.dialogTitle = "签署";
        if (window.plus) {
          window.plus.runtime.openURL(this.pdfUrl);
        } else {
          this.$refs.fullViewPdf.openDialog();
        }
      }
    },
    async fetchData() {
      if (this.pageInfo.pageNo === 1) {
        this.list = [];
      }
      this.searchFilter.nodeStatusList = [this.tabList[this.active].key];
      if (this.isMarket) {
        this.searchFilter.orgNo = this.userInfo.attributes.departmentNo;
        this.searchFilter.positionId = this.userInfo.attributes.positionId;
      } else {
        this.searchFilter.accountNo = this.userInfo.account;
      }
      const { status, data } = await req.post(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/pageByAuth`,
        {
          ...this.pageInfo,
          ...this.searchFilter
        }
      );
      if (status) {
        if (this.pageInfo.pageNo === 1) {
          this.list = data.data.records;
        } else {
          this.list.push(...data.data.records);
        }
        if (this.list.length === data.data.total || !data.data.records.length) {
          this.finished = true;
        } else {
          this.finished = false;
        }
        if (this.pageInfo.pageNo === 1) {
          this.getCountObj();
        }
      }
    },
    async getCountObj() {
      const ajaxParams = Object.assign({}, this.searchFilter);
      ajaxParams.nodeStatusList = [];
      const { status, data } = await req.post(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/countByAuth`,
        {
          ...ajaxParams
        }
      );
      if (status) {
        this.countObj.NOT_PROCESS = data.data.nodeNotProcessNum;
        this.countObj.PROCESSED = data.data.nodeProcessedNum;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  min-height: 100vh;
  ::v-deep .van-grid-item__icon {
    color: var(--primary-color);
  }
  ::v-deep .van-button--primary {
    background-color: var(--primary-color);
    border-color: var(--primary-color);
    width: 30%;
  }
}
.item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px 10px 10px 10px;
  box-sizing: border-box;
  position: relative;
  .van-icon-todo-list {
    left: 4px;
  }
  .itemFlex {
    display: flex;
    .itemLeft {
      flex: 1;
      overflow: hidden;
    }
    .itemRight {
      width: 5.5em;
      display: flex;
      align-items: center;
      justify-content: end;
      .flowStatus,
      .SIGNING {
        color: #f59a23;
      }
      .SIGNED {
        color: #02a7f0;
      }
      .CANCEL {
        color: #d7d7d7;
      }
      .FREEZE {
        color: #000;
      }
    }
  }
  .title {
    font-size: 16px;
    font-weight: bold;
    color: #333333;
    line-height: 1.6;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    margin: 0;
  }
  .cell {
    display: flex;
    line-height: 26px;
    .label {
      width: 6em;
      color: #666;
    }
    .value {
      flex: 1;
      color: #333;
    }
  }
  .cellButton {
    justify-content: space-between;
  }
}
.item:first-child {
  margin-top: 12px;
}
</style>
