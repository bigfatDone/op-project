<template>
  <div class="inputs">
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
      v-if="!isDialog"
    >
      <div
        ref="tagSpans"
        style="width: calc(100% - 86px);"
        class="el-select__tags"
        :class="{ enable: !inputWriteable }"
      >
        <span>
          <template v-for="(item, index) in selectors">
            <span
              class="el-tag el-tag--info el-tag--small"
              @click.stop
              v-if="index === 0"
              :key="index"
            >
              <span class="el-select__tags-text">{{ item.instSubject }}</span>
              <i
                v-if="inputWriteable"
                class="el-tag__close el-icon-close"
                @click="handleRemove(item, index)"
              ></i>
            </span>
          </template>
          <span v-if="selectors.length > 1" class="more"
            >...等{{ selectors.length }}条</span
          >
        </span>
      </div>
      <div class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="value"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :class="{ enable: !inputWriteable }"
          :placeholder="placeholder"
          :style="{
            height: inputSuffixHeight + 'px'
          }"
        />
        <span class="el-input__suffix" v-if="inputWriteable">
          <span
            class="el-input__suffix-inner"
            :style="{
              fontSize: '14px',
              lineHeight: inputSuffixHeight + 'px'
            }"
          >
            {{ tips }}
          </span>
        </span>
      </div>
    </div>
    <ht-field-tail
      :fieldName="inputName"
      :inputValue="value"
      v-if="!isDialog"
    />
    <el-dialog
      title="选择事业部补贴填报"
      :visible.sync="dialogVisible"
      top="3vh"
      width="1340px"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-row>
        <instance-list
          ref="instanceList"
          :value="value"
          @handleDialogSure="handleDialogStaged"
        ></instance-list>
      </el-row>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure"
          >确 定</el-button
        >
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from "@/hotent-ui-util.js";
import { setTimeout } from "timers";
import InstanceList from "@/components/list/InstanceList.vue";

