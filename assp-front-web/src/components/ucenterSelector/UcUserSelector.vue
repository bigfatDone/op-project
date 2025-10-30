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
        style="width: calc(100% - 25px);"
        :class="{
          'el-select__tags_readonly': !inputWriteable,
          'el-select__tags': inputWriteable
        }"
      >
        <span>
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.name }}</span>
            <i
              v-if="inputWriteable"
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i>
          </span>
        </span>
      </div>
      <div v-if="inputWriteable" class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="value"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="placeholder"
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <i
              class="el-input__icon icon-department"
              :style="{
                fontSize: '17px',
                lineHeight: inputSuffixHeight + 'px'
              }"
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
      width="1340px"
      top="5vh"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-container>
        <el-aside width="280px" class="left-aside">
          <el-collapse v-model="activeName" accordion>
            <el-collapse-item title="按组织查找" name="org">
              <el-scrollbar style="height:500px;width:98%;">
                <ht-tree
                  :load="loadOrgTree"
                  :data="orgs"
                  :default-expand-all="false"
                  :highlight-current="true"
                  :props="{
                    children: 'children',
                    label: 'name',
                    isLeaf: 'leaf'
                  }"
                  :node-key="nodeKey"
                  :default-expanded-keys="defaultExpandedKeys"
                  ref="tree"
                  class="org-tree"
                  @node-click="handleNodeClick"
                  accordion
                />
              </el-scrollbar>
            </el-collapse-item>
          </el-collapse>
        </el-aside>
        <el-container>
          <el-main>
            <selector
              ref="selector"
              @load="load"
              :data="data"
              :pagination="pagination"
              :table-columns="tableColumns"
              :select-label="selectLabel"
              :quick-search-props="quickSearchProps"
              :single="single"
              :class="{ 'no-move-btn': single }"
              search-placeholder="用户名称、账号"
              v-model="selectors"
            />
          </el-main>
        </el-container>
      </el-container>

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

