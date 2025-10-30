<script>
export default {
  name: "OrderType",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      list: ["质量类", "服务类"]
    };
  },
  computed: {
    valueArray: {
      get: function() {
        console.log(this.value.split("|"));
        return this.value.split("|");
      },
      set: function(val) {
        this.$emit("update", val);
      }
    }
  },
  methods: {
    setValue(text, index) {
      this.list[index] = this.valueArray.includes(text) ? "" : text;
      this.valueArray = this.list.filter(_ => !!_).join("|");
    }
  }
};
</script>

<template>
  <div class="">
    <el-button
      :type="valueArray.includes('质量类') ? 'primary' : ''"
      @click="setValue('质量类', 0)"
      >质量类</el-button
    >
    <el-button
      :type="valueArray.includes('服务类') ? 'primary' : ''"
      @click="setValue('服务类', 1)"
      >服务类</el-button
    >
  </div>
</template>

<style scoped></style>
