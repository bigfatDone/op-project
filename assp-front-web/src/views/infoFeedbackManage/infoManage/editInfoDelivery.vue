<template>
  <div
    v-if="isShowPage"
    class="editInfoDelivery"
    v-loading.fullscreen.lock="fullscreenLoading"
  >
    <el-form
      ref="form"
      :model="formParams"
      :rules="formRules"
      label-width="150px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="信息名称" prop="title">
            <el-input
              v-model="formParams.title"
              placeholder="请输入信息名称"
              :maxlength="50"
              :disabled="isViewPage || oneNodeAuto('title')"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属事业部" prop="belongMarketClassifyId">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassifyId"
              :permission="
                isNoCreatePage || oneNodeAuto('belongMarketClassifyId')
                  ? 'r'
                  : 'w'
              "
              :showAllClassify="
                isNoCreatePage || oneNodeAuto('belongMarketClassifyId')
              "
              :updateClassify="updateClassify"
              classifyType="infoManage"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="信息类型" prop="infoType">
            <el-select
              v-model="formParams.infoType"
              placeholder="请选择"
              clearable
              :disabled="isNoCreatePage || oneNodeAuto('infoType')"
              @change="handleInfoType"
            >
              <el-option
                v-for="item in classifyInfoTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否需要回执" prop="needFeedback">
            <el-select
              v-model="formParams.needFeedback"
              placeholder="请选择"
              clearable
              :disabled="isViewPage || oneNodeAuto('needFeedback')"
            >
              <el-option
                v-for="item in needFeedbackList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发布部门" prop="publishDepartmentId">
            <op-org-selector
              v-model="formParams.publishDepartmentId"
              :disabled="isViewPage || oneNodeAuto('publishDepartmentId')"
              :on-change="changeDepartment"
            ></op-org-selector>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="接收范围" prop="receiveRange">
            <EipUserAllSelector
              v-model="formParams.receiveRange"
              permission="b"
              :config="{}"
              :ganged="{ bind: { '': '' } }"
              :permission="
                isViewPage || oneNodeAuto('receiveRange') ? 'r' : 'w'
              "
              :tabsConfig="['agent_position']"
            ></EipUserAllSelector>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="formParams.infoType === 'NOTIFY'">
        <el-col :span="12">
          <el-form-item prop="fetchFromSystem">
            <span slot="label">
              <span>是否取系统</span
              ><el-tooltip
                content="此处选择为是，导入模板里的带黄色背景和模板里第二列至第四列字段带出UC数据，为否，则以导入表为准。"
                placement="top"
              >
                <i class="el-icon-question"></i>
              </el-tooltip>
            </span>
            <el-select
              v-model="formParams.fetchFromSystem"
              placeholder="请选择"
              clearable
              :disabled="true"
            >
              <el-option
                v-for="item in fetchFromSystemList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="信息模板" prop="infoTemplateName">
            <el-input
              :disabled="isViewPage"
              placeholder="请选择需要发布的电子签模板"
              v-model="formParams.infoTemplateName"
            >
              <el-button
                :disabled="isViewPage || oneNodeAuto('infoTemplateName')"
                slot="append"
                icon="el-icon-search"
                @click="handleInfoTemplateList"
              ></el-button>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24" v-if="formParams.infoType">
          <el-form-item label="发布信息内容" prop="content">
            <div
              style="padding-bottom: 10px"
              v-if="formParams.infoTemplateName"
            >
              <el-button
                round
                icon="el-icon-download"
                :disabled="isViewPage"
                @click="downloadImportTemplate"
                >下载导入模板</el-button
              >
              <span class="downloadMsg"
                >请下载导入模板，发布内容需根据导入模板进行导入！</span
              >
            </div>
            <div v-if="importBtnAuth">
              <div style="display: flex; align-items: center">
                <el-button
                  round
                  icon="el-icon-plus"
                  @click="importExcel"
                  :disabled="isViewPage"
                  >导入内容</el-button
                >
                <div
                  v-if="formParams.infoType === 'NOTIFY'"
                  style="font-size: 18px;margin-left: 10px; color: red; font-weight: bold; line-height: 1.2"
                >
                  <div>
                    重要提示:需要签署的文件导入时请确保签署人的姓名与手机号是同一人，否则无法完成签署！！！
                  </div>
                  <div>
                    例: 姓名: 张三;手机号码:
                    15888888888;以上手机号码实名的是张三才能进行签署。
                  </div>
                </div>
              </div>
              <input
                type="file"
                accept="xlsx/xls"
                name="file"
                v-show="false"
                ref="fileToUpload"
                @change="fileSelected"
              />
              <el-tag
                class="elTagContent"
                v-if="formParams.content && formParams.infoType === 'REPORT'"
                closable
                @click="downloadFile"
                @close="handleClose"
              >
                <!--              <i class="el-icon-download"></i> -->
                {{ formParams.content }}</el-tag
              >
              <div class="exportMsg">
                只支持上传EXCEL格式
              </div>
            </div>

            <el-collapse v-model="importList" v-if="importAllTotal">
              <el-collapse-item name="1">
                <template slot="title">
                  <span class="collapsetitle"></span>
                  导入明细
                </template>
                <el-form>
                  <el-form-item label="发布状态">
                    <el-checkbox
                      :indeterminate="isIndeterminate"
                      v-model="sendAllStatus"
                      @change="handleSendAllStatus"
                      >全选（{{ searchQtyObj.ALL }}）</el-checkbox
                    >
                    <el-checkbox-group
                      style="display: inline-block;padding-left: 60px;padding-right: 60px"
                      v-model="importParams.sendStatusList"
                      @change="handleSendStatus"
                    >
                      <el-checkbox
                        v-for="flowStatus in sendStatusList"
                        :label="flowStatus.value"
                        :key="flowStatus.value"
                        >{{ flowStatus.label }}（{{
                          searchQtyObj[flowStatus.value]
                        }}）</el-checkbox
                      >
                    </el-checkbox-group>
                    <el-input
                      style="width: 200px; margin-right: 10px"
                      v-model="importParams.infoInstanceId"
                      clearable
                      placeholder="请输入编号关键词精确搜索"
                    ></el-input>
                    <el-button type="primary" @click="getImportList"
                      >搜索</el-button
                    >
                    <el-button
                      :disabled="!Boolean(formParams.importTableData.length)"
                      type="primary"
                      @click="exportList"
                      >导出</el-button
                    >
                  </el-form-item>
                </el-form>
                <op-table :data="formParams.importTableData" :maxHeight="400">
                  <op-column
                    v-for="column in importTableHeader"
                    :key="column.key"
                    :type="column.type"
                    :width="column.width"
                    :template="column.template"
                    :min-width="column.minWidth"
                    :label="column.name"
                    :prop="column.key"
                    :showOverflowTooltip="true"
                  >
                    <template slot-scope="scope">
                      <span>{{ scope.row[column.key] }}</span>
                    </template>
                  </op-column>
                  <op-column fixed="right" label="操作" width="100">
                    <template slot-scope="scope">
                      <el-button
                        type="text"
                        @click="previewItem(scope.row, 'import')"
                        >预览</el-button
                      >
                      <el-button
                        v-if="!isViewPage"
                        type="text"
                        @click="delectImportItem(scope.row)"
                        >删除</el-button
                      >
                    </template>
                  </op-column>
                </op-table>
                <el-pagination
                  @size-change="getImportList()"
                  @current-change="getImportList()"
                  :current-page.sync="importParams.pageNo"
                  :page-sizes="[10, 20, 50, 100, 200, 300]"
                  :page-size.sync="importParams.pageSize"
                  :total="importTotal"
                  layout="total, sizes, prev, pager, next, jumper"
                  class="pagination"
                ></el-pagination>
              </el-collapse-item>
            </el-collapse>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="信息提示" prop="notice">
            <el-input
              type="textarea"
              :rows="5"
              placeholder="请输入内容"
              v-model="formParams.notice"
              :maxlength="200"
              show-word-limit
              :disabled="isViewPage"
            >
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="padding-left: 50px">
        <EleFlow
          :infoType="formParams.infoType"
          :instId="infoDeliverDetail.wfInstanceId"
          :taskId="infoDeliverDetail.wfTasksId"
          :detailData="formParams"
          checkerKey="dyfo_info"
          @saveEleDeliver="saveInfoDelivery"
          @validateFormKey="validateFormKey"
        ></EleFlow>
      </el-row>
    </el-form>
    <el-dialog
      title="选择信息模板"
      :visible.sync="infoTemplateDialog"
      width="80%"
      v-loading="infoTemplateLoading"
    >
      <el-form class="searchForm" ref="searchForm" :inline="true">
        <el-form-item label="更新时间">
          <el-date-picker
            value-format="timestamp"
            v-model="infoTemplateformParams.lastUpdateDt"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-input
            style="width: 300px"
            v-model="infoTemplateformParams.keyword"
            placeholder="请输入信息模板ID/信息模板名称关键字"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList">搜索</el-button>
        </el-form-item>
      </el-form>
      <op-table :data="tableData" :maxHeight="600">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :showTooltip="column.showTooltip"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
        <op-column fixed="right" label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="text" @click="previewItem(scope.row, 'template')"
              >预览</el-button
            >
            <el-button type="text" @click="handleInfoTemplate(scope.row)"
              >选择</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="searchList()"
        @current-change="searchList()"
        :current-page.sync="infoTemplateformParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="infoTemplateformParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
      <span slot="footer" class="dialog-footer">
        <el-button @click="infoTemplateDialog = false">关 闭</el-button>
      </span>
    </el-dialog>
    <el-dialog title="提示" :visible.sync="exportError.dialog" width="50%">
      <div v-html="exportError.message"></div>
      <span slot="footer" class="dialog-footer" v-if="exportError.confirmBtn">
        <el-button type="primary" @click="ajaxImportList">确 定</el-button>
      </span>
    </el-dialog>
    <FlowCountersign
      :detailData="formParams"
      ref="flowCountersign"
      @countersignUsers="countersignUsers"
    ></FlowCountersign>
    <el-dialog
      title="温馨提示"
      :visible.sync="submitDialogVisible"
      width="50%"
      :center="true"
    >
      <p>
        避免数据导入错误，请仔细检查导入后的数据，确保无误再提交，减少作废重发操作！
      </p>
      <p>
        点击<span
          class="previewBtn"
          @click="previewItem(formParams.importTableData[0], 'import')"
          >预览</span
        >检查第一条数据，如需检查其他数据关闭弹框在导入明细表点击预览进行检查！
      </p>
      <span slot="footer" class="dialog-footer">
        <el-button @click="submitDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="toShowCountersignDialog"
          >已检查无误提交</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  computed,
  defineComponent,
  getCurrentInstance,
  onUnmounted,
  ref
} from "vue-demi";
import classifySelector from "../components/classifySelector";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import EleFlow from "@/views/electronicSignature/components/eleFlow";
import FlowCountersign from "@/views/electronicSignature/components/flowCountersign";
import projectMixins from "../mixins/index";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { Message } from "element-ui";
import electronicSignature from "@/api/electronicSignature";
import moment from "moment";
import { saveAs } from "file-saver";
import { openFeishuLinkPage } from "@/helper/redirectToFeishu";
import eventBus from "@/views/electronicSignature/components/eventbus";

