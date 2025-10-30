<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElButton, ElDivider, ElEmpty, ElIcon, ElScrollbar, ElTabPane, ElTabs, ElTag } from 'element-plus'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist'
import { Select } from '@element-plus/icons-vue'
import { OpDialog } from '../../components/op-dialog/index.ts'
import type { ClassifyChecked, Collection, DepartmentChecked, MarketChecked, PositionChecked, ShopChecked, SkillChecked, UCAllSelectorDialogProps, UserData, tabsType } from './types.ts'
import AccountList from './components/AccountList.vue'
import DepartmentTree from './components/DepartmentTree.vue'
import PositionCheckbox from './components/PositionCheckbox.vue'
import BrandCategoryCheckbox from './components/BrandCategoryCheckbox.vue'
import MarketLineTree from './components/MarketLineTree.vue'
import MarketList from './components/MarketList.vue'
import ShopList from './components/ShopList.vue'

defineOptions({
  name: 'UCAllSelectorDialog',
})

const props = defineProps<PromiseComponentProps<Collection, [UCAllSelectorDialogProps]>>()

const combineProps = computed(() => {
  // TODO: 要兼容需要选择领导数据的情况
  return {
    tabsConfig: ['oppein_person', 'oppein_department', 'agent_market', 'agent_classify', 'agent_position', 'agent_skill', 'agent_person', 'agent_shop'],
    excludeUserNoList: ['op.00001', 'op.00016'],
    shopIsPhysicalShop: 1,
    ...props.args[0],
  }
})

const visible = ref(true)
function handleClose() {
  props.reject(null)
}

// tabs切换
const activeGroupName = ref<'group' | 'agent' | 'selected'>('group')
const groupActiveName = ref<tabsType>()
const agentActiveName = ref<tabsType>()
function showMainTab(name: 'group' | 'agent') {
  if (name === 'agent') {
    return combineProps.value.tabsConfig?.filter(item => item.includes('agent')).length > 0
  }
  if (name === 'group') {
    return combineProps.value.tabsConfig?.filter(item => item.includes('oppein')).length > 0
  }
  return false
}

function showSubTab(name: tabsType) {
  return combineProps.value.tabsConfig?.includes(name)
}

function groupChange(name?: 'agent' | 'group' | 'selected') {
  if (name) {
    activeGroupName.value = name
  }
  else {
    const firstGroupTab = combineProps.value.tabsConfig?.find(item => item.includes('oppein'))
    const firstAgentTab = combineProps.value.tabsConfig?.find(item => item.includes('agent'))
    if (firstGroupTab && !groupActiveName.value) {
      activeGroupName.value = 'group'
      groupActiveName.value = firstGroupTab as tabsType
    }
    else if (firstAgentTab && !agentActiveName.value) {
      activeGroupName.value = 'agent'
      agentActiveName.value = firstAgentTab as tabsType
    }
  }
}

function directToTab(name: tabsType) {
  if (name.includes('oppein')) {
    groupActiveName.value = name
    activeGroupName.value = 'group'
  }
  else if (name.includes('agent')) {
    agentActiveName.value = name
    activeGroupName.value = 'agent'
  }
}

/** ******************************** 数据相关逻辑 */
// 集团人员选择
const accountListRef = ref<InstanceType<typeof AccountList>>()
const groupPersonList = ref<UserData[]>([])
// 集团人员部门选择
const groupDepartmentList = ref<DepartmentChecked[]>([])
// 经销商人员选择
const agentAccountListRef = ref<InstanceType<typeof AccountList>>()
const agentPersonList = ref<UserData[]>([])
// 经销商岗位选择
const positionBoxRef = ref<InstanceType<typeof PositionCheckbox>>()
const agentPositionList = ref<PositionChecked[]>([])
// 经销商专业技能选择
const agentSkillList = ref<SkillChecked[]>([])
// 经销商线别选择
const agentMarketLineList = ref<ClassifyChecked[]>([])
// 经销商商场选择
const marketListRef = ref<InstanceType<typeof MarketList>>()
const agentMarketList = ref<MarketChecked[]>([])
// 经销商门店选择
const shopListRef = ref<InstanceType<typeof ShopList>>()
const agentShopList = ref<ShopChecked[]>([])

function noSelectedData() {
  return groupPersonList.value.length === 0
    && groupDepartmentList.value.length === 0
    && agentPersonList.value.length === 0
    && agentPositionList.value.length === 0
    && agentSkillList.value.length === 0
    && agentMarketLineList.value.length === 0
    && agentMarketList.value.length === 0
    && agentShopList.value.length === 0
}

