<template>
  <u-modal
    ref="opModalRef"
    :show="config.show"
    :title="config.title"
    :content="config.content"
    :confirm-text="config.confirmText"
    :cancel-text="config.cancelText"
    @confirm="confirm"
    @cancel="cancel"
    :async-close="config.asyncClose"
    show-cancel-button
  >
    <div class="modal-content" v-if="config.type === 'form'">
      <u-input
        v-model="config.formConfig.value"
        :type="config.formConfig.type"
        :height="config.formConfig.height"
        border
        :placeholder="config.formConfig.placeholder"
      />
    </div>
    <slot name="content"></slot>
  </u-modal>
</template>
<script>
// 页面内引用组件 <sl-modal ref="opModalRef"></sl-modal>
// ps: 在swiper中不可以使用，需要放到外面
// 使用组件内 init 函数初始化，默认为提示框，目前可以配置表单输入，回调返回value，如需要自定义模块可自行添加
// modalConfig 具体配置属性 如有需要可自行添加 查看 https://uviewui.com/components/modal.html
// handlerConfirm(){
//   let modalConfig = {
//     show: true,
//     content: '是否确认有效',
//     confirm: async (value: any) => {
//       // confirm
//     },
//     cancel: async (value: any) => {
//       // cancel
//     }
//   }
//   this.$refs.opModalRef.init(modalConfig)
// }
export default {
  data() {
    return {
      defaultConfig: {
        show: false,
        title: '提示',
        content: '内容',
        asyncClose: false,
        type: 'default', // default: 默认确认弹窗、form: 存在表单提交 (如需要自定义模块可自行添加)
        confirmText: '确认', // 确认按钮文字
        cancelText: '取消', // 取消按钮文字
        formConfig: {
          // form 配置项
          value: '',
          type: 'input',
          placeholder: '请填写表单'
        },
        confirm: null, // 确认回调
        beforeConfirm: null, // 确认回调前置，返回false则不执行confirm回调
        cancel: null // 取消回调
      },
      config: null
    }
  },
  created() {
    this.config = Object.assign({}, this.defaultConfig)
  },
  methods: {
    // 初始化组件
    init(config = {}) {
      // console.log('init modal', config)
      this.config = {
        show: config.show || this.defaultConfig.show,
        title: config.title || this.defaultConfig.title,
        content: config.content || this.defaultConfig.content,
        asyncClose: config.asyncClose || this.defaultConfig.asyncClose,
        type: config.type || this.defaultConfig.type,
        confirmText: config.confirmText || this.defaultConfig.confirmText,
        cancelText: config.cancelText || this.defaultConfig.cancelText,
        formConfig: config.formConfig || this.defaultConfig.formConfig,
        confirm: config.confirm || this.defaultConfig.confirm,
        beforeConfirm: config.beforeConfirm || this.defaultConfig.beforeConfirm,
        cancel: config.cancel || this.defaultConfig.cancel
      }
    },
    // 确认回调
    async confirm() {
      if (this.config.beforeConfirm && typeof this.config.beforeConfirm === 'function') {
        const res = await this.config.beforeConfirm()
        if (res === false) {
          return
        }
      }
      this.config.show = false
      this.config.confirm && this.config.confirm(this.config.formConfig.value)
    },
    // 取消回调
    cancel() {
      this.config.show = false
      this.config.cancel && this.config.cancel(this.config.formConfig.value)
    },
    // 显示当前模态窗口
    show() {
      this.config.show = true
    },
    // 关闭当前模态窗口
    close() {
      this.config.show = false
    },
    // 清除loading状态
    clearLoading() {
      this.$refs.opModalRef.clearLoading()
    }
  }
}
</script>
<style lang="scss">
.modal-content {
  padding: 20rpx;
}
</style>