export default defineComponent({
  name: "editInfoDelivery",
  mixins: [projectMixins],
  components: {
    classifySelector,
    EipUserAllSelector,
    OpEditor,
    EleFlow,
    FlowCountersign
  },
  watch: {
    "formParams.belongMarketClassifyId": {
      handler: function(val) {
        this.setFetchFromSystem(val);
        if (this.isCreatePage) {
          this.changeClassifyClearData();
        }
        this.getClassifyInfoTypeList(val);
        if (!val) {
          this.formParams.infoType = "";
        } else if (val !== "OP-YG0" && this.formParams.infoType) {
          this.formParams.infoType = "NOTIFY";
        }
      }
    }
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    const fileToUpload = ref(null);
    const { $refs } = proxyGetCurrentInstance();
    const { proxy } = getCurrentInstance();
    const pickerOptions = {
      disabledDate(data) {
        return (
          data.getTime() > Date.now() + 2 * 24 * 60 * 60 * 1000 ||
          data.getTime() < Date.now() - 1 * 24 * 60 * 60 * 1000
        );
      }
    };
    const formParams = ref({
      title: "",
      belongMarketClassifyId: "",
      belongMarketClassifyName: "",
      infoType: "",
      needFeedback: null,
      publishDepartmentId: [],
      publishDepartment: "",
      receiveRange: {},
      fetchFromSystem: null,
      infoTemplateName: "",
      infoTemplateId: "",
      content: "",
      notice: "",
      file: "",
      importTableData: [],
      needAudit: ""
    });
    const formRules = {
      title: [{ required: true, message: "请输入信息名称", trigger: "change" }],
      belongMarketClassifyId: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      infoType: [
        { required: true, message: "请选择信息类型", trigger: "change" }
      ],
      needFeedback: [
        { required: true, message: "请选择是否需要回执", trigger: "change" }
      ],
      publishDepartmentId: [
        { required: true, message: "请选择发布部门", trigger: "change" }
      ],
      receiveRange: [
        { required: true, message: "请选择接收范围", trigger: "change" }
      ],
      fetchFromSystem: [
        { required: true, message: "请选择是否取系统", trigger: "change" }
      ],
      infoTemplateName: [
        { required: true, message: "请选择要发布的信息模板", trigger: "change" }
      ]
    };
    const importBtnAuth = computed(() => {
      let hadImportBtnAuth = false;
      let notityValue = true;
      if (formParams.value.infoType === "NOTIFY") {
        notityValue =
          formParams.value.fetchFromSystem !== null &&
          formParams.value.infoTemplateName;
      }
      if (
        formParams.value.title &&
        formParams.value.belongMarketClassifyId &&
        formParams.value.infoType &&
        formParams.value.needFeedback !== null &&
        formParams.value.publishDepartment &&
        formParams.value.receiveRange &&
        notityValue
      ) {
        hadImportBtnAuth = true;
      }
      return hadImportBtnAuth;
    });
    const infoTemplateDialog = ref(false);
    const infoTemplateLoading = ref(false);
    const infoTemplateformParams = ref({
      belongMarketClassify: "",
      tmpType: "",
      tmpStatus: "ACTIVATED",
      keyword: "",
      lastUpdateDt: "",
      lastUpdateDtStart: "",
      lastUpdateDtEnd: "",
      pageNo: 1,
      pageSize: 20
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "信息模板ID", key: "id" },
      { name: "信息模板名称", key: "name", showTooltip: true },
      { name: "所属事业部", key: "belongMarketClassifyName" },
      {
        name: "模板类型",
        key: "tmpType"
      },
      {
        name: "状态",
        key: "tmpStatus"
      },
      { name: "更新人", key: "lastUpdator" },
      { name: "更新时间", key: "lastUpdateDt" },
      { name: "创建人", key: "creator" },
      { name: "创建时间", key: "createDt" }
    ];
    const importParams = ref({
      sendStatusList: [],
      relaInfoId: "",
      pageNo: 1,
      pageSize: 10,
      id: ""
    });
    const importTotal = ref(0);
    const importAllTotal = ref(0);
    const importTableHeader = ref([]);
    const importList = ref("1");
    const searchQtyObj = ref({
      ALL: 0,
      NOT: 0,
      SENDING: 0,
      SUCCESS: 0,
      FAILURE: 0
    });
    const isIndeterminate = ref(false);
    const sendAllStatus = ref(false);
    const exportError = ref({
      dialog: false,
      message: "",
      confirmBtn: false
    });
    const fetchFromSystemName = computed(() => {
      return vm.proxy.getListName(
        vm.proxy.fetchFromSystemList,
        formParams.value.fetchFromSystem,
        "value",
        "label"
      );
    });
    const isShowPage = ref(false);
    const infoDeliverDetail = ref({});
    const isViewPage = computed(() => {
      return (
        route.name === "viewInfoDelivery" ||
        ["事业部负责人会签", "总经室审批"].includes(
          infoDeliverDetail.value.wfCurNode
        )
      );
    });
    const isNoCreatePage = computed(() => {
      return route.name !== "createInfoDelivery";
    });
    const isCreatePage = computed(() => {
      return route.name === "createInfoDelivery";
    });
    const allMarketClassifyList = ref({});
    const flowCountersign = ref(null);
    const submitDialogVisible = ref(false);

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    const importExcel = () => {
      if (!formParams.value.infoType) {
        Message("请选择信息类型");
        return;
      }
      $refs.fileToUpload.value = "";
      $refs.fileToUpload.click();
    };
    const fileSelected = () => {
      if (formParams.value.infoType === "NOTIFY") {
        notifyImportFn();
      } else {
        reportImportFn();
      }
    };
    const notifyImportFn = () => {
      const file = $refs.fileToUpload.files[0];
      const array = file.name.split(".");
      const ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message("请上传xlsx或xls文件");
        return;
      }
      let formData = new FormData();
      formData.append("file", file);
      const currentTime = new Date().getTime();
      if (!importParams.value.relaInfoId) {
        importParams.value.relaInfoId = -currentTime;
      }
      formData.append("relaInfoId", importParams.value.relaInfoId);
      formData.append(
        "belongMarketClassify",
        formParams.value.belongMarketClassifyId
      );
      formData.append("infoTemplateId", formParams.value.infoTemplateId);
      formData.append("fetchFromSystem", formParams.value.fetchFromSystem);
      fullscreenLoading.value = true;
      infoFeedbackManage
        .validateImportInfoTemalatePubInstance(formData)
        .then(res => {
          fullscreenLoading.value = false;
          exportError.value.confirmBtn = false;
          if (res.code === "100000") {
            ajaxImportList();
          } else if (res.code === "120000") {
            exportError.value.dialog = true;
            exportError.value.confirmBtn = true;
            if (res.data) {
              exportError.value.message = res.data.join("</br>");
            } else {
              exportError.value.message = res.message;
            }
          } else {
            exportError.value.dialog = true;
            if (res.data) {
              exportError.value.message = res.data.join("</br>");
            } else {
              exportError.value.message = res.message;
            }
          }
        });
    };
    const ajaxImportList = () => {
      const file = $refs.fileToUpload.files[0];
      let formData = new FormData();
      formData.append("file", file);
      const currentTime = new Date().getTime();
      if (!importParams.value.relaInfoId) {
        importParams.value.relaInfoId = -currentTime;
      }
      formData.append("relaInfoId", importParams.value.relaInfoId);
      formData.append(
        "belongMarketClassify",
        formParams.value.belongMarketClassifyId
      );
      formData.append("infoTemplateId", formParams.value.infoTemplateId);
      formData.append("fetchFromSystem", formParams.value.fetchFromSystem);
      exportError.value.dialog = false;
      exportError.value.dialog = false;
      infoFeedbackManage.importInfoTemalatePubInstance(formData).then(res => {
        if (res.status) {
          getImportList();
        } else {
          exportError.value.dialog = true;
          exportError.value.confirmBtn = false;
          if (res.data) {
            exportError.value.message = res.data.join("</br>");
          } else {
            exportError.value.message = res.message;
          }
        }
      });
    };
    const reportImportFn = () => {
      const file = $refs.fileToUpload.files[0];
      const array = file.name.split(".");
      const ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message("请上传xlsx或xls文件");
        return;
      }
      let formData = new FormData();
      formData.append("file", file);
      formData.append("type", formParams.value.infoType);
      fullscreenLoading.value = true;
      infoFeedbackManage.validInfoDeliveryExportFile(formData).then(res => {
        fullscreenLoading.value = false;
        if (res.data.success) {
          formParams.value.file = file;
          formParams.value.content = res.data.message;
        } else {
          exportError.value.dialog = true;
          exportError.value.message = res.data.message;
        }
      });
    };
    const validateFormKey = async (type, needEventBus) => {
      return new Promise(async (resolve, reject) => {
        $refs.form.validate(async valid => {
          if (valid) {
            if (formParams.value.infoType === "NOTIFY") {
              if (
                ["publish", "edit"].includes(type) &&
                !formParams.value.importTableData.length
              ) {
                Message("发布信息内容不能为空");
                reject(false);
                if (needEventBus) eventBus.$emit("getValidateFormRes", false);
                return;
              }
            } else {
              if (
                ["publish", "edit"].includes(type) &&
                !formParams.value.content
              ) {
                Message("发布信息内容不能为空");
                reject(false);
                if (needEventBus) eventBus.$emit("getValidateFormRes", false);
                return;
              }
            }
            if (!formParams.value.receiveRange.position.length) {
              Message("接收范围不能为空");
              reject(false);
              if (needEventBus) eventBus.$emit("getValidateFormRes", false);
              return;
            }
            if (type === "publish") {
              submitDialogVisible.value = true;
              reject(false);
              if (needEventBus) eventBus.$emit("getValidateFormRes", false);
              return;
            }
            resolve(true);
            if (needEventBus) eventBus.$emit("getValidateFormRes", true);
          } else {
            reject(false);
            if (needEventBus) eventBus.$emit("getValidateFormRes", false);
            return;
          }
        });
      });
    };
    const toShowCountersignDialog = () => {
      $refs.flowCountersign.showCountersignDialog(formParams.value);
    };

    const saveInfoDelivery = async saveType => {
      let type = saveType;
      if (saveType && saveType.type === "edit") type = "edit";
      if (type !== "edit") {
        await validateFormKey(type);
      }
      return new Promise(async (resolve, reject) => {
        const { ajaxName, formData, message } = await getSaveParams(type);
        if (type === "edit") {
          formData.append("assignees", saveType.user.join(","));
        }
        fullscreenLoading.value = true;
        infoFeedbackManage[ajaxName](formData).then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            if (type === "edit") {
              eventBus.$emit("getSaveEleDeliverRes", true);
            }
            Message.success(message);
            router.back();
            resolve(true);
          } else {
            if (type === "edit") {
              eventBus.$emit("getSaveEleDeliverRes", false);
            }
            reject(false);
          }
        });
      });
    };
    const getSaveParams = type => {
      return new Promise(resolve => {
        const classsifyObj = allMarketClassifyList.value.find(
          x =>
            x.orgBelongMarketClassify ===
            formParams.value.belongMarketClassifyId
        );
        formParams.value.belongMarketClassifyName =
          classsifyObj.orgBelongMarketClassifyName;
        let formData = new FormData();
        for (let key in formParams.value) {
          if (key === "receiveRange") {
            formData.append(key, JSON.stringify(formParams.value[key]));
          } else if (key === "publishDepartmentId") {
            formData.append(key, formParams.value[key].join(","));
          } else {
            if (formParams.value[key]) {
              formData.append(key, formParams.value[key]);
            }
          }
        }
        let ajaxName = "createInfoDelivery";
        let message = "您已成功保存草稿，可在草稿中再次编辑!";
        if (type === "draft" && !route.query.businessId) {
          formData.append("relaInfoId", importParams.value.relaInfoId);
        } else if (type === "draft" && route.query.businessId) {
          ajaxName = "updateInfoDelivery";
          if (formParams.value.infoType === "NOTIFY") {
            formData.append("id", importParams.value.relaInfoId);
          } else {
            formData.append("id", route.query.businessId);
          }
        } else if (type === "publish" && !route.query.businessId) {
          ajaxName = "commitInfoDelivery";
          message =
            "您的信息将在流程审核后进行发送，可点击详情查看发送成功数据！";
          if (formParams.value.infoType === "NOTIFY") {
            formData.append("id", importParams.value.relaInfoId);
          } else {
            const currentTime = new Date().getTime();
            formData.append("id", -currentTime);
          }
        } else if (type === "publish" && route.query.businessId) {
          ajaxName = "commitInfoDelivery";
          message =
            "您的信息将在流程审核后进行发送，可点击详情查看发送成功数据！";
          if (formParams.value.infoType === "NOTIFY") {
            formData.append("id", importParams.value.relaInfoId);
          } else {
            formData.append("id", route.query.businessId);
          }
        } else if (type === "edit") {
          ajaxName = "updateCommitInfoDelivery";
          message =
            "您的信息将在流程审核后进行发送，可点击详情查看发送成功数据！";
          if (formParams.value.infoType === "NOTIFY") {
            formData.append("id", importParams.value.relaInfoId);
          } else {
            formData.append("id", route.query.businessId);
          }
        }
        resolve({ ajaxName, formData, message });
      });
    };
    const countersignUsers = async (users, users1, needAudit) => {
      let assigneesArr = [];
      users.forEach(item => {
        assigneesArr.push(item.account);
      });
      let assigneesArr1 = [];
      users1.forEach(item => {
        assigneesArr1.push(item.account);
      });
      formParams.value.needAudit = needAudit;
      const { ajaxName, formData, message } = await getSaveParams("publish");
      formData.append("assignees", assigneesArr.join(","));
      formData.append("assignees2", assigneesArr1.join(","));
      fullscreenLoading.value = true;
      infoFeedbackManage[ajaxName](formData).then(res => {
        if (res.status) {
          fullscreenLoading.value = false;
          Message.success(message);
          router.back();
        }
      });
    };
    const getDefaultReceiveRange = () => {
      infoFeedbackManage
        .getDictMapByCon({ dictTypeList: ["ROOT_MARKET_POST_TYPE"] })
        .then(res => {
          if (res.status) {
            const defaultReceiveRange = res.data["ROOT_MARKET_POST_TYPE"].find(
              x => x.label === "系统管理员"
            );
            formParams.value.receiveRange = {
              classify: [],
              markets: [],
              oppein: [],
              position: [],
              skills: [],
              users: []
            };
            formParams.value.receiveRange.position.push({
              id: defaultReceiveRange.id,
              label: defaultReceiveRange.label,
              marketClassify: "all",
              marketClassifyName: "全部",
              positionId: defaultReceiveRange.id,
              positionName: defaultReceiveRange.label,
              positionType: defaultReceiveRange.type,
              positionValue: defaultReceiveRange.value,
              type: defaultReceiveRange.type
            });
          }
        });
    };
    const downloadFile = () => {};
    const getInfoDeliveryDetail = () => {
      infoFeedbackManage
        .getInfoDeliveryDetail({ infoId: route.query.businessId })
        .then(res => {
          if (res.status) {
            infoDeliverDetail.value = res.data;
            for (let key in formParams.value) {
              if (key === "receiveRange") {
                formParams.value[key] = JSON.parse(res.data[key]);
              } else if (["file", "content"].includes(key)) {
                if (
                  res.data.publishStatus !== "NOT_PUBLISH_YET" &&
                  res.data.wfCurNode !== "发起人申请"
                ) {
                  formParams.value[key] = res.data[key];
                }
              } else if (key === "publishDepartmentId") {
                formParams.value[key] = [res.data[key]];
              } else {
                formParams.value[key] = res.data[key];
              }
            }
            if (formParams.value.infoType === "NOTIFY") {
              importParams.value.relaInfoId = res.data.id;
              getImportList();
            }
            isShowPage.value = true;
          }
        });
    };
    const handleInfoType = data => {
      if ($refs.fileToUpload) $refs.fileToUpload.value = "";
      formParams.value.content = "";
      formParams.value.infoTemplateId = "";
      formParams.value.infoTemplateName = "";
      clearImportData();
      setFetchFromSystem(formParams.value.belongMarketClassifyId);
    };
    const handleClose = () => {
      $refs.fileToUpload.value = "";
      formParams.value.content = "";
    };
    const changeDepartment = (a, b, c) => {
      if (c.length) {
        formParams.value.publishDepartment = c[0].label;
      } else {
        formParams.value.publishDepartment = "";
      }
    };
    const handleInfoTemplateList = () => {
      infoTemplateDialog.value = true;
      searchList();
    };
    const searchList = () => {
      if (!formParams.value.belongMarketClassifyId) return;
      infoTemplateLoading.value = true;
      const ajaxParams = Object.assign({}, infoTemplateformParams.value);
      ajaxParams.belongMarketClassify = formParams.value.belongMarketClassifyId;
      ajaxParams.tmpType = formParams.value.infoType ? "LETTER" : "";
      if (ajaxParams.lastUpdateDt) {
        ajaxParams.lastUpdateDtStart = ajaxParams.lastUpdateDt[0];
        ajaxParams.lastUpdateDtEnd =
          ajaxParams.lastUpdateDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.lastUpdateDtStart) {
        delete ajaxParams.lastUpdateDtStart;
      }
      if (!ajaxParams.lastUpdateDtEnd) {
        delete ajaxParams.lastUpdateDtEnd;
      }
      delete ajaxParams.lastUpdateDt;
      infoFeedbackManage
        .getInfoTemalateConfigList(ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.tmpType = projectMixins.data().infoTemplateConfigDic[
                item.tmpType
              ];
              item.tmpStatus = projectMixins.data().infoTemplateConfigDic[
                item.tmpStatus
              ];
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          infoTemplateLoading.value = false;
        })
        .catch(() => {
          infoTemplateLoading.value = false;
        });
    };
    const previewItem = (row, type) => {
      let ajaxFn = "";
      let ajaxParams = {};
      let apiName = "";
      if (type === "template") {
        infoTemplateLoading.value = true;
        apiName = infoFeedbackManage;
        ajaxFn = "previewInfoTemplate";
        ajaxParams = {
          id: row.id
        };
      } else {
        fullscreenLoading.value = true;
        apiName = infoFeedbackManage;
        ajaxFn = "previewInfoTemalatePubItem";
        ajaxParams = {
          infoTemplateId: formParams.value.infoTemplateId,
          instanceData: row.instanceData.instanceData
        };
      }
      apiName[ajaxFn](ajaxParams).then(res => {
        infoTemplateLoading.value = false;
        fullscreenLoading.value = false;
        let data = res;
        if (type === "template") {
          data = res.data;
        }
        const blob = new Blob([data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        openFeishuLinkPage(url);
      });
    };
    const handleInfoTemplate = row => {
      infoTemplateDialog.value = false;
      formParams.value.infoTemplateName = row.name;
      formParams.value.infoTemplateId = row.id;
      clearImportData();
    };
    const downloadImportTemplate = () => {
      fullscreenLoading.value = true;
      infoFeedbackManage
        .exportInfoDeliveryTemplate({
          infoTemplateId: formParams.value.infoTemplateId
        })
        .then(res => {
          fullscreenLoading.value = false;
          saveAs(
            new Blob([res], { type: "application/vnd.ms-excel" }),
            "信息发布导入模板.xlsx"
          );
        });
    };
    const handleSendAllStatus = val => {
      importParams.value.sendStatusList = val ? vm.proxy.sendStatusKeyList : [];
      isIndeterminate.value = false;
    };
    const handleSendStatus = val => {
      const sendQty = val.length;
      sendAllStatus.value = sendQty === vm.proxy.sendStatusList.length;
      isIndeterminate.value =
        sendQty > 0 && sendQty < vm.proxy.sendStatusList.length;
    };
    const exportList = () => {
      let ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      fullscreenLoading.value = true;
      infoFeedbackManage.exportNotifyInsData(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${formParams.value.title}导出明细.xlsx`
        );
      });
    };
    const delectImportItem = row => {
      vm.proxy
        .$confirm(`删除后将无法恢复，请确认是否要删除？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          fullscreenLoading.value = true;
          infoFeedbackManage
            .deleteInfoInstancePubItem({ id: row.id })
            .then(res => {
              fullscreenLoading.value = false;
              if (res.status) {
                Message.success("删除成功");
                getImportList();
              }
            });
        });
    };
    const getAjaxParams = () => {
      const ajaxParams = Object.assign({}, importParams.value);
      return ajaxParams;
    };
    const getImportList = () => {
      const ajaxParams = getAjaxParams();
      infoFeedbackManage
        .getEleInfoTemalatePubInstanceList(ajaxParams)
        .then(res => {
          if (res.status) {
            importTotal.value = res.data.total;
            if (
              !ajaxParams.sendStatusList.length &&
              !ajaxParams.infoInstanceId
            ) {
              importAllTotal.value = res.data.total;
            }
            if (res.data.records.length) {
              const instanceData = JSON.parse(res.data.records[0].instanceData);
              if (!importTableHeader.length) {
                setImportTableHeader(instanceData.headStructureList);
              }
              setImportTableData(res.data.records);
            } else {
              resetImportData();
            }
            getCountObj();
          }
        });
    };
    const getCountObj = () => {
      const ajaxParams = getAjaxParams();
      delete ajaxParams.infolnstanceld;
      ajaxParams.sendStatusList = [];
      infoFeedbackManage.countInfoSignList(ajaxParams).then(res => {
        if (res.status) {
          searchQtyObj.value.ALL = res.data.allNum;
          searchQtyObj.value.NOT = res.data.notNum;
          searchQtyObj.value.SENDING = res.data.sendingNum;
          searchQtyObj.value.SUCCESS = res.data.successNum;
          searchQtyObj.value.FAILURE = res.data.failureNum;
        }
      });
    };
    const resetImportData = () => {
      if (!importAllTotal.value) {
        importTableHeader.value = [];
      }
      formParams.value.importTableData = [];
      importTotal.value = 0;
    };
    const clearImportData = () => {
      importAllTotal.value = 0;
      formParams.value.importTableData = [];
    };
    const changeClassifyClearData = () => {
      if ($refs.fileToUpload) $refs.fileToUpload.value = "";
      formParams.value.content = "";
      formParams.value.infoTemplateId = "";
      formParams.value.infoTemplateName = "";
      clearImportData();
    };
    const setImportTableHeader = headList => {
      importTableHeader.value = [];
      importTableHeader.value.push({ name: "序号", type: "index" });
      importTableHeader.value.push({
        name: "信息模板ID",
        key: "infoTemplateId"
      });
      headList.forEach(item => {
        importTableHeader.value.push({
          name: item.name,
          key: item.colKey
        });
      });
      importTableHeader.value.push({ name: "发送状态", key: "sendStatus" });
      importTableHeader.value.push({ name: "失败原因", key: "sendFailReason" });
      importTableHeader.value.push({ name: "具体发送时间", key: "sendDt" });
      importTableHeader.value.push({ name: "编号", key: "id" });
    };
    const setImportTableData = list => {
      formParams.value.importTableData = [];
      list.forEach(item => {
        const instanceData = JSON.parse(item.instanceData);
        const importTableObj = {};
        importTableObj.id = item.id;
        importTableObj.infoTemplateId = formParams.value.infoTemplateId;
        importTableObj.instanceData = instanceData;
        for (let key in instanceData.instanceData) {
          importTableObj[key] = instanceData.instanceData[key];
        }
        importTableObj.sendStatus = vm.proxy.getListName(
          vm.proxy.sendStatusList,
          item.sendStatus,
          "value",
          "label"
        );
        importTableObj.sendFailReason = item.sendFailReason;
        importTableObj.sendDt = item.sendDt
          ? moment(item.sendDt).format("YYYY-MM-DD HH:mm:ss")
          : "";
        formParams.value.importTableData.push(importTableObj);
      });
    };
    const setFetchFromSystem = classify => {
      if (!classify) {
        formParams.value.fetchFromSystem = null;
      } else if (classify === "OP-YG0") {
        formParams.value.fetchFromSystem = "0";
      } else {
        formParams.value.fetchFromSystem = "1";
      }
    };
    const oneNodeAuto = key => {
      let nodeAuto = false;
      const disableKey = [
        "title",
        "belongMarketClassifyId",
        "infoType",
        "fetchFromSystem",
        "infoTemplateName"
      ];
      if (
        infoDeliverDetail.value.wfCurNode === "发起人申请" &&
        disableKey.includes(key)
      ) {
        nodeAuto = true;
      }
      return nodeAuto;
    };
    if (!route.query.businessId) {
      getDefaultReceiveRange();
      isShowPage.value = true;
    } else {
      getInfoDeliveryDetail();
    }
    onUnmounted(() => {
      eventBus.$off("getUsers");
      eventBus.$off("getValidateFormRes");
      eventBus.$off("getSaveEleDeliverRes");
    });
    return {
      router,
      route,
      fullscreenLoading,
      pickerOptions,
      fileToUpload,
      formParams,
      formRules,
      importBtnAuth,
      infoTemplateDialog,
      infoTemplateLoading,
      submitDialogVisible,
      infoTemplateformParams,
      tableData,
      total,
      tableHeader,
      importParams,
      importTotal,
      importAllTotal,
      importTableHeader,
      importList,
      ajaxImportList,
      searchQtyObj,
      isIndeterminate,
      sendAllStatus,
      exportError,
      fetchFromSystemName,
      isShowPage,
      isViewPage,
      isNoCreatePage,
      isCreatePage,
      flowCountersign,
      infoDeliverDetail,
      updateClassify,
      importExcel,
      fileSelected,
      validateFormKey,
      saveInfoDelivery,
      countersignUsers,
      getDefaultReceiveRange,
      downloadFile,
      getInfoDeliveryDetail,
      handleInfoType,
      handleClose,
      changeDepartment,
      handleInfoTemplateList,
      searchList,
      previewItem,
      handleInfoTemplate,
      downloadImportTemplate,
      handleSendAllStatus,
      handleSendStatus,
      exportList,
      delectImportItem,
      getImportList,
      getCountObj,
      setFetchFromSystem,
      changeClassifyClearData,
      oneNodeAuto,
      toShowCountersignDialog
    };
  }
});
</script>

<style lang="scss" scoped>
.editInfoDelivery {
  margin-right: 50px;
  .exportMsg {
    font-size: 12px;
    color: #ccc;
  }
  .elTagContent {
    margin-right: 10px;
  }
  .downloadMsg {
    padding-left: 20px;
    font-size: 12px;
    color: #999;
  }
  .pagination {
    text-align: right;
    padding-top: 10px;
  }
  .collapsetitle {
    border-left: 3px solid var(--primary-color);
    font-weight: bold;
    font-size: 16px;
    padding-left: 10px;
    color: #666;
    height: 15px;
  }
  .previewBtn {
    cursor: pointer;
    color: var(--primary-color);
  }
}
</style>
