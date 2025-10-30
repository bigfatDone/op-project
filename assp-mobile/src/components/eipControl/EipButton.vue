<template>
  <div class="inputs" ref="inputs">
    <ht-input
      size="small"
      v-if="isShowInput"
      placeholder="请输入内容"
      type="text"
      v-model="inputValue"
      :permission="permission"
    >
      <template slot="append">
        <el-button
          btn="btn"
          style="margin-left: 20px"
          size="small"
          type="primary"
          :icon="this.icon"
          @click="customEvilJS()"
          >{{ this.btnName }}</el-button
        >
      </template>
    </ht-input>
    <el-button
      v-if="!isShowInput"
      btn="btn"
      style="margin-left: 20px"
      size="small"
      type="primary"
      :icon="this.icon"
      @click="customEvilJS()"
      >{{ this.btnName }}</el-button
    >
  </div>
</template>
<script>
import utils from "@/utils.js";
import { Message, Loading } from "element-ui";
import amapApi from "@/helper/amapApinew.js";
import { Base64 } from "js-base64";
import i18n from "@/lang/index.js";
import req from "@/request.js";
export default {
  name: "eip-button",
  props: [
    "value",
    "name",
    "permission",
    "icon",
    "btnName",
    "attr",
    "htCustomScript",
    "isShowInput"
  ],
  data() {
    return {
      unwatchAry: [],
      inputValue: "",
      content: ""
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
    }
  },
  mounted() {
    if (this.value) {
      this.inputValue = this.value;
    }
  },
  methods: {
    customEvilJS() {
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
      let resultValue = evil();
      if (resultValue) {
        this.inputValue = resultValue;
        this.$emit("input", resultValue);
      }
    },
    async getCurrentAddr() {
      await amapApi.initMap();
      let loadingInstance = Loading.service({ fullscreen: true });
      let res = null;
      try {
        res = await amapApi.geoLocation();
      } catch (error) {
        this.$message(
          `定位失败，请检查手机是否已开启位置信息，应用是否已开启定位权限，报错信息如下：${JSON.stringify(
            error
          )}`
        );
      }
      loadingInstance.close();
      return res;
    }
  }
};
</script>
<style lang="scss" scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
.form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.form-table th {
  text-align: left;
  color: #666;
}

.form-table th > span {
  color: #f00;
}

.form-table th,
.form-table td {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}
</style>
