<script setup lang="ts">
import { getAccountEducationExperienceList } from '~/src/api/user'
// import eventBus from '@/views/electronicSignature/components/eventbus'
import type { UserChecked } from '@oppein/vue-component-plus'
import { OpUserSelector } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import eventBus from 'vue3-eventbus'

const props = defineProps<{
  detailData: Record<string, any>
  isOnlyCreatePageOrDraft: boolean
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'countersignUsers', selectUsers: UserChecked[], selectUsers1: UserChecked[], needAudit: boolean, isFlowCountersign: boolean): void
}>()
defineExpose({ showCountersignDialog })

const route = useRoute()
const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}')
const countersignDialog = ref(false)
const selectUsers = ref<UserChecked[]>([])
const selectUsers1 = ref<UserChecked[]>([])
const needAudit = ref<boolean | ''>('')
const isFlowCountersign = ref(false)
const isOnlyCreatePage = computed(() => {
  return props.isOnlyCreatePageOrDraft || route.query.isDraft
})

function showCountersignDialog(isFlow?: boolean) {
  if (isFlow) isFlowCountersign.value = true
  countersignDialog.value = true
}

function containsIds(personType: any[], ids: string[]) {
  return personType.some((obj) => ids.includes(obj.userId))
}

function testPersonType(ids: string[], ids1: string[]) {
  return new Promise<boolean>((resolve, reject) => {
    let personType: any[] = []
    getAccountEducationExperienceList({
      accountIdList: ids.concat(ids1),
    }).then((res) => {
      if (res.status) {
        res.data.forEach((item: any) => {
          if (
            !(
              item.personType &&
              (item.personType.toLowerCase().includes('c') ||
                item.personType.toLowerCase().includes('d') ||
                item.personType.toLowerCase().includes('e'))
            )
          ) {
            personType.push(item)
          }
        })
        if (personType.length === 0) {
          resolve(true)
        } else {
          let nodeList: string[] = []
          const contains = containsIds(personType, ids)
          const contains1 = containsIds(personType, ids1)
          if (contains) nodeList.push('事业部负责人节点')
          if (contains1) nodeList.push('总经室负责人节点')
          ElMessage(`${nodeList.join(',')}只能选择C级或C级以上的用户，请重新选择！`)
          reject(false)
        }
      }
    })
  })
}

async function confirmCountersign() {
  if (selectUsers.value.length === 0) {
    ElMessage('请选择事业部负责人!')
    return
  }
  if (isOnlyCreatePage.value && needAudit.value === '') {
    ElMessage('请选择是否需要总经室审批!')
    return
  }
  if (needAudit.value && selectUsers1.value.length === 0) {
    ElMessage('请选择总经室负责人!')
    return
  }
  if (selectUsers.value.find((x) => x.id === currentUser.userId) || selectUsers1.value.find((x) => x.id === currentUser.userId)) {
    ElMessage('不能选自己，请重新选择！')
    return
  }
  let allUserId = selectUsers.value.map((x) => x.id)
  let allUserId1 = selectUsers1.value.map((x) => x.id)
  await testPersonType(allUserId, allUserId1)
  emit('countersignUsers', selectUsers.value, selectUsers1.value, needAudit.value as boolean, isFlowCountersign.value)
  eventBus.emit('getUsers', {
    selectUsers: selectUsers.value,
    selectUsers1: selectUsers1.value,
  })
}

function changeAudit(data: boolean) {
  if (!data) {
    selectUsers1.value = []
  }
}
</script>
<template>
  <div>
    <el-dialog v-model="countersignDialog" title="选择节点审核人" width="50%">
      <el-form v-loading.fullscreen.lock="loading">
        <el-form-item label="请选择事业部负责人会签节点审核人：" label-width="300px">
          <op-user-selector v-model="selectUsers" />
        </el-form-item>
        <el-form-item v-if="isOnlyCreatePage" label="是否需要总经室审批" label-width="300px" prop="needAudit">
          <el-select v-model="needAudit" clearable placeholder="全部" @change="changeAudit">
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="needAudit" label="请选择总经室审批节点审核人：" label-width="300px">
          <op-user-selector v-model="selectUsers1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="countersignDialog = false">取 消</el-button>
          <el-button type="primary" @click="confirmCountersign">确 认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
