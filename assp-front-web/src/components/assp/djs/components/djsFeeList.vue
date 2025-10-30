<template>
  <div style="width: 602px;">
    <el-button
      type="text"
      size="small"
      @click="addRow"
      v-if="!disabled && tableData.length < maxSize"
      >添加</el-button
    >
    <el-table :data="tableData" border>
      <el-table-column
        v-if="type == '1'"
        prop="marketLevel"
        label="适用级别"
        width="300"
      >
        <template #default="{ row, $index }">
          <el-select
            v-model="row.marketLevel"
            placeholder="请选择适用级别"
            style="width: 276px"
            size="small"
            multiple
            :disabled="disabled"
          >
            <el-option
              v-for="item in availableOptions($index)"
              :key="item.value"
              :value="item.value"
              :label="item.label"
            ></el-option>
          </el-select>
          <span
            slot="suffix"
            style="color: red;"
            v-if="!row.marketLevel || !row.marketLevel.length"
            >请选择适用级别</span
          >
        </template>
      </el-table-column>
      <el-table-column v-else prop="name" label="目标达成激励" width="300">
        <template slot-scope="scope">
          <el-input
            v-model="scope.row.name"
            placeholder="请输入目标达成激励"
            maxlength="30"
            show-word-limit
            :disabled="disabled"
          />
          <span slot="suffix" style="color: red;" v-if="!scope.row.name"
            >请输入目标达成激励</span
          >
        </template>
      </el-table-column>
      <el-table-column prop="cost" label="费用(元)" width="220">
        <template slot-scope="scope">
          <el-input
            v-model="scope.row.cost"
            placeholder="请输入费用"
            @input="validateCost(scope.row)"
            :disabled="disabled"
          >
          </el-input>
          <span
            slot="suffix"
            style="color: red;"
            v-if="!scope.row.cost || scope.row.costInvalid"
            >请输入0 ~ 99999.99之间的金额</span
          >
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80" align="center">
        <template slot-scope="scope" v-if="!disabled">
          <el-button type="text" size="small" @click="deleteRow(scope.$index)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
export default {
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    value: {
      type: String,
      default: "[]"
    },
    type: {
      type: String,
      default: "1"
    },
    maxSize: {
      type: Number,
      default: 50
    }
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler(newVal) {
        if (!newVal) {
          this.tableData = [];
        } else if (newVal !== JSON.stringify(this.tableData)) {
          this.tableData = JSON.parse(newVal);
          if (this.type === "1") {
            this.tableData.forEach(item => {
              item.marketLevel = item.marketLevel.split(",");
            });
          }
        }
      }
      // },
      // tableData: {
      //   deep: true,
      //   handler(newVal) {
      //     if (this.value !== JSON.stringify(this.newVal))
      //       this.$emit("input", JSON.stringify(newVal));
      //   }
    }
  },
  data() {
    return {
      tableData: [],
      marketLevelList: [
        { label: "A1级别", value: "A1" },
        { label: "A2级别", value: "A2" },
        { label: "A3级别", value: "A3" },
        { label: "B1级别", value: "B1" },
        { label: "B2级别", value: "B2" },
        { label: "B3级别", value: "B3" },
        { label: "C1级别", value: "C1" },
        { label: "C2级别", value: "C2" },
        { label: "C3级别", value: "C3" },
        { label: "C4级别", value: "C4" },
        { label: "D级别", value: "D" },
        { label: "特级级别", value: "特级" }
      ]
    };
  },
  methods: {
    addRow() {
      if (this.type == "1") {
        this.tableData.push({
          marketLevel: [],
          cost: ""
        });
      } else {
        this.tableData.push({
          name: "",
          cost: ""
        });
      }
    },
    deleteRow(index) {
      this.tableData.splice(index, 1);
    },
    getData() {
      let data = [];
      const nameAttr = this.type == "1" ? "marketLevel" : "name";
      const flag = this.tableData.some(item => {
        if (item[nameAttr] && item.cost && !item.costInvalid) {
          let newItem = { cost: item.cost };
          if (this.type == "1") {
            newItem.marketLevel = item.marketLevel.join(",");
          } else {
            newItem.name = item.name;
          }
          data.push(newItem);
          return false;
        }
        return true;
      });
      return flag ? null : data;
    },
    validateCost(row) {
      const value = row.cost;
      // 允许空值
      if (!value) {
        row.costInvalid = false;
        return;
      }

      // 正则表达式：0-99999.99 (允许小数点后两位)
      const regex = /^(0|[1-9]\d{0,4})(\.\d{1,2})?$/;
      if (!regex.test(value)) {
        row.costInvalid = true;
        return;
      }

      // 转换为数值验证范围
      const num = parseFloat(value);
      if (num < 0 || num > 99999.99) {
        row.costInvalid = true;
        return;
      }

      row.costInvalid = false;
      row.cost = value;
    },
    // 获取当前可用的选项（排除其他行已选的）
    availableOptions(currentIndex) {
      const usedValues = this.tableData
        .filter((_, index) => index !== currentIndex)
        .flatMap(row => row.marketLevel);
      return this.marketLevelList.filter(
        opt => !usedValues.includes(opt.value)
      );
    }
  }
};
</script>
