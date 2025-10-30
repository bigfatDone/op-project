<script setup lang="ts">
import { STORE_FORM_SUBMIT, StoreFormFields, validates } from '/@/views/store/storeManage/composables/constant.ts'
import OpRange from './OpRange.vue'
import StoreFormItem from './StoreFormItem.vue'
import { getBaseFormConfigDetail, physicalShopUpdate } from '/@/views/store/storeManage/api.ts'
import { useStoreManageForm } from '/@/views/store/storeManage/composables'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import OpBrandCategorySelector from '/@/views/store/storeManage/components/OpBrandCategorySelector.vue'
import OpRegionCascade from '/@/views/store/storeManage/components/OpRegionCascade.vue'
import { OpFileUpload } from '@oppein/vue-component-plus'

const route = useRoute()
const router = useRouter()
const props = defineProps({
  isComponent: {
    type: Boolean,
    default: false,
  },
  isFlowShow: {
    type: Boolean,
    default: false,
  },
})
const { getOptions } = useStoreManageForm()
const { validateTel, validateNumber, validateArea } = validates
const detail: any = inject('detail')
const detailValue = computed(() => detail.value || StoreFormFields)
const instId = ref<string | null>(null)

const isExternal = computed(() => route.path.includes('external'))
const isView = computed(() => route.query.type === 'view')
const showManageRight = computed(() => route.query.showManageRight == '1')
const isFlowShowValue = computed(() => route.query.isFlowShow == '1')
const isComponent = computed(() => route.query.isComponent == '1' || props.isComponent)
const hiddenAction = computed(() => route.query.hiddenAction == '1')
const activeNames = ref(['1', '2', '3', '4', '5'])

const FIELD_DATA = ref<any>([])
provide('FIELD_DATA', FIELD_DATA)
const showWarningTip = ref(false)

async function fetchFieldData() {
  const { status, data } = await getBaseFormConfigDetail({ belongMarketClassify: route.query.marketClassify, formType: 'shop_info' })
  if (status) {
    FIELD_DATA.value = JSON.parse(data.formConfigJson)
    setTimeout(() => {
      formRef.value.clearValidate()
    }, 800)
  }
}

onMounted(() => {
  fetchFieldData()
})

function handleShowDetail() {
  showWarningTip.value = false
  router.push({
    name: 'StoreFlowTaskDetail',
    query: {
      instId: instId.value,
      isShowLogs: 0,
    },
  })
}

// function toChangeMarket() {}

const formRef = ref<any>()
function handleSubmit(restartProcess = false) {
  formRef.value.validate(async (valid: boolean, invalidFields: any) => {
    if (valid) {
      const _loading = ElLoading.service({
        text: '正在提交调整流程...',
      })
      const _form = JSON.parse(JSON.stringify(detailValue.value))
      // 添加地图类型
      _form.location = {
        ..._form.location,
        mapType: '高德',
        departmentId: route.query.shopId,
      }
      _form.manageRightDetailList = _form.manageRightDetailList.map((i: any) => ({
        id: i.marketManageRightId,
        marketManageRightDetailId: i.id,
        remarks: i.remarks,
      }))
      if (instId.value) {
        _form.restartProcess = restartProcess
      }
      const { status, message, code, data } = await physicalShopUpdate(_form).finally(() => _loading.close())
      if (!status) {
        if (['202002', '202004', '202006'].includes(code)) {
          return ElMessageBox.confirm(message || '该门店已关闭或有已发起门店关店流程,无法再发起调整!', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
          })
        } else if (code === '202003') {
          showWarningTip.value = true
          instId.value = data
          return
        }
        return ElMessage.error(message)
      }
      ElMessage.success('提交成功')
      instId.value = null
      return router.back()
    } else {
      ElMessage.error(
        `请输入/选择如下字段：${Object.values(invalidFields)
          .flat()
          .map((item: any) => item.message)
          .join('、')
          .replaceAll('请输入', '')
          .replaceAll('请选择', '')}`
      )
      return false
    }
  })
}
</script>

