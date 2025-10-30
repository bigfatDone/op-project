<script>
import { Button, Popup, Search, Icon, NavBar } from "vant";
import { reactive, ref } from "@vue/composition-api";
import req from "@/request";
import ProductSubCategoryPopup from "@/views/constructionPunch/components/ProductSubCategoryPopup.vue";
import { BRAND, TYPE } from "@/views/constructionPunch/components/constants";

export default {
  name: "productBrandPopup",
  components: {
    ProductSubCategoryPopup,
    [Button.name]: Button,
    [Popup.name]: Popup,
    [Icon.name]: Icon,
    [NavBar.name]: NavBar,
    [Search.name]: Search
  },
  setup(props, ctx) {
    const show = ref(false);
    const loading = ref(false);
    const type = ref(null);
    const productSubCategoryPopup = ref(null);
    let _value = reactive({});

    function showPopup(value) {
      show.value = true;
      _value = reactive(value);
      fetchData();
    }

    let keyword = ref("");
    function onConfirm(value) {
      show.value = false;
      ctx.emit("onConfirm", value);
    }

    function onSelect(item) {
      _value[BRAND] = item;
      productSubCategoryPopup.value.showPopup(_value);
    }

    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 20
    });

    function loadMore() {
      pageInfo.pageNo++;
      fetchData();
    }

    const initData = [
      {
        productName: "型号不详",
        productionModel: "型号不详",
        supplierId: null,
        supplierCode: null
      }
    ];
    const list = ref([...initData]);
    const isFinish = ref(false);
    async function fetchData() {
      loading.value = true;
      const resp = await req
        .post(window.context.ConsumerService + "/productBrand/list", {
          otherCategory: type.value,
          ...pageInfo,
          keyword: keyword.value
        })
        .then(res => res.data)
        .finally(() => {
          loading.value = false;
        });
      if (resp.status) {
        list.value = resp.data || [];
      }
    }

    function onSearch() {
      list.value = [];
      fetchData();
    }
    function onClear() {
      list.value = [...initData];
      keyword.value = "";
      pageInfo.pageNo = 1;
      fetchData();
    }
    function ossUrl(ossKey) {
      return window.context.oss + ossKey;
    }

    function onSubCategory(e) {
      console.log(e);
    }

    function close() {
      show.value = false;
      ctx.emit("close", show.value);
    }

    return {
      show,
      keyword,
      list,
      isFinish,
      loading,
      productSubCategoryPopup,
      showPopup,
      onConfirm,
      onSelect,
      loadMore,
      onSearch,
      onClear,
      ossUrl,
      close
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
  >
    <div class="model-popup">
      <van-nav-bar
        title="选择品牌"
        left-text="关闭"
        left-arrow
        @click-left="show = false"
      />
      <van-search
        v-model="keyword"
        show-action
        placeholder="请输入名称搜索"
        @clear="onClear"
      >
        <template #action>
          <div @click="onSearch">搜索</div>
        </template>
      </van-search>
      <div
        v-if="loading"
        style="height: 300px;width: 100%;display: flex;justify-content: center;align-items: center;"
      >
        <van-loading></van-loading>
      </div>
      <div v-else class="model-list" style="overflow-y: auto; padding: 10px 0;">
        <van-grid :border="false" :column-num="3" gutter="10px">
          <van-grid-item
            v-for="(item, index) in list"
            :key="index"
            @click="onSelect(item)"
          >
            <van-image slot="icon" :src="ossUrl(item.brandPicture || '')" />
            <div slot="text" style="font-size: 12px;color: #333333;">
              {{ item.brandName }}
            </div>
          </van-grid-item>
        </van-grid>
      </div>
    </div>
    <product-sub-category-popup
      ref="productSubCategoryPopup"
      @onConfirm="onConfirm"
    />
  </van-popup>
</template>

<style lang="scss" scoped>
.model-popup {
  height: 100vh;
  width: 100%;
  position: relative;
  background-color: #f5f5f5;
  box-sizing: border-box;
  ::v-deep {
    .van-grid-item__content {
      padding: 8px;
    }
  }
}
</style>
