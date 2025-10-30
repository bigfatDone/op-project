<template>
  <div class="shopPopup">
    <div class="loading" v-if="loading"><van-loading /></div>
    <van-search class="searchShop" placeholder="请输入门店名称" v-model="searchValue" clearable @search="onSearch" />
    <div class="shopList">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh" style="padding: 0 10px">
        <van-list
          v-model="loading"
          :finished="finished"
          finished-text="没有更多了"
          :immediate-check="false"
          @load="onLoad"
        >
          <van-radio-group v-model="singleVal" v-if="single">
            <van-cell-group>
              <van-cell
                v-for="item in shopList"
                :key="item.shopNo"
                :title="item.shopName + (item.suffix ? item.suffix : '')"
                clickable
                @click="selectSingle(item, item.disabled)"
              >
                <template #right-icon>
                  <van-radio :name="item.shopNo" :disabled="!!item.disabled" />
                </template>
              </van-cell>
            </van-cell-group>
          </van-radio-group>
          <van-checkbox-group v-model="mutipleVal" v-else>
            <van-cell-group>
              <van-cell
                v-for="item in shopList"
                :key="item.shopNo"
                :title="item.shopName + (item.suffix ? item.suffix : '')"
                clickable
                @click="selectMultiple(item)"
              >
                <template #right-icon>
                  <van-checkbox :name="item.shopNo" @click.stop />
                </template>
              </van-cell>
            </van-cell-group>
          </van-checkbox-group>
          <div v-if="!shopList.length" class="noData">当前暂无门店</div>
        </van-list>
      </van-pull-refresh>
    </div>
    <div class="shopFooter">
      <div class="selectShop">
        当前门店：
        <span class="currentShop" v-for="item in selected" :key="item.shopNo">{{ item.shopName }}</span>
      </div>
      <div class="confirmBtn" @click.stop="onConfirm">确定</div>
      <!--<van-button color="#ff976a" block @click.stop="confirmShop">确定</van-button>-->
    </div>
  </div>
</template>

<script>
import Vue from 'vue'
import { defineComponent, ref } from '@vue/composition-api'
import {
  Search,
  Checkbox,
  CheckboxGroup,
  RadioGroup,
  Radio,
  Cell,
  CellGroup,
  Loading,
  Button,
  PullRefresh,
  List,
} from 'vant'
Vue.use(Search)
Vue.use(Radio)
Vue.use(Checkbox)
Vue.use(RadioGroup)
Vue.use(CheckboxGroup)
Vue.use(Cell)
Vue.use(CellGroup)
Vue.use(Loading)
Vue.use(Button)
Vue.use(PullRefresh)
Vue.use(List)
import { useShopList, useShopSelect } from '../../composables/useShopList'
export default defineComponent({
  name: 'shop-selector-mobile',
  setup(props, { emit }) {
    const { searchValue, pageNo, pageSize, loading, shopList, finished, getShopListByPull } = useShopList(
      props.listFunc
    )
    const { singleVal, selected, mutipleVal, selectSingle, selectMultiple } = useShopSelect()

    function onLoad() {
      getShopListByPull()
    }
    const refreshing = ref(false)
    function onRefresh() {
      pageNo.value = 1
      finished.value = false
      loading.value = true
      refreshing.value = false
      getShopListByPull()
    }
    function onSearch() {
      pageNo.value = 1
      shopList.value = []
      getShopListByPull()
    }

    function onConfirm() {
      emit('input', selected.value)
      emit('onConfirm')
    }

    function onShow() {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      let value = JSON.parse(JSON.stringify(props.value))
      selected.value = value ? value : []
      if (props.single) {
        singleVal.value = selected.value && selected.value.length > 0 ? selected.value[0].shopNo : ''
      } else {
        mutipleVal.value = selected.value.map(i => i.shopNo)
      }
    }

    getShopListByPull()

    return {
      searchValue,
      pageNo,
      pageSize,
      loading,
      shopList,
      finished,
      refreshing,

      singleVal,
      mutipleVal,
      selected,
      selectSingle,
      selectMultiple,

      onLoad,
      onRefresh,
      onSearch,
      onConfirm,
      onShow,
    }
  },
  props: {
    isDialog: {
      type: Boolean,
      default: false,
    },
    single: Boolean,
    value: {
      type: Array,
      default: () => {
        return []
      },
    },
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
})
</script>

<style scoped>
.shopPopup {
  display: flex;
  flex-direction: column;
  height: 80vh;
}
.searchShop {
  height: 54px;
  z-index: 99;
}
.shopList {
  flex: 2;
  /*height: calc(100% - 54px);*/
  overflow: scroll;
}
.shopFooter {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 16px;
  border-top: 1px solid #eee;
}
.currentShop {
  color: #ff976a;
  padding: 5px 10px;
  background-color: #f5f0f0;
  border-radius: 10px;
  margin-right: 10px;
}
.selectShop {
  flex: 1;
  font-weight: bold;
}
.confirmBtn {
  display: flex;
  width: 100%;
  height: 50px;
  background: #ff976a;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #fff;
}
.loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.noData {
  padding: 10px;
  color: #666;
  text-align: center;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
.shopPopup ::v-deep .van-cell__title,
.shopFooter {
  text-align: left;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup ::v-deep .van-checkbox__icon--checked .van-icon {
  color: #fff;
  background-color: #ff976a;
}
.shopPopup ::v-deep .van-radio__icon--checked .van-icon {
  border-color: #ff976a;
}
.shopPopup ::v-deep .van-checkbox__icon--checked .van-icon {
  border-color: #ff976a;
}
</style>
