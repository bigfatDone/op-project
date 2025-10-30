<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">活动申报入口</span>
      </HeaderBar>
    </van-sticky>
    <van-search
      v-model="searchFilter.activitySearchKey"
      placeholder="请输入搜索关键词"
      show-action
      @search="onRefresh"
      @clear="onclear"
    >
      <template #action>
        <van-icon name="filter-o" size="20px" @click="show = true" />
      </template>
    </van-search>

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
          <div class="list-item__title">
            {{ item.name }}
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">所属事业部：</div>
            <div class="list-item__cell-value">
              {{ item.belongMarketClassifyName }}
            </div>
          </div>
          <div class="list-item__cell">
            <div class="list-item__cell-label">活动类型：</div>
            <div class="list-item__cell-value">
              {{ item.activityTypeName }}
            </div>
          </div>
          <van-divider />
          <div class="list-item__cell">
            <div class="list-item__cell-label">活动时间：</div>
            <div class="list-item__cell-value">
              {{ item.startDt | dateformat }} ~
              {{ item.endDt | dateformat }}
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
    <belong-market-classify-popup v-model="show" @on-confirm="onConfirm" />
  </div>
</template>

<script>
import Vue from "vue";
import { Search, Icon, Sticky, PullRefresh, List, Divider } from "vant";
import req from "@/request";
import { dateformat } from "@/views/marketInformationFeedback/filter";
import BelongMarketClassifyPopup from "@/views/marketInformationFeedback/application/components/BelongMarketClassifyPopup.vue";

Vue.use(Search);
Vue.use(Icon);
Vue.use(Sticky);
Vue.use(PullRefresh);
Vue.use(Divider);
Vue.use(List);
export default {
  name: "activityList",
  components: { BelongMarketClassifyPopup },
  data() {
    return {
      value: "",
      show: false,
      isLoading: false,
      loading: false,
      finished: false,
      list: [],
      searchFilter: {
        activityStatus: 1,
        activitySearchKey: ""
      },
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      }
    };
  },
  filters: {
    dateformat
  },
  mounted() {
    this.fetchData();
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
    async onclear() {
      this.searchFilter.activitySearchKey = "";
      await this.onRefresh();
    },
    async onRefresh() {
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    // 若状态=未回复/已回复/待评价，点击卡片进入的是【售服单处理】页；若状态非以上，点击卡s片进入的是【售服单查看】页
    onItem(item) {
      this.$router.push({
        path: "/applicationForm",
        query: {
          id: item.id
        }
      });
    },
    async fetchData() {
      const { status, data } = await req.post(
        `${window.apiageway}/comprehensive/activity/page`,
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
    },
    onConfirm(item) {
      this.searchFilter = Object.assign(this.searchFilter, item);
      this.pageInfo.pageNo = 1;
      this.list = [];
      this.fetchData();
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f5f5f5;
  min-height: 100vh;
}

.list-item {
  margin: 0 12px 12px;
  background-color: #ffffff;
  padding: 10px;
  box-sizing: border-box;
  position: relative;
  .van-icon-todo-list {
    left: 4px;
  }
  &__title {
    font-size: 14px;
    font-weight: 600;
    color: #333333;
    padding-bottom: 5px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    /*! autoprefixer: off */
    -webkit-box-orient: vertical;
    height: 36px;
  }
  &__cell {
    display: flex;
    line-height: 20px;
    color: #666666;
    &-label {
      width: 80px;
    }
    &-value {
      flex: 1;
      text-align: left;
      padding-right: 10px;
    }
  }
  &__status {
    width: 80px;
    color: var(--primary-color);
    text-align: right;
    position: absolute;
    right: 15px;
    top: 50px;
  }
  &__time {
    padding-top: 8px;
  }
}
.list-item:first-child {
  margin-top: 12px;
}
::v-deep .van-divider {
  margin: 10px 0;
}
</style>
