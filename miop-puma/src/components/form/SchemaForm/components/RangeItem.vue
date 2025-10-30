<template>
  <el-row>
    <el-col :span="5">
      <el-select v-model="value.type" placeholder="请选择关系" clearable @change="handleSignChange">
        <el-option v-for="sign of signList" :key="sign.value" :label="sign.label" :value="sign.value"></el-option>
      </el-select>
    </el-col>
    <el-col :span="8">
      <el-input v-model="value.val[0]" type="number"></el-input>
    </el-col>
    <el-col :span="8">
      <el-input v-model="value.val[1]" type="number" v-if="filterSign(value.type)"></el-input>
    </el-col>
  </el-row>
</template>
<script>
import { signList } from '../../../../../packages/RuleCenter/sign.js'
export default {
  name: 'range-item',
  props: {
    value: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      signList: signList,
    }
  },
  methods: {
    handleSignChange() {
      this.value.val = []
    },
    filterSign(sign) {
      return sign.length > 3 ? true : false
    },
  },
}
</script>
