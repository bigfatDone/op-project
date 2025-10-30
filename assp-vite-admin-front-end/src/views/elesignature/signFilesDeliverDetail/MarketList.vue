<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import signFilesDeliverDetailList from './List.vue'
import signFilesDeliverList from '/@/views/elesignature/signFilesDeliver/List.vue'

defineOptions({
  name: 'MarketSignFilesDeliver',
})

const activeName = ref('first')
const detailId = ref('')
function handleClick() {
  localStorage.setItem('activeName', activeName.value)
  localStorage.removeItem('signFilesApplyDetailListParams')
  detailId.value = ''
}
function handleViewApplyDetail(data: any) {
  localStorage.removeItem('signFilesApplyDetailListParams')
  activeName.value = 'second'
  detailId.value = data.id
  localStorage.setItem('activeName', activeName.value)
}
onMounted(() => {
  if (localStorage.getItem('activeName')) {
    activeName.value = localStorage.getItem('activeName') || 'first'
  }
})
</script>
<template>
  <div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="资料收集申请通知" name="first">
        <template v-if="activeName === 'first'">
          <sign-files-deliver-list @handle-view-apply-detail="handleViewApplyDetail" />
        </template>
      </el-tab-pane>
      <el-tab-pane label="我的申请记录" name="second">
        <template v-if="activeName === 'second'">
          <sign-files-deliver-detail-list ref="signFilesApplyDetailList" :detail-id="detailId" />
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
