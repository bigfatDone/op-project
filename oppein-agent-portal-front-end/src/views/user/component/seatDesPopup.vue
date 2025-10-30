<script setup lang="ts">
import { ref } from 'vue'
interface Feature {
  icon: string
  title: string
  desc: string
}

interface SeatItem {
  type: string
  name: string
  features: Feature[]
}
defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()
const meeting = ref(import.meta.env.BASE_URL + 'svg/meeting.svg')
const doc = ref(import.meta.env.BASE_URL + 'svg/doc.svg')
const support = ref(import.meta.env.BASE_URL + 'svg/support.svg')
const seatList = ref<SeatItem[]>([
  {
    type: 'A',
    name: '专业版 Pro (A)',
    features: [
      {
        icon: support.value,
        title: '支持平台',
        desc: '全平台支持(移动/PC/网页)',
      },
      {
        icon: meeting.value,
        title: '视频会议',
        desc: '1000万参会,无时长限制,支持全部高级功能',
      },
      {
        icon: doc.value,
        title: '云文档/多维表格',
        desc: '无限创建',
      },
    ],
  },
  {
    type: 'A2',
    name: '一线专业版 (A2)',
    features: [
      {
        icon: support.value,
        title: '支持平台',
        desc: '全平台支持(移动/PC/网页)',
      },
      {
        icon: meeting.value,
        title: '视频会议',
        desc: '25万参会,单次≤60分钟,月总时长<120分钟',
      },
      {
        icon: doc.value,
        title: '云文档/多维表格',
        desc: '每人每月限3次创建',
      },
    ],
  },
  {
    type: 'A1',
    name: '一线标准版 (A1)',
    features: [
      {
        icon: support.value,
        title: '支持平台',
        desc: '仅移动端（含Pad）',
      },
      {
        icon: meeting.value,
        title: '视频会议',
        desc: '25方参会,单次≤60分钟,支持妙记生成',
      },
      {
        icon: doc.value,
        title: '云文档/多维表格',
        desc: '无限创建',
      },
    ],
  },
])

function handleSelect(): void {
  emit('update:modelValue', false)
}

function handleUpdateShow(value: boolean): void {
  emit('update:modelValue', value)
}
</script>

<template>
  <div>
    <van-popup
      :show="modelValue"
      position="bottom"
      closeable
      class="max-w-full m-0 p-0"
      :style="{ height: '80vh' }"
      @update:show="handleUpdateShow"
    >
      <van-nav-bar title="飞书席位的区分" />
      <div class="p-4 h-[70vh] overflow-y-auto">
        <div
          v-for="(item, index) in seatList"
          :key="index"
          class="mb-5 bg-white rounded-lg p-4 cursor-pointer shadow-[2px_4px_5px_4px_rgba(0,0,0,0.05)] border-t border-solid border-[#f3f0f0] last:mb-0"
          @click="handleSelect()"
        >
          <div class="text-lg font-bold pb-2 border-b border-solid border-[#dedede]">
            {{ item.name }}
          </div>
          <div class="space-y-4 pt-3">
            <div v-for="(feature, fIndex) in item.features" :key="fIndex" class="flex items-start">
              <img :src="feature.icon" class="mr-3 mt-1 w-10" />
              <div class="flex-1">
                <div class="mb-1">{{ feature.title }}</div>
                <div class="text-sm text-gray-500">{{ feature.desc }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped lang="postcss">
.seat-list {
  @apply p-4 h-[70vh] overflow-y-auto;
}

.seat-item {
  @apply mb-5 bg-white rounded-lg p-4 cursor-pointer;
  box-shadow: 2px 4px 5px 4px rgba(0, 0, 0, 0.05);
  border-top: 1px solid #f3f0f0;

  &:last-child {
    @apply mb-0;
  }
}

.seat-title {
  @apply text-lg font-bold pb-2 border-b-1 border-b-[#dedede];
}

.feature-list {
  @apply space-y-4 pt-3;
}

.feature-item {
  @apply flex items-start;
}

.feature-icon {
  @apply mr-3 text-xl text-gray-600 mt-1 w-10;
}

.feature-content {
  @apply flex-1;
}

.feature-title {
  @apply mb-1;
}

.feature-desc {
  @apply text-sm text-gray-500;
}
</style>
