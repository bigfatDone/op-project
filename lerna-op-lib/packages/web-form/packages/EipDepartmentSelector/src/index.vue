<template>
  <div>
    <template v-if="inputWriteable">
      <op-org-dialog-selector
        v-model="userName"
        :append-to-body="true"
        :checked-status-key="checkedStatusKey"
        v-validate="inputValidate"
        :name="inputName"
        :config="componentConfig"
        :single="single"
        @onConfirm="onConfirm"
      ></op-org-dialog-selector>
      <ht-field-tail
        :fieldName="inputName"
        v-if="permission_sub != 'n'"
        :readonly="!inputWriteable"
        :inputValue="userName"
      ></ht-field-tail>
    </template>
    <div v-else>
      {{ userName }}
    </div>
  </div>
</template>
<script>
import validateName from '@/mixins/validate-name'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import utils from '@/core/hotent-ui-util.js'
export default {
  mixins: [validateName, sub_pio_mixin],
  name: 'eip-department-selector',
  props: {
    validate: [String, Object],
    value: [String, Object],
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    selectCurrent: Boolean,
  },
  data() {
    return {
      checkedStatusKey: 'id',
      componentConfig: {},
    }
  },
  created() {
    // 没有值而且需要显示当前用户
    if (!this.value && this.selectCurrent) {
      let user = null
      if (this.$store.state.login.currentUser == null) {
        this.$store
          .dispatch('user/loadCurrentUserDetail')
          .then(currentUserDetail => {
            user = currentUserDetail.user
          })
          .then(() => {
            this.initCurrentValue(user)
          })
      } else {
        user = this.$store.state.login.currentUser
        this.initCurrentValue(user)
      }
    }
  },
  mounted() {
    const _config = {}
    Object.entries(this.config).forEach(([key, val]) => {
      _config[key] = utils.getSubDataKey(this, val)
    })
    this.componentConfig = _config
  },
  computed: {
    userName: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission_sub, this.validate, this)
    },
    inputWriteable() {
      return utils.getWriteable(this.permission_sub)
    },
  },
  methods: {
    onConfirm(selectors) {
      console.log(selectors)
      this.handleSetConfigData(selectors)
    },
    handleSetConfigData(user) {
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          const _id = user.map(i => i.id).join(',')
          utils.setValueByConfigKey(this, this.config, 'id', _id)
        }
      }
    },
    initCurrentValue(user) {
      this.$emit('input', user.name)
      // 同时更新绑定的字段
      this.handleSetConfigData(user)
    },
  },
}
</script>
<!-- <style lang="scss">
div[aria-invalid='true'] .field-pannel {
  border-color: #f56c6c;
}
</style> -->
