<template>
  <div class="inputs">
    <div>
      <el-input placeholder="请选择" v-model="value" disabled>
        <el-button slot="append" v-if="inputWriteable" @click="showDialog">{{
          selectors.length ? "修改" : "选择"
        }}</el-button>
        <el-button slot="append" v-else @click="toDetail">查看</el-button>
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
      :style="{ height: '100%' }"
      closeable
      :close="handleDialogCancel"
    >
      <RecordList
        :isDialog="true"
        :ganged="ganged"
        :isInvented="isInvented"
        @handleDialogSure="handleDialogSure"
      >
      </RecordList>
    </van-popup>
  </div>
</template>
<script>
import utils from "@third-part/hotent-ui/src/utils.js";
import { setTimeout } from "timers";
import RecordList from "@/components/assp/RecordList.vue";
import { mapState } from "vuex";
import { Popup, Field } from "vant";
export default {
  name: "record-instance-selector",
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
      default: "标题"
    }
  },
  components: { RecordList, [Popup.name]: Popup, [Field.name]: Field },
  data() {
    return {
      inputSuffixHeight: 32,
      defaultExpandedKeys: ["-1"],
      selectors: [],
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
        return this.value ? "点击可修改" : "点击可选择";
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
      const item = newVal.length && newVal[0];
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("instId")) {
          utils.setValueByConfigKey(this, this.config, "instId", item.instId);
        }
        if (this.config.hasOwnProperty("instSubject")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "instSubject",
            item.instSubject
          );
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        console.log("xxx", newVal);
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
    valueInit() {
      let tmpAry = [];
      if (this.value) {
        let idAry = [],
          nameAry = [];
        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (this.config.hasOwnProperty("instId")) {
            let idVal = utils.getValueByConfigKey(this, this.config, "instId");
            if (idVal) {
              idAry = idVal.split(",").trim();
            }
          }
          // 配置了name绑定关系，则获取 instSubject 的值
          if (this.config.hasOwnProperty("instSubject")) {
            let nameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "instSubject"
            );
            if (nameVal) {
              nameAry = nameVal.split(",").trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(",").trim();
        valAry.forEach((m, index) => {
          let item = { instSubject: m };
          if (idAry.length > index) {
            item["instId"] = idAry[index];
          }
          if (nameAry.length > index) {
            item["instSubject"] = nameAry[index];
          }

          tmpAry.push(item);
        });
      }
      // 对数组做深度对比，如果值不完全相等，则进行赋值操作
      if (!utils.arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry;
      }
    },
    showDialog() {
      if (!this.inputWriteable) {
        return;
      }
      this.dialogVisible = true;
    },
    toDetail() {
      if (!this.selectors.length) return;
      this.$router.push(
        `/inst/${this.selectors[0].instId}/request?hideProcess=true`
      );
    },
    handleClose(done) {
      //this.$refs.selector.onHide()
      done && done();
    },
    handleDialogSure(data) {
      this.dialogVisible = false;
      this.selectors = [data];
      const value = this.selectors.extractByKey("instSubject").join();
      this.$emit("onConfirm", value);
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
