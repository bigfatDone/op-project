<template>
  <div style="overflow: auto; padding: 15px 30px">
    <form-content v-if="taskDetail" :taskId="taskId" toReader @onLoadDetail="onLoadDetail"></form-content>
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import taskApi from '@/api/task'
import { getClientType } from '../../helper/env'
export default defineComponent({
  data() {
    return {
      taskId: '',
      taskDetail: '',
    }
  },
  async created() {
    this.taskId = this.$route.query.taskId
    const loading = this.$loading()
    this.taskDetail = await taskApi
      .taskDetail({
        id: this.taskId,
        type: getClientType(),
      })
      .finally(() => loading.close())
    if (this.taskDetail && this.taskDetail.buttonList) {
      this.buttonList = this.taskDetail.buttonList || []
    }
  },
  methods: {
    onLoadDetail(val) {
      console.log(val)
    },
  },
})
</script>
<style lang="scss">
.content {
  box-shadow: 0px -1px 6px 2px #eee;
}
.flow-action {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
