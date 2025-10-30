<template>
  <div>
    <op-permission-online-form
      formKey="change_size_form"
      @save="handleSave"
      @validate-error="handleError"
      :btnConfig="{ show: false }"
      :defaultData="data"
      type="PC"
    ></op-permission-online-form>
    <el-button type="primary" @click="removeRule">删除</el-button>
    <el-button type="primary" @click="handleSave">保存</el-button>
    <el-button type="primary" @click="getRuleData">获取规则数据</el-button>
    <el-button type="primary" @click="diffData">对比数据</el-button>
  </div>
</template>
<script>
import {
  checkCompareRules,
  removeAllRuleErrorMsg,
  getRuleDataByForm,
  checkFormDataChangeWithoutGetRule,
} from '../../core/rule/index.js'
import { getOnlineFormData, checkFormDataDiffrence, updateOnlineFormData } from '../../core/formUtils'
export default {
  data() {
    return {
      data: {
        dyfo_test_form: {
          address: '110101000000',
        },
      },
      currentData: {},
    }
  },
  methods: {
    async getRuleData() {
      const form = await getOnlineFormData()
      getRuleDataByForm(JSON.parse(form))
    },
    handleSave() {
      // updateOnlineFormData({
      //   dyfo_ad_subsidy_assp_ba: {
      //     market_level: 'A1',
      //   },
      // })
      getOnlineFormData(true)
        .then(res => {
          console.log(JSON.parse(res))
          checkFormDataChangeWithoutGetRule(JSON.parse(res))
        })
        .catch(error => {
          console.log('123123123123', error)
        })
    },
    removeRule() {
      removeAllRuleErrorMsg()
    },
    handleError(error) {
      console.log(error)
    },
    async diffData() {
      const formData = await getOnlineFormData()
      const diff = checkFormDataDiffrence(formData, this.currentData)
      console.log(diff)
    },
  },
  mounted() {
    setTimeout(() => {
      getOnlineFormData().then(form => {
        this.currentData = form
      })
    }, 1000)
  },
}
</script>
