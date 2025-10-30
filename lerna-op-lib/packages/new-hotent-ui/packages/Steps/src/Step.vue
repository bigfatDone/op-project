<template>
  <el-row>
    <el-col :span="12" :push="2">
      <span style="font-weight:bold;font-size:14px;">
        {{ pageNum + 1 }}/{{ pageSize }}
      </span>
    </el-col>
    <el-col :span="4" style="float: right;">
      <el-button
        class="step_change_btn"
        :class="{ hidden: pageNum == 0 }"
        type="success"
        :style="
          'background-color:' +
            backButton.color +
            ';border-color:' +
            backButton.color
        "
        :icon="backButton.icon"
        @click="back"
      >
        {{ backButton.name }}
      </el-button>
      <el-button
        class="step_change_btn"
        :class="{ hidden: pageNum >= pageSize - 1 }"
        type="success"
        :style="
          'background-color:' +
            nextButton.color +
            ';border-color:' +
            nextButton.color
        "
        :icon="nextButton.icon"
        @click="next"
      >
        {{ nextButton.name }}
      </el-button>
    </el-col>
  </el-row>
</template>
<script>
import Emitter from '../../../src/mixins/emitter'

export default {
  name: 'HtStep',
  componentName: 'HtStep',
  mixins: [Emitter],
  props: {
    pageSize: {
      type: Number,
      require: true,
    },
    backButton: {
      type: Object,
      default: () => {
        return {
          name: '上一步',
          color: '#409eff',
        }
      },
    },
    nextButton: {
      type: Object,
      default: () => {
        return {
          name: '下一步',
          color: '#67C23A',
        }
      },
    },
    isVerify: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pageNum: 0,
    }
  },
  created() {
    this.$on('validateRegion', (result, step) => {
      result && this.doJump(step)
    })
  },
  methods: {
    verifyBeforeJump(step) {
      this.dispatch('HtSteps', 'beforeJump', step)
    },
    doJump(step) {
      this.pageNum += step
      this.dispatch('HtSteps', 'pageAlter', this.pageNum)
      this.$emit('updatePageIndex', this.pageNum)
    },
    back() {
      if (!this.isVerify) {
        this.doJump(-1)
      } else {
        this.verifyBeforeJump(-1)
      }
    },
    next() {
      if (!this.isVerify) {
        this.doJump(1)
      } else {
        this.verifyBeforeJump(1)
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.step_change_btn {
  height: 32px;
  width: 80px;
  padding: 0px;
}
.step_change_btn.hidden {
  visibility: hidden;
}
</style>
