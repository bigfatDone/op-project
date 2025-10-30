<template>
  <el-col class="search-field__container" :span="colSpanVal">
    <div
      :style="{ width: labelWidth + 'px' }"
      class="field-label-panel"
      :class="{ 'is-align-right': isAlignRight }"
    >
      <label v-if="label" v-ellipsis :title="label" class="search-field-label">
        {{ label }}
      </label>
    </div>
    <div
      :style="{ width: `calc(100% - ${labelWidth + 30}px)` }"
      class="field-input-panel"
      :class="{ 'unset-width': isAlignRight }"
    >
      <template v-if="!hasDefaultSlot">
        <ht-input
          v-if="type == 'text'"
          v-model="data"
          :placeholder="placeholder"
        ></ht-input>
        <ht-date
          v-if="type == 'date'"
          v-model="data"
          :value-format="valueFormat"
          :placeholder="placeholder"
          :default-time="defaultTime"
        />
        <el-date-picker
          v-if="type == 'daterange'"
          v-model="data"
          size="small"
          type="daterange"
          :default-time="['00:00:00', '23:59:59']"
          :value-format="valueFormat"
          align="right"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
        ></el-date-picker>
        <ht-select
          v-if="type == 'select'"
          v-model="data"
          :placeholder="placeholder"
          :options="options"
          :props="props"
        ></ht-select>
      </template>
      <slot v-else></slot>
    </div>
  </el-col>
</template>
<script>
import emitter from '../../../src/mixins/emitter.js'

export default {
  name: 'HtTableSearchField',
  componentName: 'HtTableSearchField',
  mixins: [emitter],
  props: {
    value: [String, Number, Boolean, Object, Array],
    defaultTime: {
      type: String,
      default: '00:00:00',
    },
    isAlignRight: {
      type: Boolean,
      default: false,
    },
    span: {
      type: Number,
      default: 0,
    },
    prop: {
      type: String,
      required: true,
    },
    props: {
      type: Object,
      default: null,
    },
    operation: {
      type: String,
      default: 'LIKE',
      validator: value =>
        [
          'EQUAL',
          'EQUAL_IGNORE_CASE',
          'LESS',
          'GREAT',
          'LESS_EQUAL',
          'GREAT_EQUAL',
          'NOT_EQUAL',
          'LIKE',
          'LEFT_LIKE',
          'RIGHT_LIKE',
          'IS_NULL',
          'NOTNULL',
          'IN',
          'BETWEEN',
        ].indexOf(value) != -1,
    },
    relation: {
      type: String,
      default: 'AND',
      validator: value => ['AND', 'OR'].indexOf(value) != -1,
    },
    label: String,
    type: {
      type: String,
      default: 'text',
      validator: value =>
        ['text', 'date', 'daterange', 'select'].indexOf(value) != -1,
    },
    options: Array,
    placeholder: {
      type: String,
      default() {
        return `请输入${this.label}`
      },
    },
    valueFormat: {
      type: String,
      default: 'yyyy-MM-dd HH:mm:ss',
    },
  },
  data() {
    return {
      data: null,
      colspan: 8,
      labelWidth: 70,
      pickerOptions: {
        shortcuts: [
          {
            text: '最近一周',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            },
          },
        ],
      },
    }
  },
  computed: {
    hasDefaultSlot() {
      return this.$slots.default && this.$slots.default.length > 0
    },
    colSpanVal() {
      return this.span > 0 ? this.span : this.colspan
    },
  },
  watch: {
    data: function(newVal) {
      this.handleInputChange(newVal)
    },
    value: function(newVal) {
      this.handleInputChange(newVal)
    },
  },
  created() {
    this.$on('input-reset', () => {
      this.data = null
    })
    this.$on('panel-props', (m, n) => {
      this.labelWidth = m
      this.colspan = n
    })
  },
  mounted() {
    // 挂载完成后，将本实例注册到高级搜索面板对应的搜索条件列表中
    this.dispatch('HtTableSearchPanel', 'field-loaded', [this])
  },
  methods: {
    handleInputChange(inputVal) {
      this.dispatch('HtTableSearchPanel', 'input-change', [
        {
          value: inputVal,
          operation: this.operation,
          relation: this.relation,
        },
        this.prop,
      ])
    },
  },
}
</script>
<style lang="scss" scoped>
.search-field__container {
  margin-bottom: 8px;
  height: 32px;
}

.field-label-panel,
.field-input-panel {
  display: inline-block;
}
.is-align-right {
  text-align: right;
  width: unset !important;
}
.unset-width {
  width: unset !important;
  max-width: unset !important;
  margin-right: 20px;
}
.field-input-panel {
  max-width: 500px;
}

.field-input-panel > .inputs {
  display: block;
}

.field-input-panel > .inputs ::v-deep .el-input__inner {
  border-radius: 0;
}

.search-field-label {
  display: inline-block;
  max-width: calc(100% - 10px);
  line-height: 100%;

  &::after {
    content: ':';
  }
}
::v-deep .el-date-editor.el-input {
  width: 100%;
}
::v-deep .el-date-editor--daterange {
  width: 100% !important;
}
</style>
