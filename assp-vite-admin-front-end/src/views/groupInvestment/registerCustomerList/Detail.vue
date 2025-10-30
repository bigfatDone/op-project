<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFormItemWrap, OpRegionSelect } from '@oppein/vue-component-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGroupInvestmentRegisterCustomerForm, useGroupInvestmentRegisterCustomerPermission } from './composables'

defineOptions({
  name: 'GroupInvestmentRegisterCustomerDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()

// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

// 表单字段
const {
  formRef,
  formData,
  channelOptions,
  sourceChannelOptions,
  intendedBrandCategoryOptions,
  handleSave,
  handleBrandCategoryChange,
  handleCreate,
  getDetailData,
} = useGroupInvestmentRegisterCustomerForm()
const { permission, rules } = useGroupInvestmentRegisterCustomerPermission(formData)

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
  router.replace({ name: 'GroupInvestmentRegisterCustomerList' })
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
          <div class="mt-2 font-bold">登记客户信息</div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button v-if="type === 'add'" :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
          <el-button v-else-if="type === 'edit'" :icon="Edit" type="primary" @click="handleSubmit">保存</el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar>
      <el-form
        ref="formRef"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="formData"
        :rules="rules"
        status-icon
      >
        <el-row :gutter="20">
          <op-form-item-wrap label="客户姓名" :lg="12" :md="24" :permission="permission.customerName" prop="customerName" :xl="12">
            <el-input v-model="formData.customerName" clearable placeholder="请输入客户姓名" />
          </op-form-item-wrap>
          <op-form-item-wrap label="客户手机号码" :lg="12" :md="24" :permission="permission.customerMobile" prop="customerMobile" :xl="12">
            <el-input v-model="formData.customerMobile" clearable placeholder="请输入客户手机号码" />
          </op-form-item-wrap>
          <op-form-item-wrap
            label="欲投资城市"
            :lg="12"
            :md="24"
            :permission="permission.intendedProvinceCode"
            prop="intendedProvinceCode"
            :xl="12"
          >
            <op-region-select
              v-model:city-name="formData.intendedCity"
              v-model:city-val="formData.intendedCityCode"
              v-model:district-name="formData.intendedCounty"
              v-model:district-val="formData.intendedCountyCode"
              v-model:province-name="formData.intendedProvince"
              v-model:province-val="formData.intendedProvinceCode"
              :level="3"
            />
          </op-form-item-wrap>
          <op-form-item-wrap
            label="欲投资品牌-品类"
            :lg="12"
            :md="24"
            :permission="permission.intendedBrandCategoryCode"
            prop="intendedBrandCategoryCode"
            :xl="12"
          >
            <el-select
              v-model="formData.intendedBrandCategoryCode"
              clearable
              placeholder="请输入欲投资品牌-品类"
              style="width: 100%"
              @change="handleBrandCategoryChange"
            >
              <el-option v-for="item of intendedBrandCategoryOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="招商渠道" :lg="12" :md="24" :permission="permission.channel" prop="channel" :xl="12">
            <el-select v-model="formData.channel" clearable placeholder="请选择招商渠道" style="width: 100%">
              <el-option v-for="item of channelOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="来源渠道" :lg="12" :md="24" :permission="permission.sourceChannel" prop="sourceChannel" :xl="12">
            <el-select v-model="formData.sourceChannel" clearable placeholder="请选择来源渠道" style="width: 100%">
              <el-option v-for="item of sourceChannelOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="备注说明" :lg="24" :md="24" :permission="permission.remark" prop="remark" :xl="24">
            <el-input v-model="formData.remark" clearable placeholder="请输入备注说明" type="textarea" />
          </op-form-item-wrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
