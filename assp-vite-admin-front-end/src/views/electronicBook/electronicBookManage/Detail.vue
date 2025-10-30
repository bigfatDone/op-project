<script lang="ts" setup>
import { Back, Edit } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useElectronicBookManageForm, useElectronicBookManagePermission } from './composables'

// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 140)
const router = useRouter()

// 表单字段
const { formRef, formData, statusOptions, handleSave } = useElectronicBookManageForm()
const { permission, rules } = useElectronicBookManagePermission(formData)

function handleBack() {
  router.back()
}

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2"></div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button :icon="Edit" type="primary" @click="handleSave">保存</el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar>
      <el-form ref="formRef" class="overflow-x-hidden" label-width="auto" :model="formData" :rules="rules" status-icon>
        <el-row :gutter="20">
          <op-form-item-wrap label="状态" :permission="permission.status" prop="status">
            <el-select v-model="formData.status" clearable placeholder="请选择状态" style="width: 100%">
              <el-option v-for="item of statusOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="电子书名称" :permission="permission.name" prop="name">
            <el-input v-model="formData.name" clearable />
          </op-form-item-wrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
