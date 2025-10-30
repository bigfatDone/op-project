<template>
  <div>
    <favorList v-if="list.length" :list="list" :options="options" :disabled="true" />
    <u-loadmore v-else :status="loading" />
  </div>
</template>
<script>
import favorList from './components/list.vue'
export default {
  components: { favorList },
  data() {
    return {
      loading: 'loading',
      options: {},
      caseIds: '',
      list: []
    }
  },
  methods: {
    async getList() {
      const { status, data, message } = await this.$http('case/getCaseList', {
        caseIds: this.caseIds.split(',')
      })
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '数据获取失败')
        return
      }

      this.loading = 'success'
      this.list = data.map((x) => ({
        image: x.url,
        title: x.name,
        caseId: x.id,
        shareType: 'case',
        ...x
      }))
    }
  },
  async onLoad(options) {
    this.options = options
    this.caseIds = options.caseIds
    await this.getList()
  }
}
</script>
