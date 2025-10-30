<template>
  <div class="generalSelect">
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
      v-if="!isDialog"
    >
      <div
        ref="tagSpans"
        :class="{
          'el-select__tags_readonly': !inputWriteable,
          'el-select__tags': inputWriteable
        }"
      >
        <span style="display: flex;flex-wrap: wrap; padding-right: 25px;">
          <span
            class="el-tag el-tag--warning el-tag--small"
            @click.stop
            v-for="(item, index) in tagList"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.label }}</span>
            <!-- <i
              v-if="inputWriteable"
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i> -->
          </span>
        </span>
      </div>
      <div v-if="inputWriteable" class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="valueString"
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
      <div v-else>{{ valueString }}</div>
    </div>
    <uc-selector
      ref="ucSelector"
      :isShowTagList="false"
      :dialogVisible.sync="dialogVisible"
      :tagList.sync="tagList"
      :mainType.sync="mainType"
      :currentSelected.sync="form.receiver"
      :tabsConfig="tabsConfig"
      :showAllSelectType="showAllSelectType"
      :classify="classify"
      :name="inputName"
      :permission="permission"
      :validate="validate"
      :config="config"
    ></uc-selector>
    <ht-field-tail :fieldName="inputName" :inputValue="inputValue" />
  </div>
</template>

<script>
import UcSelector from "@/components/ucenterAllSelector/Selector";
import utils from "@/utils.js";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
export default {
  props: {
    value: [String, Object],
    validate: [String, Object],
    name: String,
    permission: String,
    tabsConfig: {
      type: Array,
      default: () => {
        return [
          "oppein_person",
          "agent_position",
          "agent_skill",
          "agent_classify",
          "agent_market",
          "agent_channel"
        ];
      }
    }, // 范围项配置
    placeholder: { type: String, default: "请选择" },
    isDialog: {
      type: Boolean,
      default: false
    },
    allClassify: {
      type: Boolean,
      default: false
    },
    config: {
      type: Object,
      default: () => {
        return {};
      }
    } //针对assp不同业务使用组件时灵活调整
  },
  name: "EipUserAllSelector",
  watch: {
    "form.receiver"(val) {
      this.$emit("input", val);
      this.$emit("onConfirm", val, this.name);
    },
    mainType(val) {
      if (val && val !== "collection") {
        Object.keys(this.form.receiver).map(key => {
          if (key !== "code") {
            this.form.receiver[key] = [];
          }
        });
        this.form.receiver.code = val;
      }
    },
    value: function(newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit();
    },
    tagList(val) {
      if (val.length) {
        this.valueString =
          "1" ||
          val
            .reduce((prev, cur) => {
              prev.push(cur.label);
              return prev;
            }, [])
            .join(",");
      } else {
        this.valueString = "";
      }
      if (this.permission === "r") this.valueString = "";
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.calacInputSuffixHeight();
        if (this.$refs.inputEl && val.length) {
          this.$refs.inputEl.focus();
          this.$refs.inputEl.blur();
        }
      }, 10);
    }
  },
  computed: {
    showAllSelectType: function() {
      return this.tabsConfig.includes("all_select");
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
    inputVal() {
      return this.form.permCode.length ? this.form.permCode : "";
    },
    inputWriteable: function() {
      return utils.getWriteable(this.permission);
    },
    inputValidate: function() {
      return utils.addRequiredOrNot(this.permission, this.validate, this);
    }
  },
  data() {
    return {
      dialogVisible: false,
      tagList: [],
      inputSuffixHeight: 40,
      inputValue: "",
      valueString: "",
      mainType: "",
      form: {
        permCode: "",
        receiver: {
          oppein: [],
          position: [],
          users: [],
          markets: [],
          skills: [],
          classify: []
        }
      },
      classify: []
    };
  },
  components: { UcSelector },
  methods: {
    showDialog() {
      if (!this.inputWriteable) {
        return;
      }
      this.dialogVisible = true;
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return;
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 15;
      } else {
        this.inputSuffixHeight = 40;
      }
    },
    valueInit() {
      let valueObj;
      if (this.value && typeof this.value === "string") {
        valueObj = JSON.parse(this.value);
      } else {
        valueObj = this.value;
      }
      const receiverKeys = valueObj && Object.keys(valueObj);
      if (
        !valueObj ||
        receiverKeys.every(item => {
          return !valueObj[item].length;
        })
      ) {
        this.valueString = "";
      } else {
        this.valueString = "1";
        this.form.receiver = valueObj;
      }
    },
    sendMessageToGrandpa() {
      this.$emit("sendMessageToGrandpa");
    },
    getClassify() {
      let allclassify = [];
      let { ROOT_market_classify, getTreeDictData } = useDictData([
        "ROOT_market_classify"
      ]);
      getTreeDictData("ROOT_market_classify").then(res => {
        ROOT_market_classify.value.forEach(item => {
          allclassify.push(item.value);
        });
        let classify = [];
        let belongClassify = this.$currentUser.currentUser().allBelongClassify;
        allclassify.forEach(i => {
          if (belongClassify.indexOf(i) > -1) classify.push(i);
        });
        this.classify = classify.length > 0 ? classify : allclassify;
        if (this.allClassify) {
          this.classify = allclassify;
        }
      });
    }
  },
  created() {
    this.valueInit();
    this.$validator = this.$root.$validator;
    this.getClassify();
  }
};
</script>

<style scoped>
.generalSelect {
  /* margin-top: 10px; */
  /* margin-bottom: 10px; */
}
</style>
