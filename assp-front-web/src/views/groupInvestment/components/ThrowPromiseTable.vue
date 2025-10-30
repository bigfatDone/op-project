<template>
  <div>
    <div class="table-title">
      广告投放计划/承诺
    </div>
    <div style="margin-top:15px">
      <op-table
        :data="tableData"
        :maxHeight="500"
        style="margin-left: 150px;width: 50%;"
      >
        <op-column type="index" width="50" label="序号"></op-column>
        <op-column
          label="投放截止日期"
          v-if="isGetField('placementDeadline', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('placementDeadline', 'required')"
                >*</span
              >
              <span>投放截止日期</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialAdvertisingList.' +
                  scope.$index +
                  '.placementDeadline'
              "
              :rules="{
                required: isGetField('placementDeadline', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-date-picker
                :disabled="getDisabled"
                style="width: 95%;"
                v-model="tableData[scope.$index].placementDeadline"
                type="date"
                placeholder="选择日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="投放最低金额(万元)"
          v-if="isGetField('minPlacementAmount', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('minPlacementAmount', 'required')"
                >*</span
              >
              <span>投放最低金额(万元)</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialAdvertisingList.' +
                  scope.$index +
                  '.minPlacementAmount'
              "
              :rules="{
                required: isGetField('minPlacementAmount', 'required'),
                message: '请输入',
                trigger: ['blur', 'change']
              }"
            >
              <el-input-number
                :disabled="getDisabled"
                :precision="2"
                :min="1"
                :max="9999999.99"
                v-model="tableData[scope.$index].minPlacementAmount"
              ></el-input-number>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="投放类型"
          v-if="isGetField('placementType', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('placementType', 'required')"
                >*</span
              >
              <span>投放类型</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialAdvertisingList.' + scope.$index + '.placementType'
              "
              :rules="{
                required: isGetField('placementType', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].placementType"
                placeholder="请选择"
                clearable
                filterable
              >
                <el-option
                  v-for="item in optionsList.throwType"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <el-button
              :disabled="getDisabled"
              type="text"
              size="small"
              @click="handleClick('delete', scope)"
              >删除</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-button
        :disabled="getDisabled"
        style="margin: 15px 0 0 150px;"
        size="mini"
        icon="el-icon-plus"
        type="primary"
        @click="handleClick('add')"
        >新增
      </el-button>
    </div>
  </div>
</template>
<script>
import { throwType } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "ThrowPromiseTable",
  props: {
    value: {
      type: Array,
      default: () => []
    },
    getDisabled: {
      type: undefined || Boolean,
      default: () => undefined
    },
    permissionMap: {
      type: Object,
      default: () => {}
    }
  },
  setup(props, { emit }) {
    const permissionMap = computed(() => props.permissionMap);
    const columns = ref({
      placementDeadline: null,
      minPlacementAmount: undefined,
      placementType: null
    });
    const optionsList = ref({
      throwType: throwType
    });
    const tableData = computed({
      get: function() {
        if (props.value && props.value.length > 0) {
          props.value.forEach(i => {
            i.minPlacementAmount || (i.minPlacementAmount = undefined);
          });
        }
        return props.value;
      },
      set: function(val) {
        emit("input", val);
      }
    });
    function handleClick(type, scope) {
      if (type == "add") {
        if (tableData.value.length >= 20) {
          Message.warning("最多添加20条");
          return;
        }
        tableData.value.push(JSON.parse(JSON.stringify(columns.value)));
      } else if (type == "delete") {
        tableData.value.splice(scope.$index, 1);
      }
    }
    function chooseRegionData(pids, pidsName) {
      console.log(pids, pidsName);
    }
    /**
     *
     * @param {*} fieldKey
     * @param {*} type visible 是否可见，required 是否必填
     * @returns
     */
    function isGetField(fieldKey, type = "visible") {
      const config =
        permissionMap.value[`potentialAdvertisingList.${fieldKey}`];
      if (type === "required") {
        return config.required === true;
      }
      return config && config.permission && config.permission.FORM === "w";
    }
    return {
      tableData,
      optionsList,
      isGetField,

      handleClick,
      chooseRegionData
    };
  }
});
</script>
<style lang="scss" scoped>
.table-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  margin-left: 42px;
  margin-top: 15px;
}
::v-deep {
  .column-row .column-cell .cell {
    padding-bottom: 5px;
  }
  .el-table th div {
    line-height: 20px;
    height: 20px;
  }
}
</style>
