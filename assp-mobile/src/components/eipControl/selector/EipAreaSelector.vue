<template>
  <div class="eip-area-selector">
    <op-region-select
      v-model="localValue"
      :disabled="
        permission === 'r'
      "
      :is-show-country="single"
      @chooseRegionData="getRegionData"
    ></op-region-select>
  </div>
</template>

<script>
import utils from "@/hotent-ui-util.js";
export default {
  name: "EipAreaSelector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    isInvented: Boolean,
    selectCurrent: Boolean,
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      localValue: this.value
    };
  },
  watch: {
    value: {
      handler(newVal) {
        this.localValue = newVal;
      },
      immediate: true
    },
    localValue(newVal) {
      // 国家的时候没返回名称，需要单独处理
      if (newVal.length === 1) {
        this.getRegionData(newVal)
      }
      this.$emit("input", newVal);
    }
  },
  methods: {
    getRegionData(val) {
      if (this.config.hasOwnProperty("areaName")) {
        utils.setValueByConfigKey(
          this,
          this.config,
          "areaName",
          val.pidsName ? val.pidsName : val
        );
      }
    }
  }
};
</script>

<style scoped>
.eip-area-selector {
  /* width: 100%; */
  border-radius: 4px;
  border: 1px solid #DCDFE6;
  padding: 0 10px;
  text-align: left;
}
</style>
