<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-09-04 15:51:32
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-04 16:10:05
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\cooperate\components\LevelFlag.vue
-->
<template>
  <!-- 有等级才显示 -->
  <view v-if="level" @click.stop>
    <sl-image-custom width="90rpx" :src="handlePath(`${commonPath}level-${level}.png`)" mode="widthFix"></sl-image-custom>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'

export default {
  name: 'LevelFlag',
  props: {
    level: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      commonPath: '/SPIAMP001/images/mine/level-rules/'
    }
  },
  mounted() {},
  methods: {
    handlePath
  }
}
</script>

<style lang="scss" scoped></style>
