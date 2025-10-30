<template>
  <div class="multiple-search" :style="warpStyle">
    <el-input
      :placeholder="placeholder"
      v-model="value1"
      @blur="changeInput"
      @clear="setVal('')"
      clearable
    >
      <el-button
        slot="append"
        icon="el-icon-search"
        @click="dialogVisible = true"
        >批量</el-button
      >
    </el-input>
    <el-dialog :title="title" :visible.sync="dialogVisible" width="716px">
      <div style="margin-bottom: 10px;">{{ explain }}</div>
      <el-input
        type="textarea"
        :autosize="{ minRows: 8, maxRows: 16 }"
        :placeholder="placeholder"
        v-model="value2"
        @blur="blurInput"
        clearable
      >
      </el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="dialogVisible = false"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    value: {
      type: String,
      default: ""
    },
    searchName: {
      type: String,
      default: ""
    },
    maxNum: {
      type: Number,
      default: 500
    },
    warpStyle: {
      type: Object,
      default: () => {
        return {};
      }
    }
  },
  computed: {
    title() {
      return `批量查询${this.searchName}`;
    },
    explain() {
      return `多个${this.searchName}查询，请用换行或用“,”隔开，一次最多可搜索${this.maxNum}个${this.searchName}`;
    },
    placeholder() {
      return `请输入${this.searchName}`;
    }
  },
  data() {
    return {
      dialogVisible: false,
      value1: "",
      value2: ""
    };
  },
  methods: {
    blurInput() {
      let newArr = this.formartData(this.value2, /,|\n|，/);
      if (newArr.length) {
        this.value1 = newArr.join(", ");
      }
    },
    changeInput() {
      let newArr = this.formartData(this.value1, /,|，/);
      if (newArr.length) {
        this.value2 = newArr.join(", ");
      }
    },
    formartData(value, regular) {
      let val = "";
      let newArr = [];
      if (value) {
        let arr = value.split(regular);
        arr.forEach(item => {
          let newItem = item.trim();
          if (newItem) newArr.push(newItem);
        });
        if (newArr.length > this.maxNum) {
          this.$message({
            message: "最多只能输入500个",
            type: "warning"
          });
          newArr = newArr.slice(0, this.maxNum);
        }
        if (newArr.length) val = newArr.join(",");
      }
      this.$emit("input", val);
      return newArr;
    },
    setVal(val) {
      this.value1 = val;
      this.value2 = val;
      this.$emit("input", val);
    }
  }
};
</script>
<style>
.multiple-search {
  display: inline-table;
  width: 320px;
}
</style>
