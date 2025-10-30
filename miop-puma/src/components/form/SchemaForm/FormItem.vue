<template>
  <!-- TODO: 改成render方法 -->
  <el-form-item
    :label="item.label"
    :label-width="item.labelWidth ? item.labelWidth : !item.label ? '0' : labelWidth"
    :prop="item.key"
    v-if="!item.hidden"
    :class="{ 'padding-top-2': true, 'op-schema-item': true }"
  >
    <el-input
      clearable
      v-if="item.type === 'input'"
      @change="item.change ? item.change() : (_) => {}"
      @input="item.input ? item.input() : (_) => {}"
      @blur="item.blur ? item.blur() : () => {}"
      v-bind="$attrs"
      :maxlength="item.maxlength"
      :precision="item.precision"
      :disabled="item.disabled"
      :readonly="item.readonly"
      :type="item.subtype"
      :min="item.min"
      :max="item.max"
      :autosize="{ minRows: 4 }"
      :placeholder="item.placeholder"
      v-on="$listeners"
    >
    </el-input>

    <el-input-number
      v-else-if="item.type === 'number'"
      :min="item.min"
      :max="item.max"
      v-bind="$attrs"
      v-on="$listeners"
    ></el-input-number>

    <el-switch v-else-if="item.type === 'switch'" v-bind="$attrs" v-on="$listeners"></el-switch>

    <el-rate
      v-else-if="item.type === 'rate'"
      v-bind="$attrs"
      :colors="['#99A9BF', '#F7BA2A', '#FF9900']"
      text-color="#ff9900"
      v-on="$listeners"
    ></el-rate>

    <el-color-picker v-else-if="item.type === 'color'" v-bind="$attrs" :color-format="item.format" v-on="$listeners">
    </el-color-picker>

    <el-slider v-else-if="item.type === 'slider'" v-bind="$attrs" :range="item.isRange" v-on="$listeners"></el-slider>

    <el-radio-group class="w-full" v-else-if="item.type === 'radio'" v-bind="$attrs" v-on="$listeners">
      <component
        v-for="o in item.options"
        :is="item.button ? 'el-radio-button' : 'el-radio'"
        :key="o.value"
        :label="o.value"
        :disabled="item.disabled"
        :border="item.border"
        >{{ o.label }}</component
      >
    </el-radio-group>

    <el-checkbox-group
      class="w-full"
      v-else-if="item.type === 'checkbox'"
      @change="item.change ? item.change() : (_) => {}"
      v-bind="$attrs"
      v-on="$listeners"
    >
      <component
        v-for="o in item.options || []"
        :is="item.button ? 'el-checkbox-button' : 'el-checkbox'"
        :key="o.value"
        :disabled="o.disabled"
        :label="o.value"
        :border="item.border"
        >{{ o.label }}</component
      >
    </el-checkbox-group>

    <el-checkbox-group
      class="w-full"
      v-else-if="item.type === 'treeCheckbox'"
      @change="item.change ? item.change() : (_) => {}"
      v-bind="$attrs"
      v-on="$listeners"
    >
      <div v-for="o in item.options || []" :key="o.label">
        <span v-text="o.label" class="op-tree-check-title"></span>
        <component
          v-for="k in o.children || []"
          :is="item.button ? 'el-checkbox-button' : 'el-checkbox'"
          :key="k.value"
          :disabled="k.disabled"
          :label="k.value"
          :border="item.border"
          >{{ k.label }}</component
        >
      </div>
    </el-checkbox-group>

    <el-select
      class="w-full"
      v-else-if="item.type === 'select'"
      @change="item.change ? item.change() : (_) => {}"
      v-bind="$attrs"
      v-on="$listeners"
      :disabled="item.disabled"
      :clearable="item.clearable"
      :multiple="item.mutiple || item.multiple"
      :filterable="item.filterable"
    >
      <el-option
        v-for="o in item.options"
        :key="o.value"
        :label="o[item.itemLabel] || o.label"
        :value="o[item.itemValue] || o.value"
        :disabled="o.disabled"
      >
      </el-option>
    </el-select>

    <el-cascader
      class="w-full"
      v-else-if="item.type === 'cascader'"
      v-bind="$attrs"
      :options="item.options"
      :clearable="true"
      v-on="$listeners"
    ></el-cascader>

    <el-time-picker
      style="width: 100%"
      v-else-if="item.type === 'time'"
      :format="item.valueFormat"
      v-bind="$attrs"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      v-on="$listeners"
      :disabled="item.disabled"
    >
    </el-time-picker>
    <el-date-picker
      style="width: 100%"
      v-else-if="item.type === 'date'"
      :type="item.subtype"
      :format="item.viewFormat || 'yyyy-MM-dd'"
      :value-format="item.valueFormat || 'timestamp'"
      :picker-options="item.pickerOptions || {}"
      v-bind="$attrs"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      :placeholder="item.placeholder || item.label || '选择日期'"
      v-on="$listeners"
      :disabled="item.disabled"
    ></el-date-picker>
    <el-date-picker
      style="width: 100%"
      v-else-if="item.type === 'datetime'"
      :type="item.type"
      :value-format="item.valueFormat || 'timestamp'"
      :picker-options="item.pickerOptions || {}"
      v-bind="$attrs"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      :placeholder="item.placeholder || item.label || '选择日期'"
      v-on="$listeners"
      :disabled="item.disabled"
    ></el-date-picker>

    <!-- <richtext v-else-if="item.type === 'richtext'" v-bind="$attrs" v-on="$listeners"></richtext> -->

    <span v-else-if="item.type === 'text'" v-bind="$attrs" v-on="$listeners" v-text="$attrs.value"></span>

    <el-button v-else-if="item.type === 'button'" :type="item.subtype" :disabled="item.disabled" @click="item.onClick">
      {{ item.text }}
    </el-button>

    <range-item v-else-if="item.type === 'range'" v-bind="$attrs" v-on="$listeners"></range-item>

    <date-range-item v-else-if="item.type === 'daterange'" v-bind="$attrs" v-on="$listeners"></date-range-item>

    <div style="height: 1px" v-else-if="item.type === 'placeholder'"></div>

    <op-file-upload
      v-else-if="item.type === 'img'"
      v-bind="$attrs"
      v-on="$listeners"
      business-type="Public"
    ></op-file-upload>

    <span v-else>未知控件类型</span>
    <div class="op-tips" v-if="item.tips" v-html="item.tips"></div>
  </el-form-item>
</template>
<script>
import RangeItem from './components/RangeItem.vue'
import DateRangeItem from './components/DateRangeItem.vue'
export default {
  components: { RangeItem, DateRangeItem },
  props: {
    formConfig: {
      type: Object,
      default: () => {},
    },
    item: {
      type: Object,
      default: () => {},
    },
    labelWidth: {
      type: String,
      default: '0',
    },
    clearValidate: {
      type: [Function, null],
      default: null,
    },
  },
  methods: {
    onRemoveHandle(file, fileList) {
      this.clearValidate()
      this.$emit('input', fileList)
    },

    onUploadChange(file, fileList) {
      this.clearValidate()
      this.$emit('input', fileList)
    },
  },
}
</script>
<style lang="postcss">
.padding-top-2 {
  padding-top: 8px;
}

.op-schema-item {
  .op-tips {
    font-size: 12px;
    color: #909399;
  }

  .op-tree-check-title {
    font-size: 14px;
    font-weight: 500;
    margin-right: 20px;
  }

  .el-date-editor--daterange.el-input__inner {
    width: 100%;
  }
}
</style>
