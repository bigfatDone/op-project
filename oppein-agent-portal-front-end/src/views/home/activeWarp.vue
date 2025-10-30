<template>
  <div class="box-warp mb-4 p-3">
    <div class="flex flex-row flex-nowrap items-center text-sm">
      <div class="text-slate-400">可报活动</div>
      <div class="ml-auto text-slate-600" @click="openMore">
        {{ moreBtnName }}&nbsp;<van-icon name="arrow" size="1rem" />
      </div>
    </div>
    <van-skeleton
      :loading="loading"
      v-for="item in skeleton"
      :key="item"
      :style="{ padding: 0 }"
      class="mt-2"
    >
      <template #template>
        <div class="flex w-full mb-4 mt-2">
          <van-skeleton-avatar avatar-size="64px" avatar-shape="square" />
          <div class="flex-1">
            <van-skeleton-title row-width="50%" />
            <van-skeleton-paragraph row-width="30%" style="margin-top: 8px" />
            <van-skeleton-paragraph row-width="70%" style="margin-top: 8px" />
          </div>
        </div>
      </template>
    </van-skeleton>
    <div v-if="isShowList" class="mt-2">
      <ActiveItem v-for="(activeItem, index) in activeList" :key="index" :activeItem="activeItem" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import ActiveItem from './activeItem.vue'
import { AppActivityItem } from '@/api/home/module/getType'
import { useRouter } from 'vue-router'
import { appActivityList } from '@/api/home'
const router = useRouter()

function openMore() {
  router.push({ path: './activity' })
}
const activeList = ref<AppActivityItem[]>([])
const loading = ref<boolean>(true)
const skeleton = ref<number[]>([0, 1])

const isShowList = computed(() => {
  return activeList.value && activeList.value.length
})
const moreBtnName = computed(() => {
  return isShowList.value || loading.value ? '查看全部' : '暂无新活动'
})

onMounted(() => {
  appActivityList().then(res => {
    if (res.status) {
      activeList.value = res.data || []
    }
    loading.value = false
  })
})
</script>
