import cloneDeep from 'lodash/cloneDeep'
export default {
  data() {
    return {
      permission_sub: null,
      sub_work: false,
    }
  },
  watch: {
    permission: {
      handler(newVal, oldVal) {
        if (!this.sub_work) {
          this.permission_sub = cloneDeep(newVal)
        }
      },
    },
    permission_sub(newVal, oldVal) {
      if (this.sub_work) {
        this.$parent.$el.style.display = newVal === 'n' ? 'none' : 'block'
      }
    },
  },
  created() {
    this.permission_sub = cloneDeep(this.permission)
  },
}
