<template>
  <div
    class="text-xs text-center mb-1"
    @click="handleClick"
    :op-collect-id="TRACK_EVENT.NOMARL_APP"
  >
    <!-- icon图标的来源有两个地方，一个是本地src/icons，一个是阿里icon，但在uc中都配置在icon这个字段，如果取阿里icon就命名为icon-xxx -->
    <i v-if="useSvg || (appInfo.icon != null && !appInfo.icon.includes('icon'))" class="text-3xl">
      <SvgIcon :icon-class="appInfo.icon" class="inline-block text-center"> </SvgIcon>
    </i>
    <i
      v-else
      class="iconfont text-3xl"
      :class="appInfo.icon ?? ''"
      :style="{
        color: appInfo.iconColor ?? '',
      }"
    >
    </i>
    <div class="truncate pt-1 text-center">{{ appInfo.name }}</div>
  </div>
</template>

<script lang="ts" setup>
import { TRACK_EVENT } from '@/composables/useTrack'
import { useLinkToApp, AppInfo } from '@/composables/useLinkToApp'
import { useUserStore } from '@/store/modules/user'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'

const props = withDefaults(
  defineProps<{
    appInfo: AppInfo
    useSvg?: boolean
    size?: 'mini' | 'small' | 'medium' | 'big'
    onBefore?: (i: AppInfo) => Promise<boolean> | void
  }>(),
  {
    useSvg: false,
    size: 'medium',
  }
)
const emit = defineEmits(['click'])
const userStore = useUserStore()
const router = useRouter()

// const iconSize = {
//   mini: 'text-2xl',
//   small: 'text-2xl',
//   medium: 'text-3xl',
//   big: 'text-5xl',
// }

const { linkToApp } = useLinkToApp()

async function handleClick() {
  let hasApp = false
  userStore.menuList.forEach((item: any) => {
    let flag = item.children?.some((val: any) => val.name === props.appInfo.name)
    if (flag) {
      hasApp = flag
    }
  })
  if (
    props.appInfo.name === '学习中心' &&
    userStore.menuList.some((list: any) => list.name === '学习中心')
  ) {
    hasApp = true
  }
  if (props.appInfo.name === '更多') {
    hasApp = true
  }
  if (hasApp) {
    if (props.onBefore) {
      // 处理特殊的前置校验，比如判断哪个事业线的用户才能使用
      const flag = await props.onBefore(props.appInfo)
      if (flag === false) return
    }
    if (props.appInfo.href) {
      linkToApp(props.appInfo.href)
    } else if (props.appInfo.name === '学习中心') {
      router.push('studyCenter')
    } else {
      emit('click')
    }
  } else {
    showToast('暂无访问权限，请联系管理员')
  }
}
</script>
