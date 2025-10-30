<template>
  <div
    v-if="isShowPage"
    class="createEleDeliver"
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
          <el-form-item label="电子签发布名称" prop="name">
            <el-input
              v-model="formParams.name"
              placeholder="请输入信息名称"
              :maxlength="50"
              :disabled="isViewPage || oneNodeAuto('name')"
            ></el-input>
            <div style="color: red;font-size: 12px">
              电子签发布名称不能包含以下特殊字符：\ / : * ? " < > |
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属事业部" prop="belongMarketClassify">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :permission="
                isViewPage ||
                oneNodeAuto('belongMarketClassify') ||
                isCustomerCreatePage
                  ? 'r'
                  : 'w'
              "
              :showAllClassify="
                isViewPage ||
                  oneNodeAuto('belongMarketClassify') ||
                  isCustomerCreatePage
              "
              :updateClassify="updateClassify"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发布品类" prop="categoryCodes">
            <UCSelectDic
              class="ht"
              v-model="formParams.categoryCodes"
              dickey="ROOT_ASSP_Category"
              placeholder="请选择发布品类"
              :getChange="true"
              :multiple="true"
              :permission="isViewPage ? 'r' : 'w'"
              @change="getCategory"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="发布省份" prop="province">
            <RegionDialog
              v-model="formParams.province"
              :disabled="
                isViewPage || oneNodeAuto('province') || isCustomerCreatePage
              "
            ></RegionDialog>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发布部门" prop="departmentIds">
            <op-org-selector
              v-model="formParams.departmentIds"
              :disabled="isViewPage || oneNodeAuto('departmentIds')"
              :on-change="changeDepartment"
            ></op-org-selector>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="电子签发布类型" prop="type">
            <el-select
              v-model="formParams.type"
              placeholder="全部"
              clearable
              :disabled="isViewPage || oneNodeAuto('type')"
            >
              <el-option
                v-for="item in eleTemplateTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="接收范围" prop="receiveRange">
            <EipUserAllSelector
              v-model="formParams.receiveRange"
              :config="{}"
              :ganged="{ bind: { '': '' } }"
              permission="r"
              :tabsConfig="['agent_position']"
            ></EipUserAllSelector>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="电子签模板" prop="tempName">
            <el-input
              readonly="readonly"
              placeholder="请选择需要发布的电子签模板"
              v-model="formParams.tempName"
            >
              <el-button
                :disabled="isViewPage || oneNodeAuto('tempName')"
                slot="append"
                icon="el-icon-search"
                @click="handleEleTemplateList"
              ></el-button>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属电子签模板版本">
            <span>{{ formParams.tempVersion }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="发布内容" prop="importTableData">
            <div style="padding-bottom: 10px" v-if="formParams.tempName">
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
                  style="height: 32px"
                  >导入内容</el-button
                >
                <div
                  style="font-size: 18px;margin-left: 10px; color: red; font-weight: bold; line-height: 1.2"
                >
                  <div>
                    重要提示:导入时请确保签署人的姓名与手机号是同一人，否则无法完成签署！！！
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
                      v-model="importParams.docKey"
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
                        v-if="scope.row.sendStatus === '发送失败'"
                        type="text"
                        @click="editImportItem(scope.row)"
                        >编辑</el-button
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
          <el-form-item label="发布说明" prop="pubDesc">
            <el-input
              type="textarea"
              :rows="5"
              placeholder="请输入内容"
              v-model="formParams.pubDesc"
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
          :instId="eleDeliverDetail.wfInstanceId"
          :taskId="eleDeliverDetail.wfTasksId"
          :detailData="formParams"
          checkerKey="dyfo_elec_contract"
          eleFlowType="eleSign"
          @saveEleDeliver="saveEleDeliver"
          @validateFormKey="validateFormKey"
        ></EleFlow>
      </el-row>
    </el-form>
    <el-dialog title="提示" :visible.sync="exportError.dialog" width="50%">
      <div v-html="exportError.message"></div>
      <span slot="footer" class="dialog-footer" v-if="exportError.confirmBtn">
        <el-button type="primary" @click="ajaxImportList">确 定</el-button>
      </span>
    </el-dialog>
    <EditImportDialog
      ref="editImportDialog"
      @updateExportList="getImportList"
    ></EditImportDialog>
    <FlowCountersign
      :detailData="formParams"
      ref="flowCountersign"
      @countersignUsers="countersignUsers"
    ></FlowCountersign>
    <eleTemplateDialog
      ref="eleTemplateDialog"
      @handleEleTemplate="handleEleTemplate"
    ></eleTemplateDialog>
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
  ref,
  onUnmounted
} from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import UCSelectDic from "@/components/dialog/UCSelectDic.vue";
import RegionDialog from "@/views/electronicSignature/components/regionDialog";
import EditImportDialog from "@/views/electronicSignature/components/editImportDialog";
import FlowCountersign from "@/views/electronicSignature/components/flowCountersign";
import EleFlow from "@/views/electronicSignature/components/eleFlow";
import eleTemplateDialog from "@/views/electronicSignature/components/eleTemplateDialog";
import projectMixins from "../mixins/index";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { Message } from "element-ui";
import electronicSignature from "@/api/electronicSignature";
import moment from "moment";
import { saveAs } from "file-saver";
import eventBus from "@/views/electronicSignature/components/eventbus";
import investment from "@/api/investment";
import { openFeishuLinkPage } from "@/helper/redirectToFeishu";

