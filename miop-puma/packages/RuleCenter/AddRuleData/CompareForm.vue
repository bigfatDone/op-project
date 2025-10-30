<template>
  <div>
    <el-col :span="24" v-for="item of formConfig" :key="item.key">
      <el-row>
        <el-form-item :label="item.label" :rules="item.rules" :error="item.error" style="padding-top: 8px">
          <el-col :span="5">
            <el-select
              v-model="form[item.key].type"
              placeholder="请选择关系"
              clearable
              @change="handleSignChange($event, form[item.key])"
            >
              <el-option v-for="sign of signList" :key="sign.value" :label="sign.label" :value="sign.value"></el-option>
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-select v-model="form[item.key].val[0]" placeholder="" v-if="item.type === 'select'">
              <el-option v-for="val in item.options" :key="val" :label="val" :value="val"> </el-option>
            </el-select>
            <el-date-picker
              v-else-if="item.type === 'date'"
              type="datetime"
              value-format="yyyy-MM-dd hh:mm:ss"
              v-model="form[item.key].val[0]"
              placeholder="请选择时间"
            >
            </el-date-picker>
            <el-input v-model="form[item.key].val[0]" type="number" v-else></el-input>
          </el-col>
          <el-col :span="8" v-if="form[item.key].type === 'between'">
            <el-select v-model="form[item.key].val[1]" placeholder="" v-if="item.type === 'select'">
              <el-option v-for="val in item.options" :key="val" :label="val" :value="val"> </el-option>
            </el-select>
            <el-date-picker
              v-else-if="item.type === 'date'"
              type="datetime"
              value-format="yyyy-MM-dd hh:mm:ss"
              v-model="form[item.key].val[1]"
              placeholder="请选择时间"
            >
            </el-date-picker>
            <el-input v-model="form[item.key].val[1]" v-else type="number"></el-input>
          </el-col>
          <el-col :span="2" v-if="form[item.key].type === 'between'"> 之间 </el-col>
        </el-form-item>
      </el-row>
    </el-col>
  </div>
</template>
<script>
import { signList } from '../sign'
export default {
  props: {
    formConfig: {
      type: Array,
      default: () => [],
    },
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
  computed: {
    form: {
      get() {
        return this.value
      },
    },
  },
  watch: {
    value: {
      deep: true,
      handler(val) {
        this.checkError()
      },
    },
  },
  methods: {
    handleSignChange(val, form) {
      form.val = []
    },
    handleInput(val, key) {
      console.log({ val, key })
    },
    checkError() {
      let isError = false
      this.formConfig.forEach((item) => {
        if (
          item.rules.required &&
          (!this.form[item.key].type || !(this.form[item.key].val.length > 0 && this.form[item.key].val[0]))
        ) {
          this.$set(item, 'error', item.rules.required ? item.rules.message : '')
          isError = true
        } else {
          this.$set(item, 'error', '')
        }
      })
      return isError
    },
    validate() {
      return new Promise((resolve, reject) => {
        if (this.checkError()) {
          reject('schemaFormChild: false')
        } else {
          resolve('schemaFormChild: true')
        }
      })
    },
  },
}
</script>
