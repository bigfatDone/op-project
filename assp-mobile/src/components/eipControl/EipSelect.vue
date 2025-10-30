<template>
  <div class="inputs" id="op_select">
    <ht-select
      @click.native="clickNative"
      :validate="inputValidate"
      :options="options"
      :name="inputName"
      v-model="inputVal"
      size="small"
      clearable
      :placeholder="placeholder"
      :filterable="filterable"
      :allow-create="allowCreate"
      reserve-keyword
      :multiple="multiple"
      :linkage="calLinkage"
      ref="selected"
      :permission="permission"
      @change="handleChange"
    >
      <template>
        <el-option
          v-for="(item, index) in this.options"
          :key="item.key + index"
          :label="item.value"
          :value="item.key"
        ></el-option>
        <div
          v-if="this.config.needPage === 1"
          class="text-center"
          style="position: sticky;background: #fff;height:30px;top:0;z-index:1"
        >
          <a class="text-normal">
            <el-pagination
              class="pagination"
              :page-sizes="[5]"
              layout="prev, next"
              @current-change="handleCurrentChange"
              :page-size="pageSize"
              :current-page="currentPage"
              :total="total"
            />
          </a>
        </div>
      </template>
    </ht-select>
  </div>
</template>
<script>
import utils from "@/utils.js";
import hotentUtils from "@third-part/hotent-ui/src/utils.js";
import deepmerge from "deepmerge";
export default {
  name: "eip-select",
  props: [
    "selected",
    "validate",
    "value",
    "name",
    "permission",
    "multiple",
    "selectlist",
    "linkage",
    "ganged",
    "filterable",
    "allowCreate",
    "placeholder",
    "labelKey"
  ],
  data() {
    return {
      inputValnew: "",
      config: {},
      total: 10,
      pageSize: 5,
      currentPage: 1,
      options: [],
      newValidate: null,
      curSubIndex: null
    };
  },
  computed: {
    inputVal: {
      get: function() {
        if (this.value || this.value === 0) {
          return this.value + "";
        }
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    },
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate;
      }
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
    },
    calLinkage: function() {
      if (this.permission == "r" && this.linkage) {
        // 将联动必填 联动编辑 改为只读
        let _linkage = deepmerge({}, this.linkage, { clone: true });
        _linkage.forEach(item => {
          let effect = item.effect;
          effect.forEach(effectItem => {
            if (
              effectItem.target &&
              effectItem.target.indexOf("permission") != -1 &&
              (effectItem.value == "b" || effectItem.value == "w")
            ) {
              effectItem.value = "r";
            }
          });
        });
        return _linkage;
      }
      return this.linkage;
    }
  },
  mounted() {
    this.debounceQuickSearch = _.debounce((flag, val, isInit) => {
      // TODO: 增加配置，空值不搜
      if (val.length == 0) return;
      this.search(flag, val, isInit);
    }, 500);

    this.options = this.selectlist ? this.selectlist : [];
    if (this.selected) {
      if (this.inputVal == "" && this.options.length > 0) {
        this.inputVal = this.options[0].key;
      }
    }
    const _me = this;
    let { subScopeEl } = hotentUtils.getSubScopeElAndIndex(_me.$el);
    if (subScopeEl) {
      this.curSubIndex = subScopeEl.dataset["index"];
    }
    const ganged = this.ganged;
    //判断是否有参数绑定
    if (
      ganged &&
      ganged.bind &&
      JSON.stringify(ganged.bind) != "{}" &&
      this.config
    ) {
      const bind = ganged.bind;
      const formVm = utils.getOnlineFormInstance(_me);
      for (var key in bind) {
        let paramDom = null;
        if (this.curSubIndex == null) {
          paramDom = document.querySelector('[model-name="' + bind[key] + '"]');
        } else {
          let subFiledName = bind[key].split(".")[3];
          paramDom = subScopeEl.querySelector(
            '[model-name="item.' + subFiledName + '"]'
          );
        }
        if (paramDom && paramDom.__vue__) {
          paramDom.__vue__.$watch("value", function(newVal, oldVal) {
            if (newVal != oldVal) {
              if (_me.config.dsType == "dataSource") {
                var param = [];
                for (var bindkey in bind) {
                  if (newVal) {
                    param.push({ key: bindkey, value: newVal });
                  }
                }
                _me.debounceQuickSearch(false, param, true);
              } else {
                _me.debounceQuickSearch(false, newVal, true);
              }
            }
          });
        } else {
          formVm.$watch(bind[key], function(newVal, oldVal) {
            if (newVal != oldVal) {
              if (_me.config.dsType == "dataSource") {
                var param = [];
                for (var bindkey in bind) {
                  if (newVal) {
                    param.push({ key: bindkey, value: newVal });
                  }
                }
                _me.debounceQuickSearch(false, param, true);
              } else {
                _me.debounceQuickSearch(false, newVal, true);
              }
            }
          });
        }
      }
    }
    //回显(固定值)
    if (
      this.inputVal &&
      this.inputVal.length > 0 &&
      this.inputValnew == "" &&
      this.selectlist
    ) {
      let inputValArr = [];
      for (var a = 0; a < this.selectlist.length; a++) {
        //多选
        if (this.inputVal instanceof Array) {
          for (var i = 0; i < this.inputVal.length; i++) {
            if (this.selectlist[a].key == this.inputVal[i]) {
              inputValArr.push(this.selectlist[a].value);
              this.inputVal[i] = this.selectlist[a].value;
              break;
            }
          }
        } else {
          //单选
          if (this.selectlist[a].key == this.inputVal) {
            inputValArr.push(this.selectlist[a].value);
            break;
          }
        }
      }
      //下拉框可创建条目 （多选）
      if (
        this.inputVal instanceof Array &&
        inputValArr.length < this.inputVal.length
      ) {
        inputValArr = [...this.inputVal];
      } else if (this.inputVal instanceof String) {
        //下拉框可创建条目 （单选）
        if (inputValArr.length == 0) {
          inputValArr.push(this.inputVal);
        }
      }
      this.inputValnew = inputValArr.join(",");
    }
  },
  created() {
    this.options = this.selectlist ? this.selectlist : [];
    let this_ = this;
    //动态传入
    if (this.ganged && this.ganged.alias && this.options.length < 1) {
      this.$store.dispatch("form/getByAliasCq", this.ganged.alias).then(res => {
        this_.config = res;
        if (this_.ganged && JSON.stringify(this_.ganged.bind) != "{}") {
          this_.handelInitGangedsearch();
        } else {
          this_.search(false, "");
        }
      });
    }
    const value = this.value === null ? null : this.value + "";
    if (value && value.indexOf("[") == 0) {
      var selectVal = value.substr(0, value.length - 1);
      selectVal = selectVal.substr(1);
      if (selectVal === "") {
        this.inputVal = selectVal;
        return;
      }
      var selectVal2 = selectVal.split(",");
      var selectValnew = [];
      for (var i = 0; i < selectVal2.length; i++) {
        selectValnew.push(selectVal2[i].trim());
      }
      this.inputVal = selectValnew;
    } else {
      this.inputVal = value;
    }
    this.$validator = this.$root.$validator;
  },
  methods: {
    handleChange(val) {
      if (this.labelKey) {
        let labelKey = ''
        if (val.includes(',')) {
          val = val.split(',')
        }
        if (Array.isArray(val)) {
          if (val.length > 0) {
            const labelValues = val.map(item => {
              const foundItem = this.options.find(option => option.key == item);
              return foundItem ? foundItem.value : item;
            });
            labelKey = labelValues.join(',');
          }
          console.log(labelKey, 'labelKey')
          hotentUtils.setValueByConfigKey(
            this,
            { labelKey: `data.${this.labelKey}` },
            "labelKey",
            labelKey
          );
        } else {
          const labelObj = this.options.find(item => item.key == val);
          labelKey = labelObj ? labelObj.value : val;
          console.log(labelKey, 'labelKey')
          hotentUtils.setValueByConfigKey(
            this,
            { labelKey: `data.${this.labelKey}` },
            "labelKey",
            labelKey
          );
        }
      }
    },
    handelInitGangedsearch: function() {
      const _me = this;
      let { subScopeEl } = hotentUtils.getSubScopeElAndIndex(_me.$el);
      if (subScopeEl) {
        this.curSubIndex = subScopeEl.dataset["index"];
      }
      const ganged = this.ganged;
      //判断是否有参数绑定
      if (ganged && JSON.stringify(ganged.bind) != "{}" && this.config) {
        const bind = ganged.bind;
        const formVm = utils.getOnlineFormInstance(_me);
        if (this.curSubIndex == null) {
          for (let key in bind) {
            let param = [];
            for (let bindkey in bind) {
              const pInst = utils.getOnlineFormInstance(_me);
              const val = utils.getValueByPath(pInst, bind[bindkey]);
              if (val) {
                param.push({ key: bindkey, value: val });
                if (_me.config.dsType == "dataSource") {
                  _me.debounceQuickSearch(false, param);
                } else {
                  _me.debounceQuickSearch(false, val);
                }
              }
            }
          }
        } else {
          for (let key in bind) {
            let subFiledName = bind[key].split(".")[3];
            let paramDom = subScopeEl.querySelector(
              '[model-name="item.' + subFiledName + '"]'
            );
            if (paramDom && paramDom.__vue__ && paramDom.__vue__.value) {
              let newVal = paramDom.__vue__.value + "";
              if (_me.config.dsType == "dataSource" && newVal) {
                let param = [{ key: key, value: newVal }];
                _me.debounceQuickSearch(false, param);
              } else {
                _me.debounceQuickSearch(false, newVal);
              }
            }
          }
        }
      }
    },
    clickNative: function() {
      //动态传入
      if (this.ganged && this.ganged.alias && this.options.length < 1) {
        this.$store
          .dispatch("form/getByAliasCq", this.ganged.alias)
          .then(res => {
            this.config = res;
            this.search();
          });
      }
    },
    selectBlur: function() {
      this.search();
    },
    remoteMethod: function(val) {
      if (val) {
        this.search(false, val);
      } else {
        this.param = "";
        this.search();
      }
    },
    handleCurrentChange: function(currentPage) {
      this.currentPage = currentPage;
      this.search(currentPage);
    },
    search(currentPage, param, gangedChange) {
      if (gangedChange && this.$data.options.length != 0) {
        this.$refs.selected.clearValue();
      }
      this.options = [];
      if (
        !this.config ||
        (this.ganged.bind && JSON.stringify(this.ganged.bind) != "{}" && !param)
      )
        return;
      var str = this.config;
      const _this = this;
      var ganged = this.ganged;
      this.pageSize = str.pageSize;
      // if(str.needPage === 1){
      var pageBean = {
        pageBean: {
          page: currentPage ? currentPage : 1,
          pageSize: str.pageSize,
          showTotal: "true"
        }
      };
      if (param) {
        if (str.dsType == "dataSource") {
          let Base64 = require("js-base64").Base64;
          str.queryData = Base64.encode(JSON.stringify(param));
          str.currentPage = currentPage ? currentPage : 1;
        } else if (str.dsType == "asspSource") {
          if (
            this.config.requestType == "POST" ||
            this.config.requestType == "GET"
          ) {
            const conditionfield = JSON.parse(str.conditionfield);
            const pInst = utils.getOnlineFormInstance(_this);
            if (!str.pageBean) {
              str.pageBean = {};
            }
            conditionfield.forEach(ele => {
              const val = utils.getValueByPath(pInst, ganged.bind[ele.field]);
              str.pageBean[ele.field] = val ? val : ele.defaultValue;
            });
          }
        } else {
          var templatePa = this.config.dataParam;
          if (this.config.requestType == "POST" && templatePa) {
            const conditionfield = JSON.parse(str.conditionfield);
            conditionfield.forEach(ele => {
              const pInst = utils.getOnlineFormInstance(_this);
              const val = utils.getValueByPath(pInst, ganged.bind[ele.field]);
              if (val) {
                templatePa = templatePa.replace(
                  new RegExp("\\{" + ele.field + "\\}", "g"),
                  val
                );
              } else {
                templatePa = templatePa.replace(
                  new RegExp("\\{" + ele.field + "\\}", "g"),
                  param
                );
              }
            });
            str.pageBean = utils.parseToJson(templatePa);
          } else if (this.config.requestType == "GET") {
            const conditionfield = JSON.parse(str.conditionfield);
            if (!str.pageBean) {
              str.pageBean = {};
            }
            conditionfield.forEach(ele => {
              str.pageBean[ele.field] = param;
            });
          }
        }
      } else {
        str.pageBean = pageBean;
        str.currentPage = currentPage ? currentPage : 1;
        str.queryData = "";
      }
      //}
      //回写（动态值）
      this.$store.dispatch("form/selectQuery", str).then(res => {
        const { listKey } = this.config;
        let list = [];
        if (this.config.dsType == "dataSource") {
          list = res.rows;
        } else {
          list = res.rows ? listKey ? res.rows[listKey] : res.rows : res[listKey];
        }
        _this.total = res.total;
        _this.options = [];
        list.forEach(m => {
          var option = {};
          if (_this.ganged.valueBind) {
            option.key = m[ganged.valueBind] + "";
          }
          if (_this.ganged.labelBind) {
            option.value = m[ganged.labelBind] + "";
          }
          _this.options.push(option);
        });
        if (_this.selected) {
          if (_this.options.length > 0) {
            if (_this.inputVal == "") {
              _this.inputVal = _this.options[0].key;
            } else {
              let index = _this.options.findIndex(obj => {
                return obj.key == _this.inputVal;
              });
              if (index == -1) {
                _this.inputVal = _this.options[0].key;
              }
            }
          }
        }
        let inputValArr = [];
        for (let i = 0; i < _this.options.length; i++) {
          //多选
          if (_this.inputVal.length > 0 && this.inputVal instanceof Array) {
            for (let j = 0; j < _this.inputVal.length; j++) {
              if (_this.inputVal[j] == _this.options[i].key) {
                inputValArr.push(_this.options[i].value);
                _this.inputVal[j] = _this.options[i].value;
                break;
              }
            }
          } else {
            //单选
            if (_this.inputVal == _this.options[i].key) {
              inputValArr.push(_this.options[i].value);
              break;
            }
          }
        }
        //下拉框可创建条目 （多选）
        if (
          _this.inputVal instanceof Array &&
          inputValArr.length < _this.inputVal.length
        ) {
          inputValArr = [..._this.inputVal];
        } else if (_this.inputVal instanceof String) {
          //下拉框可创建条目 （单选）
          if (inputValArr.length == 0) {
            inputValArr.push(_this.inputVal);
          }
        }
        _this.inputValnew = inputValArr.join(",");

        // 获取完 options 后，调用 handleChange 方法
        // 赋值脏数据时，重新获取label赋值
        if (_this.labelKey) {
          _this.handleChange(_this.value);
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}

#op_select >>> div.inputs span span span {
  padding-right: 10px !important;
}
</style>