<template>
  <el-form
    v-if="detailValue"
    id="formRef"
    ref="formRef"
    label-width="180px"
    :model="detailValue"
    :style="{ marginBottom: isExternal ? 0 : '80px' }"
  >
    <el-collapse v-model="activeNames">
      <template v-if="!isExternal">
        <el-collapse-item v-if="showManageRight" name="1" title="经营范围">
          <op-range ref="rangeRef" v-model="detailValue.manageRightDetailList" :readonly="isView || isComponent" />
        </el-collapse-item>
      </template>
      <el-collapse-item name="2" title="所属商场信息">
        <el-row>
          <store-form-item label="商场组织编码" :market-classify="detailValue.marketClassify" prop="orgNo" size="small">
            {{ detailValue.orgNo }}
            <!--            <el-button v-if="!isFlowShowValue && !isExternal" size="small" style="margin-left: 10px" type="text" @click="toChangeMarket">-->
            <!--              点击查看商场信息-->
            <!--            </el-button>-->
          </store-form-item>
          <store-form-item label="商场名称" prop="orgName">
            {{ detailValue.orgName }}
          </store-form-item>
          <store-form-item label="品牌类型" prop="brandType">
            {{ detailValue.brandType }}
          </store-form-item>
          <store-form-item label="所属营销线" prop="belongClassifyName">
            {{ detailValue.belongClassifyName }}
          </store-form-item>
          <store-form-item label="所属经销部" prop="belongSalesDepartmentName">
            {{ detailValue.belongSalesDepartmentName || '暂无' }}
          </store-form-item>
          <store-form-item label="所属部门" prop="belongDepartmentName">
            {{ detailValue.belongDepartmentName }}
          </store-form-item>
          <store-form-item label="所属部门" prop="belongClassifyName">
            {{ detailValue.belongClassifyName }}
          </store-form-item>
          <store-form-item label="市场级别" prop="marketRank">
            {{ detailValue.marketRank }}
          </store-form-item>
          <store-form-item label="客户类别" prop="k3CustomerChannel">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.k3CustomerChannel" :disabled="disabled || isView" placeholder="请选择客户类别" size="small">
                <el-option
                  v-for="item in getOptions('K3_CUSTOMER_CHANNEL').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="合作商类型"
            prop="agentType"
            :rules="[{ required: true, message: '请选择合作商类型', trigger: 'change' }]"
          >
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.agentType" :disabled="disabled || isView" placeholder="请选择合作商类型" size="small">
                <el-option
                  v-for="item in getOptions('SHOP_AGENT_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="装企名称"
            prop="intallCompanyName"
            :rules="[{ max: 100, message: '长度不能超出 100 个字符', trigger: 'blur' }]"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.intallCompanyName" :disabled="disabled || isView" placeholder="请输入内容" />
            </template>
          </store-form-item>
          <store-form-item
            v-if="detailValue && detailValue.channelNameList && detailValue.channelNameList.includes('整装')"
            label="客户性质"
            prop="customerNature"
            :rules="[{ required: true, message: '请选择客户性质', trigger: 'change' }]"
          >
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.customerNature" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('CUSTOMER_NATURE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="体系内外标识"
            prop="systemIdentity"
            :rules="[{ required: true, message: '请选择体系内外标识', trigger: 'change' }]"
          >
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.systemIdentity" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('SYSTEM_IDENTITY').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="合作商类型说明"
            prop="agentTypeDescription"
            :rules="[{ min: 0, max: 500, message: '长度不能超出 500 个字符', trigger: 'blur' }]"
            style="width: 75%"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.agentTypeDescription" :disabled="disabled || isView" type="textarea" />
            </template>
          </store-form-item>
        </el-row>
      </el-collapse-item>
      <el-collapse-item name="3" title="门店基础信息">
        <el-row>
          <store-form-item label="店面编码" prop="no">
            {{ detailValue.no }}
          </store-form-item>
          <store-form-item label="店面状态" prop="closed">
            <template #default="{ disabled }">
              <el-select v-model="detailValue.closed" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option label="正常" :value="0" />
                <el-option label="关闭" :value="1" />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="店面名称"
            prop="name"
            :rules="[
              { required: true, message: '请输入店面名称', trigger: 'change' },
              { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' },
            ]"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.name" :disabled="disabled || isView" placeholder="请输入" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="店面电话" prop="tel" :rules="[{ required: true, message: '请输入店面电话' }, validateTel]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.tel" :disabled="disabled || isView" placeholder="请输入" size="small" />
            </template>
          </store-form-item>
          <store-form-item
            label="店面自编号"
            prop="code"
            :rules="[{ min: 0, max: 50, message: '长度不能超出 50 个字符', trigger: 'blur' }]"
            style="margin-right: 70%"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.code" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="地址所在行政区划" prop="region" style="width: 75%">
            <template #default="{ disabled }">
              <op-region-cascade v-model="detailValue.region" :disabled="disabled || isView" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="详细地址" prop="address" style="margin-right: 50%">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.address" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="定位信息" prop="location" style="width: 75%">
            <template #default="{ disabled }">
              <op-location v-model="detailValue.location" :disabled="disabled || isView" />
            </template>
          </store-form-item>
          <store-form-item label="展示品牌品类" prop="displayCategory">
            <template #default="{ disabled }">
              <op-brand-category-selector
                v-model:brand="detailValue.displayBrand"
                v-model:category="detailValue.displayCategory"
                clearable
                :disabled="disabled || isView"
              />
            </template>
          </store-form-item>
          <store-form-item
            label="店面归属"
            prop="managementModelType"
            :rules="[{ required: true, message: '请选择店面归属', trigger: 'change' }]"
          >
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.managementModelType" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <el-option
                  v-for="item in getOptions('SHOP_MANAGEMENT_MODEL_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="开业日期" prop="dateOfOpening">
            <template #default="{ disabled }">
              <el-date-picker
                v-model="detailValue.dateOfOpening"
                :disabled="disabled || isView"
                placeholder="请选择日期"
                size="small"
                type="date"
              />
            </template>
          </store-form-item>
          <store-form-item label="店面首次建店下样日期" prop="initialSampleOrderDt">
            <template #default="{ disabled }">
              <el-date-picker
                v-model="detailValue.initialSampleOrderDt"
                :disabled="disabled || isView"
                placeholder="请选择日期"
                size="small"
                type="date"
              />
            </template>
          </store-form-item>
          <store-form-item label="店面负责人姓名" prop="shopManagerName" :rules="[{ required: true, message: '请输入店面负责人姓名' }]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopManagerName" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item
            label="店面负责人电话"
            prop="shopManagerTel"
            :rules="[{ required: true, message: '请输入店面负责人电话', trigger: 'change' }, validateTel]"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopManagerTel" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="店面对接人姓名" prop="shopContactsName">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopContactsName" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="店面对接人电话" prop="shopContactsTel" :rules="[validateTel]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopContactsTel" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item
            label="店面售后负责人姓名"
            prop="shopAfterSalesName"
            :rules="[{ required: true, message: '请输入店面售后负责人姓名', trigger: 'change' }]"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopAfterSalesName" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item
            label="店面售后负责人电话"
            prop="shopAfterSalesTel"
            :rules="[{ required: true, message: '请输入店面售后负责人电话', trigger: 'change' }, validateTel]"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopAfterSalesTel" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="店面类型" prop="type" :rules="[{ required: true, message: '请选择店面类型', trigger: 'change' }]">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.type" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('PHYSICAL_SHOP_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item
            label="店面类型说明"
            prop="shopTypeDescription"
            :rules="[{ min: 0, max: 500, message: '长度不能超出 500 个字符', trigger: 'blur' }]"
            style="width: 75%"
          >
            <template #default="{ disabled }">
              <el-input v-model="detailValue.shopTypeDescription" :disabled="disabled || isView" type="textarea" />
            </template>
          </store-form-item>
          <store-form-item label="卖场内店面位置" prop="shopLocation">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.shopLocation" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('SHOP_LOCATION').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="店面属性" prop="shopAttribute">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.shopAttribute" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('SHOP_ATTRIBUTE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="入场卖场/建材城名称" prop="buildingCityName">
            <template #default="{ disabled }">
              <el-select v-model="detailValue.buildingCityName" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in ['红星美凯龙', '居然之冢', '吉盛伟邦', '欧亚达', '月星家居', '其他']"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="合作类型" prop="cooperationType">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.cooperationType" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('COOPERATION_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="是否金管家门店" prop="isGoldHousekeepShop">
            <template #default="{ disabled }">
              <el-radio-group v-model="detailValue.isGoldHousekeepShop" :disabled="disabled || isView" size="small">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </template>
          </store-form-item>
          <store-form-item label="品牌品类" prop="brandCategoryList">
            {{ detailValue.brandCategoryList }}
          </store-form-item>
          <store-form-item label="招商渠道" prop="channelNameList">
            {{ detailValue.channelNameList }}
          </store-form-item>
          <store-form-item label="店面照片" prop="attachmentList" style="width: 80%; margin-bottom: 10px">
            <template #default="{ disabled }">
              <op-file-upload
                v-model:uploadListStr="detailValue.attachmentList"
                accept="*"
                business-type="apply"
                :disabled="disabled || isView"
                :max-length="10"
              >
                <i class="el-icon-plus" />
              </op-file-upload>
            </template>
          </store-form-item>
          <store-form-item
            label="备注"
            prop="remarks"
            :rules="[{ min: 0, max: 500, message: '长度不能超出 500 个字符', trigger: 'blur' }]"
            style="width: 80%"
          >
            <template #default="{ disabled }">
              <el-input
                v-model="detailValue.remarks"
                :disabled="disabled || isView"
                placeholder="请输入内容"
                size="small"
                type="textarea"
              />
            </template>
          </store-form-item>
        </el-row>
      </el-collapse-item>
      <el-collapse-item name="4" title="展区/整改信息">
        <el-row>
          <store-form-item label="楼层总数" prop="floorNum" :rules="[{ required: true, message: '请选择楼层总数', trigger: 'change' }]">
            <template #default="{ disabled }">
              <el-select v-model="detailValue.floorNum" :disabled="disabled || isView" placeholder="请选择" size="small">
                <el-option v-for="item in [1, 2, 3, 4, 5]" :key="item" :label="item" :value="item" />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="一楼总面积" prop="groundFloorArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.groundFloorArea" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="二楼总面积" prop="secondFloorArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.secondFloorArea" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="三楼及以上总面积" prop="thirdFloorArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.thirdFloorArea" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="橱柜面积" prop="cupboardArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.cupboardArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="衣柜面积" prop="wardrobeArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.wardrobeArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="装甲门面积" prop="armoredDoorArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.armoredDoorArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="木门面积" prop="woodenDoorArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.woodenDoorArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="木门数量" prop="woodenDoorNum" :rules="[validateNumber]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.woodenDoorNum" :disabled="disabled || isView" placeholder="请输入内容" size="small" />
            </template>
          </store-form-item>
          <store-form-item label="金属门窗面积" prop="metalDoorsWindowsArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.metalDoorsWindowsArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="氟碳板阳台面积" prop="futanbanBalconyArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.futanbanBalconyArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="卫浴总面积" prop="bathroomArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.bathroomArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="电器百货产品类别" prop="cupboardProductType">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.cupboardProductType" :disabled="disabled || isView" size="small">
                <el-option
                  v-for="item in getOptions('ELECTRICAL_PRODUCT_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="电器百货专区米数" prop="cupboardUseMeter" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.cupboardUseMeter" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>米</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="电器百货专区面积" prop="cupboardUseArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.cupboardUseArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="家配/软装专区面积" prop="wallDectUseArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.wallDectUseArea" :disabled="disabled || isView" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="优材专区面积" prop="materialUseArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.materialUseArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="定制区面积" prop="customizedArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.customizedArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="非定制区面积" prop="noCustomizedArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.noCustomizedArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="门头面积" prop="doorHeadArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.doorHeadArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="入户门专区面积" prop="enterDoorsUseArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.enterDoorsUseArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="工法样板间面积" prop="sampleRoomArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.sampleRoomArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="辅助功能区面积" prop="auxiliaryFunctionArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.auxiliaryFunctionArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="设计/洽谈区面积" prop="designArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.designArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="文化区面积" prop="cultureArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.cultureArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="会销/前台区面积" prop="receptionArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.receptionArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="公共面积" prop="publicArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.publicArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="联通楼梯面积" prop="stairArea" :rules="[validateArea]">
            <template #default="{ disabled }">
              <el-input v-model="detailValue.stairArea" :disabled="isView || disabled" placeholder="请输入内容" size="small">
                <template #append>m²</template>
              </el-input>
            </template>
          </store-form-item>
          <store-form-item label="全新装修到期时间" prop="dueRectificationDt">
            <template #default="{ disabled }">
              <el-date-picker
                v-model="detailValue.dueRectificationDt"
                :disabled="isView || disabled"
                placeholder="请选择日期"
                size="small"
                type="date"
              />
            </template>
          </store-form-item>
          <store-form-item label="最近一次整改类型" prop="lastDecorateType">
            <template #default="{ disabled, option }">
              <el-select v-model="detailValue.lastDecorateType" :disabled="isView || disabled" placeholder="请选择" size="small">
                <el-option
                  v-for="item in getOptions('DECORATE_TYPE').filter((o: any) => option.includes(o.value))"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </store-form-item>
          <store-form-item label="最近一次全新装修时间" prop="lastDecorateDt">
            <template #default="{ disabled }">
              <el-date-picker
                v-model="detailValue.lastDecorateDt"
                :disabled="isView || disabled"
                placeholder="请选择日期"
                size="small"
                type="date"
              />
            </template>
          </store-form-item>
        </el-row>
      </el-collapse-item>
    </el-collapse>
    <div
      v-if="!hiddenAction"
      style="
        height: 60px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
        position: fixed;
        left: 0;
        background: #fff;
        z-index: 999;
        box-shadow: 0 -4px 4px rgba(0, 0, 0, 0.1);
      "
      :style="{
        width: `calc(${isExternal ? '0px' : '-293px'} + 100%)`,
        marginLeft: isExternal ? 0 : '280px',
        bottom: isExternal ? 0 : '35px',
        right: '10px',
        borderRadius: '10px',
      }"
    >
      <template v-if="isView">
        <el-button @click="$router.back()">返回</el-button>
      </template>
      <template v-else>
        <el-button @click="$router.back()">取消</el-button>
        <el-button v-permissions:UCENTER="STORE_FORM_SUBMIT" type="primary" @click="handleSubmit(false)">提交</el-button>
      </template>
      <slot name="buttons"></slot>
    </div>
    <!-- 判断该门店是否有在途（状态=驳回、审核中）的门店调整流程-->
    <el-dialog v-model="showWarningTip" class="tip-warning" rounded title="提示" width="580px">
      <div style="color: #666666; font-size: 14px">
        <p>
          系统检测到该门店正有发起的调整流程，可点击查看按钮查看正在发起的流程；
          <span style="color: #fc9153; font-weight: bold; cursor: pointer" @click="handleShowDetail">查看</span>
          <br />
          如再发起调整流程，在途的调整流程将会终止，请确认是否需要重新发起！
        </p>
      </div>
      <template #footer>
        <el-button size="small" @click="showWarningTip = false">取消</el-button>
        <el-button size="small" type="primary" @click="handleSubmit(true)">我已知悉确认发起</el-button>
      </template>
    </el-dialog>
  </el-form>
</template>

<style scoped lang="scss"></style>