export default {
  name: "uc-user-selector",
  props: {
    demensions: {
      type: Array,
      default: () => {
        return [];
      }
    },
    orgs: {
      type: Array,
      default: () => {
        return [];
      }
    },
    loadOrgTree: {
      type: Function
    },
    roles: {
      type: Array,
      default: () => {
        return [];
      }
    },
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
    single: {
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
    data: {
      type: Array,
      default: () => {
        return [];
      }
    },
    tableColumns: {
      type: Array,
      default: () => {
        return [];
      }
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          page: 1,
          pageSize: 50,
          total: 0
        };
      }
    },
    selectLabel: {
      type: String,
      default: "fullname"
    },
    defaultDemension: {
      type: [String, Number],
      default: ""
    },
    quickSearchProps: {
      type: String
    },
    nodeKey: {
      type: String,
      default: "id"
    },
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  components: {},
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
    }
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function(newVal) {
      let ary = [],
        idAry = [],
        nameAry = [],
        mobileAry = [],
        emailAry = [],
        accountAry = [],
        departmentNameAry = [],
        departmentIdAry = [],
        departmentSuperNameAry = [],
        departmentSuperIdAry = [];
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.name);
          if (m.hasOwnProperty("id")) {
            idAry.push(m.id);
          }
          if (m.hasOwnProperty("name")) {
            nameAry.push(m.name);
          }
          if (m.hasOwnProperty("account")) {
            accountAry.push(m.account);
          }
          if (m.hasOwnProperty("mobile")) {
            mobileAry.push(m.mobile);
          }
          if (m.hasOwnProperty("email")) {
            emailAry.push(m.email);
          }
          if (m.hasOwnProperty("departmentId")) {
            departmentIdAry.push(m.departmentId);
          }
          if (m.hasOwnProperty("departmentName")) {
            departmentNameAry.push(m.departmentName);
          }
          if (m.hasOwnProperty("departmentSuperName")) {
            departmentSuperNameAry.push(m.departmentSuperName);
          }
          if (m.hasOwnProperty("departmentSuperId")) {
            departmentSuperIdAry.push(m.departmentSuperId);
          }
        });
      }
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(this, this.config, "id", idAry.join(","));
        }
        // 配置了name的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("fullname")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "fullname",
            nameAry.join(",")
          );
        }
        // 配置了account的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("account")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "account",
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
        // 配置了email的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("email")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "email",
            emailAry.join(",")
          );
        }
        // 配置了departmentName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("departmentName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentName",
            departmentNameAry.join(",")
          );
        }
        // 配置了departmentId的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("departmentId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentId",
            departmentIdAry.join(",")
          );
        }
        // 配置了departmentSuperName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("departmentSuperName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentSuperName",
            departmentSuperNameAry.join(",")
          );
        }
        // 配置了departmentSuperId的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("departmentSuperId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "departmentSuperId",
            departmentSuperIdAry.join(",")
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
    },
    defaultDemension: function(newVal, oldVal) {
      if (newVal && newVal != oldVal) {
        this.currentDemension = newVal;
        this.changeDemension();
      }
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
      debugger
      let tmpAry = [];
      if (this.value && this.value.constructor == String) {
        let idAry = [],
          accountAry = [],
          nameAry = [],
          mobileAry = [],
          emailAry = [],
          departmentNameAry = [],
          departmentIdAry = [],
          departmentSuperNameAry = [],
          departmentSuperIdAry = [];
        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (this.config.hasOwnProperty("id")) {
            let idVal = utils.getValueByConfigKey(this, this.config, "id");
            if (idVal) {
              idAry = idVal.split(",").trim();
            }
          }
          // 配置了name绑定关系，则获取name的值
          if (this.config.hasOwnProperty("fullname")) {
            let nameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "fullname"
            );
            if (nameVal) {
              nameAry = nameVal.split(",").trim();
            }
          }

          // 配置了account绑定关系，则获取account的值
          if (this.config.hasOwnProperty("account")) {
            let accountVal = utils.getValueByConfigKey(
              this,
              this.config,
              "account"
            );
            if (accountVal) {
              accountAry = accountVal.split(",").trim();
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

          // 配置了email绑定关系，则获取email的值
          if (this.config.hasOwnProperty("email")) {
            let emailVal = utils.getValueByConfigKey(
              this,
              this.config,
              "email"
            );
            if (emailVal) {
              emailAry = emailVal.split(",").trim();
            }
          }
          // 配置了departmentName绑定关系，则获取departmentName的值
          if (this.config.hasOwnProperty("departmentName")) {
            let departmentNameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "departmentName"
            );
            if (departmentNameVal) {
              departmentNameAry = departmentNameVal.split(",").trim();
            }
          }
          // 配置了departmentId绑定关系，则获取departmentId的值
          if (this.config.hasOwnProperty("departmentId")) {
            let departmentIdVal = utils.getValueByConfigKey(
              this,
              this.config,
              "departmentId"
            );
            if (departmentIdVal) {
              departmentIdAry = departmentIdVal.split(",").trim();
            }
          }
          // 配置了departmentSuperName绑定关系，则获取departmentSuperName的值
          if (this.config.hasOwnProperty("departmentSuperName")) {
            let departmentSuperNameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "departmentSuperName"
            );
            if (departmentSuperNameVal) {
              departmentSuperNameAry = departmentSuperNameVal.split(",").trim();
            }
          }
          // 配置了departmentSuperId绑定关系，则获取departmentSuperId的值
          if (this.config.hasOwnProperty("departmentSuperId")) {
            let departmentSuperIdVal = utils.getValueByConfigKey(
              this,
              this.config,
              "departmentSuperId"
            );
            if (departmentSuperIdVal) {
              departmentSuperIdAry = departmentSuperIdVal.split(",").trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(",").trim();
        valAry.forEach((m, index) => {
          let item = { name: m };
          if (idAry.length > index) {
            item["id"] = idAry[index];
          }
          if (accountAry.length > index) {
            item["account"] = accountAry[index];
          }
          if (nameAry.length > index) {
            item["fullname"] = nameAry[index];
          }
          if (mobileAry.length > index) {
            item["mobile"] = mobileAry[index];
          }
          if (emailAry.length > index) {
            item["email"] = emailAry[index];
          }
          if (departmentNameAry.length > index) {
            item["departmentName"] = departmentNameAry[index];
          }
          if (departmentIdAry.length > index) {
            item["departmentId"] = departmentIdAry[index];
          }
          if (departmentSuperNameAry.length > index) {
            item["departmentSuperName"] = departmentSuperNameAry[index];
          }
          if (departmentSuperIdAry.length > index) {
            item["departmentSuperId"] = departmentSuperIdAry[index];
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
      let this_ = this;
      setTimeout(() => {
        this_.$refs.selector.onShow();
      });
    },
    handleClose(done) {
      this.$refs.selector.onHide();
      done && done();
    },
    handleDialogSure() {
      this.dialogVisible = false;
      this.$refs.selector.onHide(true);
      this.$emit("onConfirm", this.selectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
      this.$refs.selector.onHide();
    },
    handleRemove(item) {
      this.selectors.remove(item);
      this.$emit("onConfirm", this.selectors);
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
    load(param, cb) {
      this.$emit("load", param, cb);
    },
    handleNodeClick(data) {
      this.$emit("loadOrgUser", data);
    }
  }
};
</script>
<style lang="stylus" scoped>
.inputs {
  display: block;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

>>> .el-dialog__header {
  background: #F8F8F8;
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
  height: calc(100% -500px);
}
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(1),
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(2) {
  display: none;
}
</style>
