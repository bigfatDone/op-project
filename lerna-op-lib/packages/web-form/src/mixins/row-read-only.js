import hotentUiUtils from '@/core/hotent-ui-util.js'
export default {
  mounted() {
    const { subScopeEl, index } = hotentUiUtils.getSubScopeElAndIndex(this.$el)
    //如果是编辑或者必填的情况下。但是该行不允许编辑，则将权限修改为只读
    if (
      subScopeEl &&
      (subScopeEl.getAttribute('row_readonly') == 'true' || subScopeEl.getAttribute('row_readonly') === true) &&
      (this.permission_sub == 'w' || this.permission_sub == 'b')
    ) {
      this.permission_sub = 'r'
    }
  },
}
