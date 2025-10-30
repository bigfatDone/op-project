<script>
import { Button, Popup, Search, Icon } from "vant";
import { reactive, ref } from "@vue/composition-api";
import req from "@/request";
import {
  CDBH,
  SPECIFICATION,
  SUB_CATEGORY,
  TYPE,
  ZNMT
} from "@/views/constructionPunch/components/constants";
import useSupplierProductInfoByProductServiceNo from "@/views/constructionPunch/composables/useSupplierProductInfoByProductServiceNo";

export default {
  name: "ProductModelPopup",
  components: {
    [Button.name]: Button,
    [Popup.name]: Popup,
    [Icon.name]: Icon,
    [Search.name]: Search
  },
  setup(props, ctx) {
    const show = ref(false);
    const loading = ref(false);
    let _value = reactive({});
    const options = reactive({
      notInBrandFirstNameList: null
    });

    const { scanData } = useSupplierProductInfoByProductServiceNo();
    async function onScan() {
      const supplierProductInfo = await scanData();
      if (supplierProductInfo) {
        selectList.value.push(supplierProductInfo); // = [supplierProductInfo];
        // onConfirm();
      }
    }
    const placeholder = ref("请输入智能马桶的型号或名称模糊搜索");
    function showPopup(value) {
      show.value = true;
      _value = reactive(value);
      list.value = [...initData];
      if (_value[TYPE] === ZNMT) {
        selectList.value = value[SPECIFICATION];
      } else if (_value[TYPE] === CDBH) {
        placeholder.value = "请输入百货电器的型号或名称模糊搜索";
        options.notInBrandFirstNameList = "飞利浦";
        // options.brandThirdId = _value[SUB_CATEGORY].brandThirdId;
      }
      fetchData();
    }

    let keyword = ref("");
    const selectList = ref([]);
    function onConfirm() {
      show.value = false;
      _value[SPECIFICATION] = selectList.value; // 型号
      ctx.emit("onConfirm", _value);
    }

    function onSelect(item) {
      const index = selectList.value.findIndex(
        _ => _.productModel === item.productModel
      );
      if (index !== -1) {
        selectList.value.splice(index, 1);
      } else {
        selectList.value.push(item);
      }
    }

    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 20
    });

    function loadMore() {
      pageInfo.pageNo++;
      fetchData();
    }

    function isActive(item) {
      return (
        selectList.value.findIndex(
          _ => _.productModel === item.productModel
        ) !== -1
      );
    }

    const initData = [
      {
        productName: "型号不详",
        productionModel: "型号不详",
        supplierId: null,
        supplierCode: null
      }
    ];
    const list = ref([]);
    const isFinish = ref(false);

    async function fetchData() {
      loading.value = true;
      console.log(_value[TYPE]);
      const resp = await req
        .post(window.context.ConsumerService + `/product/productModelAllPage`, {
          otherCategory: _value[TYPE],
          ...pageInfo,
          keyword: keyword.value,
          ...options
        })
        .then(res => res.data)
        .finally(() => {
          loading.value = false;
        });
      const { data, status } = resp;
      if (status) {
        isFinish.value = data.pages === pageInfo.pageNo;
        list.value.push(...data.records);
      }
    }
    function onSearch() {
      list.value = [...initData];
      pageInfo.pageNo = 1;
      fetchData();
    }
    function onClear() {
      list.value = [...initData];
      keyword.value = "";
      pageInfo.pageNo = 1;
      fetchData();
    }

    return {
      show,
      keyword,
      selectList,
      list,
      isFinish,
      loading,
      _value,
      placeholder,
      ZNMT,
      showPopup,
      onConfirm,
      onSelect,
      loadMore,
      isActive,
      onSearch,
      onClear,
      onScan
    };
  }
};
</script>

<template>
  <van-popup
    class="my-container"
    v-model="show"
    position="bottom"
    safe-area-inset-bottom
    closeable
  >
    <div class="model-popup">
      <van-search
        v-model="keyword"
        show-action
        :placeholder="placeholder"
        @clear="onClear"
      >
        <template #action>
          <div @click="onSearch">搜索</div>
        </template>
      </van-search>
      <div
        style="padding: 10px 15px"
        @click="onScan"
        v-if="_value.type === ZNMT"
      >
        您也可直接扫商品喷码进行报修，<span style="color: #F59A23"
          >点击扫一扫</span
        >
      </div>
      <div
        v-if="loading"
        style="height: 300px;width: 100%;display: flex;justify-content: center;align-items: center;"
      >
        <van-loading></van-loading>
      </div>
      <div
        v-else
        class="model-list"
        style="height: calc(100vh - 370px);background-color:#ededed;overflow-y: auto;
    padding: 10px 15px;"
      >
        <div
          :class="['model-item']"
          v-for="(item, index) in list"
          :key="index"
          @click="onSelect(item)"
        >
          <div :class="['model-item__text', isActive(item) ? 'active' : '']">
            {{ item.productName || item.productModel }}
          </div>
        </div>

        <div class="load-more" @click="loadMore" v-if="!isFinish">
          <div>加载更多</div>
          <van-icon name="descending" />
        </div>
        <div class="load-more" v-else>没有更多数据了～</div>
      </div>
      <div class="confirm-btn">
        <div class="model-list" style="height: 240px;overflow-y: auto;">
          <div
            class="model-item"
            v-for="(item, index) in selectList"
            :key="index"
          >
            <div class="model-item__text active">
              {{ item.productName || item.productModel }}
            </div>
            <van-icon
              name="clear"
              color="#FF9402"
              size="18px"
              @click="selectList.splice(index, 1)"
            />
          </div>
        </div>
        <van-button type="primary" color="#ff976a" @click="onConfirm" block
          >确定</van-button
        >
      </div>
    </div>
  </van-popup>
</template>

<style lang="scss" scoped>
.model-popup {
  height: 100vh;
  width: 100%;
  position: relative;
  background-color: #f5f5f5;
  padding-top: 44px;
  box-sizing: border-box;
  .model-list {
    box-sizing: border-box;
    justify-content: flex-start;
    padding-bottom: 30px;
  }
  .active {
    background-color: rgba(250, 205, 145, 0.298039215686275);
    border: solid 1px rgba(245, 154, 35, 1) !important;
    color: #f59a23 !important;
  }
  .model-item {
    position: relative;
    display: inline-block;
    margin-right: 10px;
    margin-top: 10px;
    height: 34px;
    &__text {
      padding: 5px 10px;
      font-size: 13px;
      border-radius: 2px;
      border: solid 1px rgba(215, 215, 215, 1);
      color: #333333;
      font-family: "PingFang-SC-Regular", "PingFang SC", sans-serif;
    }
    .van-icon {
      color: #999999;
      position: absolute;
      right: -10px;
      top: -10px;
      padding: 5px;
      font-size: 16px;
    }
  }
  .confirm-btn {
    position: absolute;
    bottom: 0;
    left: 0;
    padding: 15px;
    box-sizing: border-box;
    width: 100%;
    background-color: #fff;
  }
  .load-more {
    width: 100%;
    justify-content: center;
    display: flex;
    align-items: center;
    margin-bottom: 140px;
    margin-top: 30px;
    gap: 10px;
    color: rgb(2, 125, 180);
  }
}
</style>
