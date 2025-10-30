<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-dialog
      :title="deliverPromiseObj.label"
      :visible.sync="dialogVisible"
      :append-to-body="true"
      width="1000px"
    >
      <el-form
        class="promiseForm"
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
                placeholder="请输入电子签发布名称"
                :maxlength="100"
              ></el-input>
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
                  slot="append"
                  icon="el-icon-search"
                  @click="handleEleTemplateList"
                ></el-button>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属电子签模板版本" prop="tempVersion">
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
                  @click="downloadImportTemplate"
                  >下载导入模板</el-button
                >
                <span class="downloadMsg"
                  >请下载导入模板，发布内容需根据导入模板进行导入！</span
                >
              </div>
              <div v-if="formParams.tempName">
                <div style="display: flex; align-items: center">
                  <el-button
                    round
                    icon="el-icon-plus"
                    @click="importExcel"
                    style="height: 32px"
                    >导入内容</el-button
                  >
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
                  <!--                  <el-form>-->
                  <!--                    <el-form-item label="发布状态">-->
                  <!--                      <el-checkbox-->
                  <!--                        :indeterminate="isIndeterminate"-->
                  <!--                        v-model="sendAllStatus"-->
                  <!--                        @change="handleSendAllStatus"-->
                  <!--                        >全选（{{ searchQtyObj.ALL }}）</el-checkbox-->
                  <!--                      >-->
                  <!--                      <el-checkbox-group-->
                  <!--                        style="display: inline-block;padding-left: 60px;padding-right: 60px"-->
                  <!--                        v-model="importParams.sendStatusList"-->
                  <!--                        @change="handleSendStatus"-->
                  <!--                      >-->
                  <!--                        <el-checkbox-->
                  <!--                          v-for="flowStatus in sendStatusList"-->
                  <!--                          :label="flowStatus.value"-->
                  <!--                          :key="flowStatus.value"-->
                  <!--                          >{{ flowStatus.label }}（{{-->
                  <!--                            searchQtyObj[flowStatus.value]-->
                  <!--                          }}）</el-checkbox-->
                  <!--                        >-->
                  <!--                      </el-checkbox-group>-->
                  <!--                      <el-button type="primary" @click="getImportList"-->
                  <!--                        >搜索</el-button-->
                  <!--                      >-->
                  <!--                      <el-button-->
                  <!--                        :disabled="!Boolean(formParams.importTableData.length)"-->
                  <!--                        type="primary"-->
                  <!--                        @click="exportList"-->
                  <!--                        >导出</el-button-->
                  <!--                      >-->
                  <!--                    </el-form-item>-->
                  <!--                  </el-form>-->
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
                        <!--                        <el-button-->
                        <!--                          v-if="scope.row.sendStatus === '发送失败'"-->
                        <!--                          type="text"-->
                        <!--                          @click="editImportItem(scope.row)"-->
                        <!--                          >编辑</el-button-->
                        <!--                        >-->
                        <el-button
                          type="text"
                          @click="delectImportItem(scope.row)"
                          >删除</el-button
                        >
                      </template>
                    </op-column>
                  </op-table>
                  <!--                  <el-pagination-->
                  <!--                    @size-change="getImportList()"-->
                  <!--                    @current-change="getImportList()"-->
                  <!--                    :current-page.sync="importParams.pageNo"-->
                  <!--                    :page-sizes="[10, 20, 50, 100, 200, 300]"-->
                  <!--                    :page-size.sync="importParams.pageSize"-->
                  <!--                    :total="importTotal"-->
                  <!--                    layout="total, sizes, prev, pager, next, jumper"-->
                  <!--                    class="pagination"-->
                  <!--                  ></el-pagination>-->
                </el-collapse-item>
              </el-collapse>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">返 回</el-button>
        <el-button v-if="deliverPromiseObj.value === 'INITIATE_TRANSFER_SIGN'" type="primary" @click="flowEleDeliver">发起转让协议签订流程</el-button>
        <el-button type="primary" @click="saveEleDeliver">发 布</el-button>
        <div class="tips" v-if="deliverPromiseObj.value === 'INITIATE_TRANSFER_SIGN'">发起转让协议签订流程：发送短信给客户填写内容，再进行审核。</div>
        <div class="tips"  v-if="deliverPromiseObj.value === 'INITIATE_TRANSFER_SIGN'"> 发布：直接给经销商签协议，不可再填内容，需确认文件内容已填写完毕</div>
      </span>
    </el-dialog>
    <eleTemplateDialog
      ref="eleTemplateDialog"
      :isNew="true"
      @handleEleTemplate="handleEleTemplate"
    ></eleTemplateDialog>
    <el-dialog
      title="提示"
      :visible.sync="exportError.dialog"
      width="50%"
      :append-to-body="true"
    >
      <div v-html="exportError.message"></div>
      <span slot="footer" class="dialog-footer" v-if="exportError.confirmBtn">
        <el-button type="primary" @click="ajaxImportList">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      title="发起转让协议签订流程"
      :visible.sync="flowDialogVisible"
      width="50%"
      :append-to-body="true"
    >
      <el-form ref="flowDialogForm" :model="flowDialogParams" :rules="flowDialogRules" label-width="100px">
        <el-form-item label="姓名" prop="receiverName">
          <el-input v-model="flowDialogParams.receiverName" placeholder="请输入姓名" maxlength="20"></el-input>
        </el-form-item>
        <el-form-item label="手机号码" prop="receiverPhone">
          <el-input v-model="flowDialogParams.receiverPhone" placeholder="请输入手机号码" maxlength="11"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="flowDialogConfirm">确定发送</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, getCurrentInstance, ref, nextTick } from "vue-demi";