export default {
  name: "op-instance-selector",
  props: {
    validate: [String, Object],
    value: [String, Array],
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
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: { InstanceList },
  data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      defaultExpandedKeys: ["-1"],
      selectors: [],
      stagedSelectors: [],
      dialogVisible: false,
      currentDemension: null,
      activeName: "org"
    };
  },
  computed: {
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      return utils.addRequiredOrNot(this.permission, this.validate, this);
    },
    tips: function() {
      if (this.inputWriteable) {
        return this.value && this.value.length ? "点击可修改" : "点击可选择";
      } else {
        return "";
      }
    }
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function(newVal) {
      // console.log("xxxx", newVal);
      let ary = [],
        instIdAry = [],
        nameAry = [],
        taskStatusAry = [],
        orgNameAry = [],
        orgNoAry = [],
        classifyNameAry = [],
        instEndTimeAry = [];
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.instSubject);
          if (m.hasOwnProperty("instId")) {
            instIdAry.push(m.instId);
          }
          if (m.hasOwnProperty("instSubject")) {
            nameAry.push(m.instSubject);
          }
          if (m.hasOwnProperty("taskStatus")) {
            taskStatusAry.push(m.taskStatus);
          }
          if (m.hasOwnProperty("orgName")) {
            orgNameAry.push(m.orgName);
          }
          if (m.hasOwnProperty("orgNo")) {
            orgNoAry.push(m.orgNo);
          }
          if (m.hasOwnProperty("classifyName")) {
            classifyNameAry.push(m.classifyName);
          }
          if (m.hasOwnProperty("instEndTime")) {
            instEndTimeAry.push(m.instEndTime);
          }
        });
      }
      if (this.config) {
        // 配置了 instId 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("instId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "instId",
            instIdAry.join(",")
          );
        }
        // 配置了 instSubject 的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("instSubject")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "instSubject",
            nameAry.join(",")
          );
        }
        // 配置了 taskStatus 的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("taskStatus")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "taskStatus",
            taskStatusAry.join(",")
          );
        }

        // 配置了 orgName 的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("orgName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "orgName",
            orgNameAry.join(",")
          );
        }
        if (this.config.hasOwnProperty("orgNo")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "orgNo",
            orgNoAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("classifyName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "classifyName",
            classifyNameAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("instEndTime")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "instEndTime",
            instEndTimeAry.join(",")
          );
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        // this.$emit("valueChange", ary.join(","));
        this.calacInputSuffixHeight();
        if (this.$refs.inputEl) {
          this.$refs.inputEl.focus();
          this.$refs.inputEl.blur();
        }
      }, 10);
    },
    value: function(newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit();
    }
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit();
  },
  created() {
    this.inputName = this.name ? this.name : utils.getName();
    this.$validator = this.$root.$validator;
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit() {
      let tmpAry = [];
      if (this.value && this.value.length) {
        let ary = [],
          instIdAry = [],
          nameAry = [],
          taskStatusAry = [],
          orgNameAry = [],
          orgNoAry = [],
          classifyNameAry = [],
          instEndTimeAry = [];
        if (this.config) {
          // 配置了 id 绑定关系，则获取 id 的值
          if (this.config.hasOwnProperty("instId")) {
            let instId = utils.getValueByConfigKey(this, this.config, "instId");
            if (instId) {
              instIdAry = instId.split(",").trim();
            }
          }
          // 配置了 instSubject 绑定关系，则获取 instSubject 的值
          if (this.config.hasOwnProperty("instSubject")) {
            let instSubject = utils.getValueByConfigKey(
              this,
              this.config,
              "instSubject"
            );
            if (instSubject) {
              nameAry = instSubject.split(",").trim();
            }
          }

          // 配置了 taskStatus 绑定关系，则获取 taskStatus 的值
          if (this.config.hasOwnProperty("taskStatus")) {
            let taskStatusVal = utils.getValueByConfigKey(
              this,
              this.config,
              "taskStatus"
            );
            if (taskStatusVal) {
              taskStatusAry = taskStatusVal.split(",").trim();
            }
          }

          // 配置了 orgName 绑定关系，则获取 orgName 的值
          if (this.config.hasOwnProperty("orgName")) {
            let orgName = utils.getValueByConfigKey(
              this,
              this.config,
              "orgName"
            );
            if (orgName) {
              orgNameAry = orgName.split(",").trim();
            }
          }

          if (this.config.hasOwnProperty("orgNo")) {
            let orgNo = utils.getValueByConfigKey(this, this.config, "orgNo");
            if (orgNo) {
              orgNoAry = orgNo.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("classifyName")) {
            let classifyName = utils.getValueByConfigKey(
              this,
              this.config,
              "classifyName"
            );
            if (classifyName) {
              classifyNameAry = classifyName.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("instEndTime")) {
            let instEndTime = utils.getValueByConfigKey(
              this,
              this.config,
              "instEndTime"
            );
            if (instEndTime) {
              instEndTimeAry = instEndTime.split(",").trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value; // .split(",").trim();
        valAry.forEach((m, index) => {
          // let item = { instSubject: m };
          // if (instIdAry.length > index) {
          //   item["instId"] = instIdAry[index];
          // }
          // if (nameAry.length > index) {
          //   item["instSubject"] = nameAry[index];
          // }
          // if (taskStatusAry.length > index) {
          //   item["taskStatus"] = taskStatusAry[index];
          // }
          // if (orgNameAry.length > index) {
          //   item["orgName"] = orgNameAry[index];
          // }
          // if (orgNoAry.length > index) {
          //   item["orgNo"] = orgNoAry[index];
          // }
          // if (classifyNameAry.length > index) {
          //   item["classifyName"] = classifyNameAry[index];
          // }
          // if (instEndTimeAry.length > index) {
          //   item["instEndTime"] = instEndTimeAry[index];
          // }
          // if (instEndTimeAry.length > index) {
          //   item["instEndTime"] = instEndTimeAry[index];
          // }
          const {
            instSubject,
            instId,
            taskStatus,
            orgName,
            orgNo,
            classifyName,
            instEndTime
          } = m;
          const item = {
            instSubject,
            instId,
            taskStatus,
            orgName,
            orgNo,
            classifyName,
            instEndTime
          };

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
      this.$refs["instanceList"] && this.$refs["instanceList"].loadInitData();
    },
    handleClose(done) {
      //this.$refs.selector.onHide()
      done && done();
    },
    handleDialogSure() {
      this.dialogVisible = false;
      this.selectors = this.stagedSelectors;
      this.$emit("onConfirm", this.selectors);
    },
    handleDialogStaged(data) {
      // this.dialogVisible = false;
      this.stagedSelectors = data;
    },
    handleDialogCancel() {
      this.$refs["instanceList"] && this.$refs["instanceList"].loadInitData();
      this.dialogVisible = false;
    },
    handleRemove(item, index) {
      // setTimeout(() => {
      this.selectors.splice(index, 1);
      const data = console.log(`%c${index}`, "color:red;", this.selectors);
      // this.valueInit();
      this.$emit("onRemove", this.selectors);
      // }, 200);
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
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
.inputs {
  display: block;
}
.more {
  color: #666;
  font-size: 12px;
  margin-left: 8px;
}
.el-input__suffix-inner {
  padding-left: 9px;
  border-left: 1px solid #dcdfe6;
  color: $--color-primary;
  background: #fff;
  cursor: pointer;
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
</style>
