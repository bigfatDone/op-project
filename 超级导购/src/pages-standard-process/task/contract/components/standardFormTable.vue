<template>
  <view class="order-standard-products__standard-form-table">
    <sl-card :showHead="false" v-for="(item, index) in list" :key="index">
      <view slot="content" class="op-p-lg">
        <view>
          <view class="title op-flex op-flex-y-center op-flex-between">
            {{ item.productName }}{{ item.isEliminate === 'DISABLE' ? '(已淘汰)' : '' }}
            <view class="op-flex" v-if="isEdit">
              <view class="op-m-r-lg" @click="handleEdit(index)"><u-icon name="edit-pen-fill" color="#333333" size="20"></u-icon></view>
              <view @click="handleDelete(index)"><u-icon name="trash-fill" color="#e45656" size="20"></u-icon></view>
            </view>
          </view>
          <view class="op-flex op-flex-y-center op-flex-between">
            <view>
              <view>
                <text class="label">产品型号：</text>
                <text class="value">{{ item.productModel }}</text>
              </view>
              <view>
                <text class="label">下单方式：</text>
                <text class="value">{{ standardFormPlaceOrderType[item.placeOrderType] || '未填写' }}</text>
              </view>
              <view>
                <text class="label">备注：</text>
                <text class="value">{{ item.remark || '无' }}</text>
              </view>
            </view>
            <view style="width: 100rpx" class="op-text-center">x {{ item.productQuantity }}</view>
          </view>
        </view>
      </view>
    </sl-card>
  </view>
</template>
<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      standardFormCreateSource: {
        product_center: '集团标准品',
        custom: '自定义标准品',
        history: '历史数据'
      },
      standardFormPlaceOrderType: {
        reserve: '走库存',
        withOrder: '随单下'
      }
    }
  },
  methods: {
    handleEdit(index) {
      this.$emit('edit', index)
    },
    handleDelete(index) {
      this.$emit('delete', index)
    }
  }
}
</script>
<style lang="scss" scoped>
.order-standard-products__standard-form-table {
  .title {
    font-size: 28rpx;
    color: #111;
    font-weight: 500;
  }
  .label,
  .value {
    font-size: 26rpx;
    font-weight: 400;
    color: #666;
  }
  // .value {
  //   font-size: 26rpx;
  //   font-weight: 400;
  //   color: #666;
  // }
}
</style>