// 提交
function onSubmit() {
  const payload: Collection = {
    department: groupDepartmentList.value,
    position: agentPositionList.value,
    users: [],
    markets: agentMarketList.value,
    skills: agentSkillList.value,
    classify: agentMarketLineList.value,
    shops: agentShopList.value,
    // channel: '',
  }

  // 处理提交数据
  payload.department?.forEach((item) => {
    item.orgNo = 'OPPEIN.COM'
  })

  payload.users = [...groupPersonList.value, ...agentPersonList.value].map((item) => {
    return {
      id: item.id,
      name: item.name,
      userId: item.mainUserId,
      userName: item.name,
      account: item.account,
      orgNo: item.orgNo,
      orgId: item.orgId,
      departmentNo: item.departmentNo,
      positionType: item.positionType,
    }
  })
  props.resolve(payload)
}

function removeSelected(type: tabsType, item: any) {
  if (type === 'oppein_person') {
    if (accountListRef.value) {
      accountListRef.value.onRemove(item)
    }
    else {
      groupPersonList.value = groupPersonList.value.filter(c => c.id !== item.id)
    }
  }
  else if (type === 'oppein_department') {
    groupDepartmentList.value = groupDepartmentList.value.filter(c => c.deptId !== item.deptId)
  }
  else if (type === 'agent_person') {
    if (agentAccountListRef.value) {
      agentAccountListRef.value.onRemove(item)
    }
    else {
      agentPersonList.value = agentPersonList.value.filter(c => c.id !== item.id)
    }
  }
  else if (type === 'agent_position') {
    if (positionBoxRef.value) {
      positionBoxRef.value.onRemove(item)
    }
    else {
      agentPositionList.value = agentPositionList.value.filter(c => c.positionValue !== item.positionValue)
    }
  }
  else if (type === 'agent_skill') {
    agentSkillList.value = agentSkillList.value.filter(c => c.brandCategoryCode !== item.brandCategoryCode)
  }
  else if (type === 'agent_market') {
    if (marketListRef.value) {
      marketListRef.value.onRemove(item)
    }
    else {
      agentMarketList.value = agentMarketList.value.filter(c => c.orgId !== item.orgId)
    }
  }
  else if (type === 'agent_classify') {
    agentMarketLineList.value = agentMarketLineList.value.filter(c => c.classifyId !== item.classifyId)
  }
  else if (type === 'agent_shop') {
    if (shopListRef.value) {
      shopListRef.value.onRemove(item)
    }
    else {
      agentShopList.value = agentShopList.value.filter(c => c.shopId !== item.shopId)
    }
  }
}

function initSelectedData() {
  const data = props.args[0].currentSelected
  data?.users?.forEach((item) => {
    if (item.orgNo === 'OPPEIN.COM') {
      groupPersonList.value.push(item as any)
    }
    else {
      agentPersonList.value.push(item as any)
    }
  })
  groupDepartmentList.value = data?.department || []
  agentPositionList.value = data?.position || []
  agentSkillList.value = data?.skills || []
  agentMarketLineList.value = data?.classify || []
  agentMarketList.value = data?.markets || []
  agentShopList.value = data?.shops || []
}
/** ************************************ 数据相关逻辑 */

onMounted(() => {
  groupChange()
  initSelectedData()
})
</script>

