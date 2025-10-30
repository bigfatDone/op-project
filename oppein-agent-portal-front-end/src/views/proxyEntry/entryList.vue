<template>
  <PageWarp title="填报明细">
    <!-- <van-sticky :offset-top="52"> -->
    <van-tabs v-model:active="active" @click-tab="handleClickTab">
      <van-tab title="待审核"></van-tab>
      <van-tab title="已审核"></van-tab>
    </van-tabs>
    <div class="flex justify-between bg-white text-sm p-4">
      <div>{{ route.query.title }}</div>
      <div class="text-[#FF7F07]" @click="changeBatch" v-if="active == 0">
        {{ isBatch ? '退出批量' : '批量审核' }}
      </div>
    </div>
    <van-search
      v-model="searchText"
      shape="round"
      placeholder="请输入客户号码/姓名"
      @search="onSearch"
    />
    <!-- </van-sticky> -->
    <PageList class="overflow-auto p-3 mb-12 !h-[74%]" @on-get-data="onGetData" ref="EntryListRef">
      <van-checkbox-group v-model="checkeds">
        <div
          class="box-warp flex items-center mb-4 py-3 px-4 text-sm"
          v-for="item in activeList"
          :key="item.id"
        >
          <div class="mr-4" v-if="isBatch">
            <van-checkbox :name="item.id" @click="isAll = false"></van-checkbox>
          </div>
          <div class="w-full">
            <div class="text-gray-400 text-sm flex justify-between">
              <div>客户信息</div>
              <div v-if="active == 1">
                <van-button
                  round
                  plain
                  :type="`${item.status == 'END' ? 'success' : 'default'}`"
                  size="small"
                  :disabled="item.status == 'STOP'"
                  class="!h-6 w-15 !mr-3 !mt-[-6px]"
                  >{{ item.status == 'END' ? '已通过' : '不通过' }}</van-button
                >
              </div>
            </div>
            <div class="text-base">
              <span class="mr-2">{{ item.dyfo_cddls_info.customer_name }}</span>
              <span>{{ item.dyfo_cddls_info.customer_phone }}</span>
            </div>
            <div class="text-sm pt-1">
              {{ item.dyfo_cddls_info.customer_area }} {{ item.dyfo_cddls_info.customer_addr }}
            </div>
            <div class="text-gray-400 text-sm pt-1">安装信息</div>
            <div class="text-base pt-1">
              <span class="mr-2">{{ item.dyfo_cddls_info.product_type }}</span>
              <span class="mr-4">{{ item.dyfo_cddls_info.product_mode }}</span>
              <span>{{ item.dyfo_cddls_info.install_time }}</span>
            </div>
            <div class="text-gray-400 text-sm pt-1">分销商信息</div>
            <div class="text-base pt-1">
              <span class="mr-2">{{ item.dyfo_cddls_info.distributor_name }}</span>
              <span>{{ item.dyfo_cddls_info.distributor_phone }}</span>
            </div>
            <div class="mt-2" v-if="!isBatch && active == 0">
              <van-button
                round
                plain
                type="primary"
                size="small"
                class="!h-6 w-15 !mr-3"
                @click="handleBatch('pass', item)"
                >通过</van-button
              >
              <van-button
                round
                plain
                type="danger"
                size="small"
                class="!h-6 w-18"
                @click="handleBatch('noPass', item)"
                >不通过</van-button
              >
            </div>
          </div>
        </div>
      </van-checkbox-group>
    </PageList>
    <div
      class="flex justify-between bg-white text-sm p-4 items-center absolute bottom-0 w-full"
      v-if="isBatch && active == 0"
    >
      <van-checkbox v-model="isAll" @change="checkAllChange">全选</van-checkbox>
      <div>
        <van-button
          type="primary"
          size="small"
          class="!h-7 w-15 !mr-4"
          @click="handleBatch('allPass')"
          >通过</van-button
        >
        <van-button type="danger" size="small" class="!h-7 w-18" @click="handleBatch('allNoPass')"
          >不通过</van-button
        >
      </div>
    </div>
  </PageWarp>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { showConfirmDialog, showSuccessToast, showToast, showLoadingToast, closeToast } from 'vant'
import { getActiveList, batchApply, batchStop } from '@/api/home'

