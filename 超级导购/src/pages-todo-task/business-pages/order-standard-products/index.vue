<template>
  <view class="todo-task__order-standard-products">
    <sl-scroll-page :list="dataList" loading="success" emptyText="暂未添加标准品">
      <view slot="content">
        <StandardFormTable
          v-if="dataList.length"
          :list="dataList"
          :isEdit="true"
          @edit="editStandardProductItem"
          @delete="deleteStandardProductItem"
        ></StandardFormTable>
      </view>
      <view slot="foot" class="op-flex op-flex-y-center op-p-lg">
        <view class="op-flex-1">
          <u-button size="small" type="primary" plain @click="handlemSearchAdd">搜索添加</u-button>
        </view>
        <view class="op-flex-1 op-m-l-lg">
          <u-button size="small" type="primary" plain @click="handlemMnuallyAdd">手动录入</u-button>
        </view>
        <view class="op-flex-1 op-m-l-lg">
          <u-button size="small" type="primary" @click="handleSubmit">确定修改</u-button>
        </view>
      </view>
    </sl-scroll-page>

    <StandardProductPopup
      ref="StandardProductPopup"
      @submitItem="submitStandardProductItem"
      @deleteItem="deleteStandardProductItem(-1)"
    ></StandardProductPopup>
  </view>
</template>
<script>
import StandardFormTable from './components/standardFormTable.vue'
import StandardProductPopup from './components/standardProductPopup.vue'

export default {
  components: { StandardFormTable, StandardProductPopup },
  data() {
    return {
      dataList: [], // 标品明细列表
      // 添加/编辑自定义标准品面板显示
      standardForm: {
        show: false,
        editIndex: -1, // -1时为新增，其他数字为修改
        createSource: {
          product_center: '集团标准品',
          custom: '自定义标准品',
          history: '历史数据'
        },
        placeOrderType: {
          reserve: '走库存',
          withOrder: '随单下'
        }
      },
      brand: '',
      category: '',
      belongMarketClassify: ''
    }
  },
  computed: {
    currentSelectIds() {
      return (this.dataList || []).reduce((prev, next) => {
        if (next.createSource === 'product_center') {
          prev.push(next.productId)
        }
        return prev
      }, [])
    }
  },
  methods: {
    // 提交选择的标准品
    handleSubmit() {
      uni.$emit('CHOOSE_ORDER_STANDARD_PRODUCTS', this.dataList)
      this.$back()
    },
    // 修改标准品打开面板
    editStandardProductItem(index) {
      this.standardForm.show = true
      this.standardForm.editIndex = index
      const StandardProductPopup = this.$refs.StandardProductPopup
      StandardProductPopup.show(this.dataList[index], true)
    },
    // 点击保存返回
    submitStandardProductItem(item) {
      if (this.standardForm.editIndex === -1) {
        // 新增
        this.dataList.push(item)
      } else {
        // 修改
        this.dataList.splice(this.standardForm.editIndex, 1, item)
      }
    },
    // 点击删除标准品
    deleteStandardProductItem(index) {
      if (index === undefined || index === -1) {
        index = this.standardForm.editIndex
      }
      uni.showModal({
        title: '提示',
        content: `你确定删除标准品[${this.dataList[index].productName}]?`,
        success: (res) => {
          if (res.confirm) {
            this.dataList.splice(index, 1)
          } else if (res.cancel) {
          }
        }
      })
    },
    // 手动录入
    handlemMnuallyAdd() {
      this.standardForm.show = true
      this.standardForm.editIndex = -1
      const StandardProductPopup = this.$refs.StandardProductPopup
      StandardProductPopup.show({
        createSource: 'custom',
        belongMarketClassify: this?.belongMarketClassify,
        productQuantity: 1, // 数量
        productName: '', // 产品名称
        productModel: '', // 产品型号
        placeOrderType: 'reserve', // 自定义的下单方式只能是走库存 不能选择
        remark: ''
      })
    },
    // 搜索添加
    handlemSearchAdd() {
      const params = {
        selectIds: this.currentSelectIds,
        brand: this.brand,
        category: this.category,
        marketClassify: this.belongMarketClassify
      }
      this.$jumpTo({
        name: 'order-standard-products-choose',
        params
      })
    },
    // 选择产商品中心标准品回调
    orderStandardProductsEvent(selectedList) {
      const dataListObj = (this.dataList || []).reduce((prev, next) => {
        prev[next.productId] = this.$deepClone(next)
        return prev
      }, {})
      const list = (selectedList || []).reduce((prev, next) => {
        if (!next.commodityName) {
          prev.push(dataListObj[next.commodityId])
        } else {
          let product = {
            createSource: 'product_center',
            productId: next.commodityId, // 产品ID
            productQuantity: next.quantity, // 数量
            productName: next.commodityName, // 产品名称
            productModel: next.no, // 产品型号
            // 下单方式 判断标准品是否淘汰，已淘汰标准品和手动录入的标准品下单方式默认为走库存
            placeOrderType: next?.baseInfo?.status !== 'ENABLE' ? 'reserve' : '',
            remark: next.remark || '',
            isEliminate: next?.baseInfo?.status || '',
            belongMarketClassify: next?.baseInfo?.marketClassify || '',
            productAttributeJson: JSON.stringify(next) // 产品内容JSON
          }
          // 产品类别productCategory入参，取的是产商品的商品一级目录
          const classify1 = next.attributes && next.attributes.find((a) => a.attributeCode === 'classify1')
          const productCategory = classify1 ? classify1.attributeValues[0] : ''
          product = { ...product, productCategory }
          if (dataListObj[next.commodityId]) {
            const { placeOrderType, remark } = dataListObj[next.commodityId]
            product = { ...product, placeOrderType, remark }
          }
          prev.push(product)
        }
        return prev
      }, [])
      this.dataList = this.dataList.filter((x) => x.createSource !== 'product_center').concat(list)
    }
  },
  onLoad(query) {
    // 获取缓存的标准品参数
    this.brand = query?.brand
    this.category = query?.category
    this.belongMarketClassify = query?.belongMarketClassify

    this.dataList = this.$storage.getItem('orderStandardProducts')

    uni.$on('ORDER_STANDARD_PRODUCTS_CHOOSE', this.orderStandardProductsEvent)
  }
}
</script>
<style lang="scss" scoped>
.fix-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 150rpx;
  background-color: #f5f5f5;
  padding: 30rpx;
}
</style>
