<template>
  <div>
    <template v-if="inputWriteable">
      <op-user-selector
        v-model="userName"
        :append-to-body="true"
        v-validate="inputValidate"
        :name="inputName"
        :checked-status-key="checkedStatusKey"
        :config="componentConfig"
        :single="single"
        @onConfirm="onConfirm"
      ></op-user-selector>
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
  name: 'eip-user-selector',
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
      checkedStatusKey: 'account',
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
        // // 配置了fullname的绑定关系，则回填到指定的属性上
        // if (this.config.hasOwnProperty('fullname')) {
        //   const _fullname = user.map(i => i.name).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'fullname', _fullname)
        // }
        // // 配置了account的绑定关系，则回填到指定的属性上
        // if (this.config.hasOwnProperty('account')) {
        //   const _account = user.map(i => i.account).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'account', _account)
        // }
        // if (this.config.hasOwnProperty('departmentName')) {
        //   const _departmentName = user.map(i => i.departmentName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'departmentName', _departmentName)
        // }
        // if (this.config.hasOwnProperty('departmentId')) {
        //   const _departmentId = user.map(i => i.departmentId).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'departmentId', _departmentId)
        // }
        // if (this.config.hasOwnProperty('departmentSuperName')) {
        //   const _departmentSuperName = user.map(i => i.departmentSuperName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'departmentSuperName', _departmentSuperName)
        // }
        // if (this.config.hasOwnProperty('departmentSuperId')) {
        //   const _departmentSuperId = user.map(i => i.departmentSuperId).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'departmentSuperId', _departmentSuperId)
        // }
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
