<template>
  <div class="inputs">
    <div>
      <el-input
        placeholder="请选择"
        v-model="value || selectors.shopName"
        :disabled="true"
      >
        <el-button v-if="permission !== 'r'" slot="append" @click="showDialog"
          >{{ selectors.shopName ? "修改" : "选择" }}门店</el-button
        >
      </el-input>
    </div>
    <input
      type="hidden"
      v-model="value"
      v-validate="inputValidate"
      :name="inputName"
    />
    <ht-field-tail
      v-if="isShowShopSelectError"
      :fieldName="inputName"
      :inputValue="value"
    />
    <!-- 弹出层 -->
    <van-popup
      v-model="dialogVisible"
      position="bottom"
      :style="{ height: '80%' }"
      closeable
      :close="handleDialogCancel"
    >
      <SelectShopList
        :isDialog="true"
        :isInvented="isInvented"
        :ganged="ganged"
        @handleDialogSure="handleDialogSure"
      >
      </SelectShopList>
    </van-popup>
  </div>
</template>
<script>
import utils from "@third-part/hotent-ui/src/utils.js";
import { setTimeout } from "timers";
import SelectShopList from "@/components/assp/SelectShopList.vue";
import { mapState } from "vuex";
import { Popup, Field } from "vant";
export default {
  name: "op-shop-selector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: {
      type: String,
      default: "请输入内容"
    },
    permission: {
      type: String,
      default: "w",
      validator: function(value) {
        return ["b", "w", "r", "n"].indexOf(value) !== -1;
      }
    },

    isDialog: {
      type: Boolean,
      default: false
    },
    roleTreeSupportFilter: {
      type: Boolean,
      default: false
    },
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false
    },
    isInvented: {
      type: Boolean,
      default: false
    },
    labelName: {
      type: String,
      default: "门店名称"
    }
  },
  components: { SelectShopList, [Popup.name]: Popup, [Field.name]: Field },
  data() {
    return {
      inputSuffixHeight: 32,
      defaultExpandedKeys: ["-1"],
      selectors: {},
      dialogVisible: false,
      currentDemension: null,
      activeName: "org",
      showSelectShop: false
    };
  },
  computed: {
    ...mapState({
      isShowShopSelectError: state => state.oftenFlow.isShowShopSelectError
    }),
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      return utils.addRequiredOrNot(this.permission, this.validate, this);
    },
    tips: function() {
      if (this.inputWriteable) {
        return this.value ? "点击可修改" : "点击可选择门店";
      } else {
        return "";
      }
    },
    inputName: function() {
      return utils.getName() + "-" + this.labelName;
    }
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function(newVal) {
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", newVal.shopId);
        }
        if (this.config.hasOwnProperty("orgId")) {
          utils.setValueByConfigKey(this, this.config, "orgId", newVal.orgId);
        }
        if (this.config.hasOwnProperty("shopNo")) {
          utils.setValueByConfigKey(this, this.config, "shopNo", newVal.shopNo);
        }
        if (this.config.hasOwnProperty("shopAddr")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopAddr",
            newVal.shopLocationAddress
          );
        }
        if (this.config.hasOwnProperty("shopType")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopType",
            newVal.shopTypeName
          );
        }
        if (this.config.hasOwnProperty("shopDecorateType")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopDecorateType",
            newVal.shopDecorateTypeName
          );
        }
        if (this.config.hasOwnProperty("shopDoorsArea")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopDoorsArea",
            newVal.shopDoorsArea
          );
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.$emit("valueChange", newVal);
        this.calacInputSuffixHeight();
        if (this.$refs.inputEl) {
          this.$refs.inputEl.focus();
          this.$refs.inputEl.blur();
        }
      }, 10);
    },
    value: function() {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit();
    },
    dialogVisible: function(newVal) {
      this.$store.dispatch("form/setIsShowFlowBtn", !newVal);
    }
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit();
  },
  created() {
    this.$validator = this.$root.$validator;
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit() {},
    showDialog() {
      if (!this.inputWriteable) {
        return;
      }
      this.dialogVisible = true;
    },
    handleClose(done) {
      //this.$refs.selector.onHide()
      done && done();
    },
    handleDialogSure(data) {
      this.dialogVisible = false;
      this.selectors = data;
      this.$emit("onConfirm", this.selectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    handleRemove(item) {
      this.selectors.remove(item);
      this.valueInit();
      this.$emit("onRemove");
    },
    clear() {
      this.selectors = [];
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return;
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5;
      } else {
        this.inputSuffixHeight = 30;
      }
    },
    toSelectShop() {
      this.isDialog = true;
    }
  }
};
</script>
<style lang="scss" scoped>
.inputs {
  display: block;
}
.el-input__suffix-inner {
  padding-left: 6px;
  border-left: 1px solid #dcdfe6;
  color: var(--primary-color);
}
.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid="true"] {
  border-color: #f56c6c;
}

>>> .el-dialog__header {
  background: #f8f8f8;
  padding: 10px 20px;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}

>>> .el-dialog__title {
  font-size: 15px;
  color: #333;
}

>>> .el-dialog__headerbtn {
  top: 14px;
}

>>> .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 10px;
}

>>> .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-scrollbar__wrap {
  overflow-x: hidden;
}

>>> .el-collapse-item__wrap {
  height: calc(100% - 500px);
}

.enable {
  background-color: #efefef;
}
::v-deep .el-dialog__body {
  padding-top: 0;
}
::v-deep .el-input.is-disabled .el-input__inner {
  background-color: unset;
  color: #606266;
}
</style>
