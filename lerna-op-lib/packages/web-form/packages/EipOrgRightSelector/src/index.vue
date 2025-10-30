<template>
  <div>
    <op-org-right-select
      v-if="inputWriteable"
      v-model="dataName"
      :append-to-body="true"
      :checked-status-key="checkedStatusKey"
      :config="componentConfig"
      :single="single"
      :classify="classify"
      :defaultParams="defaultPamras"
      :name-config="['orgName', 'orgK3Name']"
      @onConfirm="onConfirm"
    ></op-org-right-select>
    <div v-else>
      {{ dataName }}
    </div>
    <input ref="inputEl" type="hidden" v-model="value" v-validate="inputValidate" :name="inputName" />
  </div>
</template>
<script>
import validateName from '@/mixins/validate-name'
import utils from '@/core/hotent-ui-util.js'
export default {
  mixins: [validateName],
  name: 'eip-org-right-selector',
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
      defaultPamras: {},
      classify: '',
    }
  },
  created() {
    // FIXME: 这里暂时获取sessionStorage, 后续要通过puma配置
    const sessionData = sessionStorage.getItem('orgRight')
    if (sessionData) {
      this.defaultPamras = JSON.parse(sessionData)
      this.classify = this.defaultPamras.orgBelongMarketClassify
    }
  },
  mounted() {
    // 这里要洗一下给op-org-right-select的config数据
    let tempKey = []
    const _config = {}
    Object.entries(this.config).forEach(([key, val]) => {
      if (key !== 'province' && key !== 'orgAgentTypeName' && key !== 'orgJoinDate') {
        _config[key] = utils.getSubDataKey(this, val)
      }
      if (tempKey.length === 0 && _config[key]) {
        tempKey = _config[key].split('.')
        tempKey.pop()
        tempKey = tempKey.join('.')
      }
    })
    // 手动增加一个orgName的配置
    _config.orgName = tempKey + '.org_name'
    this.componentConfig = _config
    console.log(_config)
  },
  computed: {
    dataName: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission, this.validate, this)
    },
    inputWriteable() {
      return utils.getWriteable(this.permission)
    },
  },
  methods: {
    onConfirm(selectors) {
      this.handleSetConfigData(selectors)
    },
    handleSetConfigData(user) {
      if (this.config) {
        // if (this.config.hasOwnProperty('orgName')) {
        //   const orgName = user.map(i => i.orgName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgName', orgName)
        // }
        // if (this.config.hasOwnProperty('orgNo')) {
        //   const orgNo = user.map(i => i.orgNo).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgNo', orgNo)
        // }
        if (this.config.hasOwnProperty('id')) {
          const _id = user.map(i => i.id).join(',')
          utils.setValueByConfigKey(this, this.config, 'id', _id)
        }
        if (this.config.hasOwnProperty('orgAgentTypeName')) {
          const orgAgentType = user
            .map(i => {
              let orgAgentName = ''
              if (i.orgAgentType === 'INDEPENDENT_AGENT') {
                orgAgentName = '独立经销商'
              } else if (i.orgAgentType === 'COMPREHENSIVE_AGENT') {
                orgAgentName = '综合经销商'
              } else {
                orgAgentName = '无效经销商'
              }
              return orgAgentName
            })
            .join(',')
          utils.setValueByConfigKey(this, this.config, 'orgAgentTypeName', orgAgentType)
        }
        // // 配置了account的绑定关系，则回填到指定的属性上
        // if (this.config.hasOwnProperty('orgLegalPersonName')) {
        //   const orgLegalPersonName = user.map(i => i.orgLegalPersonName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgLegalPersonName', orgLegalPersonName)
        // }
        // if (this.config.hasOwnProperty('orgLegalPersonTel')) {
        //   const orgLegalPersonTel = user.map(i => i.orgLegalPersonTel).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgLegalPersonTel', orgLegalPersonTel)
        // }
        if (this.config.hasOwnProperty('orgJoinDate')) {
          let orgJoinDate = user.map(i => i.orgJoinDate).join(',')
          utils.setValueByConfigKey(this, this.config, 'orgJoinDate', Number(orgJoinDate))
        }
        if (this.config.hasOwnProperty('province')) {
          const province = user
            .map(i => {
              if (i.orgRegionPidsName) {
                return i.orgRegionPidsName.split('.')[1]
              } else {
                return ''
              }
            })
            .join(',')
          utils.setValueByConfigKey(this, this.config, 'province', province)
        }
        // if (this.config.hasOwnProperty('orgAddress')) {
        //   const orgAddress = user.map(i => i.orgAddress).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgAddress', orgAddress)
        // }
        // if (this.config.hasOwnProperty('orgMarketRank')) {
        //   const orgMarketRank = user.map(i => i.orgMarketRank).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgMarketRank', orgMarketRank)
        // }
        // if (this.config.hasOwnProperty('orgBelongClassifyName')) {
        //   const orgBelongClassifyName = user.map(i => i.orgBelongClassifyName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgBelongClassifyName', orgBelongClassifyName)
        // }
        // if (this.config.hasOwnProperty('orgBelongClassifySalesName')) {
        //   const orgBelongClassifySalesName = user.map(i => i.orgBelongClassifySalesName).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgBelongClassifySalesName', orgBelongClassifySalesName)
        // }
        // if (this.config.hasOwnProperty('orgK3Code')) {
        //   const orgK3Code = user.map(i => i.orgK3Code).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgK3Code', orgK3Code)
        // }
        // if (this.config.hasOwnProperty('orgK3Name')) {
        //   const orgK3Name = user.map(i => i.orgK3Name).join(',')
        //   utils.setValueByConfigKey(this, this.config, 'orgK3Name', orgK3Name)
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
