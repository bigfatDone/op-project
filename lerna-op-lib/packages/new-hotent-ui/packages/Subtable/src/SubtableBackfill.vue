<template>
  <span></span>
</template>
<script>
import utils from '../../../src/utils.js'
import CustomQuery from '../../../src/services/CustomQuery'

export default {
  name: 'HtSubtableBackfill',
  props: {
    customQuery: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  mounted() {
    const pInst = utils.getOnlineFormInstance(this)
    let readyLoad = true
    if (
      this.customQuery.path &&
      this.customQuery.alias &&
      this.customQuery.conditionfield.length > 0
    ) {
      pInst.$watch(
        this.customQuery.path,
        newV => {
          if (newV && newV.length >= 1 && readyLoad) {
            let params = this.prepareLoadParams(
              newV,
              this.customQuery.conditionfield
            )
            readyLoad = false
            CustomQuery.load(this.customQuery.alias, params).then(data => {
              this.backfill(newV, data)
              setTimeout(() => {
                readyLoad = true
              }, 800)
            })
          }
        },
        { immediate: true }
      )
    }
  },
  methods: {
    backfill(subArr, rows) {
      if (this.customQuery.resultfield) {
        subArr.forEach(subRow => {
          let dbData = rows.filter(row => {
            return (
              row[this.customQuery.conditionfield[0].field] ==
              subRow[this.customQuery.conditionfield[0].fieldPath]
            )
          })
          if (dbData[0]) {
            this.customQuery.resultfield.forEach(setting => {
              if (setting.fieldPath) {
                subRow[setting.fieldPath] = dbData[0][setting.field]
              }
            })
          }
        })
      }
      eval('(pInst.' + this.customQuery.path + '=subArrTemp)')
    },
    // 准备查询参数
    prepareLoadParams: function(subArr, condition) {
      let params = {}
      if (condition && !utils.isEmpty(condition)) {
        Object.keys(condition).forEach(k => {
          let val = subArr.extractByKey(condition[k]['fieldPath'])
          if (!utils.isEmpty(val)) {
            params[condition[k]['field']] = val.join(',')
          }
        })
      }
      return params
    },
  },
}
</script>