import electronicSignature from "@/api/electronicSignature";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import moment from "moment";
import eleTemplateDialog from "@/views/electronicSignature/components/eleTemplateDialog";
import { saveAs } from "file-saver";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { Message } from "element-ui";
import projectMixins from "../mixins/index";
import eventBus from "@/views/electronicSignature/components/eventbus";
import { useClipboard } from "@vueuse/core";
import { openFeishuLinkPage } from "@/helper/redirectToFeishu";

export default defineComponent({
  name: "deliverPromise",
  mixins: [projectMixins],
  components: {
    eleTemplateDialog
  },
  setup(props) {
    const vm = getCurrentInstance();
    const { $refs } = proxyGetCurrentInstance();
    const { copy } = useClipboard();
    const fullscreenLoading = ref(false);
    const dialogVisible = ref(false);
    const customerObj = ref({});
    const formParams = ref({
      tempBusinessId: "",
      belongMarketClassify: "",
      name: "",
      tempName: "",
      tempVersion: "",
      type: "PROMISE",
      importTableData: [],
      potentialCustomerId: ""
    });
    const templateDetail = ref({});
    const formRules = {
      name: [
        { required: true, message: "请输入电子签发布名称", trigger: "change" }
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
    const eleTemplateDialog = ref(null);
    const eleTemplateLoading = ref(false);
    const eleEleTemplateformParams = ref({});
    const tableData = ref([]);
    const total = ref(0);
    const importParams = ref({
      sendStatusList: [],
      pubId: "",
      pageNo: 1,
      pageSize: 10,
      authFlag: false,
      isCancelFlow: 0,
      instanceData: null
    });
    const exportError = ref({
      dialog: false,
      message: "",
      confirmBtn: false
    });
    const importTotal = ref(0);
    const importAllTotal = ref(0);
    const importTableHeader = ref([]);
    const editTableHeader = ref([]);
    const searchQtyObj = ref({
      ALL: 0,
      NOT: 0,
      SENDING: 0,
      SUCCESS: 0,
      FAILURE: 0
    });
    const importList = ref("1");
    const isIndeterminate = ref(false);
    const sendAllStatus = ref(false);
    const deliverPromiseObj = ref({});
    const flowDialogVisible = ref(false);
    const flowDialogParams = ref({
      receiverName: "",
      receiverPhone: ""
    });
    const flowDialogRules = {
      receiverName: [
        { required: true, message: "请输入姓名", trigger: "change" },
        { max: 20, message: "姓名最多输入20个字符", trigger: "change" }
      ],
      receiverPhone: [
        { required: true, message: "请输入手机号码", trigger: "change" },
        {
          type: "number",
          validator: (rule, value, callback) => {
            let reg = /^1[345789]\d{9}$/;
            if (!reg.test(value)) {
              callback(new Error("请输入11位手机号码"));
            } else {
              callback();
            }
          },
          message: "请输入11位有效手机号码",
          trigger: ["blur", "change"]
        }
      ]
    };

    const openDialog = (row, deliverPromise) => {
      customerObj.value = row;
      deliverPromiseObj.value = deliverPromise;
      if (deliverPromiseObj.value.value === "INITIATE_COMMITMENT_SIGN") {
        formParams.value.type = "PROMISE";
      } else if (deliverPromiseObj.value.value === "INITIATE_TRANSFER_SIGN") {
        formParams.value.type = "TRANSFER";
      }
      dialogVisible.value = true;
      nextTick(() => {
        resetForm();
        formParams.value.belongMarketClassify =
          customerObj.value.belongMarketClassify;
        formParams.value.potentialCustomerId = customerObj.value.id;
      });
    };
    const resetForm = () => {
      $refs.form.resetFields();
      importAllTotal.value = 0;
      formParams.value.tempVersion = "";
    };
    const handleEleTemplateList = () => {
      eleTemplateDialog.value.openDialog(formParams.value);
    };
    const previewItem = (row, type) => {
      eleTemplateLoading.value = true;
      let ajaxFn = "";
      let ajaxParams = {};
      ajaxFn = "previewEleTemalateItem";
      if (type === "template") {
        ajaxParams = {
          content: row.content,
          params: row.params,
          seals: row.seals
        };
      } else {
        ajaxParams = {
          content: templateDetail.value.content,
          params: templateDetail.value.params,
          seals: templateDetail.value.seals,
          instanceData: row.instanceData.instanceData
        };
      }
      electronicSignatureNew[ajaxFn](ajaxParams).then(res => {
        eleTemplateLoading.value = false;
        const blob = new Blob([res], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        openFeishuLinkPage(url);
      });
    };
    const handleEleTemplate = row => {
      formParams.value.tempName = row.name;
      formParams.value.tempBusinessKey = row.businessKey;
      formParams.value.tempVersion = row.version;
      formParams.value.tempBusinessId = row.id;
      templateDetail.value = row;
    };
    const downloadImportTemplate = () => {
      fullscreenLoading.value = true;
      electronicSignatureNew
        .exportInvestmentTemalatePubTemplate({
          tempBusinessKey: formParams.value.tempBusinessKey,
          tempVersion: formParams.value.tempVersion
        })
        .then(res => {
          fullscreenLoading.value = false;
          const fileName = deliverPromiseObj.value.label.replace("发起", "") + "发布导入模板.xlsx";
          saveAs(
            new Blob([res], { type: "application/vnd.ms-excel" }),
            fileName
          );
        });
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
      // const currentTime = new Date().getTime();
      // if (!importParams.value.pubId) {
      //   importParams.value.pubId = -currentTime;
      // }
      // formData.append("pubId", importParams.value.pubId);
      // formData.append(
      //   "belongMarketClassify",
      //   formParams.value.belongMarketClassify
      // );
      formData.append("tempBusinessKey", formParams.value.tempBusinessKey);
      formData.append("tempVersion", formParams.value.tempVersion);
      formData.append("potentialCustomerId", customerObj.value.id);
      fullscreenLoading.value = true;
      electronicSignatureNew.validateImportInvestmentTemalatePubContract(formData)
        .then(res => {
          fullscreenLoading.value = false;
          exportError.value.confirmBtn = false;
          if (res.code === "100000") {
            // ajaxImportList();
            const instanceData = JSON.parse(res.data.instanceData);
            if (!importTableHeader.length) {
              setImportTableHeader(instanceData.headStructureList);
            }
            setImportTableData(res.data);
            formParams.value.instanceData = res.data.instanceData;
            // if (res.data.records.length) {
            //   const instanceData = JSON.parse(res.data.records[0].instanceData);
            //   if (!importTableHeader.length) {
            //     setImportTableHeader(instanceData.headStructureList);
            //   }
            //   setImportTableData(res.data.records);
            // } else {
            //   resetImportData();
            // }
          } else if (res.code === "100002") {
            exportError.value.dialog = true;
            exportError.value.message = res.debug.message;
          } else if (res.code === "100003") {
            exportError.value.dialog = true;
            if (res.errorList) {
              exportError.value.message = res.errorList.join("</br>");
            } else {
              exportError.value.message = res.message;
            }
          } else if (res.code === "120000") {
            exportError.value.dialog = true;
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
          if (!ajaxParams.sendStatusList.length) {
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
          // getCountObj();
        }
      });
    };
    const resetImportData = () => {
      importTableHeader.value = [];
      editTableHeader.value = [];
      formParams.value.importTableData = [];
      importTotal.value = 0;
      importAllTotal.value = 0;
    };
    const getCountObj = () => {
      const ajaxParams = getAjaxParams();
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
    const setImportTableHeader = headList => {
      importTableHeader.value = [];
      editTableHeader.value = [];
      importTableHeader.value.push({
        name: "序号",
        key: "index",
        type: "index"
      });
      headList.forEach(item => {
        importTableHeader.value.push({
          name: item.name,
          key: item.colKey
        });
      });
      importTableHeader.value.forEach(item => {
        if (!["index"].includes(item.key)) {
          editTableHeader.value.push(item);
        }
      });
    };
    const setImportTableData = item => {
      formParams.value.importTableData = [];
      const instanceData = JSON.parse(item.instanceData);
      const importTableObj = {};
      importTableObj.id = item.id;
      importTableObj.eleTemplateId = formParams.value.tempBusinessKey;
      importTableObj.instanceData = instanceData;
      for (let key in instanceData.instanceData) {
        importTableObj[key] = instanceData.instanceData[key];
      }
      formParams.value.importTableData.push(importTableObj);
      importAllTotal.value = 1;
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
      electronicSignature.exportInsDataEleTemalate(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${formParams.value.name}导出明细.xlsx`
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
          resetImportData();
        });
    };
    const getSaveParams = () => {
      return new Promise(resolve => {
        let ajaxName = "publishInvestmentTemalatePubContract";
        let message = "发布成功！";
        let ajaxParams = Object.assign({}, formParams.value);
        delete ajaxParams.importTableData;
        delete ajaxParams.belongMarketClassify;
        delete ajaxParams.type;
        delete ajaxParams.tempName;
        resolve({ ajaxName, ajaxParams, message });
      });
    };
    const saveEleDeliver = async () => {
      await validateFormKey();
      return new Promise(async (resolve, reject) => {
        const { ajaxName, ajaxParams, message } = await getSaveParams();
        fullscreenLoading.value = true;
        electronicSignatureNew[ajaxName](ajaxParams)
          .then(res => {
            if (res.status) {
              fullscreenLoading.value = false;
              Message.success(message);
              dialogVisible.value = false;
              resolve(true);
            } else {
              reject(false);
            }
          })
          .finally(() => {
            fullscreenLoading.value = false;
          });
      });
    };
    const validateFormKey = async () => {
      return new Promise(async (resolve, reject) => {
        $refs.form.validate(async valid => {
          if (valid) {
            if (!formParams.value.importTableData.length) {
              Message("发布内容不能为空");
              reject(false);
              return;
            }
            resolve(true);
          } else {
            reject(false);
            return;
          }
        });
      });
    };
    const flowEleDeliver = async () => {
      await validateFormKey();
      flowDialogVisible.value = true;
    };
    const handleCopyUrl = (url) => {
      vm.proxy.$copyText(url).then(() => {
        Message.success("链接已复制到剪贴板");
      });
    };
    const flowDialogConfirm = () => {
      $refs.flowDialogForm.validate(valid => {
        if (valid) {
          const ajaxParams = {
            ...flowDialogParams.value,
            ...formParams.value
          };
          delete ajaxParams.importTableData;
          delete ajaxParams.belongMarketClassify;
          delete ajaxParams.type;
          delete ajaxParams.tempName;
          fullscreenLoading.value = true;
          electronicSignatureNew
            .transferAgreementInitiate(ajaxParams)
            .then(res => {
              fullscreenLoading.value = false;
              if (res.status) {
                const h = vm.proxy.$createElement;
                const copyUrl = res.data.flowUrl;
                vm.proxy.$msgbox({
                  message: h('div', null, [
                    h('p', null, [
                      h('span', null,
                        '您已发起转让类协议签订协议，已成功向客户发送短信！'
                      ),
                      h('br'),
                      h('span', null,
                        '您也可以复制下方链接，把链接发给客户进行填写！'
                      ),
                      h('br'),
                      h('span',
                        {
                          style: 'word-break: break-all;margin-right: 10px;'
                        },
                        `链接地址：${copyUrl}`
                      )
                    ])
                  ]),
                  showCancelButton: true,
                  cancelButtonText: '我已知晓',
                  cancelButtonClass: 'el-button--primary',
                  confirmButtonText: '复制链接',
                  type: 'warning',
                  closeOnClickModal: false,
                  closeOnPressEscape: false,
                  dangerouslyUseHTMLString: true,
                  customClass: 'custom-msgbox-deliver'
                })
                  .then(() => {
                    dialogVisible.value = false;
                    flowDialogVisible.value = false;
                    handleCopyUrl(copyUrl);
                  })
                  .catch(() => {
                    dialogVisible.value = false;
                    flowDialogVisible.value = false;
                  });
              } else {
                Message.error(res.message);
              }
            });
        }
      });
    };
    return {
      fullscreenLoading,
      dialogVisible,
      formParams,
      formRules,
      eleTemplateDialog,
      importParams,
      exportError,
      importTotal,
      importAllTotal,
      importTableHeader,
      editTableHeader,
      searchQtyObj,
      importList,
      isIndeterminate,
      sendAllStatus,
      deliverPromiseObj,
      openDialog,
      flowDialogVisible,
      flowDialogParams,
      flowDialogRules,
      templateDetail,
      handleEleTemplateList,
      previewItem,
      handleEleTemplate,
      downloadImportTemplate,
      importExcel,
      fileSelected,
      ajaxImportList,
      handleSendAllStatus,
      handleSendStatus,
      getImportList,
      exportList,
      delectImportItem,
      saveEleDeliver,
      flowEleDeliver,
      flowDialogConfirm,
      handleCopyUrl
    };
  }
});
</script>

<style lang="scss" scoped>
.promiseForm {
  height: 60vh;
  overflow-x: hidden;
  overflow-y: scroll;
}
.pagination {
  text-align: right;
  padding-top: 10px;
}
.downloadMsg {
  padding-left: 20px;
  font-size: 12px;
  color: #999;
}
.exportMsg {
  font-size: 12px;
  color: #999;
}
.dialog-footer {
  display: block;
  text-align: center;
}
::v-deep .el-collapse-item {
  padding-right: 10px;
}
.tips {
  font-size: 12px;
  color: #999;
  margin-top: 10px;
}
</style>
<style>
.custom-msgbox-deliver {
  width: 440px !important;
}
</style>
