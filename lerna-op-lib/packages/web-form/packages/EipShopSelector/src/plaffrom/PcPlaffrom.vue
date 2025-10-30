<template>
  <PcOpShopSelector
    v-model="value"
    :validate="validate"
    :isInvented="isInvented"
    :name="name"
    :labelName="$attrs.labelName"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    :listFunc="listFunc"
    @load="getShopList"
    @valueChange="valueChange"
    @onConfirm="onConfirm"
    select-label="shopNo"
    quick-search-props="shopName"
  />
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import uc from '@/api/uc'
import PcOpShopSelector from '../components/PcShopSelector/index.vue'
export default {
  name: 'pc-eip-shop-selector',
  props: {
    validate: [String, Object],
    value: [String, Object],
    name: String,
    placeholder: String,
    permission: String,
    single: {
      type: Boolean,
      default: false,
    },
    config: Object,
    isInvented: Boolean,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    // 这个 resultArray 是啥？
    resultArray: {
      type: Boolean,
      default: true,
    },
    selectCurrent: Boolean,
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
  components: { PcOpShopSelector },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: 'shopName', label: '门店名称' },
        { prop: 'shopNo', label: '门店编码' },
        { prop: 'shopLocationAddress', label: '定位信息' },
        { prop: 'realShopAddress', label: '门店地址' },
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true,
      },
      flowClassifyCode: '',
    }
  },
  methods: {
    initCurrentValue(current) {
      this.$emit('input', current.shopName)
      // 同时更新绑定的字段
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', current.id)
        }
        // 配置了shopId的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('shopId')) {
          utils.setValueByConfigKey(this, this.config, 'shopId', current.id)
        }
        // 配置了shopName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('shopName')) {
          utils.setValueByConfigKey(this, this.config, 'shopName', current.shopName)
        }
        // 配置了shopAddr的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('shopAddr')) {
          utils.setValueByConfigKey(this, this.config, 'shopAddr', current.shopLocationAddress)
        }
        // 配置了realShopAddress的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('realShopAddress')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'realShopAddress',
            current.shopRegionPNames + current.shopAddress
          )
        }
      }
    },
    async getShopList(param, cb) {
      let searchStr = ''
      let shopIsPhysical = 1
      let orgId = ''
      if (this.isInvented) shopIsPhysical = 0
      if (param.querys && param.querys.length > 0) {
        searchStr = param.querys[0].value
      }
      if (param.pageBean) {
        this.pagination.page = param.pageBean.page
        this.pagination.pageSize = param.pageBean.pageSize
      }
      if (sessionStorage.getItem('webformSession')) {
        const webformSession = JSON.parse(sessionStorage.getItem('webformSession'))
        this.flowClassifyCode = webformSession.flowClassifyCode
        orgId = webformSession.orgId
      }
      let _params = {
        searchStr: searchStr,
        shopIsPhysicalShop: shopIsPhysical,
        shopBelongMarketClassify: this.flowClassifyCode,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        orgId: orgId,
        shopClosed: 0,
      }
      let res
      res = await uc.getShopPageListByConToPost(_params)
      if (res.status) {
        this.data = res.data.records
        this.pagination.page = res.data.current
        this.pagination.pageSize = res.data.size
        this.pagination.total = res.data.total
        this.data.map(item => {
          item.id = item.shopId
          item.realShopAddress = item.shopRegionPNames + item.shopAddress
          return item
        })
        setTimeout(() => {
          cb()
        }, 0)
      }
    },
    valueChange(value) {
      // if (!this.resultArray) {
      this.$emit('input', value)
      // }
    },
    onConfirm(selection) {
      // if (this.resultArray) {
      this.$emit('onConfirm', selection, this.name)
      // }
    },
  },
}
</script>
