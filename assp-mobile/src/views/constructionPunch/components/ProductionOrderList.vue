<script>
import { List, PullRefresh, Toast } from "vant";
import req from "@/request.js";
import routeName from "../../../routers/constructionPunch/routeName";
import { Clipboard } from "@/helper/clipboard";
import dayjs from "dayjs";
export default {
  name: "ProductionOrderList",
  props: ["serviceId"],
  computed: {
    routeName() {
      return routeName;
    }
  },
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [PullRefresh.name]: PullRefresh,
    // eslint-disable-next-line vue/no-unused-components
    [List.name]: List
  },
  data() {
    return {
      isLoading: false,
      loading: false,
      finished: false,
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      list: []
    };
  },
  watch: {
    serviceId: {
      immediate: true,
      deep: true,
      handler: function(val) {
        if (val) {
          this.onRefresh();
        }
      }
    }
  },
  methods: {
    async fetchData() {
      const _loading = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      this.isLoading = true;
      const { data, status, message } = await req
        .post(
          window.context.ConsumerService + "/productionOrder/pageByServiceNo",
          {
            ...this.pageInfo,
            serviceId: this.serviceId
          }
        )
        .then(res => res.data)
        .finally(() => {
          _loading.clear();
          this.isLoading = false;
        });
      if (!status) {
        return Toast.fail(message || "数据异常！");
      }
      if (data.current === 1) {
        this.list = data.records;
        const _180List = this.list.filter(
          _ => dayjs().diff(_.createDt, "day") >= 180
        );
        // console.log(_180List);
        // 按钮亮起条件调整为：当前客户服务号下有 【是否传单=是】 的工厂订单
        this.$emit("judgeHaveSyncStatus", this.list);
      } else {
        if (!data.records.length) {
          this.finished = true;
        }
        this.list.push(...data.records);
      }
    },
    async onRefresh() {
      this.isLoading = true;
      this.finished = false;
      this.pageInfo.pageNo = 1;
      await this.fetchData();
      this.isLoading = false;
    },
    async onLoad() {
      this.loading = true;
      this.pageInfo.pageNo++;
      await this.fetchData();
      this.loading = false;
    },
    copy(text) {
      const _text = Clipboard.copy(text);
      if (_text) Toast.success("复制成功!");
    }
  }
};
</script>

<template>
  <div>
    <div v-if="list && list.length && !isLoading">
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        :immediate-check="false"
        @load="onLoad"
      >
        <div
          class="card-item"
          v-for="(item, index) in list"
          :key="index"
          @click="
            $router.push({
              name: routeName.CUSTOMER_ORDER_DETAIL,
              query: {
                productionOrderNo: item.no,
                id: item.id,
                productionOrderContractNo: item.productionOrderContractNo
              }
            })
          "
        >
          <div class="card-item__content">
            <div class="card-item__content-title">
              {{ item.productionOrderContractNo }}
              <div
                style="padding: 2px 5px;display: inline-block"
                @click.stop="() => {}"
              >
                <span @click="copy(item.productionOrderContractNo)">复制</span>
              </div>
            </div>
            <div class="card-item__content-desc">
              <span>设计师：{{ item.designer }} </span>
              <span>{{ item.createDt }}</span>
            </div>
          </div>
          <div class="button-action">
            <van-tag size="small" color="var(--primary-color)" round>{{
              item.categoryName
            }}</van-tag>
            <van-button
              size="small"
              type="text"
              color="var(--primary-color)"
              round
              plain
              >普通订单</van-button
            >
          </div>
        </div>
      </van-list>
    </div>
    <div
      style="height: calc(100vh - 450px);display: flex;justify-content: center;align-items: center;color: #999999;"
      v-else
    >
      暂无数据
    </div>
  </div>
</template>

<style lang="scss" scoped>
.card-item {
  border: solid 1px #ededed;
  border-radius: 6px;
  display: flex;
  padding: 10px;
  margin-top: 10px;
  &__content {
    flex: 0.75;
    line-height: 20px;
    padding-left: 5px;
    font-size: 14px;
    overflow: hidden;
    text-emphasis: #ededed;
    justify-content: space-evenly;
    display: flex;
    flex-direction: column;
    &-title {
      word-break: break-all;
      margin-bottom: 10px;
      span {
        border: solid 1px #999999;
        padding: 0 6px;
        border-radius: 3px;
        font-size: 10px;
        display: inline-block;
      }
    }
  }
  .button-action {
    flex: 0.25;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-direction: column;
    .van-button:last-child {
      margin-top: 10px;
      border-color: transparent !important;
    }
    ::v-deep .van-tag {
      padding: 3px 8px;
      border-radius: 0;
    }
  }
}
</style>
