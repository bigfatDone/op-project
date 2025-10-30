<template>
  <div class="box-warp mb-4 p-3">
    <div class="flex flex-row flex-nowrap items-center text-sm">
      <div class="text-slate-400">最新消息</div>
      <div class="ml-auto text-slate-600" @click="openMore" v-if="isShowList">
        <van-badge :dot="msgList.length ? true : false">
          <div>更多消息</div>
        </van-badge>
        &nbsp;<van-icon name="arrow" size="1rem" />
      </div>
      <div class="ml-auto text-slate-600" v-else-if="!loading">暂无新消息</div>
    </div>
    <van-skeleton :loading="loading" :style="{ padding: 0 }" class="mt-2">
      <template #template>
        <div class="flex w-full">
          <van-skeleton-avatar avatar-size="36px" avatar-shape="square" />
          <div class="flex-1">
            <div class="flex items-center">
              <van-skeleton-paragraph row-width="30%" />
              <van-skeleton-paragraph row-width="40%" class="ml-auto" style="margin-top: 0" />
            </div>
            <van-skeleton-paragraph />
            <van-skeleton-paragraph row-width="60%" style="margin-top: 5px" />
          </div>
        </div>
      </template>
    </van-skeleton>
    <van-swipe
      :autoplay="3000"
      lazy-render
      :show-indicators="false"
      class="w-full h-17 mt-2"
      vertical
      v-if="isShowList"
    >
      <van-swipe-item v-for="(msgItem, index) in msgList" :key="index">
        <MsgItem :msgItem="msgItem" />
      </van-swipe-item>
    </van-swipe>
  </div>
</template>

<script lang="ts" setup>
import { reactive, onMounted, ref, computed } from 'vue'
import MsgItem from './msgItem.vue'
import { message } from './module/home'
import { useRouter } from 'vue-router'
import { getCarousel } from '@/api/home'

const router = useRouter()
function openMore() {
  router.push({ path: './message' })
}

const isShowList = computed(() => {
  return msgList && msgList.length
})

const loading = ref<boolean>(true)
const msgList = reactive<message[]>([])
onMounted(() => {
  getCarousel().then(res => {
    if (res.status) {
      var list = res.data || []
      list.forEach(item => {
        msgList.push({
          svgIcon: item.type === 'TODO' ? 'todo' : 'notice',
          title: item.type === 'TODO' ? '待办事项' : '服务消息',
          content: item.title,
          time: item.createTime,
          oriData: JSON.stringify(item),
        })
      })
    }
    loading.value = false
  })
})
</script>
