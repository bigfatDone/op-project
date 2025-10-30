<template>
  <div class="shop-select">
    <field-pannel
      :list="currentVal"
      :disabled="disabled"
      :config="{
        label: 'shopName',
        value: 'shopId'
      }"
      @open="open"
    ></field-pannel>
    <van-popup
      :value="visible"
      position="bottom"
      @open="showDialog"
      @close="
        selected = []
        visible = false
      "
      @click-overlay="
        selected = []
        visible = false
      "
    >
      <div class="shop-select-chooseArea">
        <van-search v-model="params.searchStr" placeholder="请输入门店名称" @search="onRefresh" />
        <div :style="`height: ${height}px; overflow: auto`">
          <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
            <van-list v-model="loading" :finished="finished" finished-text="没有更多了" :immediate-check="false" @load="onLoad">
              <template v-if="multiple">
                <van-checkbox-group v-model="currentIdVal" @change="changeShop">
                  <van-cell-group>
                    <van-cell v-for="(item, index) in shopList" :key="item.shopId" clickable :title="item.shopName" @click="toggle(item, index)">
                      <template #right-icon>
                        <van-checkbox :ref="`checkboxes${index}`" :name="item.shopId" icon-size="14px" shape="square" checked-color="#fc9153" />
                      </template>
                    </van-cell>
                  </van-cell-group>
                </van-checkbox-group>
              </template>
              <template v-else>
                <van-radio-group v-model="singleValue" @change="changeShop">
                  <van-cell-group>
                    <van-cell v-for="(item, index) in tableData" :key="item.shopId" clickable :title="item.shopName" @click="toggle(item, index)">
                      <template #right-icon>
                        <van-radio :name="item.shopId" icon-size="14px" checked-color="#fc9153" />
                      </template>
                    </van-cell>
                  </van-cell-group>
                </van-radio-group>
              </template>
            </van-list>
          </van-pull-refresh>
        </div>
        <div class="shop-select-choosed">
          当前门店：
          <span v-for="(shop, index) in selected" :key="shop.shopId" class="shop-select-choosed__tag">
            {{ shop.shopName }}{{ index !== selected.length - 1 ? '，' : '' }}
          </span>
        </div>
        <van-button type="primary" block class="shop-select-button" @click.prevent="submit">确认</van-button>
      </div>
    </van-popup>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, nextTick, watch, computed, toRefs } from 'vue-demi'
import { proxyGetCurrentInstance } from '@/helper/getCurrentInstance'
import { getMarketUserData, variablesAndMethodsCollect } from '../hooks/useShopSelect'
import useModal from '@/hooks/useModal'
import props from '../props'
import FieldPannel from '@/components/common/FieldPannel/index.vue'
export default defineComponent({
  name: 'OpShopSelect',
  components: {
    FieldPannel
  },
  props: { ...props },
  setup(props, { emit }) {
    const height = ref(200)
    const refreshing = ref(false)
    const finished = ref(false)
    const currentIdVal = ref([])
    const shopList = ref([])
    const { $refs } = proxyGetCurrentInstance()
    const { loading, total, params, getMarketUser, initParams } = getMarketUserData(props)

    const { visible, singleValue, selected, open, submit, currentVal } = variablesAndMethodsCollect(emit, props)

    const { value } = toRefs(props)

    onMounted(() => {
      height.value = window.innerHeight - 60 - 54 * 2 - 100
      currentVal.value = props.value
      initParams()
      getMarketUserMobile()
    })

    /**
     * methods
     */
    const getMarketUserMobile = () => {
      getMarketUser(params.value, props.isVirtual).then((res) => {
        if (Array.isArray(res.records)) {
          shopList.value = params.value.pageNo === 1 ? res.records : shopList.value.concat(res.records)
          refreshing.value = false
          finished.value = shopList.value.length >= total.value
          loading.value = false
        } else {
          refreshing.value = false
          loading.value = false
          finished.value = true
        }
      })
    }

    const showDialog = () => {
      if (!props.disabled) {
        visible.value = true
        nextTick(() => {
          if (props.value && props.value.length > 0) {
            selected.value = props.value
            currentIdVal.value = (props.value.length && props.value.map((i) => i.shopId)) || []
            singleValue.value = props.multiple ? '' : props.value[0].shopId
          }
        })
      }
    }

    const onLoad = () => {
      if (loading.value) {
        params.value.pageNo++
        getMarketUserMobile()
      }
    }

    const onRefresh = () => {
      params.value.pageNo = 1
      getMarketUserMobile()
    }

    const toggle = (item, index) => {
      if (props.multiple) {
        nextTick(() => {
          $refs[`checkboxes${Number(index)}`] && $refs[`checkboxes${Number(index)}`][0].toggle()
        })
      } else {
        singleValue.value = item.shopId
        selected.value = [item]
      }
    }

    const changeShop = (val) => {
      if (props.multiple) {
        selected.value = []
        if (val) {
          selected.value = val.map((item) => {
            return shopList.value.find((data) => data.shopId == item)
          })
        }
      }
    }

    return {
      visible,
      currentVal,
      singleValue,
      currentIdVal,
      params,
      selected,
      loading,
      total,
      refreshing,
      finished,
      height,

      shopList,

      getMarketUser,
      open,
      onLoad,
      onRefresh,
      toggle,
      changeShop,
      submit,

      initParams,
      showDialog,
      getMarketUserMobile
    }
  }
})
</script>
<style lang="postcss" scoped>
.shop-select {
  &-chooseArea {
    height: 100%;
  }
  &-choosed {
    margin-top: 5px;
    margin-bottom: 5px;
    height: 100px;
    overflow: auto;
    padding: 0 15px;
    font-size: 14px;
    border-top: 1px solid #f5f6f7;
    &__tag {
      color: #fc9153;
    }
  }
  &-button {
    position: fixed;
    bottom: 10px;
    left: 10px;
    width: calc(100% - 20px);
    background: #fc9153;
    border: 0;
  }
}
</style>
