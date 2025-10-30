<template>
  <div class="op-intervals-select">
    <template v-if="!disabled">
      <el-input-number
        v-show="!minDiasbled"
        v-model="intervalsVal.value[0]"
        class="control"
        :controls="false"
        :disabled="minDiasbled"
        :precision="precision"
        :min="min ? min : -Infinity"
        placeholder="
      请输入数值"
        clearable
        @change="handleChange('min')"
      ></el-input-number>
      <el-select v-model="intervalsVal.type" class="control" clearable placeholder="选择关系符号" @change="handleSignSelect">
        <el-option v-for="item of options" :key="item.value" :label="item.label" :value="item.value"></el-option>
      </el-select>
      <el-input-number
        v-show="!maxDiasbled"
        v-model="intervalsVal.value[1]"
        class="control"
        :controls="false"
        :precision="precision"
        :disabled="maxDiasbled"
        :max="max ? max : Infinity"
        clearable
        placeholder="请输入数值"
        @change="handleChange('max')"
      ></el-input-number>
    </template>
    <template v-else>
      <div>{{ text }}</div>
    </template>
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import props from '../props'
import { objectRender } from '../core/index'
import { useIntervalsVal } from '../hooks/useIntervalsVal'
export default defineComponent({
  name: 'OpIntervalsSelect',
  props: { ...props },
  setup(props) {
    const { options, intervalsVal, minDiasbled, maxDiasbled, text, setInnerValue, handleSignChange, handleError } = useIntervalsVal(props)

    const handleSignSelect = (val) => {
      handleSignChange(val)
      handleChange('sign')
    }
    const handleChange = (type) => {
      let str = ''
      handleError(type)
      if (intervalsVal.value.type) {
        str = objectRender(intervalsVal.value, props.infiniteStr)
      }
      setInnerValue(str, intervalsVal.value)
    }

    return {
      intervalsVal,
      options,
      minDiasbled,
      maxDiasbled,
      text,

      handleChange,
      handleSignSelect
    }
  }
})
</script>
<style lang="postcss" scoped>
.op-intervals-select {
  display: flex;
  width: 100%;
  .control {
    width: 100%;
    min-width: 120px;
  }
}
</style>
