<template>
  <el-collapse
    ref="collapse"
    :accordion="accordion"
    :value="openDefaultArr"
    @change="handleChange"
  >
    <slot></slot>
  </el-collapse>
</template>
<script>
import regionValidator from '../../../src/mixins/regionValidator.js'

export default {
  name: 'HtCollapse',
  mixins: [regionValidator],
  props: {
    accordion: {
      type: Boolean,
      default: false,
    },
    openDefault: {
      type: Array,
      default: () => {
        return []
      },
    },
    isVerify: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      openDefaultArr: this.openDefault,
      preActiveNames: [],
    }
  },
  mounted() {
    this.preActiveNames = [].concat(this.openDefaultArr)
  },
  methods: {
    handleChange(activeNames) {
      // 不校验时只更新当前打开的面板数组
      if (!this.isVerify) {
        this.preActiveNames = [].concat(activeNames)
        return
      }
      this.validateRegion('.el-collapse-item.is-active').then(errorItems => {
        if (errorItems.length > 0) {
          // 还原将要折叠的面板
          this.openDefaultArr = [].concat(this.preActiveNames)
        } else {
          // 更新当前打开的面板名称数组
          this.preActiveNames = [].concat(activeNames)
        }
        this.$emit('change', activeNames)
      })
    },
  },
}
</script>