const route = useRoute()
const searchText = ref('')
const active = ref(0)
const isBatch = ref(false)
const isAll = ref(false)
const checkeds: any = ref([])
const EntryListRef = ref()
const activeList: any = ref([])
var params: any = {
  processInstanceParam: {
    modelKey: { value: ['CDDLSKHTZBLC'], queryType: 'IN' },
  },
  formTableParam: [],
  pageSize: 20,
  pageNo: 0,
}
const handleClickTab = () => {
  isBatch.value = false
  EntryListRef.value.onRefresh()
}
const onGetData = (isRefresh: boolean, finished: Function, finallyBack: Function) => {
  if (isRefresh || params.pageNo == 0) {
    activeList.value = []
    params.pageNo = 1
  } else params.pageNo++
  if (active.value == 0) {
    params.processInstanceParam.status = { value: ['APPLYING'], queryType: 'IN' }
  } else {
    params.processInstanceParam.status = { value: ['STOP', 'END'], queryType: 'IN' }
  }
  if (route.query.id) {
    params.formTableParam = [
      {
        formTableName: 'dyfo_cddls_info',
        selectFieldList: [{ fieldName: 'activity_id', value: [route.query.id], queryType: 'IN' }],
      },
    ]
  }
  if (searchText.value) {
    params.formTableParam.push({
      formTableName: 'dyfo_cddls_info',
      selectFieldList: [
        {
          selectFieldList: [
            { fieldName: 'customer_phone', value: [searchText.value], queryType: 'LIKE' },
            { fieldName: 'customer_name', value: [searchText.value], queryType: 'LIKE' },
          ],
          queryType: 'OR',
        },
      ],
    })
  }
  getActiveList(params)
    .then((res: any) => {
      const data: any = res.data.records
      if (res.data.pages * res.data.size >= res.data.total) finished()
      if (data && data.length) {
        activeList.value.push(...data)
      } else finished(2)
    })
    .catch((error: any) => {
      finished(2)
      console.log(error)
    })
    .finally(() => {
      finallyBack()
    })
}
const onSearch = (val: string) => {
  searchText.value = val
  EntryListRef.value.onRefresh()
}
const changeBatch = () => {
  if (isBatch.value) {
    checkeds.value = []
    isBatch.value = false
  } else {
    isBatch.value = true
  }
}
const checkAllChange = (val: boolean) => {
  if (val) {
    checkeds.value = activeList.value.map((item: any) => item.id)
  } else {
    checkeds.value = []
  }
}

const handleBatch = (type: string, item?: any) => {
  if (type === 'pass' || type === 'allPass') {
    showConfirmDialog({
      title: '温馨提示',
      message: '确认通过此内容吗？',
    }).then(() => {
      const taskList: any = []
      if (type === 'pass') {
        taskList.push({
          processInstanceId: item.id,
          taskId: item.groupTaskId,
        })
      } else {
        if (checkeds.value.length) {
          activeList.value.forEach((item: any) => {
            if (checkeds.value.includes(item.id)) {
              taskList.push({
                processInstanceId: item.id,
                taskId: item.groupTaskId,
              })
            }
          })
        } else {
          showToast('请先选择列表数据')
        }
      }
      showLoadingToast({
        forbidClick: true,
      })
      batchApply({ taskList })
        .then((res: any) => {
          if (res.status) {
            closeToast()
            showSuccessToast('操作成功')
            checkeds.value = []
            setTimeout(() => {
              EntryListRef.value.onRefresh()
            }, 1000)
          }
        })
        .catch((error: any) => {
          console.log(error)
        })
    })
  } else {
    showConfirmDialog({
      title: '温馨提示',
      message: '确认不通过此内容吗？',
    }).then(() => {
      const taskList: any = []
      if (type === 'noPass') {
        taskList.push(item.id)
      } else {
        if (checkeds.value.length) {
          taskList.push(...checkeds.value)
        } else {
          showToast('请先选择列表数据')
        }
      }
      showLoadingToast({
        forbidClick: true,
      })
      batchStop(taskList)
        .then((res: any) => {
          if (res.status) {
            closeToast()
            showSuccessToast('操作成功')
            checkeds.value = []
            setTimeout(() => {
              EntryListRef.value.onRefresh()
            }, 1000)
          }
        })
        .catch((error: any) => {
          console.log(error)
        })
    })
  }
}
</script>
