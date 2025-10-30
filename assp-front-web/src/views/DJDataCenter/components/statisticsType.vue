<template>
  <el-form-item :label="label">
    <ht-select
      v-model="curVal"
      placeholder="全部"
      :options="allTypes"
      :clearable="clearable"
    />
  </el-form-item>
</template>
<script>
export default {
  props: {
    value: Number,
    type: {
      type: String,
      default: "0"
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    curVal: {
      get: function () {
        return this.value;
      },
      set: function (val) {
        this.$emit("input", val);
      }
    }
  },
  data() {
    var labels = ["统计方式", "统计年份", "统计月份"];
    var allTypes = [];
    if (this.type == "0") {
      allTypes = [
        { key: 0, value: "申请时间" },
        { key: 1, value: "结束时间" }
      ];
    } else if (this.type == "1") {
      var year = parseInt(new Date().getFullYear());
      for (let i = 2020; i <= year; i++) {
        allTypes.push({ key: i, value: i });
      }
    } else if (this.type == "2") {
      for (let i = 1; i <= 12; i++) {
        allTypes.push({ key: i, value: `${i}月` });
      }
    }
    return {
      label: labels[this.type],
      allTypes: allTypes
    };
  }
};
</script>
