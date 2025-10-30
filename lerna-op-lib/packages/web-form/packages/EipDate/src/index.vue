<template>
  <div>
    <span v-if="bindPreAndSufFix">{{ bindPreAndSufFix.preFix }}</span>
    <template v-if="selectType == 'date'">
      <ht-date
        :style="{ width: width }"
        v-model="inputVal"
        :validate="inputValidate"
        :name="inputName"
        :showDate="showDate"
        :day="day"
        :currentDate="currentDate"
        :format="inputFormat"
        :model-expression="modelExpression"
        :value-format="format"
        :permission="permission_sub"
        v-if="inputWriteable"
      />
      <div v-else>{{ dateView }}</div>
    </template>
    <ht-time-select
      :style="{ width: width }"
      v-model="inputVal"
      :permission="permission_sub"
      :model-expression="modelExpression"
      :validate="inputValidate"
      :name="inputName"
      v-if="selectType == 'select'"
    />
    <ht-time-picker
      :style="{ width: width }"
      v-model="inputVal"
      :permission="permission_sub"
      :model-expression="modelExpression"
      :validate="inputValidate"
      :name="inputName"
      v-if="selectType == 'picker'"
    />
    <span v-if="bindPreAndSufFix">{{ bindPreAndSufFix.sufSix }}</span>
  </div>
</template>
<script>
import elementDate from 'element-ui/lib/utils/date'
import utils from '@/core/utils.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
// import req from '@/request.js'
export default {
  name: 'eip-date',
  props: [
    'width',
    'validate',
    'name',
    'value',
    'permission',
    'selectType',
    'showDate',
    'day',
    'inputFormat',
    'modelExpression',
    'format',
    'bindPreAndSufFixjson',
    'isServerDate',
  ],
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      currentDate: null, //当前时间
      type: 'datetime',
      compareType: 'daterangestart,daterangeend,datemorethan,datelessthan,',
      newValidate: null,
      bindPreAndSufFix: null,
    }
  },
  computed: {
    inputVal: {
      get: function () {
        if (this.value && this.inputFormat && this.inputFormat.indexOf('yyyy') > -1) {
          const _date = elementDate.parse(this.value, 'yyyy-MM-dd HH:mm:ss')
          return elementDate.format(_date, this.inputFormat)
        } else {
          return this.value
        }
      },
      set: function (val) {
        if (val && this.inputFormat && this.inputFormat.indexOf('yyyy') > -1) {
          const _date = elementDate.parse(val, this.inputFormat)
          val = elementDate.format(_date, 'yyyy-MM-dd HH:mm:ss')
        }
        this.$emit('input', val)
      },
    },
    dateView() {
      if (this.inputFormat && this.inputVal) {
        const _date = elementDate.parse(this.inputVal, this.inputFormat)
        return elementDate.format(_date, this.inputFormat)
      } else {
        return this.inputVal
      }
    },
    inputName: function () {
      let labeldesc = ''
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text
        return this.name ? this.name : utils.getName() + '-' + labeldesc
      } else {
        return this.name ? this.name : utils.getName()
      }
    },
    inputValidate: function () {
      if (this.newValidate) {
        return this.newValidate
      }
      return this.validate
    },
    inputWriteable: function () {
      return utils.getWriteable(this.permission_sub)
    },
  },
  created() {
    //判断是否获取服务器的当前时间并且当前值为空
    if (this.isServerDate && !this.value) {
      const this_ = this
      // req
      //   .get(
      //     window.context.uc +
      //       '/base/tools/v1/getCurrentDate?valFormat=' +
      //       this.inputFormat
      //   )
      //   .then(res => {
      //     if (res.data.state) {
      //       this_.currentDate = res.data.value
      //     }
      //   })
    }
  },
  mounted() {
    if (this.bindPreAndSufFixjson) {
      this.bindPreAndSufFix = JSON.parse(this.bindPreAndSufFixjson)
    }
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
