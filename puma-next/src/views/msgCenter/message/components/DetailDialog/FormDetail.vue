<script lang="ts" setup>
import { computed, onMounted, ref  } from 'vue'
import { OpFormItemWrap   } from '@oppein/vue-component-plus'
import { useMsgcenterMessageForm, useMsgcenterMessagePermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')




// 表单字段
const { formRef, formData, handleSave, handleCreate, setDetailData } = useMsgcenterMessageForm()
const { permission, rules } = useMsgcenterMessagePermission(formData)

async function handleSubmit() {
  let valid = false
  if(props.type === 'add') {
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
    <el-form
      ref="formRef"
      :rules="rules"
      :model="formData"
      :disabled="!editable"
      label-width="auto"
      class="overflow-x-hidden"
      status-icon
    >
      <el-row :gutter="20">
      <OpFormItemWrap label="traceId" prop="traceId" :permission="permission.traceId">	<el-input v-model="formData.traceId" clearable placeholder="请输入traceId" /></OpFormItemWrap>	
      <OpFormItemWrap label="系统" prop="sysPlatform" :permission="permission.sysPlatform">	<el-input v-model="formData.sysPlatform" clearable placeholder="请输入系统" /></OpFormItemWrap>	
      <OpFormItemWrap label="模块" prop="sysModule" :permission="permission.sysModule">	<el-input v-model="formData.sysModule" clearable placeholder="请输入模块" /></OpFormItemWrap>	
      <OpFormItemWrap label="节点" prop="sysNode" :permission="permission.sysNode">	<el-input v-model="formData.sysNode" clearable placeholder="请输入节点" /></OpFormItemWrap>	
      <OpFormItemWrap label="标题" prop="title" :permission="permission.title">	<el-input v-model="formData.title" clearable placeholder="请输入标题" /></OpFormItemWrap>	
      <OpFormItemWrap label="内容" prop="content" :permission="permission.content">	<el-input v-model="formData.content" clearable placeholder="请输入内容" /></OpFormItemWrap>	
      <OpFormItemWrap label="发送人" prop="sender" :permission="permission.sender">	<el-input v-model="formData.sender" clearable placeholder="请输入发送人" /></OpFormItemWrap>	
      <OpFormItemWrap label="发送人ID" prop="senderId" :permission="permission.senderId">	<el-input v-model="formData.senderId" clearable placeholder="请输入发送人ID" /></OpFormItemWrap>	
      <OpFormItemWrap label="接收人" prop="receiver" :permission="permission.receiver">	<el-input v-model="formData.receiver" clearable placeholder="请输入接收人" /></OpFormItemWrap>	
      <OpFormItemWrap label="接收人ID" prop="receiverId" :permission="permission.receiverId">	<el-input v-model="formData.receiverId" clearable placeholder="请输入接收人ID" /></OpFormItemWrap>	
      <OpFormItemWrap label="业务标签" prop="businessLabel" :permission="permission.businessLabel">	<el-input v-model="formData.businessLabel" clearable placeholder="请输入业务标签" /></OpFormItemWrap>	
      <OpFormItemWrap label="业务标签名称" prop="businessLabelName" :permission="permission.businessLabelName">	<el-input v-model="formData.businessLabelName" clearable placeholder="请输入业务标签名称" /></OpFormItemWrap>	
      <OpFormItemWrap label="业务ID" prop="businessId" :permission="permission.businessId">	<el-input v-model="formData.businessId" clearable placeholder="请输入业务ID" /></OpFormItemWrap>	
      <OpFormItemWrap label="消息状态" prop="msgStatus" :permission="permission.msgStatus">	<el-input v-model="formData.msgStatus" clearable placeholder="请输入消息状态" /></OpFormItemWrap>	
      <OpFormItemWrap label="消息状态名称" prop="msgStatusName" :permission="permission.msgStatusName">	<el-input v-model="formData.msgStatusName" clearable placeholder="请输入消息状态名称" /></OpFormItemWrap>	
      <OpFormItemWrap label="紧急程度" prop="msgUrgencyLevel" :permission="permission.msgUrgencyLevel">	<el-input v-model="formData.msgUrgencyLevel" clearable placeholder="请输入紧急程度" /></OpFormItemWrap>	
      <OpFormItemWrap label="紧急程度名称" prop="msgUrgencyLevelName" :permission="permission.msgUrgencyLevelName">	<el-input v-model="formData.msgUrgencyLevelName" clearable placeholder="请输入紧急程度名称" /></OpFormItemWrap>	
      <OpFormItemWrap label="消息类型" prop="msgType" :permission="permission.msgType">	<el-input v-model="formData.msgType" clearable placeholder="请输入消息类型" /></OpFormItemWrap>	
      <OpFormItemWrap label="消息类型名称" prop="msgTypeName" :permission="permission.msgTypeName">	<el-input v-model="formData.msgTypeName" clearable placeholder="请输入消息类型名称" /></OpFormItemWrap>	
      <OpFormItemWrap label="优先级" prop="priority" :permission="permission.priority">	<el-input v-model="formData.priority" clearable placeholder="请输入优先级" /></OpFormItemWrap>	
      <OpFormItemWrap label="创建时间" prop="createDt" :permission="permission.createDt">	<el-input v-model="formData.createDt" clearable placeholder="请输入创建时间" /></OpFormItemWrap>	
      <OpFormItemWrap label="最后更新时间" prop="lastUpdateDt" :permission="permission.lastUpdateDt">	<el-input v-model="formData.lastUpdateDt" clearable placeholder="请输入最后更新时间" /></OpFormItemWrap>	
      <OpFormItemWrap label="过期时间" prop="expireDt" :permission="permission.expireDt">	<el-input v-model="formData.expireDt" clearable placeholder="请输入过期时间" /></OpFormItemWrap>	
      <OpFormItemWrap label="新消息保存有效期天数" prop="newMsgSaveEffectiveDay" :permission="permission.newMsgSaveEffectiveDay">	<el-input v-model="formData.newMsgSaveEffectiveDay" clearable placeholder="请输入新消息保存有效期天数" /></OpFormItemWrap>	
      <OpFormItemWrap label="用户业务类型" prop="userBizType" :permission="permission.userBizType">	<el-input v-model="formData.userBizType" clearable placeholder="请输入用户业务类型" /></OpFormItemWrap>	
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
