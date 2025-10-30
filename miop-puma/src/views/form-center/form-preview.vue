<template>
  <div class="overflow-auto form-container pb-8">
    <op-online-form
      :formKey="formKey"
      :formId="formId"
      @save="handleSave"
      :btnConfig="{ show: true }"
      :type="type"
    ></op-online-form>
  </div>
</template>
<script>
import { defineComponent } from 'vue'
export default defineComponent({
  props: ['formKey'],
  data() {
    return {
      formId: '',
      type: 'pc',
    }
  },
  methods: {
    handleSave(val) {
      console.log(val)
    },
  },
  created() {
    this.formId = this.$route.query.formId
    this.type = this.$route.query.formType
    console.log('this.type', this.type)
  },
})
</script>
<style lang="postcss" scoped>
.form-container {
  height: 100vh;
}
</style>
