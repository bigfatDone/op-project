<template>
  <el-form style="padding: 8px 0 0" :disabled="isAssp">
    <el-form-item label-width="90px" label="标题规则">
      <div style="display: flex; flex-direction: column">
        <template v-if="!isAssp">
          <el-tooltip
            v-if="!formKey"
            effect="dark"
            content="先选择表单才能设置变量！"
            placement="top-start"
            style="margin-bottom: 10px; width: 80px"
          >
            <el-button>选择变量</el-button>
          </el-tooltip>
          <op-ver-tree
            v-else
            :disabled="!isEditor"
            style="margin-bottom: 10px; text-align: left"
            :current-item="currentVarItem"
            :form-key="formKey"
            ref="opVerTree"
            @node-click="varTreeOnConfirm"
          />
        </template>
        <el-input
          type="textarea"
          v-model="otherSetting.title"
          :disabled="!isEditor"
          :autosize="{ minRows: 5, maxRows: 20 }"
        />
      </div>
    </el-form-item>
    <el-form-item label-width="90px" label="消息推送">
      <el-input type="text" v-model="otherSetting.exchange" :disabled="!isEditor" />
    </el-form-item>
    <el-form-item label-width="90px" label="流程完结周期">
      <el-input type="text" v-model="otherSetting.standardFinishDay" />
    </el-form-item>
    <el-form-item label-width="90px" label="通知类型">
      <el-checkbox-group v-model="otherSetting.pushChannel" :disabled="!isEditor">
        <el-checkbox value="oa" label="oa">OA移动端</el-checkbox>
        <el-checkbox value="inner" label="inner">站内消息</el-checkbox>
        <el-checkbox value="miopMsgcenter" label="miopMsgcenter">消息推送</el-checkbox>
        <el-checkbox value="mtds" label="mtds">MTDS APP端</el-checkbox>
        <el-checkbox value="wechatwork" label="wechatwork">企微</el-checkbox>
      </el-checkbox-group>
    </el-form-item>
    <el-form-item label-width="90px" label="网关地址" v-if="!isAssp">
      <el-input type="text" v-model="otherSetting.formDataGateway" :disabled="!isEditor" />
    </el-form-item>
    <el-form-item label-width="100px">
      <template #label>
        <el-tooltip class="item" effect="dark" placement="top">
          <div slot="content">
            配置例子: asspuat.oppein.com/handlePage/$[action]?businessId={表单字段}；
            <br/>
            <br/>
            $[action]中，前端和OA推送时，代办任务会替换成task，已办任务会替换成view
            <br/>
            例如：asspuat.oppein.com/handlePage/task?businessId={表单字段}
            <br/>
            业务单独对接工作流时，前端路由要按照此规范配置
          </div>
          <span>业务分发路由</span>
        </el-tooltip>
      </template>
      <el-input type="textarea" v-model="otherSetting.businessPage" :disabled="!isEditor" :rows="4" />
    </el-form-item>
    <el-form-item label-width="90px" label="信息脱敏">
      <el-switch v-model="otherSetting.infoSensitive" :disabled="!isEditor" />
    </el-form-item>
  </el-form>
</template>

<script>
import bpmnInject from "@/components/mixins/bpmnInject";
import OpVerTree from "../../common/OpVerTree";
import defaults from "lodash/defaults";

export default {
  name: "OtherSetting",
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String,
    isAssp: {
      type: Boolean,
      default: false
    }
  },
  components: { OpVerTree },
  mixins: [bpmnInject],
  data() {
    return {
      isEditor: true,
      currentVarItem: {},
      otherSetting: {
        title: "",
        exchange: null,
        standardFinishDay: "",
        pushChannel: [],
        formDataGateway: null,
        businessPage: "",
        infoSensitive: true
      },
    };
  },
  watch: {
    id: {
      deep: true,
      // immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val.split("|")[0];
          window.bpmnInstances && (this.bpmnElement = window.bpmnInstances.bpmnElement);
          this.resetTaskForm();
        }
      },
    },
    "otherSetting.title": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.pushChannel": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.exchange": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.standardFinishDay": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.formDataGateway": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.businessPage": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
    "otherSetting.infoSensitive": {
      deep: true,
      handler(val) {
        this.updateConfigData();
      },
    },
  },
  methods: {
    // TODO 初始化表单，window对象注入方式待重构
    resetTaskForm() {
      if (!window.bpmnInstances || !this.rootNodeConfig) return;
      this.isEditor = window.bpmnInstances.isEditor;
      if (this.elementId && this.rootNodeConfig) {
        if (
          this.rootNodeConfig.otherSetting &&
          this.rootNodeConfig.otherSetting.standardFinishDay
        ) {
          this.rootNodeConfig.otherSetting.standardFinishDay =
            this.rootNodeConfig.otherSetting.standardFinishDay.replace(/\"/g, "");
        }
        const mergeData = defaults(this.rootNodeConfig.otherSetting, {
          title: "",
          exchange: null,
          pushChannel: [],
          standardFinishDay: "",
          formDataGateway: "",
        });
        Object.keys(mergeData).forEach((key) => {
          this.$set(this.otherSetting, key, mergeData[key])
        })
        // TODO 为 null 字符串的时候，强制赋值为空，后端转换存在强赋值字符串 null 的问题
        if (this.otherSetting.formDataGateway === "null") {
          this.otherSetting.formDataGateway = ""
        }
        if(this.otherSetting.businessPage === "null") {
          this.otherSetting.businessPage = ""
        }
      } else {
        this.rootNodeConfig = this.defConfigData[this.configDataRootKey] = {};
        if (
          this.rootNodeConfig.otherSetting &&
          !Array.isArray(this.rootNodeConfig.otherSetting.pushChannel)
        ) {
          this.rootNodeConfig.otherSetting.pushChannel = [];
        }
      }
    },
    // 变量选择回调
    varTreeOnConfirm(node, str) {
      // 只允许选择表单字段
      if (!["root", "table"].includes(node.nodeType)) {
        this.otherSetting.title += `{${node.desc}:${str}}`;
      }
    },
    updateConfigData() {
      this.rootNodeConfig.otherSetting = this.otherSetting;
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .el-form-item {
    padding-right: 20px;
  }
}
</style>
