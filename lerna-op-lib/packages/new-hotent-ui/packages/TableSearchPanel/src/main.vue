<template>
  <el-form v-form>
    <div style="width: 100%">
      <el-row>
        <slot></slot>
      </el-row>
      <el-row class="search-group">
        <div :style="{ marginLeft: labelWidth + 'px' }">
          <el-button type="primary" size="small" @click="search">
            搜索
          </el-button>
          <el-button size="small" @click="reset">重置</el-button>
        </div>
      </el-row>
    </div>
  </el-form>
</template>
<script>
import emitter from '../../../src/mixins/emitter.js'

export default {
  name: 'HtTableSearchPanel',
  componentName: 'HtTableSearchPanel',
  mixins: [emitter],
  props: {
    value: Object,
    divide: {
      type: Number,
      default: 4,
      validator: value => {
        return value > 0 && value < 5
      },
    },
    labelWidth: {
      type: Number,
      default: 70,
    },
    isFlexLayout: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      fieldVms: [],
      fieldArray: [],
      formModelExpression: null,
      data: {},
    }
  },
  computed: {
    calcSpan: {
      get() {
        return 24 / this.divide
      },
    },
  },
  created() {
    if (this.$vnode.data.model && this.$vnode.data.model.expression) {
      this.formModelExpression = this.$vnode.data.model.expression
    }
    this.$slots.default.forEach(v => {
      if (!v.componentOptions) {
        return
      }
      this.fieldArray.push({ ...v.componentOptions.propsData })
    })
    this.$on('field-loaded', ref => {
      // 搜索条件挂载完成后，添加其实例到数组中
      this.fieldVms.push(ref)
    })
    this.$on('input-change', (obj, prop) => {
      this.fieldArray = this.fieldArray.map(field => {
        return field.prop == prop ? { ...field, ...obj } : field
      })
    })
  },
  mounted() {
    if (this.formModelExpression) {
      this.$set(this.data, this.formModelExpression, this.value)
    }
    this.broadcast('HtTableSearchField', 'panel-props', [
      this.labelWidth,
      this.calcSpan,
    ])
  },
  methods: {
    search() {
      this.$parent.$parent.$emit('advance-search', this.fieldArray)
    },
    reset() {
      if (this.formModelExpression) {
        Object.keys(this.data[this.formModelExpression]).forEach(key => {
          this.$set(this.data[this.formModelExpression], key, null)
        })
      }
      this.fieldVms.forEach(vm => {
        vm.$emit('input-reset')
      })
      this.$nextTick(() => {
        this.search()
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.search-group {
  margin: 8px 0;
}
</style>
