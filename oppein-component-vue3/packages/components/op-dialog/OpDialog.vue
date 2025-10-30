<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { Close, FullScreen, ZoomOut } from '@element-plus/icons-vue'
import { ElConfigProvider, ElDialog, ElLink, ElTooltip } from 'element-plus'
import { ref } from 'vue'
import { computed } from 'vue-demi'
import { useScreenInfo } from '@oppein-component-plus/hooks'

withDefaults(defineProps<{
  title?: string
  closeOnClickModal?: boolean
  showArrow?: boolean
}>(), {
  closeOnClickModal: true,
  showArrow: true,
})

defineEmits(['closed'])

const showCollapse = ref(false)
const fullscreen = ref(false)
const visible = defineModel<boolean>({
  default: false,
})

const { lessThanSmScreen, height, width } = useScreenInfo()

const dialogSize = computed(() => {
  if (lessThanSmScreen.value) {
    return {
      height: height.value,
      width: width.value,
    }
  }
  else {
    return {
      height: height.value * 0.9,
      width: width.value * 0.7,
    }
  }
})

const dialogStyle = computed<any>(() => {
  if (fullscreen.value) {
    return {
      height: '100vh',
      width: '100vw',
      top: '0',
      size: -1,
    }
  }
  return {
    height: `${dialogSize.value.height}px`,
    width: `${dialogSize.value.width}px`,
  }
})

const contentHeight = computed(() => {
  if (dialogSize.value.height === 0) {
    return 0
  }
  return dialogSize.value.height - 130
})
</script>

<template>
  <ElConfigProvider :locale="zhCn">
    <ElDialog
      v-model="visible"
      :fullscreen="lessThanSmScreen ? true : fullscreen"
      top="30px"
      :close-on-click-modal="closeOnClickModal"
      draggable
      destroy-on-close
      :show-close="false"
      :style="dialogStyle"
      :width="dialogStyle.width"
      class="relative OpDialog"
      @closed="$emit('closed')"
    >
      <template #header>
        <div class="flex justify-start items-start " :class="[showCollapse ? 'relative' : '']">
          <span class="el-dialog__title flex-shrink-0 mr-2">{{ title }}</span>

          <!-- 操作按钮 -->
          <div class=" ml-auto flex-shrink-0 text-right">
            <ElTooltip v-if="!lessThanSmScreen" :content="fullscreen ? '收缩窗口' : '全屏窗口'" placement="top">
              <ElLink :underline="false" class="mx-4" :icon="fullscreen ? ZoomOut : FullScreen" @click="fullscreen = !fullscreen">
                {{ fullscreen ? '收缩' : '全屏' }}
              </ElLink>
            </ElTooltip>
            <ElTooltip content="关闭窗口" placement="top">
              <ElLink :underline="false" :icon="Close" @click="visible = !visible" />
            </ElTooltip>
          </div>
        </div>
      </template>
      <slot :dialog-size="{ ...dialogSize, contentHeight }" />
      <template #footer>
        <slot name="footer" />
      </template>
    </ElDialog>
  </ElConfigProvider>
</template>

<style lang="postcss">
.OpDialog {
  padding: var(--el-dialog-padding-primary) !important;
}
.OpDialog .el-dialog__header {
  padding-bottom: var(--el-dialog-padding-primary) !important;
  height: auto !important;
  line-height: auto !important;
}
.OpDialog .el-dialog__header .el-dialog__title {
  width: auto!important;
  line-height: var(--el-dialog-font-line-height)!important;
}
.OpDialog .el-dialog__body {
  padding-top: 0px!important;
}
</style>
