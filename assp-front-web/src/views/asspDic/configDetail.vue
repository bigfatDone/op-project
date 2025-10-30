<template>
  <div v-loading="loading">
    <el-card class="config-header">
      <div>{{ detail.belongMarketClassifyName }} - 字典配置</div>
      <div>
        <el-button @click="goBack">返回</el-button>
        <el-button v-if="!isView" type="primary" @click="saveDetail">保存</el-button>
      </div>
    </el-card>
    <op-table :data="showKeyListData">
      <op-column label="字段名称" prop="label" width="200"/>
      <op-column label="字典值" prop="value" >
        <template slot-scope="scope">
          <el-select v-model="scope.row.value" multiple placeholder="请选择" :disabled="isView" style="width: 100%">
            <el-option v-for="item in scope.row.options" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </template>
      </op-column>
    </op-table>
  </div>  
</template>

<script>
export default {
  name: "asspDicConfigDetail",
  data() {
    return {
      loading: false,
      type: 'view',
      detail: {},
      showKeyListData: [
        {
          prop: 'type',
          label: '店面类型',
          dicName: 'ROOT_PHYSICAL_SHOP_TYPE',
          options: [],
          value: []
        },
        {
          prop: 'shopAttribute',
          label: '店面属性',
          dicName: 'ROOT_SHOP_ATTRIBUTE',
          options: [],
          value: []
        },
        {
          prop: 'cooperationType',
          label: '合作类型',
          dicName: 'ROOT_COOPERATION_TYPE',
          options: [],
          value: []
        },
        {
          prop: 'lastDecorateType',
          label: '整改类型',
          dicName: 'ROOT_DECORATE_TYPE',
          options: [],
          value: []
        },
        {
          prop: 'managementModelType',
          label: '店面归属',
          dicName: 'ROOT_SHOP_MANAGEMENT_MODEL_TYPE',
          options: [],
          value: []
        },
        {
          prop: 'shopLocation',
          label: '卖场内店面位置',
          dicName: 'ROOT_SHOP_LOCATION',
          options: [],
          value: []
        },
        {
          prop: 'agentType',
          label: '合作商类型',
          dicName: 'ROOT_SHOP_AGENT_TYPE',
          options: [],
          value: []
        },
        {
          prop: 'k3CustomerChannel',
          label: '客户类别',
          dicName: 'ROOT_K3_CUSTOMER_CHANNEL',
          options: [],
          value: []
        },
        {
          prop: 'customerNature',
          label: '客户性质',
          dicName: 'ROOT_CUSTOMER_NATURE',
          options: [],
          value: []
        },
        {
          prop: 'systemIdentity',
          label: '体系内外标识',
          dicName: 'ROOT_SYSTEM_IDENTITY',
          options: [],
          value: []
        }
      ],
    }
  },
  mounted() {
    this.setOptions()
    this.getDetail()
  },
  computed: {
    isView() {
      return this.$route.query.type === 'view'
    }
  },
  methods: {
    setOptions() {
      this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
        this.showKeyListData.forEach(item => {
          item.options = resp[item.dicName]
        })
      });
    },
    getDetail() {
      this.loading = true
      this.$http.get(window.apiageway + `/ucenter/api/ucenter/shop/baseFormConfig/detail?id=${this.$route.query.id}&belongMarketClassify=${this.$route.query.belongMarketClassify}&formType=${this.$route.query.formType}`).then(res => {
        this.loading = false
        if (res.data.status) {
          this.detail = res.data.data
          let formConfigJson = JSON.parse(this.detail.formConfigJson)
          this.showKeyListData.forEach(item => {
            item.value = formConfigJson.find(it => it.field === item.prop).option
          })
        }
      })
    },
    saveDetail() {
      this.loading = true
      const ajaxParams = Object.assign({}, this.detail)
      let formConfigJson = JSON.parse(ajaxParams.formConfigJson)
      this.showKeyListData.forEach(item => {
        formConfigJson.find(it => it.field === item.prop).option = item.value
      })
      ajaxParams.formConfigJson = JSON.stringify(formConfigJson)
      this.$http.post(window.apiageway + `/ucenter/api/ucenter/shop/baseFormConfig/update`, ajaxParams).then(res => {
        this.loading = false
        if (res.data.status) {
          this.$message.success("保存成功")
          this.goBack();
        }
      })
    },
    goBack() {
      this.$router.go(-1)
    }
  }
};
</script>
<style scoped>
.config-header /deep/ .el-card__body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>