<template>
  <div :style="warpStyle" :class="itemClass">
    <el-form-item
      v-if="isShowBusinessCategory"
      :label="businessCategoryAttr.label || '业务分类'"
      prop="businessCategory"
    >
      <ht-select
        v-model="businessCategory"
        :permission="businessCategoryAttr.permission || 'w'"
        :style="businessCategoryAttr.style || {}"
        :options="businessCategoryOptions"
        :props="{ key: 'value', value: 'label' }"
        :placeholder="businessCategoryAttr.placeholder || '请选择业务分类'"
        :filterable="businessCategoryAttr.filterable || true"
        @change="handleBusinessCategoryChange"
      />
    </el-form-item>
    <el-form-item
      :label="businessLineAttr.lable || '所属事业部'"
      props="businessLine"
    >
      <ht-select
        v-model="businessOnlineId"
        :permission="businessLineAttr.permission || 'w'"
        :style="businessLineAttr.style || {}"
        :options="marketClassify"
        :props="{ key: 'businessLineId', value: 'businessLine' }"
        :placeholder="businessLineAttr.placeholder || '请选择事业部'"
        :filterable="businessLineAttr.filterable || true"
        :clearable="defaultShow == 0"
      />
    </el-form-item>
    <el-form-item
      v-if="!hideDjType"
      :label="djTypeAttr.label || '点将类型'"
      props="djType"
    >
      <ht-select
        v-model="djType"
        :permission="djTypeAttr.permission || 'w'"
        :style="djTypeAttr.style || {}"
        :options="djsTypeSelect"
        :props="{ key: 'djType', value: 'djTypeName' }"
        :placeholder="djTypeAttr.placeholder || '请选择点将类型'"
        :filterable="djTypeAttr.filterable || true"
        :clearable="defaultShow < 2"
      />
    </el-form-item>
    <el-form-item
      :label="flowAttr.label || '所属流程'"
      v-if="showFlow"
      prop="flowKey"
    >
      <ht-select
        v-model="flowKey"
        :style="flowAttr.style || {}"
        :permission="flowAttr.permission || 'w'"
        :options="flowList"
        :props="{ key: 'flowDefKey', value: 'flowDefName' }"
        :placeholder="flowAttr.placeholder || '请选择所属流程'"
        :filterable="flowAttr.filterable || true"
        :clearable="defaultShow < 3"
      />
    </el-form-item>
  </div>
