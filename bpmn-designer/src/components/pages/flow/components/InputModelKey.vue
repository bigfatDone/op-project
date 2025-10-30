<script>
import Pinyin from "pinyin";

export default {
  name: "InputModelKey",
  model: {
    prop: 'value',
    event: 'input'
  },
  props: {
    value: {
      type: String,
      default: ""
    },
    usingPY: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      usingPYValue: true
    }
  },
  computed: {
    modelValue: {
      get: function () {
        return this.value;
      },
      set: function (val) {
        console.log('modelValue', val)
        this.$emit('input', val)
      }
    }
  },
  mounted() {
    this.usingPYValue = this.usingPY
  },
  methods: {
    updateValue(event) {
      this.modelValue = event
    },
    typingBySelf() {
      this.usingPYValue = !this.usingPYValue
    },
    // modelKey 仅支持字母数字下划线组合
    checkForModelKey(val) {
      const re = /^[A-Za-z0-9-\_]+$/;
      if (val && !re.test(val)) {
        this.__Error('识别编码仅支持字母数字下划线组合！');
      }
      return re.test(val);
    },
    toPinYin(str) {
      const py = Pinyin(str, {
        style: Pinyin.STYLE_FIRST_LETTER, // 设置拼音风格
        heteronym: true,
      });
      let PinYinString = ''
      if (Array.isArray(py)) {
        const pyStr = py.flat().join('');
        const isFix = this.checkForModelKey(pyStr);
        if (!isFix) return;
        this.usingPYValue = !!pyStr;
        if (!pyStr) return;
        PinYinString = pyStr.toUpperCase();
      }
      this.modelValue = PinYinString
      return PinYinString
    },
  }
}
</script>

<template>
  <el-input v-model="modelValue" :disabled="usingPYValue" @input="updateValue">
    <el-button slot="append" plain @click="typingBySelf">手动输入</el-button>
  </el-input>
</template>

<style scoped lang="scss">

</style>
