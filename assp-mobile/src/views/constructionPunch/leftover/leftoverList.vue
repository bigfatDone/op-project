<script>
import Vue from "vue";
import {
  Search,
  Button,
  Sticky,
  CheckboxGroup,
  Checkbox,
  Radio,
  RadioGroup,
  Toast
} from "vant";
import req from "@/request";
import { computed, ref } from "vue-demi";
import { onMounted, reactive } from "@vue/composition-api";
import { Clipboard } from "@/helper/clipboard";
import { useRouter } from "@/hooks/useVueApi";
import routeName from "@/routers/constructionPunch/routeName";

Vue.use(Search);
Vue.use(Button);
Vue.use(Sticky);
Vue.use(Checkbox);
Vue.use(CheckboxGroup);
Vue.use(Radio);
Vue.use(RadioGroup);
export default {
  name: "leftoverList",
  setup() {
    onMounted(() => {
      fetchData();
    });

    const pages = ref(0);
    const isLoading = ref(false);
    const customerMobile = ref("");
    const productionOrderContractNo = ref("");
    const list = ref([]);
    const selectItem = ref(null);
    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 5
    });
    const router = useRouter();

    const currentUser = computed(() => {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    });

    function loadMore() {
      pageInfo.pageNo++;
      fetchData();
    }

    function onSubmit() {
      if (!selectItem.value) {
        return this.$toast("至少选择一项遗留单！");
      }
      console.log(JSON.stringify(selectItem.value, null, 8));
      router.push({
        name: routeName.MY_PUNCH_UPDATE_DETAIL,
        query: {
          productionOrderContractNo: selectItem.value.productionOrderContractNo,
          serviceId: selectItem.value.serviceId,
          category: selectItem.value.category,
          categoryName: selectItem.value.categoryName,
          old: selectItem.value.old,
          createDt: selectItem.value.createDt
        }
      });
    }

    function search() {
      pageInfo.pageNo = 1;
      list.value = [];
      pages.value = 0;
      fetchData();
    }

    async function fetchData() {
      isLoading.value = true;
      const { status, data } = await req
        .post(
          window.apiageway + "/consumerservice/productionOrder/leaveOrder/page",
          {
            orgId: currentUser.value.attributes.orgId,
            customerMobile: customerMobile.value,
            productionOrderContractNo: productionOrderContractNo.value,
            ...pageInfo
          }
        )
        .then(res => res.data)
        .finally(() => {
          isLoading.value = false;
        });
      console.log(data);
      if (status) {
        pages.value = data.pages;
        if (pageInfo.pageNo === 1) {
          list.value = data.records;
        } else {
          list.value.push(...data.records);
        }
        console.log(list.value);
      }
    }

    function copy(text) {
      const _text = Clipboard.copy(text);
      if (_text) Toast.success("复制成功!");
    }

    return {
      customerMobile,
      productionOrderContractNo,
      list,
      selectItem,
      pages,
      pageInfo,
      loadMore,
      onSubmit,
      search,
      copy
    };
  },
  methods: {
    toggle(index) {
      this.$refs.checkboxes[index].toggle();
    }
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">选择遗留单</span>
      </HeaderBar>
    </van-sticky>
    <div>
      <van-search
        v-model="customerMobile"
        placeholder="客户手机号精确查询"
        clearable
      />
      <van-search
        v-model="productionOrderContractNo"
        placeholder="工厂合同自编号精确查询"
        clearable
      />
      <div style="padding: 30px 15%;">
        <van-button
          type="primary"
          color="var(--primary-color)"
          @click="search"
          block
          >查询
        </van-button>
      </div>
    </div>
    <div class="list">
      <div class="list-title">单选遗留单，进入安装打卡</div>
      <van-radio-group v-model="selectItem">
        <div class="card-item" v-for="(item, i) in list" :key="i">
          <van-radio
            :name="item"
            ref="checkboxes"
            checked-color="var(--primary-color)"
          />
          <div class="card-item__content" @click="toggle(i)">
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
          <div class="button-action" @click="toggle(i)">
            <van-tag size="small" color="var(--primary-color)" round
              >{{ item.categoryName }}
            </van-tag>
            <van-button
              size="small"
              type="text"
              color="var(--primary-color)"
              round
              plain
              >普通订单
            </van-button>
          </div>
        </div>
      </van-radio-group>
      <div
        style="width: 100%;text-align: center;margin-top: 15px;"
        v-if="pages && pages > 0 && pages > pageInfo.pageNo"
      >
        <div style="color: var(--primary-color)" @click="loadMore">
          点击加载更多
        </div>
      </div>
    </div>
    <div class="action-group">
      <van-button color="var(--primary-color)" @click="onSubmit" round block
        >提交</van-button
      >
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import "@/views/constructionPunch/css/common";
.list {
  background-color: #f5f5f5;
  padding: 15px 10px;
  box-sizing: border-box;
  &-title {
    padding: 0 0 10px;
    color: #333333;
    font-size: 12px;
  }
  .card-item {
    padding: 10px;
    background-color: #ffffff;
    margin-bottom: 10px;
    display: flex;
    box-sizing: border-box;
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
}
</style>
