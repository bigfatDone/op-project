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
        <span v-if="!single">
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.shopName }}</span>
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
      <div v-else>{{ value }}</div>
    </div>
    <ht-field-tail
      :fieldName="inputName"
      :inputValue="value"
      v-if="!isDialog"
    />
    <el-dialog
      title="选择门店"
      :visible.sync="dialogVisible"
      width="1340px"
      top="5vh"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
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
            search-placeholder="请输入门店名称"
            v-model="selectors"
          />
        </el-main>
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
  name: "op-shop-selector",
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
    labelName: String,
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
      default: true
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
      default: "shopName"
    },
    quickSearchProps: {
      type: String,
      required: true,
      default: "shopName"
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
        shopIdAry = [],
        shopNameAry = [],
        shopNoAry = [],
        orgIdAry = [],
        shopAddrAry = [];
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.shopName);
          if (m.hasOwnProperty("shopId")) {
            shopIdAry.push(m.shopId);
          }
          if (m.hasOwnProperty("id")) {
            idAry.push(m.id);
          }
          if (m.hasOwnProperty("shopName")) {
            shopNameAry.push(m.shopName);
          }
          if (m.hasOwnProperty("shopNo")) {
            shopNoAry.push(m.shopNo);
          }
          if (m.hasOwnProperty("orgId")) {
            orgIdAry.push(m.orgId);
          }
          if (m.hasOwnProperty("shopLocationAddress")) {
            shopAddrAry.push(m.shopLocationAddress);
          }
        });
      }
      if (this.config) {
        // 配置了shopId的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("shopId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopId",
            shopIdAry.join(",")
          );
        }
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty("id")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "id",
            idAry.join(",")
          );
        }
        // 配置了shopName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("shopName")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopName",
            shopNameAry.join(",")
          );
        }
        // 配置了 shopNo 的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("shopNo")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopNo",
            shopNoAry.join(",")
          );
        }
        // 配置了 orgId 的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("orgId")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "orgId",
            orgIdAry.join(",")
          );
        }
        // 配置了shopAddr的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty("shopAddr")) {
          utils.setValueByConfigKey(
            this,
            this.config,
            "shopAddr",
            shopAddrAry.join(",")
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
    // defaultDemension: function(newVal, oldVal) {
    //   if (newVal && newVal != oldVal) {
    //     this.currentDemension = newVal;
    //     this.changeDemension();
    //   }
    // }
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit();
  },
  created() {
    this.inputName =
      (this.name ? this.name : utils.getName()) + "-" + this.labelName;
    this.$validator = this.$root.$validator;
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit() {
      let tmpAry = [];
      if (this.value && this.value.constructor == String) {
        let shopIdAry = [],
          shopAddrAry = [],
          shopNameAry = [],
          shopNoAry = [],
          orgIdAry = [],
          idAry = [];
        if (this.config) {
          // 配置了shopId绑定关系，则获取id的值
          if (this.config.hasOwnProperty("shopId")) {
            let shopIdVal = utils.getValueByConfigKey(
              this,
              this.config,
              "shopId"
            );
            if (shopIdVal) {
              shopIdAry = shopIdVal.split(",").trim();
            }
          }
          // 配置了 id 绑定关系，则获取id的值
          if (this.config.hasOwnProperty("id")) {
            let idVal = utils.getValueByConfigKey(this, this.config, "id");
            if (idVal) {
              idAry = idVal.split(",").trim();
            }
          }
          // 配置了shopName绑定关系，则获取name的值
          if (this.config.hasOwnProperty("shopName")) {
            let nameVal = utils.getValueByConfigKey(
              this,
              this.config,
              "shopName"
            );
            if (nameVal) {
              shopNameAry = nameVal.split(",").trim();
            }
          }
          // 配置了 shopNo 绑定关系，则获取 shopNo 的值
          if (this.config.hasOwnProperty("shopNo")) {
            let noVal = utils.getValueByConfigKey(this, this.config, "shopNo");
            if (noVal) {
              shopNoAry = noVal.split(",").trim();
            }
          }
          // 配置了 orgId 绑定关系，则获取 orgId 的值
          if (this.config.hasOwnProperty("orgId")) {
            let noVal = utils.getValueByConfigKey(this, this.config, "orgId");
            if (noVal) {
              orgIdAry = noVal.split(",").trim();
            }
          }

          // 配置了 shopAddr 绑定关系，则获取 shopAddr 的值
          if (this.config.hasOwnProperty("shopAddr")) {
            let shopAddrVal = utils.getValueByConfigKey(
              this,
              this.config,
              "shopAddr"
            );
            if (shopAddrVal) {
              shopAddrAry = shopAddrVal.split(",").trim();
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(",").trim();
        valAry.forEach((m, index) => {
          let item = { shopName: m };
          if (shopIdAry.length > index) {
            item["shopId"] = shopIdAry[index];
          }
          if (idAry.length > index) {
            item["id"] = idAry[index];
          }
          if (shopAddrAry.length > index) {
            item["shopAddr"] = shopAddrAry[index];
          }
          if (shopNameAry.length > index) {
            item["shopName"] = shopNameAry[index];
          }
          if (shopNoAry.length > index) {
            item["shopNo"] = shopNoAry[index];
          }
          if (orgIdAry.length > index) {
            item["orgId"] = orgIdAry[index];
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
</style>
