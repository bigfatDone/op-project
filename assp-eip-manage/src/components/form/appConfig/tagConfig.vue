<template>
  <el-container class="tagConfig">
    <el-container style="height: 100%">
      <el-main>
        <el-header style="text-align: right">
          <el-button type="success" @click="toAddTag()">新增标签</el-button>
          <el-button type="primary" @click="toSortTag()">调整排序</el-button>
        </el-header>
        <el-container>
          <el-table
            :data="tagList"
            border
            highlight-current-row
            @row-click="handleCurrentChange"
            ref="tagTable"
            style="width: 100%"
          >
            <el-table-column label="序号" type="index" width="50">
            </el-table-column>
            <el-table-column prop="sn" label="排序">
              <template v-slot="{ row }">
                <el-input v-model="row.sn"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="statusName" label="标签名称">
            </el-table-column>
            <el-table-column prop="statusCode" label="标签Code">
            </el-table-column>
            <el-table-column prop="id" label="标签ID">
              <template v-slot="{ row }">
                <div class="copyBox" @click="onCopy(row.id)">{{ row.id }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="statusDesc" label="标签描述">
            </el-table-column>
            <el-table-column prop="updateBy" label="最后修改人">
            </el-table-column>
            <el-table-column prop="updateTime" label="最后修改时间">
              <template v-slot="{ row }">
                {{ row.updateTime | dateformat("yyyy-MM-dd HH:mm:ss") }}
              </template>
            </el-table-column>
            <el-table-column
              fixed="right"
              width="220"
              prop="address"
              label="操作"
            >
              <template slot-scope="scope">
                <el-button
                  @click.stop="handleEdit(scope.row, scope.$index)"
                  type="text"
                  size="small"
                  >编辑</el-button
                >
                <el-button
                  @click.stop="handleCopy(scope.row, scope.$index)"
                  type="text"
                  size="small"
                  >复制</el-button
                >
                <el-button
                  @click="handleDel(scope.row, scope.$index)"
                  type="text"
                  size="small"
                  >删除</el-button
                >
                <el-button
                  @click="handleView(scope.row)"
                  type="text"
                  size="small"
                  >预览</el-button
                >
                <el-button
                  :disabled="!scope.row.id"
                  @click="handleViewForm(scope.row)"
                  type="text"
                  size="small"
                  >表单预览</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-container>
      </el-main>
      <el-aside
        width="400px"
        style="border-left: 5px solid #f5f5f5;padding: 0 10px"
      >
        <el-tabs v-model="activeName">
          <el-tab-pane label="全局配置" name="more">
            <el-collapse v-model="activeName2" @change="handleChangeBasic">
              <el-collapse-item title="表单授权" name="1">
                <div>
                  表单：<el-tag type="primary">{{ basicInfo.formName }}</el-tag>
                  <div style="padding-top: 10px">
                    设置：<el-button @click="setFormTagAuth('all')"
                      >授权</el-button
                    >
                  </div>
                </div>
              </el-collapse-item>
              <el-collapse-item title="按钮设置" name="2">
                <BtnDesigner
                  ref="formBtnDesigner"
                  :buttonConf="wholeButtonConf"
                  :node="AllFormBtnDesignerNode"
                  @updateBtns="updateBtns"
                />
              </el-collapse-item>
            </el-collapse>
          </el-tab-pane>
          <el-tab-pane label="基础配置" name="basic">
            <el-collapse
              v-model="activeName1"
              v-if="
                oparateIndex !== null && tagList.length && tagList[oparateIndex]
              "
              @change="handleChangeBasic"
            >
              <el-collapse-item title="基础信息" name="1">
                <div
                  style="display: flex;align-items: center;padding-bottom: 10px"
                >
                  <div style="width: 6em">标签名称</div>
                  <el-input
                    v-model="tagList[oparateIndex].statusName"
                    placeholder="请输入标签名称"
                  ></el-input>
                </div>
                <div style="display: flex;align-items: center">
                  <div style="width: 6em">标签描述</div>
                  <el-input
                    v-model="tagList[oparateIndex].statusDesc"
                    placeholder="请输入标签描述"
                  ></el-input>
                </div>
              </el-collapse-item>
              <el-collapse-item title="表单授权" name="2">
                <div>
                  表单：<el-tag type="primary">{{ basicInfo.formName }}</el-tag>
                  <div style="padding-top: 10px">
                    设置：<el-button @click="setFormTagAuth()">授权</el-button>
                  </div>
                </div>
              </el-collapse-item>
              <el-collapse-item title="按钮设置" name="3">
                <BtnDesigner
                  ref="formBtnDesigner"
                  :buttonConf="tagList[oparateIndex].buttonConf"
                  :node="formBtnDesignerNode"
                  @updateBtns="updateBtns"
                />
              </el-collapse-item>
              <el-collapse-item title="事件脚本设置" name="4">
                <el-scrollbar
                  class="scrollbar-fullheight"
                  style="max-height:400px"
                  :wrapStyle="[{ maxHeight: '400px' }]"
                >
                  <el-card class="box-card">
                    <NodeScript
                      ref="flowNodeScript"
                      :node="formBtnDesignerNode"
                      :boData="boData"
                      :boTree="boTree"
                      :initEventScriptData="
                        getInitEventScriptData(tagList[oparateIndex])
                      "
                      @updateNodeScript="updateNodeScript"
                    ></NodeScript>
                  </el-card>
                </el-scrollbar>
              </el-collapse-item>
              <el-collapse-item title="条件设置" name="5">
                <el-button type="primary" @click="setConditionConfig()"
                  >条件配置</el-button
                >
                <div style="padding: 10px;font-weight: bold;">
                  配置信息：{{ tagList[oparateIndex].statusCondition }}
                </div>
              </el-collapse-item>
            </el-collapse>
          </el-tab-pane>
        </el-tabs>
      </el-aside>
    </el-container>
    <el-dialog
      :title="`${oparateType}标签信息`"
      :visible.sync="addTagDialog"
      appendToBody
      width="50%"
    >
      <el-form
        :model="addTagForm"
        :rules="addTagRules"
        ref="addTagForm"
        label-width="100px"
      >
        <el-form-item label="标签名称" prop="statusName">
          <el-input
            v-model="addTagForm.statusName"
            @blur="getStatusCode('addTagForm', 'statusName', 'statusCode')"
          ></el-input>
        </el-form-item>
        <el-form-item label="标签ID" prop="statusCode">
          <el-input v-model="addTagForm.statusCode"></el-input>
        </el-form-item>
        <el-form-item label="标签描述" prop="statusDesc">
          <el-input v-model="addTagForm.statusDesc"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addTagDialog = false">取 消</el-button>
        <el-button type="primary" @click="addTag">确 定</el-button>
      </span>
    </el-dialog>
    <FlowFormAuth
      ref="flowFormAuth"
      :version="basicInfo.version"
      :title="
        oparateIndex !== null && tagList.length && tagList[oparateIndex]
          ? tagList[oparateIndex].statusName
          : '全局配置'
      "
      :nodeId="
        oparateIndex !== null && tagList.length && tagList[oparateIndex]
          ? tagList[oparateIndex].statusCode
          : ''
      "
    />
    <conditionConfig
      ref="conditionConfig"
      :boTree="boTree"
      @confirmCondition="confirmCondition"
    ></conditionConfig>
  </el-container>
</template>

<script>
import utils from "@/utils.js";
import req from "@/request";
import { mapState } from "vuex";
import { Base64 } from "js-base64";
const FlowFormAuth = () => import("@/components/flow/FlowFormAuth.vue");
const BtnDesigner = () => import("@/components/form/appConfig/btnDesigner.vue");
const NodeScript = () => import("@/components/form/appConfig/nodeScript.vue");
import conditionConfig from "@/components/form/appConfig/conditionConfig";
import UpdateConfigJSON from "@/components/form/components/UpdateConfigJSON/index.js";
import { copyText } from "@/helper/copyText.js";
export default {
  name: "tagConfig",
  props: ["basicInfo"],
  components: {
    FlowFormAuth,
    BtnDesigner,
    NodeScript,
    conditionConfig
  },
  data() {
    return {
      oparateType: "新增",
      oparateIndex: null,
      addTagDialog: false,
      addTagForm: {
        statusName: "",
        statusCode: "",
        statusDesc: ""
      },
      addTagRules: {
        statusName: [{ required: true }],
        statusCode: [{ required: true }]
      },
      tagList: [],
      wholeButtonConf: null,
      currentTag: null,
      activeName: "more",
      activeName1: ["1"],
      activeName2: ["1", "2"],
      eventScriptData: {
        eventScriptMap: {
          COMPLETE: "",
          CREATE: ""
        },
        bpmNodeDef: {
          type: "usertask"
        }
      },
      boData: [],
      boTree: {}
    };
  },
  computed: {
    ...mapState({
      currentUser: state => state.login.currentUser
    }),
    formBtnDesignerNode() {
      return {
        name: this.tagList[this.oparateIndex].statusName,
        nodeId: this.tagList[this.oparateIndex].statusCode,
        appConfigId: this.basicInfo.appKey
      };
    },
    AllFormBtnDesignerNode() {
      return {
        name: "",
        nodeId: "",
        appConfigId: this.basicInfo.appKey
      };
    }
  },
  mounted() {
    this.getBoData();
    this.getInitData();
  },
  methods: {
    onCopy(text) {
      copyText(text, res => {
        this.$message.success(`复制标签ID成功：${res}`);
      });
    },
    getInitData() {
      if (this.basicInfo.id) this.getAppConfigInfo();
    },
    getInitEventScriptData(data) {
      return {
        COMPLETE: data.postEventScript,
        CREATE: data.preEventScript
      };
    },
    getAppConfigInfo() {
      req
        .get(
          "${portal}/assp/commonFormAppStatus/v1/getJson?appId=" +
            this.basicInfo.id
        )
        .then(res => {
          const result = res.data.data;
          this.tagList = result.statusList || [];
          this.wholeButtonConf = result.wholeButtonConf;
        });
    },
    getBoData() {
      const _this = this;
      req
        .get(
          "${bpmModel}/form/form/v1/formDesign?formId=" + this.basicInfo.formId
        )
        .then(function(response) {
          const bos = JSON.parse(response.data.bos);
          let ajaxId = [];
          bos.forEach(item => {
            ajaxId.push(item.id);
          });
          req
            .post("${bpmModel}/bo/def/v1/getBOTree", ajaxId.join(","))
            .then(function(response) {
              response.data.name = "表单变量";
              _this.boData = response.data.children;
              _this.boTree = response.data;
            });
        });
    },
    toSortTag() {
      this.tagList = this.tagList.sort((a, b) => a.sn - b.sn);
    },
    toAddTag() {
      this.oparateType = "新增";
      this.addTagDialog = true;
      this.oparateIndex = 0;
    },
    addTag() {
      const addTagForm = Object.assign({}, this.addTagForm);
      if (this.oparateType !== "编辑") {
        const hadTag = this.tagList.find(
          x => x.statusCode === this.addTagForm.statusCode
        );
        if (hadTag) {
          this.$message("标签ID重复，无法添加，请确认");
          return;
        }
      } else {
        let tagListCopy = JSON.parse(JSON.stringify(this.tagList));
        tagListCopy[this.oparateIndex].statusCode = this.addTagForm.statusCode;
        const hadTag = tagListCopy.filter(
          x => x.statusCode === this.addTagForm.statusCode
        );
        if (hadTag.length > 1) {
          this.$message("标签ID重复，无法添加，请确认");
          return;
        }
      }
      if (this.oparateType === "新增") {
        this.tagList.push(addTagForm);
      } else if (this.oparateType === "复制") {
        this.tagList.splice(this.oparateIndex, 0, addTagForm);
      } else {
        const changeKey = ["statusCode", "statusName", "statusDesc"];
        changeKey.forEach(item => {
          this.tagList[this.oparateIndex][item] = this.addTagForm[item];
        });
      }
      // this.$refs.tagTable.setCurrentRow(addTagForm);
      this.addTagDialog = false;
      this.$refs.addTagForm.resetFields();
    },
    getStatusCode(key1, key2, key3) {
      if (this[key1][key3]) return;
      req
        .request({
          url: `${window.context.portal}/base/tools/v1/getPinyin`,
          method: "GET",
          params: { chinese: this[key1][key2], type: 0 }
        })
        .then(res => {
          if (res.data.state) {
            this[key1][key3] = res.data.value;
          }
        });
    },
    handleEdit(data, index) {
      this.oparateType = "编辑";
      this.oparateIndex = index;
      this.addTagForm = Object.assign({}, data);
      this.addTagDialog = true;
    },
    handleCopy(data, index) {
      this.oparateType = "复制";
      this.oparateIndex = index + 1;
      this.addTagForm = Object.assign({}, data);
      delete this.addTagForm.id;
      this.addTagDialog = true;
    },
    handleDel(data, index) {
      this.$confirm(
        `是否确定删除 [${data.statusName}] ?删除后，需点击右上角保存配置才能生效`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        this.tagList.splice(index, 1);
      });
    },
    handleCurrentChange(val) {
      this.activeName1 = ["1"];
      this.activeName = "basic";
      this.oparateIndex = null;
      setTimeout(() => {
        this.tagList.forEach((item, index) => {
          if (item.statusCode === val.statusCode) {
            this.oparateIndex = index;
          }
        });
      }, 100);
    },
    setFormTagAuth(isAll) {
      let param = {
        flowKey: this.basicInfo.appKey,
        formKey: this.basicInfo.formKey,
        version: this.basicInfo.version
      };
      if (!isAll) {
        param.nodeId = this.tagList[this.oparateIndex].statusCode;
      }
      this.$refs.flowFormAuth.showDialog(param);
    },
    updateBtns(data) {
      if (data.nodeId) {
        this.tagList[this.oparateIndex].buttonConf = data.data;
      } else {
        this.wholeButtonConf = data.data;
      }
    },
    updateNodeScript(data) {
      this.tagList[this.oparateIndex].postEventScript = data.COMPLETE;
      this.tagList[this.oparateIndex].preEventScript = data.CREATE;
    },
    handleChangeBasic(val) {
      if (val[val.length - 1] === "4") {
        // this.getNodeScript();
      }
    },
    getNodeScript() {
      if (!this.tagList[this.oparateIndex].eventScriptData) {
        this.tagList[this.oparateIndex].eventScriptData = JSON.stringify(
          this.eventScriptData
        );
      }
    },
    setConditionConfig() {
      let param = {
        conditionConfig: this.tagList[this.oparateIndex].statusCondition
      };
      this.$refs.conditionConfig.showDialog(param);
    },
    confirmCondition(data) {
      this.tagList[this.oparateIndex].statusCondition = data;
      this.$forceUpdate();
    },
    handleView(item) {
      let viewData = utils.deepClone(item);
      if (viewData.buttonConf) {
        viewData.buttonConf = JSON.parse(viewData.buttonConf);
      }
      delete viewData.wholeButtonConf;
      const configJSONStr = JSON.stringify(viewData);
      UpdateConfigJSON({
        configJSON: configJSONStr,
        name: item.statusName
      });
    },
    handleViewForm(item) {
      if (this.currentUser && this.currentUser.account) {
        window.open(
          `${window.context.front}/preViewAppForm?appId=${item.appId}&formKey=${
            this.basicInfo.formKey
          }&statusId=${item.id}&token=${Base64.encode(
            this.currentUser.account
          )}`,
          "_blank"
        );
      }
    }
  }
};
</script>

<style scoped>
.tagConfig {
  height: 100%;
}
div >>> .el-collapse-item__header {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  font-weight: bold;
}
.copyBox {
  cursor: pointer;
}
</style>
