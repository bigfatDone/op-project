<script>
import { Button, Popup, Search, Icon, NavBar } from "vant";
import { reactive, ref } from "@vue/composition-api";
import req from "@/request";
import ProductModelPopup from "@/views/constructionPunch/components/ProductModelPopup.vue";
import {
  BRAND,
  SPECIFICATION,
  SUB_CATEGORY
} from "@/views/constructionPunch/components/constants";
export default {
  name: "ProductSubCategoryPopup",
  components: {
    ProductModelPopup,
    [Button.name]: Button,
    [Popup.name]: Popup,
    [Icon.name]: Icon,
    [NavBar.name]: NavBar,
    [Search.name]: Search
  },
  setup(props, ctx) {
    const show = ref(false);
    const loading = ref(false);
    const brand = ref(null);
    const productModelPopup = ref(null);
    const list = ref([]);
    const currentCategory = ref([]);
    const currentSubCategories = ref(null);
    const categoryIndex = ref(0);
    let _value = reactive({});
    function showPopup(value) {
      _value = reactive(value);
      show.value = true;
      fetchData();
    }

    function onSelect(subCategory) {
      _value[SUB_CATEGORY] = subCategory;
      productModelPopup.value.showPopup(_value);
    }
    async function fetchData() {
      loading.value = true;
      const resp = await req
        .get(window.context.ConsumerService + `/cdsf/prodTypeTree`, {})
        .then(res => res.data)
        .finally(() => {
          loading.value = false;
        });
      if (resp.status) {
        const _brand = resp.data.find(
          item => item.brandFirstName === _value[BRAND].brandName
        );
        currentCategory.value = (_brand && _brand.children) || [];
        currentSubCategories.value =
          getCurrentSubCategories(categoryIndex.value) || [];
      }
    }

    function getCurrentSubCategories(index) {
      return (
        (currentCategory.value &&
          currentCategory.value[index] &&
          currentCategory.value[index].children) ||
        []
      );
    }

    // 左侧分类选中操作
    function onCategory(index) {
      categoryIndex.value = index;
      currentSubCategories.value = getCurrentSubCategories(index) || [];
    }

    function onConfirm(value) {
      show.value = false;
      ctx.emit("onConfirm", value);
    }

    return {
      show,
      list,
      loading,
      currentCategory,
      currentSubCategories,
      categoryIndex,
      productModelPopup,
      showPopup,
      onSelect,
      onCategory,
      onConfirm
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
        title="选择分类"
        left-text="关闭"
        left-arrow
        @click-left="show = false"
      />
      <div
        v-if="loading"
        style="height: 300px;width: 100%;display: flex;justify-content: center;align-items: center;"
      >
        <van-loading></van-loading>
      </div>
      <div v-else class="list">
        <div class="category-box">
          <div
            :class="['category-item', categoryIndex === index ? 'active' : '']"
            @click="onCategory(index)"
            v-for="(item, index) in currentCategory"
          >
            {{ item.brandSecondName }}
          </div>
        </div>
        <van-grid :border="false" :column-num="3" gutter="10px">
          <van-grid-item
            v-for="(item, index) in currentSubCategories"
            :key="index"
            @click="onSelect(item)"
          >
            <van-image slot="icon" :src="item.brandThirdImg" />
            <div slot="text" style="font-size: 12px;color: #333333;">
              {{ item.brandThirdName }}
            </div>
          </van-grid-item>
        </van-grid>
      </div>
      <product-model-popup ref="productModelPopup" @onConfirm="onConfirm" />
    </div>
  </van-popup>
</template>

<style lang="scss" scoped>
.model-popup {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  position: relative;
  background-color: #f5f5f5;
  box-sizing: border-box;
  .list {
    display: flex;
    width: 100%;
    height: 100%;
    background-color: #ffffff;
  }
  ::v-deep {
    .van-grid-item__content {
      padding: 8px;
    }
    .van-grid {
      width: 70% !important;
      display: flex;
      height: 120px;
      overflow-y: auto;
    }
  }
  .category-box {
    display: flex;
    flex-direction: column;
    width: calc(30% - 10px);
    margin-right: 10px;
    border-top-right-radius: 12px;
    background-color: rgba(255, 119, 28, 0.25);
    overflow: hidden;
  }
  .category-item {
    text-align: center;
    height: 45px;
    line-height: 45px;
    color: #333333;
    font-size: 14px;
  }
  .active {
    color: #ffffff;
    background-color: var(--primary-color);
  }
  .category-item + .category-item {
    border-bottom: solid 1px #ffffff;
  }
}
</style>