<template>
  <OpDialog v-model="visible" :title="args[0].title || '选择范围'" :close-on-click-modal="false" @closed="handleClose">
    <template #default="{ dialogSize }">
      <ElTabs v-model="activeGroupName" :style="{ height: `${dialogSize.contentHeight}px` }" tab-position="left" @tab-change="(name: any) => groupChange(name)">
        <ElTabPane v-if="showMainTab('group')" label="集团" name="group" lazy>
          <ElTabs v-model="groupActiveName" type="card">
            <ElTabPane v-if="showSubTab('oppein_person')" label="人员" name="oppein_person" lazy>
              <AccountList ref="accountListRef" v-model="groupPersonList" is-multi-select type="group" :exclude-user-no-list="combineProps.excludeUserNoList" :table-height="`${dialogSize.contentHeight - 150}px`" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('oppein_department')" label="部门" name="oppein_department" lazy>
              <DepartmentTree v-model="groupDepartmentList" :height="dialogSize.contentHeight - 100" />
            </ElTabPane>
          </ElTabs>
        </ElTabPane>
        <ElTabPane v-if="showMainTab('agent')" label="经销商" name="agent" lazy>
          <ElTabs v-model="agentActiveName" type="card">
            <ElTabPane v-if="showSubTab('agent_market')" label="商场" name="agent_market" lazy>
              <MarketList ref="marketListRef" v-model="agentMarketList" :height="dialogSize.contentHeight - 180" :classify="props.args[0].classify" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('agent_person')" label="人员" name="agent_person" lazy>
              <AccountList ref="agentAccountListRef" v-model="agentPersonList" is-multi-select type="agent" :table-height="`${dialogSize.contentHeight - 150}px`" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('agent_position')" label="岗位" name="agent_position" lazy>
              <PositionCheckbox ref="positionBoxRef" v-model="agentPositionList" :classify="props.args[0].classify" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('agent_skill')" label="专业技能" name="agent_skill" lazy>
              <BrandCategoryCheckbox v-model="agentSkillList" :height="dialogSize.contentHeight - 120" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('agent_classify')" label="线别" name="agent_classify" lazy>
              <MarketLineTree v-model="agentMarketLineList" :height="dialogSize.contentHeight - 120" :classify="props.args[0].classify" />
            </ElTabPane>
            <ElTabPane v-if="showSubTab('agent_shop')" label="门店" name="agent_shop" lazy>
              <ShopList v-model="agentShopList" :height="dialogSize.contentHeight - 120" :classify="props.args[0].classify" :shop-is-physical-shop="props.args[0].shopIsPhysicalShop" />
            </ElTabPane>
          </ElTabs>
        </ElTabPane>
        <ElTabPane name="selected" class="pt-3">
          <template #label>
            <div class="flex items-center">
              <ElIcon class="mr-1">
                <Select />
              </ElIcon>
              <span>
                <span>查看已选</span>
              </span>
            </div>
          </template>
          <ElEmpty v-if="noSelectedData()" description="暂无已选数据" />
          <ElScrollbar v-else :height="dialogSize.contentHeight - 20">
            <div v-if="groupPersonList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('oppein_person')">
                集团人员
              </div>
              <div>
                <ElTag v-for="item in groupPersonList" :key="item.id" class="mx-1 mb-1" closable @close="removeSelected('oppein_person', item)">
                  {{ item.name }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="groupDepartmentList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('oppein_department')">
                集团部门
              </div>
              <div>
                <ElTag v-for="item in groupDepartmentList" :key="item.deptId" class="mx-1 mb-1" closable @close="removeSelected('oppein_department', item)">
                  {{ item.deptName }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="agentMarketList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('agent_market')">
                商场
              </div>
              <div>
                <ElTag v-for="item in agentMarketList" :key="item.orgId" class="mx-1 mb-1" closable @close="removeSelected('agent_market', item)">
                  {{ item.orgName }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="agentPersonList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('agent_person')">
                经销商人员
              </div>
              <div>
                <ElTag v-for="item in agentPersonList" :key="item.id" class="mx-1 mb-1" closable @close="removeSelected('agent_person', item)">
                  {{ item.name }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="agentPositionList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('agent_position')">
                经销商岗位
              </div>
              <div>
                <ElTag v-for="item in agentPositionList" :key="item.positionValue" class="mx-1 mb-1" closable @close="removeSelected('agent_position', item)">
                  {{ `${item.positionName}(${item.marketClassifyName})` }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="agentSkillList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('oppein_person')">
                经销商专业技能
              </div>
              <div>
                <ElTag v-for="item in agentSkillList" :key="item.brandCategoryCode" class="mx-1 mb-1" closable @close="removeSelected('agent_skill', item)">
                  {{ item.brandCategoryName }}
                </ElTag>
              </div>
              <ElDivider class="my-3!" />
            </div>
            <div v-if="agentMarketLineList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('agent_classify')">
                事业线
              </div>
              <div>
                <ElTag v-for="item in agentMarketLineList" :key="item.classifyId" class="mx-1 mb-1" closable @close="removeSelected('agent_classify', item)">
                  {{ item.classifyName }}
                </ElTag>
              </div>
            </div>
            <div v-if="agentShopList.length > 0">
              <div class="font-600 mb-2 cursor-pointer" @click="directToTab('agent_shop')">
                门店
              </div>
              <div>
                <ElTag v-for="item in agentShopList" :key="item.shopId" class="mx-1 mb-1" closable @close="removeSelected('agent_shop', item)">
                  {{ `${item.shopName}(${item.shopNo})` }}
                </ElTag>
              </div>
            </div>
          </ElScrollbar>
        </ElTabPane>
      </ElTabs>
    </template>
    <template #footer>
      <div class="flex justify-end z-10">
        <ElButton type="primary" @click="onSubmit">
          确定
        </ElButton>
      </div>
    </template>
  </OpDialog>
</template>
