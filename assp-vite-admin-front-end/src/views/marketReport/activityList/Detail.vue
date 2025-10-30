<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFileUpload, OpFormItemWrap, OpUcAllSelector } from '@oppein/vue-component-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMarketReportActivityListForm, useMarketReportActivityListPermission } from './composables'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'MarketReportActivityListDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')
const title = computed(() => {
  if (props.type === 'add') {
    return '新增活动'
  } else if (props.type === 'edit') {
    return '编辑活动'
  } else {
    return '活动详情'
  }
})

const router = useRouter()
const route = useRoute()

// 自适应高度
const formCard: any = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

// 表单字段
const {
  formRef,
  formData,
  allFormData,
  handleSave,
  handleCreate,
  getDetailData,

  selection: flowRelation,
  classifyCodeOptions,
  typeOptions,
  processKeyOptions,
  onClassifyCodeChange,
  onTypeChange,
} = useMarketReportActivityListForm()
const { permission, rules } = useMarketReportActivityListPermission(formData)

function handleBack() {
  router.back()
}

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  // router.replace({ name: 'MarketReportActivityListList' })
}

onMounted(() => {
  if (route.query.id) {
    getDetailData(route.query.id as string)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold">{{ title }}</div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button v-if="type === 'add'" :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
          <el-button v-else-if="type === 'edit'" :icon="Edit" type="primary" @click="handleSubmit">保存</el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-form
        ref="formRef"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="allFormData"
        :rules="rules as any"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-row :gutter="20">
          <op-form-item-wrap label="活动名称" :permission="permission.activityName" prop="activityName" span=">sm:24">
            <el-input v-model="formData.activityName" clearable placeholder="请输入活动名称" />
          </op-form-item-wrap>
        </el-row>
        <el-row :gutter="20">
          <op-form-item-wrap label="所属事业部" :permission="permission.classifyCode" prop="classifyCode" span="24 >md:8">
            <el-select
              v-model="flowRelation.classify_code"
              clearable
              placeholder="请选择所属事业部"
              style="width: 100%"
              @change="onClassifyCodeChange"
            >
              <el-option v-for="item of classifyCodeOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="填报类型" :permission="permission.type" prop="type" span="24 >md:8" tips="请先选择所属事业线">
            <el-select v-model="flowRelation.type" clearable placeholder="请选择填报类型" style="width: 100%" @change="onTypeChange">
              <el-option v-for="item of typeOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="所属流程" :permission="permission.processKey" prop="processKey" span="24 >md:8" tips="请先选择填报类型">
            <el-select v-model="flowRelation.process_key" clearable placeholder="请选择所属流程" style="width: 100%">
              <el-option v-for="item of processKeyOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
        </el-row>
        <el-row :gutter="20">
          <op-form-item-wrap label="填报时间范围" :permission="permission.period" prop="period" span="24 >md:12">
            <el-date-picker
              v-model="formData.period"
              ange-separator="至"
              clearable
              end-placeholder="结束日期"
              start-placeholder="开始日期"
              style="width: 94%"
              type="daterange"
            />
          </op-form-item-wrap>
          <op-form-item-wrap label="接收范围" :permission="permission.receiver" prop="receiver" span=">sm:24">
            <op-uc-all-selector v-model="formData.receiver" :tabs-config="['agent_classify', 'agent_position', 'agent_market']" />
          </op-form-item-wrap>
          <op-form-item-wrap label="填报要求描述" :permission="permission.content" prop="content" span=">sm:24">
            <el-input v-model="formData.content" clearable placeholder="请输入填报要求描述" :rows="4" type="textarea" />
          </op-form-item-wrap>
          <op-form-item-wrap label="附件合集" :permission="permission.attachments" prop="attachments" span=">sm:24">
            <op-file-upload v-model="formData.attachments" business-type="subsidy/activity" />
          </op-form-item-wrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
