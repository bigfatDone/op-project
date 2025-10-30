<template>
  <el-dialog
    class="dynamic-dialog"
    :visible.sync="dialog.visible"
    :width="dialog.width"
    :title="title || dialog.title"
    fullscreen
    @opened="init"
    destroy-on-close
    append-to-body
  >
    <div slot="default" :style="{ paddingBottom: footer ? '60px' : '0' }">
      <component :is="dialog.name" ref="dialog" @close="closeDialog"></component>
    </div>
    <div v-if="footer" class="dynamic-dialog__footer">
      <el-button size="mini" @click="closeDialog" plain>关闭</el-button>
      <el-button type="primary" size="mini" @click="submit" plain v-if="canSave">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'DynamicDialog',
  props: {
    title: String,
    componentId: String,
    footer: {
      type: Boolean,
      default: false,
    },
    canSave: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialog: {
        title: '',
        visible: false,
        name: '',
      },
      instId: '',
      data: '',
    }
  },
  async created() {
    // 注册当前组件
    const _vm = await import('vue')
    const _C = await import(`./${this.componentId}.vue`)
    _vm.default.component(this.componentId, _C.default)
  },
  methods: {
    show(data, title = '') {
      this.data = data
      this.dialog = {
        visible: true,
        title,
        name: this.componentId,
      }
    },
    init() {
      if (!this.$refs.dialog.setValue) {
        throw new Error('必须在子组件内实现setValue方法！')
      }
      this.$refs.dialog.setValue(this.data)
    },
    submit() {
      if (!this.$refs.dialog.submit) {
        throw new Error('必须在子组件内实现submit方法！')
      }
      this.$refs.dialog.submit(this.data)
    },
    closeDialog() {
      this.dialog.visible = false
    },
  },
}
</script>
<style lang="scss" scoped>
.dynamic-dialog {
  ::v-deep .el-dialog__body {
    overflow-x: hidden;
    margin-top: 24px;
  }
  ::v-deep .el-dialog__header {
    background-color: #fff;
    position: fixed;
    width: 98%;
    z-index: 999;
  }
}
.dynamic-dialog {
  &__footer {
    position: fixed;
    background-color: #fff;
    border-top: solid 1px #f5f5f5;
    height: 60px;
    bottom: 0;
    left: 0;
    width: 100%;
    line-height: 60px;
    padding: 0 60px;
    z-index: 99;
    text-align: center;
    box-sizing: border-box;
  }
}
</style>
