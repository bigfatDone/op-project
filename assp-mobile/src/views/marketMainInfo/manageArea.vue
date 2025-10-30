<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">请选择经营权</span>
      </HeaderBar>
      <van-field v-model="searchFilter.orgMarketManageRightCode" clearable placeholder="请输入经营权编码精准搜索" >
        <template #button>
          <van-button size="small" color="#f08519" type="primary" @click="onRefresh">搜索</van-button>
        </template>
      </van-field>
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
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div
          class="list-item"
          v-for="(item, index) in list"
          :key="index"
          @click="onItem(item, index)"
        >
          <div class="list-item__cell">
            <div class="list-item__cell-label">商场名称：</div>
            <div class="list-item__cell-value">
              {{ item.orgName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">商场组织编码：</div>
            <div class="list-item__cell-value">
              {{ item.orgNo }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">经营权编码：</div>
            <div class="list-item__cell-value">
              {{ item.orgMarketManageRightCode }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">所属事业部：</div>
            <div class="list-item__cell-value">
              {{ item.orgBelongMarketClassifyName }}
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script>
import Vue from "vue";
import { Tab, Tabs, PullRefresh, List, Sticky, Grid, GridItem, Button, Field } from "vant";
import req from "@/request";
import flowCenter from "@/api/flowCenter";

Vue.use(Tab);
Vue.use(Tabs);
Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Grid);
Vue.use(GridItem);
Vue.use(Button);
Vue.use(Field);
export default {
  name: "list",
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
      searchFilter: {
        forbiddenStatusList: [0],
        orgBelongMarketClassify: this.$route.query.classify,
        orgNo: '',
        orgMarketManageRightCode: '',
      }
    };
  },
  mounted() {
    this.searchFilter.orgNo = this.userInfo.attributes.departmentNo;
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
    isOppein() {
      return this.userInfo.attributes.orgId === "1";
    },
    orgNo() {
      return this.userInfo.attributes.departmentNo;
    },
    orgId() {
      return this.userInfo.attributes.orgId;
    }
  },
  methods: {
    async onLoad() {
      this.pageInfo.pageNo++;
      this.loading = true;
      this.finished = false;
      await this.fetchData();
      this.loading = false;
      this.finished = true;
    },
    async onRefresh() {
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    async testRight(item, flowKey) {
      if (flowKey.includes('JXSXSXBGSQLC')) {
        let modelKey = this.getFlowKey(item);
        let params = {
          rolePlatformType: "ASSP",
          processInstanceParam: {
            status: { value: ["APPLYING", "REJECT"], queryType: "IN" },
            modelKey: { value: [modelKey], queryType: "LIKE" }
          },
          formTableParam: [
            {
              formTableName: "dyfo_market_info_base",
              selectFieldList: [
                {
                  fieldName: "mall_organization_code",
                  value: [this.orgNo],
                  queryType: "IN"
                }
              ]
            }
          ],
          pageSize: 1,
          pageNo: 1
        };
        const res = await flowCenter.getFlowInstListByEs(params);
        this.loading = false;
        if (res.status) {
          if (res.data.records.length) {
            Toast("该商场已发起过经销商信息变更流程，请勿重复发起");
            return false;
          }
          return true;
        }
      } else {
        return true;
      }
    },
    getFlowKey(item) {
      const orgBelongMarketClassify = item.orgBelongMarketClassify.replace(
        /-/g,
        "_"
      );
      let flowKey = `${orgBelongMarketClassify}_TCLC_${
        this.isOppein ? "JT" : "SC"
      }`;
      if (this.$route.query.flowType === "XDLC") {
        flowKey = "YLXDSCSQLC";
      } else if (this.$route.query.flowType === "BGLC") {
        flowKey = "JXSXSXBGSQLC";
      }
      return flowKey;
    },
    getOrgInfo() {
      return new Promise((resolve, reject) => {
        let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        this.orgId +
        "&orgBelongMarketClassify=" +
        this.searchFilter.orgBelongMarketClassify;
        this.$http.get(url).then(res => {
          const allOrgInfo = res.data.data || [];
          const orgInfo = allOrgInfo.filter(item => item.orgForbiddenStatus == 0);
          resolve(orgInfo);
        })
        .catch(err => {
          reject(err);
        });
      });
    },
    async onItem(item) {
      let flowKey = this.getFlowKey(item);
      if (flowKey.includes('JXSXSXBGSQLC')) {
        flowKey = this.isOppein ? "JXSXSXBGSQLC_JT" : "JXSXSXBGSQLC_SC";
      }
      if (!(await this.testRight(item, flowKey))) return;
      console.log(12333)
      const orgInfo = await this.getOrgInfo();
      const queryOb = {
        user: this.userInfo,
        mallMsg: item,
        orgInfo
      };
      sessionStorage.setItem(
        "mallManage",
        Base64.encode(JSON.stringify(queryOb))
      );
      this.$router.push({
        name: "flowStart",
        query: {
          flowKey,
          type: "investment"
        }
      });
    },
    async fetchData() {
      const { status, data } = await req.post(
        `${window.apiageway}/ucenterapi/internal/marketManageRightExpand/page`,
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
}
.list-item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px 10px 10px 10px;
  box-sizing: border-box;
  position: relative;
  .van-icon-todo-list {
    left: 4px;
  }
  &__title {
    font-size: 14px;
    font-weight: 500;
    color: #333333;
    line-height: 22.5px;
    padding-bottom: 5px;
  }
  &__cell {
    display: flex;
    line-height: 20px;
    color: #666666;
    &-label {
      width: 28%;
    }
    &-value {
      flex: 1;
      text-align: right;
      padding-right: 10px;
    }
  }
  &__status {
    width: 80px;
    color: var(--primary-color);
    text-align: right;
  }
  &__time {
    padding-top: 8px;
  }
}
.list-item:first-child {
  margin-top: 12px;
}
</style>
