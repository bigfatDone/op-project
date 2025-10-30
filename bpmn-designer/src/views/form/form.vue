<template>
  <div v-if="formKey || formId" class="form-content__container">
    <OpOnlineForm
      ref="onlineForm"
      :validate="validate"
      :type="platform"
      :formKey="formKey"
      :formId="formId"
    />
  </div>
</template>
<script>
import Mixin from '../mixin';
import WXAuth from "@/views/mixins/WXAuth";
import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd'

export default {
  name: 'form-page',
  mixins: [Mixin, WXAuth],
  data() {
    return {
      formKey: null,
      formId: null,
      validate: false,
      customerParams: {},
    };
  },
  created() {
    const { formKey, formId, validate } = Object.assign({
      formKey: null,
      formId: null,
      validate: false,
    }, this.$route.query);
    this.formKey = formKey
    this.formId = formId
    const _validate = validate
    this.validate = _validate == '1'? true : false;
  },
  mounted() {
    // iframe 父级获取表单数据 监听
    const isIframe = window !== top
    if (isIframe) {
      window.addEventListener('message', this.getDataFromOnlineForm)
    }
  },
  destroyed() {
    const isIframe = window !== top
    if (isIframe) {
      // iframe 父级获取表单数据时间销毁
      window.removeEventListener('message', this.getDataFromOnlineForm)
    }
  },
  methods: {
    // iframe 父级获取表单数据
    async getDataFromOnlineForm(e) {
      if (e.data === 'GET_ONLINE_FORM_DATA') {
        window.parent.postMessage(
          {
            type: 'ONLINE_FORM_DATA',
            data: await getOnlineFormData(false),
          },
          '*'
        )
      }
    },
    back() {
      this.$router.back();
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .form-content__container {
    padding: 0 10px;
  }
}
</style>
