<template>
  <div class="inputs" ref="inputs" v-express>
    <el-tooltip
      :placement="tooltipplacement || $tooltipplacement"
      :disabled="inputWriteable && !errors.has('custom-form.' + inputName)"
    >
      <div slot="content">{{ errors.first("custom-form." + inputName) }}</div>
      <el-input
        size="small"
        v-if="inputWriteable"
        v-validate="inputValidate"
        :name="inputName"
        :placeholder="placeholder ? placeholder : '请输入内容'"
        clearable
        v-model="inputVal"
        :ref="this.atter"
        :type="this.inputType"
        :disabled="!isEdit"
      ></el-input>
    </el-tooltip>
    <span v-if="!inputWriteable && inputType != 'password'">{{
      inputVal
    }}</span>
    <span v-if="!inputWriteable && inputType == 'password'">******</span>
    <span style="display:none;" v-validate>
      <slot name="labeldesc">{{ inputName }}</slot>
    </span>
  </div>
</template>
<script>
import utils from "@/utils.js";
import FormMath from "@/math.js";
import { Message } from "element-ui";

export default {
  name: "ht-input",
  props: [
    "validate",
    "value",
    "name",
    "permission",
    "htfuncexp",
    "atter",
    "inputType",
    "htDatecalc",
    "bindIdentityjson",
    "placeholder",
    "tooltipplacement"
  ],
  data() {
    return {
      unwatchAry: [],
      isEdit: true
    };
  },
  computed: {
    inputVal: {
      get() {
        if (this.htDatecalc) {
          var ref = utils.dateCalc(
            this.htDatecalc.start,
            this.htDatecalc.end,
            this.htDatecalc.diffType
          );
          return ref;
        } else {
          return this.value;
        }
      },
      set(val) {
        if (this.htDatecalc) {
          var ref = utils.dateCalc(
            this.htDatecalc.start,
            this.htDatecalc.end,
            this.htDatecalc.diffType
          );
          this.$emit("input", ref);
        } else {
          this.$emit("input", val);
        }
      }
    },
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      var validateObj = this.$store.state.index.validate;
      return utils.addRequiredOrNot(
        this.permission,
        this.validate,
        validateObj,
        this
      );
    },
    inputName: function() {
      let labeldesc = "";
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text;
        return this.name ? this.name : utils.getName() + "-" + labeldesc;
      } else {
        return this.name ? this.name : utils.getName();
      }
    }
  },
  async mounted() {
    const _me = this;
    if (this.datecalc) {
    }
    const pInst = utils.getOnlineFormInstance(_me);
    const exp = this.htfuncexp;
    if (exp) {
      const elAttr = this.$refs.inputs.getAttribute("attr");

      const fields = FormMath.parseFuncexpField(exp);
      const formVm = utils.getOnlineFormInstance(_me);
      formVm.$on(elAttr, function(args) {
        if (args.hasOwnProperty("index")) {
          const subScopeEl = utils.getParentElementByAttribute(
            _me.$el,
            "data-subname"
          );
          if (!subScopeEl) {
            throw "要计算子表行数据的输入框不在包含data-subname属性的元素中.";
          }
          const index = subScopeEl.dataset["index"];
          if (index === undefined) {
            throw "要计算的子表行未获取到index属性.";
          }
          if (index === args.index) {
            _me.$emit("input", args.result);
          }
        } else {
          _me.$emit("input", args.result);
        }
      });
      fields.forEach(ele => {
        if (formVm.watchMap.has(ele)) {
          let ary = formVm.watchMap.get(ele);
          ary.push({ target: elAttr, exp });
          formVm.watchMap.set(ele, ary.unique("target"));
        } else {
          formVm.watchMap.set(ele, [{ target: elAttr, exp }]);
        }
      });
    }

    //判断是否绑定流水号
    if (this.bindIdentityjson) {
      var bindIdentity = JSON.parse(this.bindIdentityjson);
      this.isEdit = !bindIdentity.isInputEdit;
      if (this.value) return;
      if (!bindIdentity.alias) return;
      const res = await this.$store.dispatch(
        "menu/getNextIdByAlias",
        bindIdentity.alias
      );
      if (res.state && res.data.status !== false) {
        sessionStorage.setItem(this.atter, res.value);
        this.$emit("input", res.value);
        if (res.value) {
          //判断流水号中是否表达式如{kjbt.csfjsc}
          var match = /(\{(.*)\}).*$/.exec(res.value);
          if (match) {
            this.$emit("input", res.value.replace(match[1], ""));
            pInst.identityMap.put("data." + match[2], {
              key: this.atter,
              value: res.value,
              expression: match[1]
            });
          }
        }
      } else {
        Message.error(res.message);
      }
    }
    _me.$watch("inputVal", function(newVal, oldVal) {
      pInst.$watch(
        "identityMap",
        function(newVal, oldVal) {
          if (newVal !== oldVal && newVal.size > 0) {
            newVal.forEach((item, key, arr) => {
              if (_me.atter == key) {
                utils.setValueByPath(
                  pInst,
                  item.key,
                  item.value.replace(item.expression, _me.value)
                );
              }
            });
          }
        },
        { immediate: true }
      );
    });
  },
  beforeDestroy() {
    let that = this;
    let watcher = that._watchers.find(m => m.expression === "inputVal");
    if (watcher && watcher.cb) {
      // 单行文本销毁时，触发一次change事件，更新计算公式
      watcher.cb("0", that.inputVal);
    }
  },
  destroyed() {
    this.unwatchAry &&
      this.unwatchAry.forEach(unwatch => {
        unwatch.call();
      });
    sessionStorage.removeItem(this.atter);
  },
  created() {
    this.$validator = this.$root.$validator;
  }
};
</script>
<style lang="stylus" scoped>
div[aria-invalid='true'] >>> .el-input__inner, div[aria-invalid='true'] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
