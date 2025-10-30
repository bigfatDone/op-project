<template>
  <div>
    <TableList
      v-if="!loading"
      ref="TableList"
      :SearchConfig="SearchConfig"
      :TableConfig="TableConfig"
      :Resource="Resource"
      :FormConfig="FormConfig"
      :reportKey="reportKey"
      :extraFormItem="extraFormItem"
      :Buttons="Buttons"
    ></TableList>
  </div>
</template>
<script>
import TableList from '@/components/common/TableList'
import formCenter from '@/api/formCenter'

export default {
  components: { TableList },
  props: {
    reportKey: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      loading: true,
      SearchConfig: null,
      TableConfig: null,
      Resource: null,
      FormConfig: null,
      extraFormItem: null,
      Buttons: [],
    }
  },
  created() {
    this.getFormData()
  },
  methods: {
    getFormData() {
      formCenter
        .reportDetail({
          id: this.$route.params.reportKey,
        })
        .then((res) => {
          if (res.configData) {
            this.SearchConfig = res.configData?.SearchConfig
            this.TableConfig = res.configData?.TableConfig
            this.Resource = res.configData?.Resource
            this.FormConfig = res.configData?.FormConfig
            this.extraFormItem = res.configData?.extraFormItem
            this.Buttons = res.configData?.Buttons
          }
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>
