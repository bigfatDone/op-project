<template>
  <u-popup :show="showPopup" mode="bottom" closeOnClickOverlay closeable @close="close">
    <view class="order-standard-products__standard-product-popup">
      <div class="title">编辑标准品</div>
      <u-form :model="params" ref="uForm" label-width="200rpx" :labelStyle="labelStyle">
        <u-form-item label="数据来源">{{ createSource[params.createSource] }}</u-form-item>
        <u-form-item label="标准品名称" required prop="productName">
          <u-input
            v-model="params.productName"
            maxlength="50"
            placeholder="请输入标准品名称"
            :placeholderStyle="placeholderStyle"
            :disabled="params.createSource !== 'custom'"
          />
        </u-form-item>
        <u-form-item label="产品型号" required prop="productModel">
          <u-input
            v-model="params.productModel"
            maxlength="50"
            placeholder="请输入产品型号"
            :placeholderStyle="placeholderStyle"
            :disabled="params.createSource !== 'custom'"
          />
        </u-form-item>
        <u-form-item label="数量" required prop="productQuantity">
          <u-input
            v-model="params.productQuantity"
            type="number"
            maxlength="11"
            placeholder="请输入数量"
            :placeholderStyle="placeholderStyle"
            :disabled="params.createSource === 'history'"
          />
        </u-form-item>
        <u-form-item label="下单方式">
          <view class="op-flex op-flex-between" style="color: #666">
            {{ placeOrderType[params.placeOrderType] || '未选择' }}
            <view v-if="params.createSource === 'product_center'">
              <u-text type="primary" text="选择" @click="showPlaceOrderTypeSelect = true"></u-text>
            </view>
          </view>
        </u-form-item>
        <u-form-item label="备注" prop="remark">
          <span style="color: #666" v-if="params.createSource === 'history'">未输入</span>
          <u-input v-else v-model="params.remark" placeholder="请输入备注" :placeholderStyle="placeholderStyle" />
        </u-form-item>
      </u-form>

      <u-alert type="warning" fontSize="22rpx" :description="tips[params.createSource]"></u-alert>

      <view class="safe-area-inset-bottom op-flex op-flex-between op-m-t-lg">
        <view v-if="showDelete || params.createSource === 'history'" class="op-flex-1">
          <u-button size="small" type="error" @tap="deleteItem">删除</u-button>
        </view>
        <view class="op-flex-1">
          <u-button size="small" type="primary" @tap="submitItem">保存</u-button>
        </view>
      </view>
    </view>

    <u-picker
      :show="showPlaceOrderTypeSelect"
      :columns="placeOrderTypeSelectList"
      keyName="label"
      @confirm="placeOrderTypeSelectConfirm"
      @close="showPlaceOrderTypeSelect = false"
      @cancel="showPlaceOrderTypeSelect = false"
      :immediateChange="true"
    ></u-picker>
  </u-popup>
</template>

<script>
export default {
  data() {
    return {
      showPopup: false,
      showDelete: false,
      showPlaceOrderTypeSelect: false,
      // 表单提示样式
      placeholderStyle: 'font-size: 26rpx; font-weight: 400 !important',
      labelStyle: {
        fontSize: '26rpx',
        fontWeight: 500
      },
      params: {
        createSource: 'custom',
        productQuantity: 1, // 数量
        productName: '', // 产品名称
        productModel: '', // 产品型号
        placeOrderType: 'reserve', // 自定义的下单方式只能是走库存 不能选择
        remark: ''
      },
      rules: {
        productName: [{ required: true, message: '请输入标准品名称', trigger: 'blur' }],
        productModel: [{ required: true, message: '请输入产品型号', trigger: 'blur' }],
        productQuantity: [{ required: true, type: 'number', message: '请输入正确的数子', trigger: 'blur' }]
      },
      createSource: {
        product_center: '集团标准品',
        custom: '自定义标准品',
        history: '历史数据'
      },
      tips: {
        // product_center: '注：集团标准品需要前往PC端操作添加，移动端只支持操作修改数量、下单方式和删除',
        custom: '注：自定义标准品下单方式固定为“走库存”，并且不可更改',
        history: '注：历史数据只支持操作删除，如需要编辑请重新添加'
      },
      placeOrderType: {
        reserve: '走库存',
        withOrder: '随单下'
      },
      setRulesReady: false
    }
  },
  computed: {
    placeOrderTypeSelectList() {
      const list = Object.entries(this.placeOrderType).map((x) => ({
        value: x[0],
        label: x[1]
      }))
      return [list]
    }
  },
  methods: {
    async show(item, showDelete = false) {
      this.params = item
      this.showDelete = showDelete
      this.showPopup = true

      await this.$nextTick()
      // 动态设置rules兼容微信小程序
      this.$refs.uForm && this.$refs.uForm.setRules(this.rules)
    },
    close() {
      this.showPopup = false
    },
    async submitItem() {
      const valid = await this.$refs.uForm.validate().catch(() => false)
      if (!valid) {
        return
      }
      this.$emit('submitItem', this.params)
      this.showPopup = false
    },
    deleteItem() {
      this.$emit('deleteItem', this.params)
      this.showPopup = false
    },
    // 选择下单方式回调
    placeOrderTypeSelectConfirm({ value: data }) {
      this.params.placeOrderType = data[0].value
      this.showPlaceOrderTypeSelect = false
    }
  }
}
</script>

<style lang="scss" scoped>
.order-standard-products__standard-product-popup {
  padding: 24rpx 36rpx;
  padding-bottom: 136rpx;
  .title {
    text-align: center;
    font-size: 30rpx;
    font-weight: 500;
    line-height: 100rpx;
  }
  .safe-area-inset-bottom {
    padding: 24rpx 36rpx;
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
</style>
