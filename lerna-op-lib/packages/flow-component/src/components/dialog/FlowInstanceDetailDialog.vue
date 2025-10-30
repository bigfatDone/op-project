<template>
  <div v-if="instId" class="flow-instances">
    <el-tabs v-model="activeName" @tab-click="handleClick" class="flow-tab">
      <el-tab-pane label="表单数据" name="first"> </el-tab-pane>
      <el-tab-pane label="表单修改记录" name="second"> </el-tab-pane>
      <el-tab-pane label="当前表单数据" name="third"></el-tab-pane>
    </el-tabs>
    <div v-show="activeName == 'first'" class="content">
      <form-content
        :instId="instId"
        :readOnly="readOnly"
        :toReader="toReader"
        @onLoadDetail="onLoadDetail"
      ></form-content>
      <flow-record
        :hiddenAssignee="hiddenAssignee"
        :hiddenComment="hiddenComment"
        :addDialogVisible="addDialogVisible"
        :inst-id="instId"
      ></flow-record>
      <flow-diagram :inst-id="instId"></flow-diagram>
    </div>
    <div v-show="activeName == 'second'">
      <diff-form-data :businessKey="businessKey" ref="diffForm"></diff-form-data>
    </div>
    <div v-show="activeName == 'third'">
      <el-row :gutter="10" style="margin-bottom: 1em">
        <el-col :span="12">
          <el-button @click="getCurrentFormData">获取当前表单数据</el-button>
          <el-button @click="saveCurrentFormData" primary v-if="!readOnly">更新数据</el-button>
        </el-col>
      </el-row>
      <el-input type="textarea" v-model="currentFormData" :autosize="{ minRows: 10, maxRows: 30 }"></el-input>
    </div>
  </div>
</template>

<script>
import { getOnlineFormData } from '@oppein/op-web-form/lib/form-utils.umd.js'
import { Base64 } from 'js-base64'
import formApi from '@/api/form'
import { doHandleToEmitOrToast } from '../../request/utils'
import DiffFormData from '@/components/form/DiffFormData/index.vue'
import { ERROR, HANDLE_ERROR, HANDLE_SUCCESS, SUCCESS } from '../flow/FlowAction/constants'
import eventBus from '../../helper/eventBus'
import { MODIFY_SYNC } from '@/components/flow/enum'
import { ProcessInstance } from '@/api'

export default {
  name: 'FlowInstanceDetailDialog',
  components: {
    DiffFormData,
  },
  data() {
    return {
      hiddenComment: false,
      hiddenAssignee: false,
      addDialogVisible: false,
      toReader: false,
      readOnly: true,
      instId: '',
      businessKey: '',
      activeName: 'first',
      loading: false,
      tableData: [],
      tableHeaders: [
        {
          name: '操作人',
          key: 'changeUser',
        },
        {
          name: '操作时间',
          key: 'changeDt',
          type: 'date',
        },
      ],
      currentFormData: '',
      detail: null,
    }
  },
  methods: {
    setValue({ id, businessKey, readOnly, hiddenComment, hiddenAssignee, toReader }) {
      this.instId = id
      this.hiddenAssignee = hiddenAssignee
      this.hiddenComment = hiddenComment
      this.businessKey = businessKey
      this.readOnly = readOnly
      this.toReader = toReader
    },
    async submit(val) {
      if (!this.instId) {
        return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, '缺少实例id， 请联系管理员！')
      }
      let formData = ''
      // 防止submit触发时，会有地方传入event对象
      if (val && typeof val === 'string') {
        formData = val
      } else {
        formData = await getOnlineFormData()
      }
      const _option = {
        // processInstanceId: this.instId,
        bizId: this.detail.businessKey,
        formData: Base64.encode(formData),
        scenario: MODIFY_SYNC,
      }
      const loading = this.$loading()
      // 保存表单
      const gatewayPath = (this.detail && this.detail.formDataGateway) || ''
      const { status, message, data } = await ProcessInstance.defaultFormHandlerModify(_option, gatewayPath).finally(
        () => loading.close()
      )
      // const { status, message, data } = await Form.formInstanceUpdate(_option).finally(() => loading.close())
      if (!status) {
        return doHandleToEmitOrToast.call(this, HANDLE_ERROR, ERROR, message || '保存失败！')
      }
      if (data.businessKey && !gatewayPath) {
        const { data: _formData } = await formApi.getFormDataByBusinessKey(data.businessKey)
        eventBus.$emit('postFormData', _formData)
      }
      return doHandleToEmitOrToast.call(this, HANDLE_SUCCESS, SUCCESS, '保存成功！')
    },
    handleClick() {
      if (this.activeName === 'second') {
        this.$refs.diffForm.getDiffData()
      }
    },
    async getCurrentFormData() {
      const formData = await getOnlineFormData()
      this.currentFormData = JSON.stringify(JSON.parse(formData), null, 2)
    },
    saveCurrentFormData() {
      this.submit(this.currentFormData)
    },
    onLoadDetail(detail) {
      this.detail = detail
    },
  },
}
</script>

<style lang="scss" scoped>
.flow-instances {
  margin-top: 54px;
  .flow-tab {
    margin-top: -54px;
    width: calc(100% - 54px);
    height: 54px;
    background-color: white;
    position: fixed;
    z-index: 99;
  }
}
</style>
