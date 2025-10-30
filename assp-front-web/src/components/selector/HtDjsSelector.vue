<template>
  <div class="inputs">
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
      v-if="!isDialog"
    >
      <!-- permission == 'r' 只读时，不显示灰色框 -->
      <div
        ref="tagSpans"
        style="width: calc(100% - 86px);"
        class="el-select__tags"
        :class="{ enable: !inputWriteable && permission != 'r' }"
      >
        <span>
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.fullName }}</span>
            <i
              v-if="inputWriteable"
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i>
          </span>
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
          v-if="permission != 'r'"
          :class="{ enable: !inputWriteable }"
          :placeholder="placeholder"
          :style="{
            height: inputSuffixHeight + 'px'
          }"
        />
        <span class="el-input__suffix" v-if="inputWriteable">
          <span class="el-input__suffix-inner">
            <i
              class="el-input__icon icon-department"
              :style="{
                fontSize: '17px',
                lineHeight: inputSuffixHeight + 'px'
              }"
              :title="tips"
            ></i>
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
      title="选择用户"
      :visible.sync="dialogVisible"
      top="3vh"
      width="1340px"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
      v-if="dialogVisible"
    >
      <el-row>
        <DjsSelectList
          :isDialog="true"
          :selectCurrent="selectCurrent"
          :ganged="ganged"
          @handleDialogSure="handleDialogSure"
        ></DjsSelectList>
      </el-row>

      <span slot="footer" class="dialog-footer">
        <!-- <el-button type="primary" size="small" @click="handleDialogSure"
        >确 定</el-button
        >-->
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from "@/hotent-ui-util.js";
import DjsSelectList from "@/components/assp/djsSelect/DjsSelectList.vue";

