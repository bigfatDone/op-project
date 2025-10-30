<template>
  <div class="overflow-auto form-container pb-8">
    <op-online-form
      :formKey="formKey"
      :btnConfig="{ show: false }"
      type="PC"
      :defaultData="ruleResData"
    ></op-online-form>
    <div class="sticky bottom-0 my-2 w-full bg-white text-center">
      <el-button type="primary" @click="checkRuleCallback">校验回显</el-button>
      <el-button type="primary" @click="checkRuleCompare">校验比较</el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent } from 'vue'
import { getOnlineFormData, checkCompareRules, setRuleValueToForm } from '@oppein/op-web-form'
import ruleCenter from '@/api/ruleCenter'
export default defineComponent({
  props: ['formKey'],
  data() {
    return {
      ruleResData: {},
    }
  },
  methods: {
    checkRuleCallback() {
      getOnlineFormData().then((form) => {
        const data = JSON.parse(form)
        this.ruleResData = data
        ruleCenter.checkRule('callback', data).then((form) => {
          setRuleValueToForm(this.ruleResData, form)
        })
      })
    },
    async checkRuleCompare() {
      const form = await getOnlineFormData()
      const data = JSON.parse(form)
      const res = await checkCompareRules(data)
      console.log('res', res)
    },
  },
  created() {},
})
</script>
<style lang="postcss" scoped>
.form-container {
  height: 100vh;
}
</style>
