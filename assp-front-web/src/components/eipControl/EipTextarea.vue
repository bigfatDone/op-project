<template>
  <div class="inputs" ref="inputs">
    <ht-input
      size="small"
      :validate="inputValidate"
      :name="inputName"
      :placeholder="placeholder ? placeholder : '请输入内容'"
      v-model="inputVal"
      :ref="this.atter"
      type="textarea"
      :disabled="!isEdit"
      v-if="!isEditor && type != 'property-text'"
      :permission="permission"
    ></ht-input>
    <span v-if="type == 'property-text' && !isEditor" v-html="inputVal"></span>
    <op-editor
      v-if="isEditor"
      v-model="inputVal"
      :id="editorId"
      :readonly="readonly"
      :height="initialFrameHeight || 200"
    ></op-editor>
    <!--用来控制富文本校验-->
    <ht-input
      size="small"
      :validate="inputValidate"
      :permission="permission"
      v-if="isEditor"
      :name="inputName"
      v-model="inputVal"
      :ref="this.atter"
      v-show="false"
      type="input"
    ></ht-input>
  </div>
</template>
<script>
import utils from "@/utils.js";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";

export default {
  name: "eip-textarea",
  components: { OpEditor },
  props: [
    "validate",
    "value",
    "name",
    "permission",
    "atter",
    "type",
    "initialFrameHeight",
    "initialFrameWidth",
    "placeholder",
    "isEditor",
    "isInputEdit",
    "textValue",
    "precision"
  ],
  data() {
    return {
      unwatchAry: [],
      isEdit: true,
      readonly: false,
      newValidate: null
    };
  },
  computed: {
    inputVal: {
      get() {
        if (!this.value) {
          let text = this.textValue;
          let moment = require("moment");
          if (this.textValue) {
            setTimeout(() => {
              if (text.indexOf("{发起时间:startDate}") != -1) {
                text = text.replace(
                  /\{发起时间:startDate}/g,
                  "发起时间:" + moment().format("YYYY-MM-DD") + " "
                );
              }
              if (text.indexOf("{发起人:startUser}") != -1) {
                let currentUser = this.$store.state.user.currentUserDetail.user;
                text = text.replace(
                  /\{发起人:startUser}/g,
                  "发起人:" + currentUser.fullname + " "
                );
              }
              if (text.indexOf("{所在部门:userOrg}") != -1) {
                let currentOrg = this.$store.state.user.currentOrgDetail;
                var name = "无";
                if (currentOrg && currentOrg.name) {
                  name = currentOrg.name;
                }
                text = text.replace(
                  /\{所在部门:userOrg}/g,
                  "所在部门:" + name + " "
                );
              }
              this.$emit("input", text);
              return text;
            }, 900);
          }
        } else {
          return this.value;
        }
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
    editorId() {
      const atter = this.atter.split(".");
      return atter[atter.length - 1];
    },
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate;
      }
      return this.validate;
    }
  },
  async mounted() {
    if (this.isInputEdit || this.permission == "r") {
      this.readonly = true;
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
