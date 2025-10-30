<template>
  <div class="op-intervals-select">
    <template v-if="showDayStart.includes(mathSymbol) || !mathSymbol">
      <el-input-number
        v-model="dayStart" 
        placeholder="天" 
        clearable
        class="controls" 
        :controls="false"
        :min="0"
        :max="999"
      />
      <span class="unit">天</span>
      <el-input-number 
        v-model="hourStart" 
        placeholder="时" 
        clearable
        class="controls" 
        :controls="false"
        :min="0"
        :max="23"
      />
      <span class="unit">时</span>
    </template>
    <el-select class="controlsSelect" v-model="mathSymbol" placeholder="关系符号" clearable @change="handleMathSymbolChange">
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <template v-if="showDayEnd.includes(mathSymbol) || !mathSymbol">
      <el-input-number
        v-model="dayEnd" 
        placeholder="天" 
        clearable
        class="controls" 
        :controls="false"
        :min="0"
        :max="999"
      />
      <span class="unit">天</span>
      <el-input-number
        v-model="hourEnd" 
        placeholder="时" 
        clearable
        class="controls" 
        :controls="false"
        :min="0"
        :max="23"
      />
      <span class="unit">时</span>
    </template>
  </div>
</template>

<script>
export default {
  name: "intervalsSelect",
  data() {
    return {
      options: [
        { label: '< x', value: '< x' },
        { label: '≤ x', value: '≤ x' },
        { label: 'x <', value: 'x <' },
        { label: 'x ≤', value: 'x ≤' },
        { label: '< x <', value: '< x <' },
        { label: '< x ≤', value: '< x ≤' },
        { label: '≤ x <', value: '≤ x <' },
        { label: '≤ x ≤', value: '≤ x ≤' }
      ],
      showDayStart: ['< x', '≤ x', '< x <', '< x ≤', '≤ x <', '≤ x ≤'],
      showDayEnd: ['x <', 'x ≤','< x <', '< x ≤', '≤ x <', '≤ x ≤'],
      dayStart: null,
      hourStart: null,
      dayEnd: null,
      hourEnd: null,
      mathSymbol: null
    }
  },
  methods: {
    getInterval() {
      if (!this.mathSymbol) {
        return { valid: true, data: null };
      }
      if (['< x', '≤ x'].includes(this.mathSymbol)) {
        const dataTime = (this.dayStart || 0) * 24 * 60 * 60 + (this.hourStart || 0) * 60 * 60
        let mathSymbol = this.mathSymbol
        if (mathSymbol === '≤ x') {
          mathSymbol= "x >="
        } else if (mathSymbol === '< x') {
          mathSymbol= "x >"
        }
        return { valid: true, data: `${mathSymbol} ${dataTime}` }
      } else if (['x <', 'x ≤'].includes(this.mathSymbol)) {
        const dataTime = (this.dayEnd || 0) * 24 * 60 * 60 + (this.hourEnd || 0) * 60 * 60
        let mathSymbol = this.mathSymbol
        if (mathSymbol === 'x ≤') {
          mathSymbol= "x <="
        }
        return { valid: true, data: `${mathSymbol} ${dataTime}` }
      } else {
        const dataTimeStart = (this.dayStart || 0) * 24 * 60 * 60 + (this.hourStart || 0) * 60 * 60
        const dataTimeEnd = (this.dayEnd || 0) * 24 * 60 * 60 + (this.hourEnd || 0) * 60 * 60
        if (dataTimeStart > dataTimeEnd) {
          return { valid: false, error: '开始时间不能大于结束时间' };
        } else {
          let mathSymbol = this.mathSymbol
          if (mathSymbol === '< x <') {
            return { valid: true, data: `x > ${dataTimeStart} && x < ${dataTimeEnd}` }
          } else if (mathSymbol === '< x ≤') {
            return { valid: true, data: `x > ${dataTimeStart} && x <= ${dataTimeEnd}` }
          } else if (mathSymbol === '≤ x <') {
            return { valid: true, data: `x >= ${dataTimeStart} && x < ${dataTimeEnd}` }
          } else if (mathSymbol === '≤ x ≤') {
            return { valid: true, data: `x >= ${dataTimeStart} && x <= ${dataTimeEnd}` }
          }
        }
      }
    },
    handleMathSymbolChange() {
      if (!this.mathSymbol) {
        this.dayStart = null;
        this.hourStart = null;
        this.dayEnd = null;
        this.hourEnd = null;
      }
    }
  }
};
</script>
<style lang="scss" scoped>
.op-intervals-select {
  display: flex;
  align-items: center;
  width: 100%;
  ::v-deep .controls {
    width: 100%;
    max-width: 70px;
    input {
      text-align: center;
      border-radius: 0;
    }
  }
  .unit {
    height: 30px;
    line-height: 30px;
    display: inline-block;
    border: 1px solid #dcdfe6;
    background-color: #efefef;
    padding: 0 5px;
  }
  .controlsSelect {
    width: 120px;
    border-radius: 0;
    input {
      border-radius: 0;
    }
  }
}
</style>
