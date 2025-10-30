<template>
  <div>
    <el-form v-form action="">
      <el-form-item label="品牌品类：" label-width="120px">
        <op-brand-category-select v-model="selection" modal multiple :open-pannel="['欧派']" @change="getBrandCategoryData" />
      </el-form-item>
      <el-form-item label="渠道：" label-width="120px">
        <op-channel-select v-model="channelData" @change="change" />
      </el-form-item>
      <el-form-item label="事业线：" label-width="120px">
        <op-classify-select v-model="classifyData" multiple @change="chooseClassifyData" />
      </el-form-item>
      <el-form-item label="商场：" label-width="120px">
        <op-market-select v-model="marketData" @chooseMarketData="chooseMarketData" />
      </el-form-item>
      <el-form-item label="线别：" label-width="120px">
        <op-market-line-select v-model="marketLine" />
      </el-form-item>
      <el-form-item label="门店：" label-width="120px">
        <op-shop-select v-model="shopData" @chooseShopData="chooseShopData" />
      </el-form-item>
      <el-form-item label="范围：" label-width="120px">
        <op-intervals-select v-model="range" :on-val-error="getError" :max="10000"></op-intervals-select>
      </el-form-item>
      <el-form-item label="经营权：" label-width="120px">
        <op-org-right-select
          v-model="orgRight"
          :on-val-error="getError"
          :config="{ orgName: 'orgRight', orgK3Name: 'k3Name', id: 'id' }"
          :name-config="['orgName', 'orgK3Name']"
          :default-params="{ orgBelongMarketClassify: 'OP-CG0', orgForbiddenStatusList: [0] }"
        ></op-org-right-select>
      </el-form-item>
    </el-form>

    {{ range }}
  </div>
</template>
<script>
export default {
  data() {
    return {
      selection: [],
      channelData: ['LCG'],
      classifyData: [],
      marketData: [],
      shopData: [],
      marketLine: [],
      range: '(,2)',
      orgRight: '',
      k3Name: '',
      id: ''
    }
  },
  mounted() {
    setTimeout(() => {
      this.selection = ['brand_baunis_starhomes-category_chugui']
    }, 2000)
  },
  methods: {
    getBrandCategoryData(data, list) {
      console.log({
        data,
        list
      })
    },
    change(val, list) {
      console.log({
        val,
        list
      })
    },
    getError(nval, oval, message) {
      console.log('error', nval, oval, message)
    },
    chooseClassifyData(val, list) {
      console.log('chooseClassify', {
        val,
        list
      })
    },
    chooseMarketData() {},
    chooseShopData() {}
  }
}
</script>
<style lang="postcss" scoped></style>
