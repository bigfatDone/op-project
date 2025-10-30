<template>
  <div
    class="text-xs text-center mb-1"
    :op-collect-id="TRACK_EVENT.NOMARL_APP"
    @click="handleClick"
  >
    <!-- icon图标的来源有两个地方，一个是本地src/icons，一个是阿里icon，但在uc中都配置在icon这个字段，如果取阿里icon就命名为icon-xxx -->
    <!-- 读取本地icon -->
    <i
      v-if="useSvg || (appInfo.icon != null && !appInfo.icon.includes('icon'))"
      class="relative text-3xl"
    >
      <SvgIcon :icon-class="appInfo.icon" class="inline-block text-center"> </SvgIcon>
      <span v-if="isEdit">
        <van-icon
          @click="handleApp()"
          name="add"
          class="!absolute !left-23px !text-[15px] text-[#07c160]"
          v-if="appInfo.isCommonlyUsedApp === false"
        />
        <van-icon
          @click="handleApp()"
          name="clear"
          class="handelApp !absolute !left-23px !text-[15px] text-[#999999]"
          v-if="isCommonlyUsedApp && props.commonlyUsedApp?.length > 1"
        />
      </span>
    </i>
    <!-- 读取阿里icon -->
    <i
      v-else
      class="iconfont text-3xl relative"
      :class="appInfo.icon ?? ''"
      :style="{
        color: appInfo.iconColor ?? '',
      }"
    >
      <span v-if="isEdit">
        <van-icon
          @click="handleApp()"
          name="add"
          class="text-[#07c160] !text-[15px] !absolute left-23px"
          v-if="appInfo.isCommonlyUsedApp === false"
        />
        <van-icon
          @click="handleApp()"
          name="clear"
          class="text-[#999999] !text-[15px] !absolute left-23px"
          v-if="
            isCommonlyUsedApp && props.commonlyUsedApp.length > 1 && appInfo.name !== '学习中心'
          "
        />
      </span>
    </i>
    <div class="truncate pt-1 text-center">{{ appInfo.name }}</div>
  </div>
</template>

<script lang="ts" setup>
import { TRACK_EVENT } from '@/composables/useTrack'
import { useLinkToApp, AppInfo } from '@/composables/useLinkToApp'

const props = withDefaults(
  defineProps<{
    appInfo: AppInfo
    useSvg?: boolean
    isEdit?: boolean
    isCommonlyUsedApp?: boolean
    commonlyUsedApp?: [] | any
    onBefore?: (i: AppInfo) => Promise<boolean> | void
  }>(),
  {
    useSvg: false,
  }
)
const emit = defineEmits(['handelCommonlyUsedApp', 'click'])
const { linkToApp } = useLinkToApp()

// 把数据抛出去让父组件处理
function handleApp() {
  emit('handelCommonlyUsedApp', props.appInfo)
}
async function handleClick() {
  if (props.isEdit) {
    return false
  }
  if (props.onBefore) {
    // 处理特殊的前置校验，比如判断哪个事业线的用户才能使用
    const flag = await props.onBefore(props.appInfo)
    if (flag === false) return
  }
  if (props.appInfo.href) {
    linkToApp(props.appInfo.href)
  } else {
    emit('click')
  }
}
</script>
<style scoped></style>
