<script setup lang="ts">
import meeting from "~/assets/svg/meeting.svg";
import doc from "~/assets/svg/doc.svg";
import support from "~/assets/svg/support.svg";
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits<{
  (e: "update:modelValue", val: any): void;
}>();

const seatValue = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const seatList = [
  {
    type: "A",
    name: "专业版 Pro (A)",
    features: [
      {
        icon: support,
        title: "支持平台",
        desc: "全平台支持(移动/PC/网页)",
      },
      {
        icon: meeting,
        title: "视频会议",
        desc: "1000万参会,无时长限制,支持全部高级功能",
      },
      {
        icon: doc,
        title: "云文档/多维表格",
        desc: "无限创建",
      },
    ],
  },
  {
    type: "A1",
    name: "一线标准版 (A1)",
    features: [
      {
        icon: support,
        title: "支持平台",
        desc: "全平台支持(移动/PC/网页)",
      },
      {
        icon: meeting,
        title: "视频会议",
        desc: "25万参会,单次≤60分钟,月总时长<120分钟",
      },
      {
        icon: doc,
        title: "云文档/多维表格",
        desc: "每人每月限3次创建",
      },
    ],
  },
  {
    type: "A2",
    name: "一线专业版 (A2)",
    features: [
      {
        icon: support,
        title: "支持平台",
        desc: "仅移动端（含Pad）",
      },
      {
        icon: meeting,
        title: "视频会议",
        desc: "25方参会,单次≤60分钟,支持妙记生成",
      },
      {
        icon: doc,
        title: "云文档/多维表格",
        desc: "无限创建",
      },
    ],
  },
];

function onSelect(item: (typeof seatList)[0]) {
  seatValue.value = false;
}

</script>

<template>
  <van-popup
    v-model:show="seatValue"
    position="bottom"
    closeable
    :style="{
      height: '80vh',
      width: '100vw',
      maxWidth: '100vw',
      margin: 0,
      padding: 0,
    }"
  >
    <van-nav-bar title="飞书席位的区分" />
    <div class="seat-list">
      <div
        v-for="(item, index) in seatList"
        :key="index"
        class="seat-item"
        @click="onSelect(item)"
      >
        <div class="seat-title">{{ item.name }}</div>
        <div class="feature-list">
          <div
            v-for="(feature, fIndex) in item.features"
            :key="fIndex"
            class="feature-item"
          >
            <img :src="feature.icon" class="feature-icon" />
            <div class="feature-content">
              <div class="feature-title">{{ feature.title }}</div>
              <div class="feature-desc">{{ feature.desc }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </van-popup>
</template>

<style scoped lang="scss">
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
