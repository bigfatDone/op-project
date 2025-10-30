<template>
  <div class="inputs">
    <ht-select
      style="width:100%;"
      :validate="validate"
      :options="selectlist"
      :name="inputName"
      v-model="inputVal"
      size="small"
      clearable
      :props="{ key: 'value', value: 'label' }"
      :placeholder="placeholder"
      :filterable="filterable"
      reserve-keyword
      :multiple="multiple"
      ref="dicSelect"
      @focus="selectFocus"
      @blur="selectBlur"
      :permission="permission_sub"
    >
      <template>
        <el-option
          v-for="item in this.selectlist"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </template>
    </ht-select>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import row_read_only from '@/mixins/row-read-only.js'
export default {
  name: 'eip-dic',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'dickey',
    'bind',
    'styles',
    'filterable',
    'setFirstOptionVal',
    'placeholder',
    'multiple',
  ],
  mixins: [sub_pio_mixin, row_read_only], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub_sub）
  data() {
    return {
      selectlist: [],
      valueDesc: '',
      newValidate: null,
      filterFunc: null,
    }
  },
  computed: {
    inputVal: {
      get: function() {
        if (utils.isEmpty(this.value)) {
          return ''
        }
        return this.value
      },
      set: function(val) {
        this.$emit('input', val)
      },
    },
    inputName: function() {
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
  },
  methods: {
    clear() {
      this.$emit('input', '')
      this.$refs.elTree.setCurrentNode({})
    },
    setDefaultValue(val) {
      if (val) {
        this.inputVal = val
      } else {
        if (
          (this.setFirstOptionVal || this.selectlist.length === 1) &&
          !this.value
        ) {
          this.setFirstVal()
        }
      }
    },
    setFirstVal() {
      const _firstVal =
        this.selectlist.length > 0 ? this.selectlist[0].value : ''
      this.inputVal = _firstVal
    },
    loadOptions(key, reset) {
      this.$store.dispatch('webFormUcenterDic/getUcDics', [key]).then(res => {
        this.selectlist = res
        // 根据脚本过滤静态选项
        if (this.filterFunc) {
          this.selectlist = this.filterFunc(this.selectlist)
        }
        if (reset) {
          this.setFirstVal()
        } else {
          this.setDefaultValue()
        }
      })
    },
    selectFocus() {
      if (this.selectlist.length === 0) {
        this.loadOptions()
      }
      this.$emit('focus')
    },
    selectBlur: function() {
      this.$emit('blur')
    },
  },
  mounted() {
    if (this.dickey) {
      this.loadOptions(this.dickey)
    }
    const _me = this
    const exp = this.bind
    if (exp) {
      const pInst = utils.getOnlineFormInstance(_me)

      _me.$watch('inputVal', function(newVal, oldVal) {
        if (newVal !== oldVal) {
          utils.setValueByPath(pInst, exp, newVal)
        }
      })
    }
  },
  created() {
    // this.inputName = this.name ? this.name : utils.getName()
    this.$validator = this.$root.$validator
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
