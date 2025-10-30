<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import type { PushType } from '../../composables'
import { useMsgcenterMessageTemplateForm, useMsgcenterMessageTemplatePermission } from '../../composables'
import { fetchPushTypeData } from '/@/views/msgCenter/msgTemplate/api.ts'
import { Message, Plus, RemoveFilled } from '@element-plus/icons-vue'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, handleSave, handleCreate, setDetailData } = useMsgcenterMessageTemplateForm()
const { permission, rules } = useMsgcenterMessageTemplatePermission(formData)

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  return valid
}
const pushTypeData = ref([])

// 添加渠道推送方式
function addPushType() {
  formData.pushTypeList.push({
    channelType: '',
    pushType: '',
    channel: '',
    params: '',
    description: '',
    channelType_channel_pushType: [],
  })
}

// 移除渠道推送方式
function removePushType(item: PushType, index: number) {
  if (formData.pushTypeList.length === 1) {
    return Message.error('请至少保留一个推送方式')
  }
  formData.pushTypeList.splice(index, 1)
}
// 初始化数据/字典
onMounted(async () => {
  const { status, data } = await fetchPushTypeData({})
  if (status) pushTypeData.value = data
})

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
        <op-form-item-wrap label="系統" :permission="permission.sysPlatform" prop="sysPlatform" :xl="12">
          <el-input v-model="formData.sysPlatform" clearable placeholder="请输入系統" />
        </op-form-item-wrap>
        <op-form-item-wrap label="模块" :permission="permission.sysModule" prop="sysModule" :xl="12">
          <el-input v-model="formData.sysModule" clearable placeholder="请输入模块" />
        </op-form-item-wrap>
        <op-form-item-wrap label="节点" :permission="permission.sysNode" prop="sysNode" :xl="12">
          <el-input v-model="formData.sysNode" clearable placeholder="请输入节点" />
        </op-form-item-wrap>
        <op-form-item-wrap label="推送节点分类" :permission="permission.sysNode" prop="sysNode" :xl="12">
          <el-select v-model="formData.sysNodeCategory" clearable placeholder="请选择节点分类">
            <el-option label="默认" value="DEFAULT" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="标题" :permission="permission.title" prop="title" :xl="12">
          <el-input v-model="formData.title" clearable placeholder="请输入标题" />
        </op-form-item-wrap>
        <op-form-item-wrap label="模版内容" :permission="permission.content" prop="content" :xl="24">
          <el-input v-model="formData.content" clearable placeholder="请输入内容" type="textarea" />
        </op-form-item-wrap>
        <op-form-item-wrap label="模板描述" :permission="permission.description" prop="description" :xl="12">
          <el-input v-model="formData.description" clearable placeholder="请输入描述" />
        </op-form-item-wrap>
        <op-form-item-wrap label="阈值" :permission="permission.threshold" prop="threshold" :xl="12">
          <el-input v-model="formData.threshold" clearable placeholder="请输入阈值" />
        </op-form-item-wrap>
        <op-form-item-wrap label="可发送时段(cron)" :permission="permission.threshold" prop="threshold" :xl="12">
          <div>
            <el-input v-model="formData.timingPeriod" clearable placeholder="请输入阈值" />
            <div class="leading-5 text-sm text-gray-500 mt-1">
              用于控制模板的可发送时间段，留空则是无限制，【* * 8-21 * * ?】表示8:00~21:00
            </div>
          </div>
        </op-form-item-wrap>
      </el-row>
      <el-scrollbar class="px-4" height="320px">
        <h3>
          渠道推送方式
          <el-button class="ml-2" :icon="Plus" size="small" type="primary" @click="addPushType">添加</el-button>
        </h3>
        <el-card v-for="(_, pIndex) in formData.pushTypeList" :key="pIndex" class="mb-2!" shadow="never">
          <el-icon
            class="absolute! top-2 right-2 cursor-pointer hover:text-[var(--el-color-primary)]"
            color="gray"
            size="large"
            @click="removePushType(_, pIndex)"
          >
            <remove-filled />
          </el-icon>
          <el-row class="px-4 box-border">
            <op-form-item-wrap
              label="渠道类型/通道能力/推送类型"
              :lg="24"
              :md="24"
              :permission="permission.channelType_channel_pushType"
              prop="threshold"
              :xl="12"
            >
              <el-cascader
                v-model="formData.pushTypeList[pIndex].channelType_channel_pushType"
                class="w-full"
                clearable
                :options="pushTypeData"
                placeholder="请选择"
              />
            </op-form-item-wrap>
            <op-form-item-wrap label="描述" :lg="24" :md="24" :permission="permission.description" prop="description" :xl="12">
              <el-input v-model="formData.pushTypeList[pIndex].description" clearable placeholder="请输入推送参数" />
            </op-form-item-wrap>
            <op-form-item-wrap class="last-item" label="推送内容" :lg="24" :md="24" permission="b" prop="params" :xl="24">
              <el-input v-model="formData.pushTypeList[pIndex].params" clearable placeholder="请输入推送内容" type="textarea" />
            </op-form-item-wrap>
          </el-row>
        </el-card>
      </el-scrollbar>
    </el-form>
  </el-scrollbar>
</template>
<style lang="scss" scoped>
:deep(.el-card__body) {
  @apply relative py-2;
}
:deep(.last-item .el-form-item:last-child) {
  margin-bottom: 0;
}
</style>