export default {
  name: "uc-user-selector",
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
    isInvented: {
      type: Boolean,
      default: false
    },
    selectCurrent: {
      type: Boolean,
      default: false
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
    }
  },
  components: { DjsSelectList },
  data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      defaultExpandedKeys: ["-1"],
      selectors: [],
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
        return this.value ? "点击可修改" : "点击可选择点将师";
      } else {
        return "";
      }
    }
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function(newVal) {
      let ary = [],
        idAry = [],
        nameAry = [],
        accountAry = [],
        mobileAry = [],
        deptNameAry = [],
        deptIdAry = [],
        specialityAry = [],
        jobLevelAry = [],
        jobLevelValueAry = [],
        businessLineIdAry = [],
        businessLineNameAry = [];
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.fullName);
          if (m.hasOwnProperty("id")) {
            idAry.push(m.id);
          }
          if (m.hasOwnProperty("fullName")) {
            nameAry.push(m.fullName);
          }
          if (m.hasOwnProperty("jobNumber")) {
            accountAry.push(m.jobNumber);
          }
          if (m.hasOwnProperty("mobile")) {
            mobileAry.push(m.mobile);
          }
          if (m.hasOwnProperty("deptName")) {
            deptNameAry.push(m.deptName);
          }
          if (m.hasOwnProperty("deptId")) {
            deptIdAry.push(m.deptId);
          }
          if (m.hasOwnProperty("speciality")) {
            specialityAry.push(m.speciality);
          }
          if (m.hasOwnProperty("jobLevel")) {
            jobLevelAry.push(m.jobLevel);
          }
          if (m.hasOwnProperty("jobLevelValue")) {
            jobLevelValueAry.push(m.jobLevelValue);
          }
          if (m.hasOwnProperty("businessLineId")) {
            businessLineIdAry.push(m.businessLineId);
          }
          if (m.hasOwnProperty("businessLineName")) {
            businessLineNameAry.push(m.businessLineName);
          }
        });
      }
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", idAry.join(","));
        }
        // 配置了fullName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("fullName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "fullName",
            nameAry.join(",")
          );
        }
        // 配置了jobNumber的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("jobNumber")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "jobNumber",
            accountAry.join(",")
          );
        }
        // 配置了mobile的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("mobile")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "mobile",
            mobileAry.join(",")
          );
        }

        // 配置了deptName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("deptName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "deptName",
            deptNameAry.join(",")
          );
        }
        if (this.config.hasOwnProperty("deptId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "deptId",
            deptIdAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("speciality")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "speciality",
            specialityAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("jobLevel")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "jobLevel",
            jobLevelAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("jobLevelValue")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "jobLevelValue",
            jobLevelValueAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("businessLineId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "businessLineId",
            businessLineIdAry.join(",")
          );
        }

        if (this.config.hasOwnProperty("businessLineName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "businessLineName",
            businessLineNameAry.join(",")
          );
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.$emit("valueChange", ary.join(","));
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
      if (this.value) {
        let ary = [],
          idAry = [],
          nameAry = [],
          accountAry = [],
          mobileAry = [],
          deptNameAry = [],
          deptIdAry = [],
          specialityAry = [],
          jobLevelAry = [],
          jobLevelValueAry = [],
          businessLineIdAry = [],
          businessLineNameAry = [];
        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (this.config.hasOwnProperty("id")) {
            let idVal = utils.getValueByConfigKey(this, this.config, "id");
            if (idVal) {
              idAry = idVal.split(",").trim();
            }
          }
          // 配置了name绑定关系，则获取name的值
          if (this.config.hasOwnProperty("fullName")) {
            let nameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "fullName"
            );
            if (nameVal) {
              nameAry = nameVal.split(",").trim();
            }
          }
          // 配置了jobNumber绑定关系，则获取jobNumber的值
          if (this.config.hasOwnProperty("jobNumber")) {
            let jobNumberVal = utils.getValueByConfigKey(
              this,
              this.config,
              "jobNumber"
            );
            if (jobNumberVal) {
              accountAry = jobNumberVal.split(",").trim();
            }
          }
          // 配置了mobile绑定关系，则获取mobile的值
          if (this.config.hasOwnProperty("mobile")) {
            let mobileVal = utils.getValueByConfigKey(
              this,
              this.config,
              "mobile"
            );
            if (mobileVal) {
              mobileAry = mobileVal.split(",").trim();
            }
          }

          // 配置了deptName绑定关系，则获取deptName的值
          if (this.config.hasOwnProperty("deptName")) {
            let deptNameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "deptName"
            );
            if (deptNameVal) {
              deptNameAry = deptNameVal.split(",").trim();
            }
          }

          if (this.config.hasOwnProperty("deptId")) {
            let deptIdVal = utils.getValueByConfigKey(
              this,
              this.config,
              "deptId"
            );
            if (deptIdVal) {
              deptIdAry = deptIdVal.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("speciality")) {
            let specialityVal = utils.getValueByConfigKey(
              this,
              this.config,
              "speciality"
            );
            if (specialityVal) {
              specialityAry = specialityVal.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("jobLevel")) {
            let jobLevelVal = utils.getValueByConfigKey(
              this,
              this.config,
              "jobLevel"
            );
            if (jobLevelVal) {
              jobLevelAry = jobLevelVal.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("jobLevelValue")) {
            let jobLevelValueVal = utils.getValueByConfigKey(
              this,
              this.config,
              "jobLevelValue"
            );
            if (jobLevelValueVal) {
              jobLevelValueAry = jobLevelValueVal.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("businessLineId")) {
            let businessLineIdVal = utils.getValueByConfigKey(
              this,
              this.config,
              "businessLineId"
            );
            if (businessLineIdVal) {
              businessLineIdAry = businessLineIdVal.split(",").trim();
            }
          }
          if (this.config.hasOwnProperty("businessLineName")) {
            let businessLineNameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "businessLineName"
            );
            if (businessLineNameVal) {
              businessLineNameAry = businessLineNameVal.split(",").trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(",").trim();
        valAry.forEach((m, index) => {
          let item = { fullName: m };
          if (idAry.length > index) {
            item["id"] = idAry[index];
          }
          if (nameAry.length > index) {
            item["fullName"] = nameAry[index];
          }
          if (accountAry.length > index) {
            item["jobNumber"] = accountAry[index];
          }
          if (mobileAry.length > index) {
            item["mobile"] = mobileAry[index];
          }
          if (deptNameAry.length > index) {
            item["deptName"] = deptNameAry[index];
          }
          if (deptIdAry.length > index) {
            item["deptId"] = deptIdAry[index];
          }
          if (specialityAry.length > index) {
            item["speciality"] = specialityAry[index];
          }
          if (jobLevelAry.length > index) {
            item["jobLevel"] = jobLevelAry[index];
          }
          if (jobLevelValueAry.length > index) {
            item["jobLevelValue"] = jobLevelValueAry[index];
          }
          if (businessLineNameAry.length > index) {
            item["businessLineName"] = businessLineNameAry[index];
          }
          if (businessLineIdAry.length > index) {
            item["businessLineId"] = businessLineIdAry[index];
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
      if (this.selectCurrent) {
        const value = utils.getValueByConfigKey(
          this,
          { speciality: "data.djsqjb.MAJOR_" },
          "speciality",
          true
        );
        if (!value) {
          this.$message.warning("请选择专业");
          return;
        }
      }
      this.dialogVisible = true;
    },
    handleClose(done) {
      //this.$refs.selector.onHide()
      done && done();
    },
    toTestDjsStorage(data) {
      return new Promise((resolve, reject) => {
        let eipDjsSelectorStorage =
          JSON.parse(sessionStorage.getItem("eipDjsSelectorStorage")) || [];
        if (eipDjsSelectorStorage.find(x => x.id === data.selectObj.id)) {
          this.$message("不可选择重复点将师");
          reject(false);
        } else {
          eipDjsSelectorStorage.push({
            id: data.selectObj.id,
            name: data.selectObj.fullName
          });
          sessionStorage.setItem(
            "eipDjsSelectorStorage",
            JSON.stringify(eipDjsSelectorStorage)
          );
          resolve(true);
        }
      });
    },
    toDeleteDjsStorage(item) {
      let eipDjsSelectorStorage =
        JSON.parse(sessionStorage.getItem("eipDjsSelectorStorage")) || [];
      eipDjsSelectorStorage = eipDjsSelectorStorage.filter(
        x => x.id != item.id
      );
      sessionStorage.setItem(
        "eipDjsSelectorStorage",
        JSON.stringify(eipDjsSelectorStorage)
      );
    },
    async handleDialogSure(data) {
      if (this.isInvented) {
        await this.toTestDjsStorage(data);
      }
      this.dialogVisible = false;
      this.selectors = [data.selectObj];
      if (this.config.hasOwnProperty("whetherCrossRegional")) {
        utils.setValueByConfigKey(
          this,
          this.config,
          "whetherCrossRegional",
          data.whetherCrossRegional
        );
      }
      this.$emit("onConfirm", this.selectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    handleRemove(item) {
      if (this.isInvented) {
        this.toDeleteDjsStorage(item);
      }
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
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
.inputs {
  display: block;
}
.el-input__suffix-inner {
  padding-left: 6px;
  // border-left: 1px solid #dcdfe6;
  // color: $--color-primary;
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