export default defineComponent({
  name: "createEleDeliver",
  mixins: [projectMixins],
  components: {
    classifySelector,
    EipUserAllSelector,
    OpEditor,
    UCSelectDic,
    RegionDialog,
    EditImportDialog,
    FlowCountersign,
    EleFlow,
    eleTemplateDialog
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    const fileToUpload = ref(null);
    const { $refs } = proxyGetCurrentInstance();
    const { proxy } = getCurrentInstance();
    const formParams = ref({
      status: "",
      pubId: "",
      name: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      category: "",
      categoryCodes: "",
      departmentIds: [],
      department: "",
      type: "",
      receiveRange: {},
      positionIds: "",
      positionValues: "",
      pubDesc: "",
      province: [],
      tempName: "",
      tempBusinessKey: "",
      tempVersion: "",
      importTableData: [],
      businessId: "",
      businessType: "COMMON",
      dealerId: "",
      needAudit: ""
    });
    const importBtnAuth = computed(() => {
      let hadImportBtnAuth = false;
      if (
        formParams.value.name &&
        formParams.value.belongMarketClassify &&
        formParams.value.categoryCodes &&
        formParams.value.province.length &&
        formParams.value.department &&
        formParams.value.type &&
        formParams.value.tempBusinessKey
      ) {
        hadImportBtnAuth = true;
      }
      return hadImportBtnAuth;
    });
    const eleTemplateDialog = ref(null);
    const formRules = {
      name: [
        { required: true, message: "请输入电子签发布名称", trigger: "change" }
      ],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      categoryCodes: [
        { required: true, message: "请选择发布品类", trigger: "change" }
      ],
      province: [
        { required: true, message: "请添加发布省份", trigger: "change" }
      ],
      departmentIds: [
        { required: true, message: "请选择发布部门", trigger: "change" }
      ],
      type: [
        { required: true, message: "请选择电子签发布类型", trigger: "change" }
      ],
      receiveRange: [
        { required: true, message: "请选择接收范围", trigger: "change" }
      ],
      tempName: [
        {
          required: true,
          message: "请选择需要发布的电子签模板",
          trigger: "change"
        }
      ],
      importTableData: [
        { required: true, message: "请上传发布内容", trigger: "change" }
      ]
    };
    const exportError = ref({
      dialog: false,
      message: "",
      confirmBtn: false
    });
    const eleTemplateLoading = ref(false);
    const importParams = ref({
      sendStatusList: [],
      pubId: "",
      pageNo: 1,
      pageSize: 10,
      authFlag: false,
      isCancelFlow: 0,
      id: ""
    });
    const importTotal = ref(0);
    const importAllTotal = ref(0);
    const importTableHeader = ref([]);
    const editTableHeader = ref([]);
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
    const isShowPage = ref(false);
    const eleDeliverDetail = ref({});
    const isViewPage = computed(() => {
      return (
        route.name === "viewEleDeliver" ||
        ["事业部负责人会签", "总经室审批"].includes(
          eleDeliverDetail.value.wfCurNode
        )
      );
    });
    //
    const isCustomerCreatePage = computed(() => {
      return formParams.value.businessType === "INVESTMENT";
    });
    const allMarketClassifyList = ref({});
    const editImportDialog = ref(null);
    const flowCountersign = ref(null);
    const submitDialogVisible = ref(false);

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    const importExcel = () => {
      $refs.fileToUpload.value = "";
      $refs.fileToUpload.click();
    };
    const fileSelected = () => {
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
      if (!importParams.value.pubId) {
        importParams.value.pubId = -currentTime;
      }
      formData.append("pubId", importParams.value.pubId);
      formData.append(
        "belongMarketClassify",
        formParams.value.belongMarketClassify
      );
      formData.append("tempBusinessKey", formParams.value.tempBusinessKey);
      formData.append("tempVersion", formParams.value.tempVersion);
      let ajaxFn = "validateImportEleTemalatePubContract";
      if (isCustomerCreatePage.value) {
        ajaxFn = "validateImportInvestmentEleTemalatePubContract";
        formData.append("dealerId", formParams.value.businessId);
      }
      fullscreenLoading.value = true;
      electronicSignature[ajaxFn](formData).then(res => {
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
        } else if (res.code === "100002") {
          exportError.value.dialog = true;
          exportError.value.message = res.debug.message;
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
      formData.append("pubId", importParams.value.pubId);
      formData.append(
        "belongMarketClassify",
        formParams.value.belongMarketClassify
      );
      formData.append("tempBusinessKey", formParams.value.tempBusinessKey);
      formData.append("tempVersion", formParams.value.tempVersion);
      exportError.value.dialog = false;
      electronicSignature.importEleTemalatePubContract(formData).then(res => {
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
    const getAjaxParams = () => {
      const ajaxParams = Object.assign({}, importParams.value);
      return ajaxParams;
    };
    const getImportList = () => {
      const ajaxParams = getAjaxParams();
      electronicSignature.getEleTemalatePubImportList(ajaxParams).then(res => {
        if (res.status) {
          importTotal.value = res.data.total;
          if (!ajaxParams.sendStatusList.length && !ajaxParams.docKey) {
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
      delete ajaxParams.docKey;
      ajaxParams.sendStatusList = [];
      electronicSignature.countEleTemalateSignList(ajaxParams).then(res => {
        if (res.status) {
          searchQtyObj.value.ALL = res.data.allNum;
          searchQtyObj.value.NOT = res.data.notNum;
          searchQtyObj.value.SENDING = res.data.sendingNum;
          searchQtyObj.value.SUCCESS = res.data.successNum;
          searchQtyObj.value.FAILURE = res.data.failureNum;
        }
      });
    };
    const exportList = () => {
      let ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      fullscreenLoading.value = true;
      electronicSignature.exportInsDataEleTemalate(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${formParams.value.name}导出明细.xlsx`
        );
      });
    };
    const resetImportData = () => {
      if (!importAllTotal.value) {
        importTableHeader.value = [];
        editTableHeader.value = [];
      }
      formParams.value.importTableData = [];
      importTotal.value = 0;
    };
    const setImportTableHeader = headList => {
      importTableHeader.value = [];
      editTableHeader.value = [];
      importTableHeader.value.push({
        name: "序号",
        key: "index",
        type: "index"
      });
      importTableHeader.value.push({
        name: "电子签模板ID",
        key: "eleTemplateId"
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
      importTableHeader.value.forEach(item => {
        if (
          !["index", "sendStatus", "sendFailReason", "sendDt", "id"].includes(
            item.key
          )
        ) {
          editTableHeader.value.push(item);
        }
      });
    };
    const setImportTableData = list => {
      formParams.value.importTableData = [];
      list.forEach(item => {
        const instanceData = JSON.parse(item.instanceData);
        const importTableObj = {};
        importTableObj.id = item.id;
        importTableObj.eleTemplateId = formParams.value.tempBusinessKey;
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
    const previewItem = (row, type) => {
      fullscreenLoading.value = true;
      let ajaxFn = "";
      let ajaxParams = {};
      if (type === "template") {
        ajaxFn = "previewEleTemalateItem";
        ajaxParams = {
          content: row.content,
          params: row.params,
          seals: row.seals
        };
      } else {
        ajaxFn = "previewEleTemalatePubItem";
        ajaxParams = {
          businessKey: formParams.value.tempBusinessKey,
          version: formParams.value.tempVersion,
          instanceData: row.instanceData.instanceData
        };
      }
      electronicSignature[ajaxFn](ajaxParams).then(res => {
        fullscreenLoading.value = false;
        const blob = new Blob([res], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        openFeishuLinkPage(url);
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
          electronicSignature
            .deleteEleTemalatePubItem({ id: row.id })
            .then(res => {
              fullscreenLoading.value = false;
              if (res.status) {
                Message.success("删除成功");
                getImportList();
              }
            });
        });
    };
    const getSaveParams = type => {
      return new Promise(resolve => {
        let ajaxName = "createEleTemalatePubContract";
        let message = "您已成功保存草稿，可在草稿中再次编辑!";
        if (type === "draft" && importParams.value.pubId > 0) {
          ajaxName = "modifyEleTemalatePubContract";
          formParams.value.id = importParams.value.pubId;
        } else if (type === "publish") {
          ajaxName = "flowPublishEleTemalatePubContract";
          if (isCustomerCreatePage.value) {
            ajaxName = "dealerFlowPublishEleTemalatePubContract";
          }
          message = "提交成功！";
          formParams.value.id = importParams.value.pubId;
        } else if (type === "edit") {
          ajaxName = "flowUpdateEleTemalatePubContract";
          message = "修改成功！";
          formParams.value.id = importParams.value.pubId;
        }
        let ajaxParams = Object.assign({}, formParams.value);
        ajaxParams.receiveRange = JSON.stringify(ajaxParams.receiveRange);
        ajaxParams.pubId = importParams.value.pubId;
        const provinceList = ajaxParams.province;
        ajaxParams.province = [];
        ajaxParams.provinceIds = [];
        provinceList.forEach(item => {
          ajaxParams.province.push(item.pidsName);
          ajaxParams.provinceIds.push(item.pids);
        });
        ajaxParams.province = ajaxParams.province.join(";");
        ajaxParams.provinceIds = ajaxParams.provinceIds.join(";");
        ajaxParams.departmentIds = ajaxParams.departmentIds.join(";");
        const classsifyObj = allMarketClassifyList.value.find(
          x =>
            x.orgBelongMarketClassify === formParams.value.belongMarketClassify
        );
        if (classsifyObj) {
          ajaxParams.belongMarketClassifyName =
            classsifyObj.orgBelongMarketClassifyName;
        }
        delete ajaxParams.importTableData;
        resolve({ ajaxName, ajaxParams, message });
      });
    };
    const validateFormKey = async (type, needEventBus) => {
      return new Promise(async (resolve, reject) => {
        $refs.form.validate(async valid => {
          if (valid) {
            if (
              formParams.value.category &&
              formParams.value.category.length > 100
            ) {
              Message("发布品类限制100个字");
              reject(false);
              if (needEventBus) eventBus.$emit("getValidateFormRes", false);
              return;
            }
            if (formParams.value.province && formParams.value.province.length) {
              const pidsNameList = formParams.value.province.map(item => {
                return item.pidsName;
              });
              const pidsNameListStr = pidsNameList.join(";");
              if (pidsNameListStr.length > 100) {
                Message("发布省份限制100个字");
                reject(false);
                if (needEventBus) eventBus.$emit("getValidateFormRes", false);
                return;
              }
            }
            if (!formParams.value.importTableData.length) {
              Message("发布内容不能为空");
              reject(false);
              if (needEventBus) eventBus.$emit("getValidateFormRes", false);
              return;
            }
            if (type === "publish") {
              submitDialogVisible.value = true;
              // $refs.flowCountersign.showCountersignDialog();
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
    const saveEleDeliver = async saveType => {
      let type = saveType;
      if (saveType && saveType.type === "edit") type = "edit";
      if (type !== "edit") {
        await validateFormKey(type);
      }
      handleSaveEleDeliver(type, saveType);
    };
    const handleSaveEleDeliver = async (type, saveType) => {
      return new Promise(async (resolve, reject) => {
        const { ajaxName, ajaxParams, message } = await getSaveParams(type);
        if (type === "edit") {
          ajaxParams.assignees = saveType.user.join(",");
        }
        fullscreenLoading.value = true;
        electronicSignature[ajaxName](ajaxParams).then(res => {
          if (res.status) {
            fullscreenLoading.value = false;
            Message.success(message);
            if (importParams.value.pubId < 0) {
              importParams.value.pubId = res.data;
            }
            if (type === "publish") {
              router.back();
            } else if (type === "edit") {
              eventBus.$emit("getSaveEleDeliverRes", true);
              router.back();
            } else {
              formParams.value.status = "IN_DRAFT";
            }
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
      const { ajaxName, ajaxParams, message } = await getSaveParams("publish");
      const flowAjaxParmas = Object.assign({}, ajaxParams);
      flowAjaxParmas.assignees = assigneesArr.join(",");
      flowAjaxParmas.assignees2 = assigneesArr1.join(",");
      fullscreenLoading.value = true;
      electronicSignature[ajaxName](flowAjaxParmas).then(res => {
        if (res.status) {
          fullscreenLoading.value = false;
          Message.success(message);
          if (importParams.value.pubId < 0) {
            importParams.value.pubId = res.data;
          }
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
            formParams.value.positionIds = defaultReceiveRange.id;
            formParams.value.positionValues = defaultReceiveRange.value;
          }
        });
    };
    const getEleDeliverDetail = () => {
      electronicSignature
        .getEleTemalatePubContract({ id: route.query.businessId })
        .then(res => {
          if (res.status) {
            eleDeliverDetail.value = res.data;
            for (let key in formParams.value) {
              if (key === "receiveRange") {
                formParams.value[key] = JSON.parse(res.data[key]);
              } else if (key === "departmentIds") {
                formParams.value[key] = [res.data[key]];
              } else if (key === "importTableData") {
                formParams.value[key] = [];
              } else if (key === "province") {
                const provinceList = res.data.province.split(";");
                const provinceIdsList = res.data.provinceIds.split(";");
                let provinceArr = [];
                provinceList.forEach((item, index) => {
                  provinceArr.push({
                    pids: provinceIdsList[index],
                    pidsName: item
                  });
                });
                formParams.value[key] = provinceArr;
              } else {
                formParams.value[key] = res.data[key];
              }
            }
            importParams.value.pubId = res.data.id;
            getImportList();
            isShowPage.value = true;
          }
        });
    };
    const changeDepartment = (a, b, c) => {
      if (c.length) {
        formParams.value.department = c[0].label;
      } else {
        formParams.value.department = "";
      }
    };
    const handleEleTemplateList = () => {
      eleTemplateDialog.value.openDialog(formParams.value);
    };
    const handleEleTemplate = row => {
      formParams.value.tempName = row.name;
      formParams.value.tempBusinessKey = row.businessKey;
      formParams.value.tempVersion = row.version;
      resetImportData();
    };
    const downloadImportTemplate = () => {
      fullscreenLoading.value = true;
      electronicSignature
        .exportEleTemalatePubTemplate({
          tempBusinessKey: formParams.value.tempBusinessKey,
          tempVersion: formParams.value.tempVersion
        })
        .then(res => {
          fullscreenLoading.value = false;
          saveAs(
            new Blob([res], { type: "application/vnd.ms-excel" }),
            "电子签发布导入模板.xlsx"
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
    const getCategory = val => {
      let categoryList = [];
      val.forEach(item => {
        categoryList.push(item.label);
      });
      formParams.value.category = categoryList.join(";");
    };
    const editImportItem = val => {
      $refs.editImportDialog.showEditDialog(val, editTableHeader.value);
    };
    const getCustomerDetail = async () => {
      const res = await investment.dealerCustomerDetail({
        id: formParams.value.businessId
      });
      if (res.status) {
        formParams.value.belongMarketClassify = res.data.belongMarketClassify;
        formParams.value.belongMarketClassifyName =
          res.data.belongMarketClassifyName;
        formParams.value.province = [
          {
            pids: `1,${res.data.provinceCode},${res.data.cityCode}`,
            pidsName: `中国.${res.data.province}.${res.data.city}`
          }
        ];
        isShowPage.value = true;
      }
    };
    if (!route.query.businessId) {
      getDefaultReceiveRange();
      if (route.query.customerId) {
        formParams.value.businessId = route.query.customerId;
        formParams.value.businessType = "INVESTMENT";
        formParams.value.dealerId = route.query.customerId;
        getCustomerDetail();
      } else {
        isShowPage.value = true;
      }
    } else {
      importParams.value.pubId = route.query.businessId;
      getEleDeliverDetail();
    }
    const oneNodeAuto = key => {
      let nodeAuto = false;
      const disableKey = ["name", "belongMarketClassify", "type", "tempName"];
      if (
        eleDeliverDetail.value.wfCurNode === "发起人申请" &&
        disableKey.includes(key)
      ) {
        nodeAuto = true;
      }
      return nodeAuto;
    };
    onUnmounted(() => {
      eventBus.$off("getUsers");
      eventBus.$off("getValidateFormRes");
      eventBus.$off("getSaveEleDeliverRes");
    });
    return {
      router,
      route,
      fullscreenLoading,
      fileToUpload,
      formParams,
      importBtnAuth,
      formRules,
      exportError,
      eleTemplateLoading,
      importParams,
      importTotal,
      importAllTotal,
      importTableHeader,
      editTableHeader,
      importList,
      searchQtyObj,
      isIndeterminate,
      sendAllStatus,
      isShowPage,
      eleDeliverDetail,
      isViewPage,
      isCustomerCreatePage,
      editImportDialog,
      flowCountersign,
      eleTemplateDialog,
      submitDialogVisible,
      updateClassify,
      importExcel,
      fileSelected,
      ajaxImportList,
      getImportList,
      delectImportItem,
      previewItem,
      exportList,
      validateFormKey,
      saveEleDeliver,
      countersignUsers,
      getDefaultReceiveRange,
      getEleDeliverDetail,
      changeDepartment,
      handleEleTemplateList,
      handleEleTemplate,
      downloadImportTemplate,
      handleSendAllStatus,
      handleSendStatus,
      getCategory,
      editImportItem,
      oneNodeAuto,
      toShowCountersignDialog
    };
  }
});
</script>

<style lang="scss" scoped>
.createEleDeliver {
  margin-right: 50px;
  .exportMsg {
    font-size: 12px;
    color: #999;
  }
  .downloadMsg {
    padding-left: 20px;
    font-size: 12px;
    color: #999;
  }
  .elTagContent {
    margin-right: 10px;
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
