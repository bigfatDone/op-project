<template>
  <div class="new-task">
    <FlowContainer>
      <template #header>
        <flow-title
          :title="taskDetail.processInstanceName"
          :nodeName="taskDetail.taskName"
          toReader
          :instId="instId"
          :taskId="taskId"
        />
      </template>
      <template #form-content>
        <div>
          <form-content-no-title
            v-if="taskDetail"
            :formDetail="taskDetail"
            toReader
            @onLoadDetail="onLoadDetail"
          ></form-content-no-title>
          <flow-record :instId="instId" v-if="taskDetail"></flow-record>
        </div>
      </template>
      <template #form-diagram>
        <div>
          <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
        </div>
      </template>
      <template #footer>
        <flow-action-button-panel
          v-if="taskDetail"
          :taskId="taskId"
          :instId="instId"
          :buttonList="buttonList"
          :taskDetail="taskDetail"
          :on-before-action="onAfterSetParams"
          @handle-success="back"
          @handle-back="back"
          @handle-error="onError"
        >
          <template #customButton>
            <BatchApprovalButton :params="params" />
          </template>
        </flow-action-button-panel>
      </template>
    </FlowContainer>
  </div>
</template>

<script>
import { FlowContainer, FormContentNoTitle, FlowActionButtonPanel } from '@/components'
import { defineComponent } from 'vue-demi'
import taskApi from '@/api/task'
import { getClientType } from '../../helper/env'
export default defineComponent({
  components: {
    FlowContainer,
    FormContentNoTitle,
    FlowActionButtonPanel,
  },
  data() {
    return {
      taskId: '',
      instId: '',
      taskDetail: '',
      buttonList: [],
      params: {
        rolePlatformType: 'ASSP',
        processInstanceParam: {
          modelKey: {
            value: ['GADYXSYB2025TPBTLC'],
            queryType: 'IN',
          },
        },
        pageSize: 10,
        pageNo: 1,
      },
    }
  },
  async created() {
    const { taskId, instId } = this.$route.query
    this.taskId = taskId
    this.instId = instId
    const loading = this.$loading()
    this.taskDetail = await taskApi
      .taskDetail({
        id: taskId,
        type: getClientType(),
      })
      .finally(() => loading.close())
    if (this.taskDetail && this.taskDetail.buttonList) {
      this.buttonList = this.taskDetail.buttonList || []
    }
  },
  methods: {
    onError(message, type, data) {
      console.log(message, type, data)
      console.log(arguments)
      this.$message.error(message)
    },
    back(message, type) {
      message && this.$message.success(message)
      console.log(arguments)
      this.$router.back()
    },
    onLoadDetail(val) {
      console.log(val)
    },
    onAfterSetParams(type, params, Base64) {
      console.log(type, params)
    },
  },
})
</script>

<style lang="scss" scoped>
.new-task {
  position: relative;
  height: 96vh;
}
</style>
