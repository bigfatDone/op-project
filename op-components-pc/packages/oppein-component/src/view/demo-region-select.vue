<template>
  <div>
    <!-- 地址输入框带搜索 -->
    <op-address-input v-model="address" clearable @change="addressChange" />
    <div style="height: 20px"></div>
    <op-address-input
      v-model="address"
      placeholder="不带定位的搜索,失去焦点后自动关闭"
      hide-position
      :auto-hide-after-blur="100"
      clearable
      @change="addressChange"
    />
    <div style="height: 20px"></div>
    <!-- 行政区划选择器 -->
    <op-region-select v-model="customerRegionCode" :is-show-country="true" :mutiple-val="false" :type="4" @chooseRegionData="chooseData" />
    <div style="height: 20px"></div>
    <div>本页例子写明如何联动</div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      customerRegionCode: '',
      showArea: false,
      defaultData: [],
      defaultData1: [],
      selection: [],

      address: ''
    }
  },
  computed: {},
  methods: {
    getPids() {},
    getPidsName() {},
    chooseData(obj) {
      console.log(obj)
    },
    addressChange(obj) {
      console.log('op-address-input addressChange', obj)
      if (obj) {
        this.customerRegionCode = `${obj.adcode}000000`
      } else {
        this.customerRegionCode = ''
      }
      console.log('this.address', this.address)
      this.$nextTick(function () {
        console.log('this.address nextTick', this.address)
      })
    }
  }
}
</script>
<style></style>
