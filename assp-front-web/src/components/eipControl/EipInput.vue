<template>
  <div class="inputs" ref="inputs">
    <el-link
      v-if="isShow && permission == 'r' && htCustomScript"
      @click="handleClick()"
      type="primary"
      >{{ inputVal }}
    </el-link>
    <ht-input
      size="small"
      :validate="inputValidate"
      :placeholder="placeholder ? placeholder : '请输入内容'"
      clearable
      v-model="inputVal"
      :model-expression="modelExpression"
      :name="inputName"
      :ref="atter"
      :type="type"
      :show-password="configAttributes && configAttributes.isPassword"
      :math-exp="mathExp"
      :date-calc-exp="dateCalcExp"
      :min="min"
      :max="max"
      :step="step"
      :step-strictly="stepStrictly"
      :precision="precision"
      :disabled="!isEdit"
      :permission="permission"
      v-else-if="isShow"
      @blur="numberBlur"
      @change="numberChange"
      :format="format"
    >
      <template slot="append">
        <slot name="append"></slot>
      </template>
    </ht-input>
    <el-input
      v-if="!isShow"
      v-model="showViewe"
      @focus="numberFocus"
      size="small"
    ></el-input>
    <ht-input
      v-if="filterthousandBit && (precision == 'w' || precision == 'b')"
      v-model="thousandBit"
      :disabled="true"
      size="small"
    ></ht-input>
  </div>
</template>
<script>
import utils from "@/utils.js";
import FormMath from "@/math.js";
import { Message, Loading } from "element-ui";
import { Base64 } from "js-base64";
import i18n from "@/lang/index.js";
import req from "@/request.js";
import debounce from "lodash.debounce";
export default {
  name: "eip-input",
  props: [
    "validate",
    "value",
    "name",
    "modelExpression",
    "permission",
    "mathExp",
    "atter",
    "type",
    "dateCalcExp",
    "configAttributes",
    "placeholder",
    "precision",
    "stepStrictly",
    "min",
    "max",
    "filterthousandBit",
    "filtercurrency",
    "htCustomScript",
    "step"
  ],
  data() {
    return {
      unwatchAry: [],
      isEdit: true,
      showViewe: "",
      thousandBit: "0",
      format: "",
      isShow: true,
      pattern: /[1-9]\d*.\d*|0.\d*[1-9]\d*/,
      identityMap: {},
      newValidate: null
    };
  },
  computed: {
    inputVal: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("input", val);
      }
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
    },
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate;
      }
      return this.validate;
    }
  },
  async mounted() {
    const _me = this;
    const pInst = utils.getOnlineFormInstance(_me);
    //检查流水号
    if (this.configAttributes) {
      this.isEdit = !this.configAttributes.isInputEdit;
      //判断是否绑定流水号
      if (this.configAttributes.bindIdentityAlias) {
        this.isEdit = false;
        if (this.value) return;
        var alias = this.configAttributes.bindIdentityAlias;
        const res = await this.$store.dispatch("menu/getNextIdByAlias", alias);
        if (res.state) {
          this.$emit("input", res.value);
          if (res.value) {
            var match = /(\{(.*)\}).*$/.exec(res.value);
            //判断流水号中是否表达式如{kjbt.csfjsc}
            if (match) {
              this.$emit("input", res.value.replace(match[1], ""));
              pInst.identityMap = pInst.identityMap || {};
              pInst.identityMap["data." + match[2]] = {
                key: this.atter,
                value: res.value,
                expression: match[1]
              };
            }
          }
        } else {
          //Message.error(res.message);
        }
      }
    }
    _me.$watch("inputVal", function(newVal, oldVal) {
      pInst.$watch(
        "identityMap",
        function(newVal, oldVal) {
          if (newVal && newVal !== oldVal) {
            for (const key in newVal) {
              if (_me.atter == key) {
                let item = newVal[key];
                utils.setValueByPath(
                  pInst,
                  item.key,
                  item.value.replace(item.expression, _me.value)
                );
              }
            }
          }
        },
        { immediate: true }
      );
    });
    if (this.filtercurrency && this.pattern.test(this.inputVal)) {
      this.format = FormMath.convertCurrency(this.inputVal);
    }
    if (this.filterthousandBit && this.pattern.test(this.inputVal)) {
      this.format = this.format + "   " + utils.thousandBit(this.inputVal);
    }
  },
  methods: {
    numberBlur() {
      if (this.filtercurrency && this.pattern.test(this.inputVal)) {
        this.isShow = false;
        this.showViewe = FormMath.convertCurrency(this.inputVal);
      }
    },
    numberFocus() {
      if (this.filtercurrency && this.pattern.test(this.inputVal)) {
        this.isShow = true;
        this.showViewe = "";
      }
    },
    convertCurrency: debounce(function() {
      if (this.filtercurrency && this.pattern.test(this.inputVal)) {
        this.isShow = false;
        this.showViewe = FormMath.convertCurrency(this.inputVal);
        this.thousandBit = utils.thousandBit(this.inputVal);
      }
    }, 3000),
    numberChange() {
      if (this.filtercurrency && this.pattern.test(this.inputVal)) {
        this.convertCurrency();
      }
    },
    handleClick() {
      let _me = this;
      let htCustomScript = Base64.decode(this.htCustomScript);
      const formVm = utils.getOnlineFormInstance(_me);
      const utilsApi = {
        location: this.getCurrentAddr
      };
      function evil() {
        let Fn = Function(
          "req",
          "data",
          "i18n",
          "Message",
          "Loading",
          "formVm",
          "utilsApi",
          htCustomScript
        ); //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(
          req,
          formVm.data,
          i18n,
          Message,
          Loading,
          formVm,
          utilsApi
        );
        return result;
      }
      evil();
    }
  },
  beforeDestroy() {},
  destroyed() {},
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