</template>
<script>
import utils from "@/utils.js";
export default {
  name: "eipDjRelatSelector",
  props: {
    value: {
      type: Object,
      default() {
        return {};
      }
    },
    warpStyle: {
      type: Object,
      default() {
        return { display: "inline-block" };
      }
    },
    isShowFlow: Boolean, //是否显示所属流程
    isShowBusinessCategory: Boolean, //是否显示业务分类
    isOneline: Boolean, //是否为同一行
    hideDjType: Boolean, //隐藏点将类型
    businessLineAttr: {
      type: Object,
      default() {
        return {};
      }
    },
    businessCategoryAttr: {
      type: Object,
      default() {
        return {};
      }
    },
    djTypeAttr: {
      type: Object,
      default() {
        return {};
      }
    },
    flowAttr: {
      type: Object,
      default() {
        return {};
      }
    },
    defaultShow: {
      type: Number,
      default: 0
    }, //0:全部默认不选中，1：事业线默认选中；2：点将类型默认选中(包含1)；3：点将流程默认选中(包含2)
    classifyList: Array, //事业线及点将类型
    getDataType: Array, //为空：获取全部事业线点将类型；下标[0]：获取主部门权限；下标[1]：以事业线管理员权限为主
    updateClassify: Function,
    isBPM: Boolean, //是否为BPM
    canGetFlowKey: Boolean //可以获取流程key
  },
  data() {
    return {
      businessOnlineId: this.value.businessOnlineId || "",
      djType: this.value.djType || "",
      flowKey: this.value.flowKey || "",
      allMarketClassify: [],
      marketClassify: [],
      djsTypeSelect: [],
      allFlowList: [],
      businessCategory: this.value.businessCategory || "dealer_to_group", // 新增业务分类
      businessCategoryOptions: [
        { label: "经销商对集团内部", value: "dealer_to_group" },
        { label: "集团内部对集团内部", value: "group_to_group" }
      ]
    };
  },
  computed: {
    showFlow() {
      return (
        this.isShowFlow && ["OP-CXFZ0"].indexOf(this.businessOnlineId) != -1
      );
    },
    curData() {
      return {
        businessCategory: this.businessCategory || "",
        businessOnlineId: this.businessOnlineId || "",
        djType: this.djType || "",
        flowKey: this.flowKey || ""
      };
    },
    flowList() {
      var flowList = [];
      if (!this.djType) flowList = this.allFlowList;
      else {
        this.allFlowList.forEach(item => {
          if (item.djType == this.djType) {
            flowList.push(item);
          }
        });
      }
      return flowList;
    },
    itemClass() {
      if (this.isOneline) {
        return this.showFlow ? "averWidth" : "averWidth1";
      }
      return "";
    }
  },
  watch: {
    value(newVal) {
      if (
        this.businessCategory != newVal.businessCategory ||
        this.businessOnlineId != newVal.businessOnlineId ||
        this.djType != newVal.djType ||
        this.flowKey != newVal.flowKey
      ) {
        this.businessCategory = newVal.businessCategory || "dealer_to_group";
        this.businessOnlineId = newVal.businessOnlineId || "";
        this.djType = newVal.djType || "";
        this.flowKey = newVal.flowKey || "";
      }
    },
    curData: {
      handler(newVal) {
        this.$emit("input", newVal);
      },
      immediate: true,
    },
    businessOnlineId(newVal) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (this.marketClassify[i].businessLineId == newVal) {
          this.djsTypeSelect = this.marketClassify[i].djTypeList;
          this.djType =
            this.defaultShow > 1 && this.djsTypeSelect[0]
              ? this.djsTypeSelect[0].djType
              : "";
          break;
        }
      }
      this.getFlowList();
    },
    flowList(newVal) {
      if (this.defaultShow == 3 || (!this.showFlow && this.canGetFlowKey)) {
        if (this.flowKey) {
          for (let i = 0; i < newVal.length; i++) {
            if (this.flowKey == newVal[i].flowDefKey) return;
          }
        }
        this.flowKey = newVal[0] ? newVal[0].flowDefKey : "";
      } else {
        this.flowKey = "";
      }
    }
  },
  methods: {
    changeBusinessCategory(value) {
      this.businessCategory = value;
      this.getBusinessClassify(true);
    },
    initData() {
      this.initClassifyAndDjType();
      if (this.businessOnlineId) {
        this.$nextTick(() => {
          this.getFlowList();
        });
      }
    },
    initClassifyAndDjType() {
      if (!this.businessCategory) this.businessCategory = "dealer_to_group"
      this.businessOnlineId = ''
      this.djType = ''
      if (
        this.defaultShow &&
        !this.businessOnlineId &&
        this.marketClassify[0]
      ) {
        this.businessOnlineId = this.marketClassify[0].businessLineId;
      }
      if (this.businessOnlineId) {
        for (let i = 0; i < this.marketClassify.length; i++) {
          if (this.marketClassify[i].businessLineId == this.businessOnlineId) {
            this.djsTypeSelect = this.marketClassify[i].djTypeList;
            if (this.defaultShow > 1) {
              if (!this.djType && this.djsTypeSelect[0]) {
                this.djType = this.djsTypeSelect[0].djType;
              }
            }
            break;
          }
        }
      }
    },
    getFlowList() {
      if (this.showFlow || this.canGetFlowKey) {
        this.$http
          .get(
            "${portal}/assp/flowSelect/v1/getByOrgBelongMarketClassify?orgBelongMarketClassify=" +
              this.businessOnlineId
          )
          .then(res => {
            this.allFlowList = res.data.state ? res.data.value : [];
          });
      }
    },
    getSelectData() {
      return {
        businessCategory: this.businessCategory,
        businessCategoryName: this.filterItem(
          this.businessCategoryOptions,
          this.businessCategory,
          "value",
          "label"
        ),
        businessLineId: this.businessOnlineId,
        businessLine: this.filterItem(
          this.marketClassify,
          this.businessOnlineId,
          "businessLineId",
          "businessLine"
        ),
        djType: this.djType,
        djTypeName: this.filterItem(
          this.djsTypeSelect,
          this.djType,
          "djType",
          "djTypeName"
        ),
        flowDefKey: this.flowKey,
        flowDefName: this.filterItem(
          this.flowList,
          this.flowKey,
          "flowDefKey",
          "flowDefName"
        )
      };
    },
    filterItem(list, value, attr, backAttr) {
      if (!list) return "";
      for (let i = 0; i < list.length; i++) {
        if (list[i][attr] == value) {
          return list[i][backAttr];
        }
      }
      return "";
    },
    getBusinessClassify(isUpdate = false) {
      if (!isUpdate) {
        let isOnlyJtnbdj = true;
        this.allMarketClassify.forEach(item => {
          if (item.djTypeList.some(dj => dj.djType !== 'JTNBDJ')) {
            isOnlyJtnbdj = false;
          }
        });
        if (isOnlyJtnbdj) {
          this.businessCategory = 'group_to_group';
          this.businessCategoryOptions = this.businessCategoryOptions.filter(item => item.value === 'group_to_group');
        }
        let isOnlyOther = true;
        this.allMarketClassify.forEach(item => {
          if (item.djTypeList.some(dj => dj.djType === 'JTNBDJ')) {
            isOnlyOther = false;
          }
        });
        if (isOnlyOther) {
          this.businessCategory = 'dealer_to_group';
          this.businessCategoryOptions = this.businessCategoryOptions.filter(item => item.value === 'dealer_to_group');
        }
      }
      this.marketClassify = this.allMarketClassify.map(item => {
        if (item.djTypeList && Array.isArray(item.djTypeList)) {
          let filteredDjTypeList = []
          if (this.businessCategory === 'dealer_to_group') {
            filteredDjTypeList = item.djTypeList.filter(dj => dj.djType != 'JTNBDJ');
          } else {
            filteredDjTypeList = item.djTypeList.filter(dj => dj.djType === 'JTNBDJ');
          }
          if (filteredDjTypeList.length > 0) {
            return {
              ...item,
              djTypeList: filteredDjTypeList
            };
          }
        }
        return null;
      }).filter(item => item !== null);
      if (isUpdate) {
        this.initClassifyAndDjType();
        this.updateClassify && this.updateClassify(this.marketClassify);
      }
    },
    handleBusinessCategoryChange() {
      this.getBusinessClassify(true);
    }
  },
  mounted() {
    if (this.classifyList && this.classifyList.length) {
      this.marketClassify = utils.deepClone(this.classifyList);
      this.initData();
    } else {
      this.$store
        .dispatch(
          this.getDataType
            ? this.isBPM
              ? "ucenterDic/BPMClassifyAndDjType"
              : "ucenterDic/myClassifyAndDjType"
            : "ucenterDic/allClassifyAndDjType",
          this.getDataType
        )
        .then(resp => {
          this.marketClassify = resp;
          this.allMarketClassify = resp;
          if (this.isShowBusinessCategory) {
            this.getBusinessClassify();
          }
          this.updateClassify && this.updateClassify(this.marketClassify);
          this.initData();
        });
    }
  }
};
</script>
<style lang="scss" scoped>
.averWidth,
.averWidth1 {
  width: 100%;
  display: inline-block;
}
@mixin elFormItem {
  box-sizing: border-box;
  display: inline-block;
}
.averWidth .el-form-item {
  @include elFormItem;
  width: 25%;
}
.averWidth1 .el-form-item {
  @include elFormItem;
  width: 33.3%;
}
</style>
