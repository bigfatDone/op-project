<script lang="ts" setup>
import { Back } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { fetchPhysicalShopView, getShopInfoChangeLogList } from '/@/views/store/storeManage/api.ts'
import StoreForm from '/@/views/store/storeManage/components/StoreForm.vue'
import RectificationRecords from '/@/views/store/storeManage/components/rectification/RectificationRecords.vue'
import SampleMessageRecords from '/@/views/store/storeManage/components/sampleMessage/SampleMessageRecords.vue'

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
// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 105)
const router = useRouter()
const route = useRoute()

const tabActiveName = ref('1')
const detail = ref()
const shopInfoChangeLogList = ref<any[]>([])
provide('detail', detail)
useUcPermissionWithAppCode('UCENTER')

// 表单字段
const isExternal = computed(() => route.path.includes('external'))
const isComponentValue = computed(() => route.query.isComponent == '1' || props.isComponent)
const isFlowShowValue = computed(() => route.query.isFlowShow == '1' || props.isFlowShow)
const isShowLogs = computed(() => route.query.isShowLogs == '1')
const scrollerStyle = computed(() => {
  return {
    height: isExternal.value ? 'calc(100vh - 54px)' : 'calc(100vh - 260px)',
  }
})

const isLoading = ref(false)
async function fetchedData() {
  isLoading.value = true
  const { status, data } = await fetchPhysicalShopView({
    shopId: route.query.shopId,
    orgId: route.query.orgId,
  }).finally(() => {
    isLoading.value = false
  })
  if (status) {
    ;(data as any).manageRightDetailList = (data as any).manageRightDetailList.map((item: any) => {
      return {
        ...item,
        id: `${item.marketManageRightDetailId}`,
      }
    })
    detail.value = data || null
  }
}

function handleTabClick(item: any) {
  router.replace({
    path: route.path,
    query: {
      ...route.query,
      tab: item.paneName,
    },
  })
}

async function _getShopInfoChangeLogList() {
  const option: any = {
    shopId: route.query.shopId,
  }
  if (route.query.type !== 'edit') {
    option.processNo = route.query.processNo
  }
  const { status, data } = await getShopInfoChangeLogList(option)
  if (status) {
    shopInfoChangeLogList.value = (data as any) || []
  }
}

function onViewProcess() {
  if (shopInfoChangeLogList.value.length === 0 || !shopInfoChangeLogList.value[0].processNo) return false
  router.push({
    name: 'StoreFlowTaskDetail',
    query: {
      instId: shopInfoChangeLogList.value[0].processNo,
      // groupNodeId: row.groupNodeId,
      // name: row.name,
    },
    params: {
      type: 'view',
    },
  })
}

onMounted(() => {
  tabActiveName.value = (route.query.tab as string) || '1'
  fetchedData()
  if (isShowLogs.value || route.query.type === 'edit') {
    _getShopInfoChangeLogList()
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }" shadow="never">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2">{{ detail?.name || '门店信息' }}</div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button :icon="Back" @click="$router.back()">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <slot name="flowForm"></slot>
    <template v-if="isFlowShowValue">
      <!--   门店信息调整才有修改记录   -->
      <template v-if="isShowLogs">
        <h4>此次修改内容如下:</h4>
        <el-table border :data="shopInfoChangeLogList">
          <el-table-column label="字段名称" prop="fieldName" />
          <el-table-column label="操作动作" prop="action" />
          <el-table-column label="修改前值" prop="beforeValue" />
          <el-table-column label="修改后值" prop="afterValue" />
        </el-table>
      </template>
      <store-form :is-component="isComponentValue">
        <template #buttons><slot name="buttons" /></template>
      </store-form>
    </template>
    <template v-else>
      <el-tabs v-model="tabActiveName" @tab-click="handleTabClick">
        <el-tab-pane v-loading="isLoading" label="门店信息" name="1">
          <el-scrollbar v-if="tabActiveName === '1'" :style="scrollerStyle">
            <template v-if="$route.query.type === 'edit' && shopInfoChangeLogList.length > 0">
              <h4>
                系统检测到该门店正有发起的调整流程，此次修改内容如下，点击可查看此次流程详情及进度！
                <span style="margin-left: 10px; font-size: 14px; color: #fc9153; cursor: pointer" @click="onViewProcess">
                  查看已发起流程
                </span>
              </h4>
              <el-table border :data="shopInfoChangeLogList">
                <el-table-column label="字段名称" prop="fieldName" />
                <el-table-column label="操作动作" prop="action" />
                <el-table-column label="修改前值" prop="beforeValue" />
                <el-table-column label="修改后值" prop="afterValue" />
              </el-table>
            </template>
            <div v-if="!detail" class="store-detail">数据配置异常，请联系管理员～</div>
            <store-form v-else :is-component="isComponentValue">
              <template #buttons><slot name="buttons" /></template>
            </store-form>
          </el-scrollbar>
        </el-tab-pane>
        <el-tab-pane label="整改记录" name="2">
          <el-scrollbar :style="scrollerStyle">
            <rectification-records :is-component="isComponentValue" />
          </el-scrollbar>
        </el-tab-pane>
        <el-tab-pane label="样品信息" name="3">
          <el-scrollbar :style="scrollerStyle">
            <sample-message-records :is-component="isComponentValue" />
          </el-scrollbar>
        </el-tab-pane>
      </el-tabs>
    </template>
  </el-card>
</template>
