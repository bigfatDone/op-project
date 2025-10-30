<template>
  <div>
    <div class="table-title">
      布局计划/承诺
    </div>
    <div style="margin-top:15px">
      <op-table
        :data="tableData"
        :maxHeight="500"
        style="margin-left: 150px;width: 90%;"
      >
        <op-column type="index" width="50" label="序号"></op-column>
        <op-column
          label="店面地址"
          width="350"
          v-if="isGetField('storeAddressCode', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('storeAddressCode', 'required')"
                >*</span
              >
              <span>店面地址</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.storeAddressCode'
              "
              :rules="{
                required: isGetField('storeAddressCode', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <op-region-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].storeAddressCode"
                @chooseRegionData="pid => chooseRegionData(pid, scope.$index)"
                :type="3"
              ></op-region-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="店面详细地址"
          width="250"
          v-if="isGetField('detailedStoreAddress', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('detailedStoreAddress', 'required')"
                >*</span
              >
              <span>店面详细地址</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.detailedStoreAddress'
              "
              :rules="{
                required: isGetField('detailedStoreAddress', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input
                :disabled="getDisabled"
                v-model="tableData[scope.$index].detailedStoreAddress"
                type="textarea"
                :autosize="{ minRows: 1, maxRows: 3 }"
                placeholder="请输入内容"
                maxlength="100"
              ></el-input>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="整改类型"
          width="150"
          v-if="isGetField('renovationType', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('renovationType', 'required')"
                >*</span
              >
              <span>整改类型</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.renovationType'
              "
              :rules="{
                required: isGetField('renovationType', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].renovationType"
                placeholder="请选择"
                clearable
                filterable
                @change="
                  value => {
                    changeSelect(
                      value,
                      scope.$index,
                      'renovationTypeName',
                      'reformtype'
                    );
                  }
                "
              >
                <el-option
                  v-for="item in optionsList.reformtype"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="店面性质"
          width="150"
          v-if="isGetField('storeNature', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('storeNature', 'required')"
                >*</span
              >
              <span>店面性质</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.storeNature'
              "
              :rules="{
                required: isGetField('storeNature', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].storeNature"
                placeholder="请选择"
                clearable
                filterable
                @change="
                  value => {
                    changeSelect(
                      value,
                      scope.$index,
                      'storeNatureName',
                      'storeNature'
                    );
                  }
                "
              >
                <el-option
                  v-for="item in optionsList.storeNature"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="承接老商店面名称"
          width="250"
          v-if="isGetField('oldStoreName', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('oldStoreName', 'required')"
                >*</span
              >
              <span>承接老商店面名称</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.oldStoreName'
              "
              :rules="{
                required: isGetField('oldStoreName', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input
                :disabled="getDisabled"
                v-model="tableData[scope.$index].oldStoreName"
                placeholder="请输入承接老商店面名称"
                type="textarea"
                :autosize="{ minRows: 1, maxRows: 3 }"
                maxlength="100"
              ></el-input>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="店面属性"
          width="150"
          v-if="isGetField('storeChannel', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('storeChannel', 'required')"
                >*</span
              >
              <span>店面属性</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.storeChannel'
              "
              :rules="{
                required: isGetField('storeChannel', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].storeChannel"
                placeholder="请选择"
                clearable
                filterable
                @change="
                  value => {
                    changeSelect(
                      value,
                      scope.$index,
                      'storeChannelName',
                      'shopChannel'
                    );
                  }
                "
              >
                <el-option
                  v-for="item in optionsList.shopChannel"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="店面类型"
          width="150"
          v-if="isGetField('storeType', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('storeType', 'required')"
                >*</span
              >
              <span>店面类型</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.storeType'"
              :rules="{
                required: isGetField('storeType', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-select
                :disabled="getDisabled"
                v-model="tableData[scope.$index].storeType"
                placeholder="请选择"
                clearable
                filterable
                @change="
                  value => {
                    changeSelect(
                      value,
                      scope.$index,
                      'storeTypeName',
                      'shopType'
                    );
                  }
                "
              >
                <el-option
                  v-for="item in optionsList.shopType"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="人员配置要求"
          width="250"
          v-if="isGetField('staffingRequirements', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('staffingRequirements', 'required')"
                >*</span
              >
              <span>人员配置要求</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.staffingRequirements'
              "
              :rules="{
                required: isGetField('staffingRequirements', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input
                :disabled="getDisabled"
                v-model="tableData[scope.$index].staffingRequirements"
                type="textarea"
                :autosize="{ minRows: 1, maxRows: 3 }"
                placeholder="请输入内容"
                maxlength="1000"
              ></el-input>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="计划开店面积(m²)"
          width="150"
          v-if="isGetField('plannedStoreArea', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('plannedStoreArea', 'required')"
                >*</span
              >
              <span>计划开店面积(m²)</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' + scope.$index + '.plannedStoreArea'
              "
              :rules="{
                required: isGetField('plannedStoreArea', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input-number
                :disabled="getDisabled"
                :precision="2"
                :min="1"
                :max="9999999.99"
                v-model="tableData[scope.$index].plannedStoreArea"
              ></el-input-number>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="最低店面面积要求(m²)"
          width="160"
          v-if="isGetField('minStoreAreaRequirement', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('minStoreAreaRequirement', 'required')"
                >*</span
              >
              <span>最低店面面积要求(m²)</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.minStoreAreaRequirement'
              "
              :rules="{
                required: isGetField('minStoreAreaRequirement', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input-number
                :disabled="getDisabled"
                :precision="2"
                :min="1"
                :max="9999999.99"
                v-model="tableData[scope.$index].minStoreAreaRequirement"
              ></el-input-number>
            </el-form-item>
          </template>
        </op-column>
        <op-column
          label="开店/整改截止时间"
          width="180"
          v-if="isGetField('openingOrRenovationDeadline', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('openingOrRenovationDeadline', 'required')"
                >*</span
              >
              <span>开店/整改截止时间</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.openingOrRenovationDeadline'
              "
              :rules="{
                required: isGetField('openingOrRenovationDeadline', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-date-picker
                :disabled="getDisabled"
                style="width: 95%;"
                v-model="tableData[scope.$index].openingOrRenovationDeadline"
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
          label="展示设计点将截止时间"
          width="180"
          v-if="isGetField('displayDesignDeadline', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('displayDesignDeadline', 'required')"
                >*</span
              >
              <span>展示设计点将截止时间</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.displayDesignDeadline'
              "
              :rules="{
                required: isGetField('openingOrRenovationDeadline', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-date-picker
                :disabled="getDisabled"
                style="width: 95%;"
                v-model="tableData[scope.$index].displayDesignDeadline"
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
          label="完成下样截止时间"
          width="180"
          v-if="isGetField('sampleCompletionDeadline', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('sampleCompletionDeadline', 'required')"
                >*</span
              >
              <span>完成下样截止时间</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.sampleCompletionDeadline'
              "
              :rules="{
                required: isGetField('sampleCompletionDeadline', 'required'),
                message: '请选择',
                trigger: ['blur', 'change']
              }"
            >
              <el-date-picker
                :disabled="getDisabled"
                style="width: 95%;"
                v-model="tableData[scope.$index].sampleCompletionDeadline"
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
          label="本年度最低回款目标(万元)"
          width="180"
          v-if="isGetField('annualMinReturnTarget', 'visible')"
        >
          <template slot="header">
            <div>
              <span
                style="color: red;"
                v-if="isGetField('annualMinReturnTarget', 'required')"
                >*</span
              >
              <span>本年度最低回款目标(万元)</span>
            </div>
          </template>
          <template slot-scope="scope">
            <el-form-item
              label-width="0"
              :prop="
                'potentialStoreLayoutList.' +
                  scope.$index +
                  '.annualMinReturnTarget'
              "
              :rules="{
                required: isGetField('annualMinReturnTarget', 'required'),
                message: '请输入内容',
                trigger: ['blur', 'change']
              }"
            >
              <el-input-number
                :disabled="getDisabled"
                :precision="2"
                :min="1"
                :max="9999999.99"
                v-model="tableData[scope.$index].annualMinReturnTarget"
              ></el-input-number>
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
import { brandCategories, storeNature } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "PlanPromiseTable",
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
    const {
      getDictData,
      ROOT_ASSP_reform_type,
      ROOT_ASSP_shop_channel,
      ROOT_ASSP_new_shop_type
    } = useDictData([
      "ROOT_ASSP_reform_type",
      "ROOT_ASSP_shop_channel",
      "ROOT_ASSP_new_shop_type"
    ]);
    getDictData();
    const columns = ref({
      storeAddress: null,
      storeAddressCode: null,
      detailedStoreAddress: null,
      renovationTypeName: null,
      renovationType: null,
      storeNatureName: null,
      storeNature: null,
      oldStoreName: null,
      storeChannelName: null,
      storeChannel: null,
      storeTypeName: null,
      storeType: null,
      staffingRequirements: null,
      plannedStoreArea: undefined,
      minStoreAreaRequirement: undefined,
      openingOrRenovationDeadline: null,
      displayDesignDeadline: null,
      sampleCompletionDeadline: null,
      annualMinReturnTarget: undefined
    });
    const optionsList = ref({
      brandCategories: brandCategories,
      reformtype: ROOT_ASSP_reform_type,
      storeNature: storeNature,
      shopChannel: ROOT_ASSP_shop_channel,
      shopType: ROOT_ASSP_new_shop_type
    });
    const tableData = computed({
      get: function() {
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
    function chooseRegionData(pid, index) {
      console.log(pid, index);
      tableData.value[index].storeAddress = pid.pidsName;
    }
    function changeSelect(value, index, name, alias) {
      const peek = optionsList.value[alias].find(item => item.value == value);
      if (peek) {
        tableData.value[index][name] = peek.label;
      } else {
        tableData.value[index][name] = "";
      }
    }
    /**
     *
     * @param {*} fieldKey
     * @param {*} type visible 是否可见，required 是否必填
     * @returns
     */
    function isGetField(fieldKey, type = "visible") {
      if (permissionMap.value === undefined) {
        return false;
      }
      const config =
        permissionMap.value[`potentialStoreLayoutList.${fieldKey}`];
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
      chooseRegionData,
      changeSelect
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
