<template>
  <div :style="domStyle">
    <div
      v-for="(item, index) in seleList"
      :class="typeVal == item.value ? 'timeSeleItem hasCho' : 'timeSeleItem'"
      :key="index"
      @click="changeVal(item.value)"
    >
      {{ item.name }}
    </div>
    <el-date-picker
      v-show="typeVal == 1"
      v-model="timeVal"
      type="daterange"
      value-format="yyyy-MM-dd"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
    >
    </el-date-picker>
  </div>
</template>
<script>
import moment from "moment";
export default {
  name: "BSTimeSelector",
  props: {
    domStyle: {
      type: String,
      default: "display: inline-block; margin-right: 15px;"
    },
    value: {
      type: Array,
      default: () => {
        return [];
      }
    }
  },
  computed: {
    timeVal: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  data() {
    return {
      seleList: [
        { name: "全部", value: 0 },
        { name: "近7天", value: -7 },
        { name: "近一个月", value: -30 },
        { name: "近一年", value: -365 },
        { name: "其他统计时间", value: 1 }
      ],
      typeVal: 0
    };
  },
  methods: {
    changeVal(value) {
      if (value == this.typeVal) return;
      this.typeVal = value;
      this.$emit("changeType", value);
      if (value == 1) return;
      if (value == 0) this.timeVal = [];
      else this.timeVal = [this.getDay(value), this.getDay(0)];
    },
    getDay(day) {
      return day
        ? moment(new Date().getTime() + 24 * 60 * 60 * 1000 * day).format(
            "YYYY-MM-DD"
          )
        : moment(new Date().getTime()).format("YYYY-MM-DD");
    }
  }
};
</script>
<style lang="scss" scoped>
.timeSeleItem {
  display: inline-block;
  margin-right: 20px;
  cursor: pointer;
}
.timeSeleItem:hover {
  color: #f59a23;
}
.hasCho {
  cursor: default;
  color: #f59a23;
}
</style>
