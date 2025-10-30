<template>
  <el-main class="activity-page" v-loading.fullscreen.lock="fullscreenLoading">
    <el-card shadow="hover">
      <template #header>
        {{ formData.id ? "编辑活动" : "创建活动" }}
      </template>
      <div style="min-width:1080px; margin-left: 35px; background-color: #fff;">
        <div class="form-content">
          <el-form
            label-width="120px"
            :model="formData"
            :rules="formDataRules"
            ref="activityForm"
          >
            <el-row :gutter="100">
              <el-col :span="10">
                <el-form-item label="活动名称" prop="activityName">
                  <el-input
                    v-model="formData.activityName"
                    placeholder="请输入活动名称"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="1" :offset="15"> </el-col>
              <el-col :span="8">
                <el-form-item label="所属事业部" prop="classifyCode">
                  <span v-if="formData.id">{{ formData.classifyName }}</span>
                  <template v-else>
                    <el-select
                      v-model="formData.classifyCode"
                      placeholder="请选择事业部"
                      value-key="businessOnlineId"
                    >
                      <el-option
                        v-for="(item, index) in classifyList"
                        :key="index"
                        :label="item.businessOnline"
                        :value="item.businessOnlineId"
                      ></el-option>
                    </el-select>
                  </template>
                </el-form-item>
              </el-col>
              <el-col :span="8" :offset="1">
                <el-form-item label="填报类型" prop="type">
                  <template #label>
                    <el-tooltip
                      class="item"
                      effect="dark"
                      content="请先选择所属事业部"
                      placement="top-start"
                    >
                      <i
                        v-if="!formData.id"
                        class="el-icon-question"
                        style="margin-right: 5px;color: #999999;"
                      ></i> </el-tooltip
                    >填报类型
                  </template>
                  <span v-if="formData.id">{{ formData.typeName }}</span>
                  <template v-else>
                    <el-select
                      v-model="formData.type"
                      placeholder="填报类型"
                      :disabled="!formData.classifyCode"
                    >
                      <el-option
                        v-for="(item, index) in typeList"
                        :key="index"
                        :label="item.businessTypeName"
                        :value="item.businessType"
                      ></el-option>
                    </el-select>
                  </template>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="所属流程" prop="processKey">
                  <template #label>
                    <el-tooltip
                      class="item"
                      effect="dark"
                      content="请先选择填报类型"
                      placement="top-start"
                    >
                      <i
                        v-if="!formData.id"
                        class="el-icon-question"
                        style="margin-right: 5px;color: #999999;"
                      ></i>
                    </el-tooltip>
                    所属流程
                  </template>
                  <span v-if="formData.id">{{ formData.processName }}</span>
                  <template v-else>
                    <div style="width: 25%">
                      <el-select
                        v-model="formData.processKey"
                        placeholder="所属流程"
                        value-key="flowDefKey"
                        :disabled="!formData.classifyCode || !formData.type"
                      >
                        <el-option
                          v-for="(item, index) in flowList"
                          :key="index"
                          :label="item.flowDefName"
                          :value="item.flowDefKey"
                        ></el-option>
                      </el-select>
                    </div>
                  </template>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="填报时间范围" prop="period">
                  <el-date-picker
                    v-model="formData.period"
                    type="datetimerange"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="17">
                <el-form-item label="接收范围" prop="receiver">
                  <EipUserAllSelector
                    v-model="formData.receiver"
                    :permission="formData.id ? 'r' : 'b'"
                    :tabs-config="[
                      'agent_position',
                      'agent_classify',
                      'agent_market'
                    ]"
                    :config="{}"
                    :ganged="{ bind: { '': '' } }"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="17">
                <el-form-item label="填报要求描述">
                  <el-input
                    type="textarea"
                    v-model="formData.content"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="17">
                <el-form-item label="附件合集">
                  <op-file-upload
                    list-type="text"
                    appCode="ASSP"
                    accept="jpg,jpeg,png,bmp,pdf,JPG,JPEG,PBG,BMP,PDF,doc,docx,xls,xlsx,ppt,pptx,rtf,txt,zip,rar,vsd,dwg"
                    subAppCode="ASSPPC001"
                    sysPlatForm="ASSP"
                    businessType="subsidy/activity"
                    :multiple="true"
                    v-model="formData.attachments"
                    :maxLength="5"
                    size="small"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="17" v-if="filterFields()">
                <el-form-item label="字段填报">
                  <div style="margin-bottom: 10px;cursor: pointer;">
                    <el-button
                      size="mini"
                      type="primary"
                      style="margin-bottom: 20px;"
                      @click="addItem"
                      v-if="!formData.id"
                      plain
                      >添加</el-button
                    >
                    <el-table :data="formData.configData" border>
                      <el-table-column
                        type="index"
                        label="序号"
                      ></el-table-column>
                      <el-table-column label="字段名称" align="center">
                        <template #header
                          ><span style="color: red;margin-right: 5px;">*</span
                          >字段名称</template
                        >
                        <template v-slot="{ row, $index }">
                          <el-form-item
                            :prop="`configData.${$index}.fieldName`"
                            :rules="formDataRules.fieldName"
                          >
                            <el-input
                              v-model="row.fieldName"
                              placeholder="请输入字段名称"
                            />
                          </el-form-item>
                        </template>
                      </el-table-column>
                      <el-table-column align="center" width="200">
                        <template #header
                          ><span style="color: red;margin-right: 5px;">*</span
                          >是否必填</template
                        >
                        <template v-slot="{ row, $index }">
                          <el-form-item
                            :prop="`configData.${$index}.required`"
                            :rules="formDataRules.required"
                          >
                            <el-select
                              v-model="row.required"
                              placeholder="请选择"
                            >
                              <el-option label="是" value="是"> </el-option>
                              <el-option label="否" value="否"> </el-option>
                            </el-select>
                          </el-form-item>
                        </template>
                      </el-table-column>
                      <el-table-column align="center" width="400">
                        <template #header>提示内容</template>
                        <template v-slot="{ row, $index }">
                          <el-form-item
                            :prop="`configData.${$index}.prompt`"
                            :rules="formDataRules.prompt"
                          >
                            <el-input
                              v-model="row.prompt"
                              placeholder="请输入提示内容"
                              type="textarea"
                              :rows="2"
                              maxlength="200"
                              show-word-limit
                            ></el-input>
                          </el-form-item>
                        </template>
                      </el-table-column>
                      <el-table-column
                        label="操作"
                        width="80"
                        v-if="!formData.id"
                      >
                        <template v-slot="{ row, $index }">
                          <el-button
                            type="primary"
                            :disabled="$index === 0"
                            @click="formData.configData.splice($index, 1)"
                            plain
                          >
                            删除
                          </el-button>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
          <form v-if="html" data-vv-scope="custom-form" style="display: none;">
            <online-form
              class="custom-form"
              :html="html"
              :data="data"
              :permission="permission"
              :isView="isView"
            />
          </form>
        </div>
        <div style="wdith:100%;text-align :center;padding-top:20px;">
          <el-button
            type="success"
            v-if="startFlow && startFlow != 'false'"
            @click="start"
            :disabled="disabled"
            >发起流程</el-button
          >
          <el-button type="primary" @click="boSave" :disabled="disabled"
            >保存</el-button
          >
          <el-button @click="close">返回</el-button>
        </div>
      </div>
    </el-card>
  </el-main>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect.vue";
import OnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";
import { OpFileUpload } from "@oppein/oppein-component";
import UcSelector from "@/components/ucenterAllSelector/Selector.vue";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector.vue";
import { shopFlowSelectListJson } from "@/views/subsidy/subsidyMixin";
import req from "@/request";

export default {
  name: "formContent",
  props: ["action"],
  data() {
    let validateReceiver = (rule, value, callback) => {
      if (!value || JSON.stringify(value) == "{}") {
        callback(new Error("请选择接收范围"));
      } else {
        if (
          Object.keys(value).some(key => {
            return value[key].length > 0;
          })
        ) {
          callback();
        } else {
          callback(new Error("请选择接收范围"));
        }
      }
    };
    return {
      id: "",
      html: null,
      data: null,
      permission: null,
      isView: true,
      disabled: false,
      startFlow: false,
      defKey: "",
      isShowForm: false,
      fullscreenLoading: false,
      isEdit: false,
      period: null,
      formData: {
        classifyCode: "",
        type: "",
        processKey: "",
        boAlias: "yxhdjbxx",
        formKey: "bttbhd",
        processType: "",
        period: "",
        receiver: {},
        configData: [
          {
            fieldName: "",
            required: null,
            prompt: null
          }
        ],
        attachments: []
      },
      formDataRules: {
        activityName: [
          { required: true, message: "请输入活动名称", trigger: "blur" }
        ],
        classifyCode: [
          { required: true, message: "请选择所事业部", trigger: "blur" }
        ],
        type: [{ required: true, message: "请选择填报类型", trigger: "blur" }],
        processKey: [
          { required: true, message: "请选择所属流程", trigger: "blur" }
        ],
        period: [
          { required: true, message: "请选择填报生效范围", trigger: "blur" }
        ],
        receiver: [
          {
            required: true,
            validator: validateReceiver,
            trigger: ["blur", "change"]
          }
        ],
        fieldName: [
          { required: true, message: "请输入字段名称", trigger: "blur" },
          {
            max: 20,
            message: "字段名称长度不能超过 20 个字符",
            trigger: "blur"
          }
        ],
        required: [
          { required: true, message: "请选择是否必填", trigger: "change" }
        ],
        prompt: [
          {
            max: 200,
            message: "提示内容长度不能超过 200 个字符",
            trigger: "blur"
          }
        ]
      },
      formKey: "",
      boAlias: "",
      classifyList: [],
      typeList: [],
      flowList: []
    };
  },
  components: {
    EipUserAllSelector,
    UcSelector,
    OpFileUpload,
    OnlineForm,
    SubsidySelect
  },
  watch: {
    async "formData.classifyCode"(val) {
      if (val && !this.formData.id) {
        this.formData.classifyName = this.classifyList.find(
          _ => _.businessOnlineId === val
        ).businessOnline;
        this.typeList = await shopFlowSelectListJson.call(
          this,
          "classify",
          this.formData.classifyCode
        );
        console.log(JSON.stringify(this.typeList, null, 8));
        this.formData.type = "";
        this.formData.typeName = "";
      }
    },
    async "formData.type"(val) {
      if (val && !this.formData.id) {
        this.formData.typeName = this.typeList.find(
          _ => _.businessType === val
        ).businessTypeName;
        this.flowList = await shopFlowSelectListJson.call(
          this,
          "businessType",
          this.formData.classifyCode,
          this.formData.type
        );
        this.formData.processKey = "";
        this.formData.processName = "";
      }
    },
    async "formData.processKey"(val) {
      if (val && !this.formData.id) {
        const flowDetail = this.flowList.find(_ => _.flowDefKey === val);
        this.formData.processName = flowDetail.flowDefName;
        this.formData.processType = flowDetail.processType;
        this.formData.configData = [
          {
            fieldName: "",
            required: null
          }
        ];
      }
    },
    "formData.period"(val) {
      if (val) {
        this.formData.startDt = val[0];
        this.formData.endDt = val[1];
      }
    }
  },
  methods: {
    //启动
    start() {
      utils.getOnlineFormData(true).then(formDataStr => {
        let data = { flowKey: this.defKey };
        data.data = Base64.encode(formDataStr);
        this.disabled = true;
        this.$store
          .dispatch("storeProcess/start", data)
          .then(() => {
            this.close(true);
          })
          .catch(() => {
            this.disabled = false;
          });
      });
    },
    async getDetail() {
      const { status, data } = await req
        .get(window.context.portal + "/assp/activityCommon/v1/getDetail", {
          id: this.$route.query.id
        })
        .then(res => res.data);
      if (status) {
        data.configData = JSON.parse(data.configData);
        data.receiver = JSON.parse(data.receiver);
        this.formData = Object.assign(
          JSON.parse(JSON.stringify(this.formData)),
          data
        );
        this.formData.period = [this.formData.startDt, this.formData.endDt];
        this.formData.attachments = JSON.parse(data.attachments || "[]");
        console.log(this.formData);
      }
    },
    //保存
    async boSave() {
      this.$refs.activityForm.validate(async valid => {
        if (valid) {
          this.fullscreenLoading = true;
          this.disabled = true;
          const param = JSON.parse(JSON.stringify(this.formData));
          param.attachments = JSON.stringify(param.attachments || []);
          param.configData = JSON.stringify(param.configData || []);
          param.receiver = JSON.stringify(param.receiver || {});
          param.status = 0;
          const { status, message } = await req
            .post(window.context.portal + "/assp/activityCommon/v1/save", param)
            .then(res => res.data)
            .catch(e => e)
            .finally(() => {
              this.disabled = false;
              this.fullscreenLoading = false;
            });
          if (!status) {
            return this.$message.error(message || "保存失败，稍后再试试！");
          }
          this.$message.success("保存成功！");
          this.$router.back();
          // this.close(true);
        } else {
          console.log("error submit!!");
          return false;
        }
      });
      // TODO 临时注释参考 后续删除
      // utils.getOnlineFormData(true).then(formDataStr => {
      //   // FIXME: 暂时用数据校验查看范围必填，要用表单校验 start
      //   const formData = JSON.parse(formDataStr);
      //   const receiver = formData.yxhdjbxx.receiver;
      //   const receiverKeys = receiver && Object.keys(receiver);
      //   if (
      //     !receiver ||
      //     receiverKeys.every(item => {
      //       return !receiver[item].length;
      //     })
      //   ) {
      //     this.$notify.warning("请选择查看范围");
      //     return;
      //   }
      //   // FIXME: 暂时用数据校验查看范围必填，要用表单校验 end
      //   let data = {
      //     boAlias: this.boAlias,
      //     boData: utils.parseToJson(formDataStr)
      //   };
      //   this.disabled = true;
      //   let url = "form/boSave";
      //   let params = data;
      //   this.$store.dispatch(url, params).then(result => {
      //     if (result.state || result.status === 200) {
      //       if (result.state) {
      //         this.$message.success(result.message);
      //       } else {
      //         this.$message.success(result.data.message);
      //       }
      //       this.close(true);
      //     } else {
      //       this.disabled = false;
      //     }
      //   });
      // });
    },
    //关闭窗口
    close(isDelay) {
      let _me = this;
      if (isDelay === true) {
        setTimeout(function() {
          _me.$router.go(-1);
        }, 2000);
      } else {
        _me.$router.go(-1);
      }
    },
    // 获取子组件传值
    receiveFormInfo(val) {
      if (val.form_key && val.bo_alias) {
        this.boAlias = val.bo_alias;
        this.formKey = val.form_key;
        this.isShowForm = false;
        this.getForm(val);
      }
    },
    // 获取编辑的数据
    getRouterData() {
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.formKey = query.formKey;
        this.boAlias = query.boAlias;
      }
    },
    getForm(val) {
      let _me = this;
      let data = {
        formKey: val ? val.form_key : _me.formKey,
        boAlias: val ? val.bo_alias : _me.boAlias,
        id: _me.id ? _me.id : "",
        action: _me.action
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(rep => {
        if (rep.result) {
          _me.data = rep.data;
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
          if (val) {
            _me.data.yxhdjbxx = Object.assign(_me.data.yxhdjbxx, val);
            _me.data.yxhdjbxx.process_key !== ""
              ? (_me.isShowForm = true)
              : (_me.isShowForm = false);
          } else {
            _me.isShowForm = true;
          }
          eval(rep.form.diyJs); //打开debugger
        }
      });
    },
    addItem() {
      // CDCPXSJLTZBLC:厨电产品销售激励填报流程
      if (
        this.formData.configData.length === 20 &&
        this.formData.processKey == "CDCPXSJLTZBLC"
      ) {
        return this.$message.warning("字段填报数量不能超过20个！");
      }
      if (
        this.formData.processKey !== "CDCPXSJLTZBLC" &&
        this.formData.configData.length === 10
      ) {
        return this.$message.warning("字段填报数量不能超过10个！");
      }
      this.formData.configData.push({
        fieldName: "",
        required: null
      });
    },
    filterFields() {
      if (this.formData.type && this.formData.type == 6) return true;
      if (
        this.formData.processKey &&
        this.formData.processKey == "CDCPXSJLTZBLC"
      )
        return true;
      return false;
    }
  },
  created() {
    if (this.action === "edit") {
      this.getRouterData();
    }
  },
  async mounted() {
    if (this.id !== "") {
      // this.getForm();
    }
    // 默认先加载事业部列表
    this.classifyList = await shopFlowSelectListJson.call(this);
    if (this.$route.query.id) {
      this.getDetail();
    }
  }
};
</script>

<style lang="stylus" scoped>
.activity-page {
  padding-top: 0;
}
>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th, >>> .form-table > tbody > tr > th {
  text-align: right;
  color: #666;
  font-weight: normal;
}

>>> .form-table > tbody > tr > th.group-th {
  text-align: left;
  background: #f9f9f9;
  font-weight: bold;
}

>>> .form-table > thead > tr.sub-table-header > th {
  text-align: center;
  background: #fafafa;
}

>>> .form-table > tbody > tr > th > span, >>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th, >>> .form-table > tbody > tr > td, >>> .form-table > tfoot > tr > td, >>> .form-table > thead > tr > th {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.form-content {
  padding: 11px 0;
}

>>> div[aria-invalid='true'] + small, >>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
>>> .el-table .cell {
  padding-bottom: 4px!important;
}
</style>
