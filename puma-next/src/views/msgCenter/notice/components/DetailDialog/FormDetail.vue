<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { useMsgcenterNoticeForm, useMsgcenterNoticePermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, handleSave, handleCreate, setDetailData } = useMsgcenterNoticeForm()
const { permission, rules } = useMsgcenterNoticePermission(formData)

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  return valid
}

defineExpose({
  handleSubmit,
  setDetailData,
})
// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-scrollbar>
    <el-form ref="formRef" class="overflow-x-hidden" :disabled="!editable" label-width="auto" :model="formData" :rules="rules" status-icon>
      <el-row :gutter="20">
        <op-form-item-wrap label="traceId" :permission="permission.traceId" prop="traceId" :xl="12">
          <el-input v-model="formData.traceId" clearable placeholder="请输入traceId" />
        </op-form-item-wrap>
        <op-form-item-wrap label="消息ID" :permission="permission.messageId" prop="messageId" :xl="12">
          <el-input v-model="formData.messageId" clearable placeholder="请输入消息ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="系统" :permission="permission.sysPlatform" prop="sysPlatform" :xl="12">
          <el-input v-model="formData.sysPlatform" clearable placeholder="请输入系统" />
        </op-form-item-wrap>
        <op-form-item-wrap label="模块" :permission="permission.sysModule" prop="sysModule" :xl="12">
          <el-input v-model="formData.sysModule" clearable placeholder="请输入模块" />
        </op-form-item-wrap>
        <op-form-item-wrap label="节点" :permission="permission.sysNode" prop="sysNode" :xl="12">
          <el-input v-model="formData.sysNode" clearable placeholder="请输入节点" />
        </op-form-item-wrap>
        <op-form-item-wrap label="标题" :permission="permission.title" prop="title" :xl="12">
          <el-input v-model="formData.title" clearable placeholder="请输入标题" />
        </op-form-item-wrap>
        <op-form-item-wrap label="内容" :permission="permission.content" prop="content" :xl="12">
          <el-input v-model="formData.content" clearable placeholder="请输入内容" />
        </op-form-item-wrap>
        <op-form-item-wrap label="消息类型" :permission="permission.msgType" prop="msgType" :xl="12">
          <el-input v-model="formData.msgType" clearable placeholder="请输入消息类型" />
        </op-form-item-wrap>
        <op-form-item-wrap label="发送者" :permission="permission.sender" prop="sender" :xl="12">
          <el-input v-model="formData.sender" clearable placeholder="请输入发送者" />
        </op-form-item-wrap>
        <op-form-item-wrap label="发送者ID" :permission="permission.senderId" prop="senderId" :xl="12">
          <el-input v-model="formData.senderId" clearable placeholder="请输入发送者ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="接收者" :permission="permission.receiver" prop="receiver" :xl="12">
          <el-input v-model="formData.receiver" clearable placeholder="请输入接收者" />
        </op-form-item-wrap>
        <op-form-item-wrap label="接收者ID" :permission="permission.receiverId" prop="receiverId" :xl="12">
          <el-input v-model="formData.receiverId" clearable placeholder="请输入接收者ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="客户端ID" :permission="permission.clientId" prop="clientId" :xl="12">
          <el-input v-model="formData.clientId" clearable placeholder="请输入客户端ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="业务标签" :permission="permission.businessLabel" prop="businessLabel" :xl="12">
          <el-input v-model="formData.businessLabel" clearable placeholder="请输入业务标签" />
        </op-form-item-wrap>
        <op-form-item-wrap label="业务ID" :permission="permission.businessId" prop="businessId" :xl="12">
          <el-input v-model="formData.businessId" clearable placeholder="请输入业务ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="通道" :permission="permission.channel" prop="channel" :xl="12">
          <el-input v-model="formData.channel" clearable placeholder="请输入通道" />
        </op-form-item-wrap>
        <op-form-item-wrap label="推送结果" :permission="permission.pushResult" prop="pushResult" :xl="12">
          <el-input v-model="formData.pushResult" clearable placeholder="请输入推送结果" />
        </op-form-item-wrap>
        <op-form-item-wrap label="推送时间" :permission="permission.pushDt" prop="pushDt" :xl="12">
          <el-input v-model="formData.pushDt" clearable placeholder="请输入推送时间" />
        </op-form-item-wrap>
        <op-form-item-wrap label="推送终端" :permission="permission.pushTerminal" prop="pushTerminal" :xl="12">
          <el-input v-model="formData.pushTerminal" clearable placeholder="请输入推送终端" />
        </op-form-item-wrap>
        <op-form-item-wrap label="推送终端系统" :permission="permission.pushTerminalOS" prop="pushTerminalOS" :xl="12">
          <el-input v-model="formData.pushTerminalOS" clearable placeholder="请输入推送终端系统" />
        </op-form-item-wrap>
        <op-form-item-wrap label="过期时间" :permission="permission.expireDt" prop="expireDt">
          <el-input v-model="formData.expireDt" clearable placeholder="请输入过期时间" />
        </op-form-item-wrap>
        <op-form-item-wrap
          label="离线消息推送生效天数"
          :permission="permission.offlineMsgPushEffectiveDay"
          prop="offlineMsgPushEffectiveDay"
        >
          <el-input v-model="formData.offlineMsgPushEffectiveDay" clearable placeholder="请输入离线消息推送生效天数" />
        </op-form-item-wrap>
        <op-form-item-wrap label="mc_push_type表的code字段" :permission="permission.pushTypeCode" prop="pushTypeCode">
          <el-input v-model="formData.pushTypeCode" clearable placeholder="请输入mc_push_type表的code字段" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
