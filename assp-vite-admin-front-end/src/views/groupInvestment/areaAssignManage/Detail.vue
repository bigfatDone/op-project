<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFormItemWrap, OpRegionSelect, OpUserSelector } from '@oppein/vue-component-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAreaAssignManageForm, useAreaAssignManagePermission } from './composables'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'AreaAssignManageDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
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
  yearOptions,
  belongMarketClassifyOptions,
  channelOptions,
  typeOptions,
  brandCategoryCodeOptions,
  statusOptions,
  handleSave,
  handleCreate,
  getDetailData,
  setDetailData,
  netStafUsers,
  offlineStaffUsers,
  changeBrandCategory,
} = useAreaAssignManageForm()
const { permission, rules } = useAreaAssignManagePermission(formData)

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
  router.replace({ name: 'AreaAssignManageList' })
}

onMounted(() => {
  if (route.query.id) {
    getDetailData(route.query.id as string)
  } else {
    setDetailData({} as any)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold"></div>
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
        :model="formData"
        :rules="rules as any"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-row :gutter="20">
          <op-form-item-wrap label="招商年份" :lg="12" :permission="permission.year" prop="year" :text="formData.year" :xl="12">
            <el-select v-model="formData.year" clearable placeholder="请选择招商年份" style="width: 100%">
              <el-option v-for="item of yearOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="所属事业部" :lg="12" :permission="permission.belongMarketClassify" prop="belongMarketClassify" :xl="12">
            <el-select v-model="formData.belongMarketClassify" clearable placeholder="请选择所属事业部" style="width: 100%">
              <el-option v-for="item of belongMarketClassifyOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="招商区域名称" :lg="12" :permission="permission.name" prop="name" :text="formData.name" :xl="12" />
          <op-form-item-wrap label="招商渠道" :lg="12" :permission="permission.channel" prop="channel" :xl="12">
            <el-select v-model="formData.channel" clearable placeholder="请选择招商渠道" style="width: 100%">
              <el-option v-for="item of channelOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="招商类型" :lg="12" :permission="permission.type" prop="type" :xl="12">
            <el-select v-model="formData.type" clearable placeholder="请选择招商类型" style="width: 100%">
              <el-option v-for="item of typeOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="品牌-品类" :lg="12" :permission="permission.brandCategoryCode" prop="brandCategoryCode" :xl="12">
            <el-select
              v-model="formData.brandCategoryCode"
              clearable
              filterable
              multiple
              placeholder="请选择品牌-品类"
              style="width: 100%"
              @change="changeBrandCategory"
            >
              <el-option v-for="item of brandCategoryCodeOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="所属城市" :lg="12" :permission="permission.provinceCode" prop="provinceCode" :xl="12">
            <op-region-select
              v-model:city-name="formData.city"
              v-model:city-val="formData.cityCode"
              v-model:district-name="formData.county"
              v-model:district-val="formData.countyCode"
              v-model:province-name="formData.province"
              v-model:province-val="formData.provinceCode"
              :level="3"
            />
          </op-form-item-wrap>
          <op-form-item-wrap label="市场级别" :lg="12" :permission="permission.marketLevelName" prop="marketLevelName" :xl="12">
            <el-input v-model="formData.marketLevelName" clearable placeholder="请输入市场级别" />
          </op-form-item-wrap>
          <op-form-item-wrap label="所属线别" :lg="12" :permission="permission.belongLineName" prop="belongLineName" :xl="12">
            <el-input v-model="formData.belongLineName" clearable placeholder="请输入所属线别" />
          </op-form-item-wrap>
          <op-form-item-wrap
            label="所属经销部"
            :lg="12"
            :permission="permission.belongClassifySalesName"
            prop="belongClassifySalesName"
            :xl="12"
          >
            <el-input v-model="formData.belongClassifySalesName" clearable placeholder="请输入所属经销部" />
          </op-form-item-wrap>
          <op-form-item-wrap label="招商座机" :lg="12" :permission="permission.telephone" prop="telephone" :xl="12">
            <el-input v-model="formData.telephone" clearable placeholder="请输入招商座机" />
          </op-form-item-wrap>
          <op-form-item-wrap label="网络招商专员姓名" :lg="12" :permission="permission.netStaffName" prop="netStaffName" :xl="12">
            <op-user-selector v-model="netStafUsers" />
          </op-form-item-wrap>
          <op-form-item-wrap label="网络招商专员工号" :lg="12" permission="r" prop="netStaffNo" :xl="12">
            <el-input v-model="formData.netStaffNo" clearable placeholder="请输入网络招商专员工号" />
          </op-form-item-wrap>
          <op-form-item-wrap label="线下招商专员姓名" :lg="12" :permission="permission.offlineStaffName" prop="offlineStaffName" :xl="12">
            <op-user-selector v-model="offlineStaffUsers" />
          </op-form-item-wrap>
          <op-form-item-wrap label="线下招商专员工号" :lg="12" permission="r" prop="offlineStaffNo" :xl="12">
            <el-input v-model="formData.offlineStaffNo" clearable placeholder="请输入线下招商专员工号" />
          </op-form-item-wrap>
          <op-form-item-wrap label="当前招商情况" :lg="12" :permission="permission.status" prop="status" :xl="12">
            <el-select v-model="formData.status" clearable placeholder="请选择当前招商情况" style="width: 100%">
              <el-option v-for="item of statusOptions" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="招商开始日期" :lg="12" :permission="permission.startDt" prop="startDt" :xl="12">
            <el-date-picker
              v-model="formData.startDt"
              clearable
              format="YYYY-MM-DD"
              placeholder="选择日期"
              style="width: 100%"
              type="date"
            />
          </op-form-item-wrap>
          <op-form-item-wrap label="招商结束日期" :lg="12" :permission="permission.endDt" prop="endDt" :xl="12">
            <el-date-picker v-model="formData.endDt" clearable placeholder="选择日期" style="width: 100%" type="date" />
          </op-form-item-wrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
