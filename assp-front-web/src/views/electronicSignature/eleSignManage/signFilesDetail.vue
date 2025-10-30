<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="signFilesDetail">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item v-if="!isMyFilesDetail" label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="发起时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.initiationDt"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item v-if="!isMyFilesDetail">
            <el-input
              style="width: 300px"
              v-model="formParams.insKey"
              placeholder="请输入电子签发布ID/电子签发布名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item v-if="!isMyFilesDetail">
            <el-input
              style="width: 300px"
              v-model="formParams.orgKey"
              placeholder="请输入商场组织编码/商场名称关键字搜索"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.docKey"
              placeholder="请输入文档标题/流程编号关键字搜索"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.signerKey"
              placeholder="请输入待签署人姓名/待签署人手机号码关键词搜索"
              clearable
            ></el-input>
          </el-form-item>
          <br />
          <el-form-item v-if="!isMyFilesDetail" label="状态">
            <el-checkbox
              :indeterminate="isIndeterminate"
              v-model="checkAllFlowStatus"
              @change="handleCheckAllFlowStatus"
              >全部（{{ searchQtyObj.ALL }}）</el-checkbox
            >
            <el-checkbox-group
              style="display: inline-block;padding-left: 60px"
              v-model="formParams.flowStatusList"
              @change="handleCheckedFlowStatus"
            >
              <el-checkbox
                v-for="flowStatus in statusSelectList"
                :label="flowStatus.value"
                :key="flowStatus.value"
                >{{ flowStatus.label }}（{{
                  searchQtyObj[flowStatus.value]
                }}）</el-checkbox
              >
            </el-checkbox-group>
          </el-form-item>
          <el-form-item v-if="isMyFilesDetail">
            <!--            <el-checkbox-->
            <!--              :indeterminate="isIndeterminate"-->
            <!--              v-model="checkAllFlowStatus"-->
            <!--              @change="handleCheckAllNodeStatus"-->
            <!--              >全部（{{ total }}）</el-checkbox-->
            <!--            >-->
            <el-radio-group
              style="display: inline-block;padding-left: 60px"
              v-model="formParams.nodeStatusList"
            >
              <el-radio
                v-for="flowStatus in myFlowStatusList"
                :label="flowStatus.value"
                :key="flowStatus.value"
                >{{ flowStatus.label }}（{{
                  searchQtyObj[flowStatus.value]
                }}）</el-radio
              >
            </el-radio-group>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="btnAuth('export')"
              :disabled="!Boolean(tableData.length)"
              type="primary"
              @click="exportSignList"
              >导出</el-button
            >
            <el-button
              v-if="btnAuth('batchDownload') && !isMarket"
              :disabled="!Boolean(selectList.length)"
              type="primary"
              @click="handleBatchDownload"
              >批量下载</el-button
            >
            <el-button
              v-if="btnAuth('batchUrg') && !isMyFilesDetail"
              :disabled="!Boolean(selectList.length)"
              type="primary"
              @click="batchUrgEleSign"
              >批量催办</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData" @selection-change="handleSelectionChange">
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
            :fixed="column.fixed"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="300">
            <template slot-scope="scope">
              <el-button
                v-if="getSignBtnAuth(scope.row)"
                type="text"
                @click="handleSign(scope.row)"
                >签署</el-button
              >
              <el-button
                v-if="btnAuth('preview')"
                type="text"
                @click="previewPdf(scope.row)"
                >预览</el-button
              >
              <el-button
                v-if="
                  btnAuth('cancel') &&
                    ['签署中', '签署完成'].includes(scope.row.flowStatus) &&
                    isSignFilesDetail
                "
                type="text"
                @click="cancelSignFiles(scope.row)"
                >作废</el-button
              >
              <el-button
                v-if="
                  btnAuth('urg') &&
                    scope.row.flowStatus === '签署中' &&
                    scope.row.signerMobile &&
                    scope.row.signerMobile.length === 11 &&
                    !isMyFilesDetail
                "
                type="text"
                @click="urgeELeSign(scope.row)"
                >催办({{ scope.row.urgeNum }})</el-button
              >
              <el-button
                v-if="
                  btnAuth('download') &&
                    ['签署完成', '已作废'].includes(scope.row.flowStatus)
                "
                type="text"
                @click="downloadPdf(scope.row)"
                >下载</el-button
              >
              <el-button
                v-if="btnAuth('signProcess')"
                type="text"
                @click="viewSignProcess(scope.row)"
                >签署进度</el-button
              >
              <el-button
                v-if="
                  scope.row.flowStatus === '签署中' &&
                    !isMyFilesDetail &&
                    btnAuth('copyUrl')
                "
                type="text"
                @click="copySignUrl(scope.row)"
                >复制签署链接</el-button
              >
              <!--              <el-button-->
              <!--                v-if="isMarket"-->
              <!--                type="text"-->
              <!--                @click="showFileDialog(scope.row)"-->
              <!--                >上传附件</el-button-->
              <!--              >-->
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="searchList()"
          @current-change="searchList()"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[10, 20, 50, 100]"
          :page-size.sync="formParams.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
    </el-container>
    <el-dialog
      title="发起作废"
      :visible.sync="cancelDialogObj.isShow"
      width="600px"
    >
      <el-form label-width="80px">
        <el-form-item label="作废原因">
          <el-input
            type="textarea"
            v-model="cancelDialogObj.cancelReason"
            :autosize="{ minRows: 2, maxRows: 4 }"
            maxlength="200"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item>
          <div style="color: #999;line-height: 1.4">
            温馨提示：点击确定后，无人签署则直接作废，有人签署则需发起作废签署流程，已签署过的用户加盖作废章，才可作废，发起作废不可撤销，请您谨慎操作！
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelDialogObj.isShow = false">取 消</el-button>
        <el-button type="primary" @click="toCancelSignFiles">确 定</el-button>
      </span>
    </el-dialog>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      title="签署文档明细详情页"
      :showRight="true"
    ></fullViewPdf>
    <signProcess ref="signProcess"></signProcess>
    <AddFile ref="addFile"></AddFile>
    <el-dialog title="提示" :visible.sync="exportError.dialog" width="50%">
      <div v-html="exportError.message"></div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="confirmMeg">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance, computed } from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";
import signProcess from "@/views/infoFeedbackManage/components/signProcess";
import AddFile from "@/views/electronicSignature/components/addFile";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import electronicSignature from "@/api/electronicSignature";
import { saveAs } from "file-saver";
import moment from "moment";
import Permission from "@/mixins/permission";
import JSZip from "jszip";
import { Message } from "element-ui";
import { Base64 } from "js-base64";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

export default defineComponent({
  name: "signFilesDetail",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector,
    fullViewPdf,
    signProcess,
    AddFile
  },
  watch: {
    "formParams.belongMarketClassify": {
      handler: function(val) {
        this.changeClassify();
      }
    }
  },
  setup(props) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      initiationDt: "",
      startTime: "",
      endTime: "",
      insKey: "",
      orgKey: "",
      docKey: "",
      pageNo: 1,
      pageSize: 20,
      flowStatusList: [],
      flowStatus: "",
      nodeStatusList: [],
      sendStatusList: ["SUCCESS"],
      signerKey: "",
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const checkAllFlowStatus = ref(false);
    const isIndeterminate = ref(false);
    const searchQtyObj = ref({
      ALL: 0,
      SIGNING: 0,
      SIGNED: 0,
      CANCEL: 0,
      FREEZE: 0,
      NOT_PROCESS: 0,
      PROCESSED: 0,
      REJECT: 0,
      EXPIRED: 0
    });
    const tableData = ref([]);
    const total = ref(0);
    const signFilesDetailTableHeader = [
      { width: 50, type: "selection", fixed: "left" },
      { name: "序号", width: 50, type: "index" },
      { name: "流程编号", key: "id", width: 150 },
      {
        name: "文档标题",
        key: "docTitle",
        width: 350,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "所属线别", key: "belongLineName", width: 100 },
      { name: "商场组织编码", key: "orgNo", width: 100 },
      { name: "商场名称", key: "orgName", width: 140 },
      { name: "商场省份", key: "orgProvince", width: 120 },
      { name: "发起时间", key: "flowStartDt", width: 140 },
      { name: "状态", key: "flowStatus", width: 100 },
      { name: "签署方", key: "flowSigners", width: 300, showTooltip: true },
      { name: "待签署人姓名", key: "signer", width: 100 },
      { name: "待签署人手机号码", key: "signerMobile", width: 120 },
      { name: "待签署人工号", key: "signerNo", width: 120 },
      { name: "签署时间", key: "flowEndDt", width: 140 },
      { name: "发布年份", key: "pubYear", width: 100 },
      { name: "发布省份", key: "pubProvince", width: 140, showTooltip: true },
      { name: "发布品类", key: "pubCategory", width: 100 },
      { name: "发布人", key: "publisher", width: 100 },
      {
        name: "作废原因",
        key: "flowCancelReason",
        width: 150,
        showTooltip: true
      },
      {
        name: "电子签发布ID",
        key: "pubId",
        width: 150
      },
      {
        name: "电子签发布名称",
        key: "pubName",
        width: 150,
        showTooltip: true
      },
      {
        name: "所属电子签模板ID",
        key: "tempBusinessKey",
        width: 150
      },
      {
        name: "所属电子签模板版本",
        key: "tempVersion",
        width: 150
      }
    ];
    const myEleSignTableHeader = [
      { width: 50, type: "selection", fixed: "left" },
      { name: "序号", width: 50, type: "index" },
      { name: "流程编号", key: "id", width: 150 },
      {
        name: "文档标题",
        key: "docTitle",
        width: 350,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "所属线别", key: "belongLineName", width: 100 },
      { name: "商场组织编码", key: "orgNo", width: 100 },
      { name: "商场名称", key: "orgName", width: 140 },
      { name: "商场省份", key: "orgProvince", width: 120 },
      { name: "发起时间", key: "flowStartDt", width: 140 },
      { name: "状态", key: "flowStatus", width: 100 },
      { name: "签署方", key: "flowSigners", width: 300, showTooltip: true },
      { name: "待签署人姓名", key: "signer", width: 100 },
      { name: "待签署人手机号码", key: "signerMobile", width: 120 },
      { name: "签署时间", key: "flowEndDt", width: 140 },
      { name: "发布人", key: "publisher", width: 100 },
      {
        name: "作废原因",
        key: "flowCancelReason",
        width: 150,
        showTooltip: true
      }
    ];
    const marketMyEleSignTableHeader = [
      { width: 50, type: "selection", fixed: "left" },
      { name: "序号", width: 50, type: "index" },
      { name: "流程编号", key: "id", width: 150 },
      {
        name: "文档标题",
        key: "docTitle",
        width: 350,
        showTooltip: true
      },
      { name: "签署方", key: "flowSigners", width: 300, showTooltip: true },
      { name: "待签署人姓名", key: "signer", width: 100 },
      { name: "待签署人手机号码", key: "signerMobile", width: 120 },
      { name: "签署时间", key: "flowEndDt", width: 140 },
      { name: "状态", key: "flowStatus", width: 100 },
      { name: "发起时间", key: "flowStartDt", width: 140 },
      { name: "发布人", key: "publisher", width: 100 },
      {
        name: "作废原因",
        key: "flowCancelReason",
        width: 150,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "所属线别", key: "belongLineName", width: 100 },
      { name: "商场组织编码", key: "orgNo", width: 100 },
      { name: "商场名称", key: "orgName", width: 140 },
      { name: "商场省份", key: "orgProvince", width: 120 }
    ];
    const fullViewPdf = ref(null);
    const pdfUrl = ref("");
    const viewAuthority = ref(true);
    const exportError = ref({
      dialog: false,
      message: ""
    });
    const isSignFilesDetail = computed(() => {
      return route.name === "signFilesDetail";
    });
    const isCancelFilesDetail = computed(() => {
      return route.name === "cancelFilesDetail";
    });
    const isMyFilesDetail = computed(() => {
      return route.name === "myEleSign";
    });
    const isMarket = computed(() => {
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    });
    const tableHeader = computed(() => {
      if (isSignFilesDetail.value) {
        return signFilesDetailTableHeader;
      } else if (isCancelFilesDetail.value) {
        const copyTableHeader = JSON.parse(
          JSON.stringify(signFilesDetailTableHeader)
        );
        copyTableHeader.push({
          name: "原文档流程编号",
          key: "cancelId",
          width: 160
        });
        return copyTableHeader;
      } else if (isMyFilesDetail.value && !isMarket.value) {
        return myEleSignTableHeader;
      } else {
        return marketMyEleSignTableHeader;
      }
    });
    const statusSelectList = computed(() => {
      if (isSignFilesDetail.value) {
        return vm.proxy.flowStatusList;
      } else if (isCancelFilesDetail.value) {
        return vm.proxy.cancelFlowStatusList;
      } else {
        return vm.proxy.myFlowStatusList;
      }
    });
    const statusSelectKeyList = computed(() => {
      if (isSignFilesDetail.value) {
        return vm.proxy.flowStatusKeyList;
      } else if (isCancelFilesDetail.value) {
        return vm.proxy.cancelFlowStatusKeyList;
      } else {
        return vm.proxy.myFlowStatusKeyList;
      }
    });
    const selectList = ref([]);
    const cancelDialogObj = ref({
      isShow: false,
      id: "",
      cancelReason: ""
    });
    const addFile = ref(null);

    const changeClassify = () => {
      checkAllFlowStatus.value = false;
      isIndeterminate.value = false;
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (key === "sendStatusList") {
          formParams.value[key] = ["SUCCESS"];
        } else if (["flowStatusList", "nodeStatusList"].includes(key)) {
          formParams.value[key] = [];
        } else if (key === "insKey") {
          if (route.query.id) {
            formParams.value[key] = route.query.id;
          } else {
            formParams.value[key] = "";
          }
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs"].includes(key)
        ) {
          formParams.value[key] = "";
        }
      }
      searchList();
    };
    const updateClassify = (marketClassify, userType, isDefaultShow) => {
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const getAjaxParams = () => {
      const ajaxParams = Object.assign({}, formParams.value);
      if (ajaxParams.initiationDt) {
        ajaxParams.startTime = ajaxParams.initiationDt[0];
        ajaxParams.endTime =
          ajaxParams.initiationDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.startTime) {
        delete ajaxParams.startTime;
      }
      if (!ajaxParams.endTime) {
        delete ajaxParams.endTime;
      }
      delete ajaxParams.initiationDt;
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      if (isMyFilesDetail.value && !isMarket.value) {
        ajaxParams.accountNo = userInfo.account;
      }
      if (ajaxParams.flowStatus) {
        ajaxParams.flowStatusList = [];
        ajaxParams.flowStatusList.push(ajaxParams.flowStatus);
      }
      delete ajaxParams.flowStatus;
      if (!isMyFilesDetail.value) {
        delete ajaxParams.nodeStatusList;
      }
      if (isMyFilesDetail.value) {
        if (["NOT_PROCESS", "PROCESSED"].includes(ajaxParams.nodeStatusList)) {
          ajaxParams.nodeStatusList = [ajaxParams.nodeStatusList];
        } else if (
          ["CANCEL", "FREEZE", "REJECT", "EXPIRED"].includes(
            ajaxParams.nodeStatusList
          )
        ) {
          ajaxParams.flowStatusList = [ajaxParams.nodeStatusList];
          ajaxParams.nodeStatusList = [];
        }
      }
      if (isCancelFilesDetail.value) {
        ajaxParams.isCancelFlow = 1;
      } else if (isSignFilesDetail.value) {
        ajaxParams.isCancelFlow = 0;
      }
      if (isMarket.value) {
        ajaxParams.orgNo = userInfo.attributes.departmentNo;
        ajaxParams.positionId = userInfo.attributes.positionId;
      }
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      let ajaxFn = "getEleTemalateSignList";
      if (isMyFilesDetail.value) {
        ajaxFn = "getEleTemalateSignListByAuth";
      }
      electronicSignature[ajaxFn](ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              if (item.flowStartDt) {
                item.flowStartDt = moment(item.flowStartDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              if (item.flowEndDt) {
                item.flowEndDt = moment(item.flowEndDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              item.flowStatus = vm.proxy.getListName(
                vm.proxy.flowStatusList,
                item.flowStatus,
                "value",
                "label"
              );
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
            getCountObj();
          }
        })
        .finally(() => {
          fullscreenLoading.value = false;
        })
        .catch(() => {
          fullscreenLoading.value = false;
        });
    };
    const getCountObj = () => {
      getNodeStatusCountObj();
      // if (isMyFilesDetail.value) {
      //   getNodeStatusCountObj("CANCEL");
      //   getNodeStatusCountObj("FREEZE");
      // }
    };
    const getNodeStatusCountObj = type => {
      const ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      if (ajaxParams.nodeStatusList) {
        ajaxParams.nodeStatusList = [];
      }
      if (!type) {
        ajaxParams.flowStatusList = [];
      } else {
        ajaxParams.flowStatusList = [type];
      }
      let ajaxFn = "countEleTemalateSignList";
      if (isMyFilesDetail.value) {
        ajaxFn = "countEleTemalateMySignList";
      }
      electronicSignature[ajaxFn](ajaxParams).then(res => {
        if (res.status) {
          // if (isMyFilesDetail.value) {
          //   searchQtyObj.value.NOT_PROCESS = res.data.nodeNotProcessNum;
          //   searchQtyObj.value.PROCESSED = res.data.nodeProcessedNum;
          //   if (type === "CANCEL") {
          //     searchQtyObj.value.CANCEL = res.data.allNum;
          //   }
          //   if (type === "FREEZE") {
          //     searchQtyObj.value.FREEZE = res.data.allNum;
          //   }
          // } else {
          //   searchQtyObj.value.ALL = res.data.allNum;
          //   searchQtyObj.value.SIGNING = res.data.signingNum;
          //   searchQtyObj.value.SIGNED = res.data.signedNum;
          //   searchQtyObj.value.CANCEL = res.data.cancelNum;
          //   searchQtyObj.value.FREEZE = res.data.freezeNum;
          // }
          searchQtyObj.value.ALL = res.data.allNum;
          searchQtyObj.value.SIGNING = res.data.signingNum;
          searchQtyObj.value.SIGNED = res.data.signedNum;
          searchQtyObj.value.CANCEL = res.data.cancelNum;
          searchQtyObj.value.FREEZE = res.data.freezeNum;
          searchQtyObj.value.NOT_PROCESS = res.data.nodeNotProcessNum;
          searchQtyObj.value.PROCESSED = res.data.nodeProcessedNum;
          searchQtyObj.value.REJECT = res.data.rejectNum;
          searchQtyObj.value.EXPIRED = res.data.expiredNum;
        }
      });
    };
    const editInfoDelivery = row => {
      router.push({
        name: "editInfoDelivery",
        query: {
          id: row.id
        }
      });
    };
    const previewPdf = row => {
      if (isMarket.value) {
        marketPreviewPdf(row);
      } else {
        groupPreviewPdf(row);
      }
    };
    const marketPreviewPdf = async row => {
      const signUrl = await getSignUrl(row);
      window.open(signUrl);
    };
    const groupPreviewPdf = async row => {
      if (!row.flowPreviewOssKey) {
        Message("正在生成预览文件，请稍后再试");
        return;
      }
      const previewUrl = await vm.proxy.$upload.downloadPath(
        row.flowPreviewOssKey,
        `${row.docTitle}.pdf`,
        1
      );
      pdfUrl.value = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(previewUrl)
      )}`;
      fullViewPdf.value.openDialog(row);
      // fullscreenLoading.value = true;
      // electronicSignature
      //   .previewEleInstanceTemalate({ id: row.id })
      //   .then(res => {
      //     fullscreenLoading.value = false;
      //     const blob = new Blob([res], { type: "application/pdf" });
      //     const url = URL.createObjectURL(blob);
      //     window.open(url);
      //   });
    };
    const urgeELeSign = row => {
      fullscreenLoading.value = true;
      electronicSignature
        .urgeEleSign({
          id: row.id
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            if (res.data.failureList && res.data.failureList.length) {
              Message("因频繁发送催办失败，请5分钟后重试！");
            } else {
              row.urgeNum += 1;
              Message.success("成功发送催办！");
            }
          }
        });
    };
    const handleBatchDownload = async () => {
      fullscreenLoading.value = true;
      const canDownloadList = [];
      const noCanDownloadList = [];
      selectList.value.forEach((item, index) => {
        if (["签署完成", "已作废"].includes(item.flowStatus)) {
          if (item.flowDocOssKey) {
            canDownloadList.push({
              name: `${index + 1}.${item.docTitle}.pdf`,
              flowDocOssKey: item.flowDocOssKey,
              url: ""
            });
          } else {
            noCanDownloadList.push(`"${item.docTitle}"`);
          }
        }
      });
      if (!canDownloadList.length && !noCanDownloadList.length) {
        Message("请选择签署完成或已作废的文档明细");
        fullscreenLoading.value = false;
        return;
      }
      if (!canDownloadList.length && noCanDownloadList.length) {
        Message(`${noCanDownloadList.join(";")}正在生成签署文档，请稍后下载`);
        fullscreenLoading.value = false;
        return;
      }
      let getUrlPromises = [];
      canDownloadList.forEach(item => {
        getUrlPromises.push(
          vm.proxy.$upload.downloadPath(item.flowDocOssKey, item.name, 1)
        );
      });
      Promise.all(getUrlPromises).then(res => {
        canDownloadList.forEach((item, index) => {
          item.url = res[index];
        });
        toBatchDownload(canDownloadList, noCanDownloadList);
      });
    };
    const toBatchDownload = (canDownloadList, noCanDownloadList) => {
      // 另一个方案：streamsaver
      let folderName = "签署文档明细";
      if (isCancelFilesDetail.value) {
        folderName = "作废文档明细";
      } else if (isMyFilesDetail.value) {
        folderName = "我的签署文档";
      }
      folderName += `(${moment(new Date().getTime()).format("YYYY-MM-DD")})`;
      const zip = new JSZip();
      let folder = zip.folder(folderName);
      const downloadTasks = canDownloadList.map(item => {
        return fetch(item.url).then(res => {
          folder.file(item.name, res.blob(), { binary: true });
        });
      });
      Promise.all(downloadTasks).then(() => {
        zip
          .generateAsync({
            type: "blob",
            compression: "DEFLATE",
            compressionOptions: {
              level: 9
            }
          })
          .then(content => {
            saveAs(content, folderName);
            if (noCanDownloadList.length) {
              Message(
                `${noCanDownloadList.join(";")}正在生成签署文档，请稍后下载`
              );
            }
            fullscreenLoading.value = false;
          });
      });
    };
    const getReceiveRange = data => {
      let receiveRangeList = [];
      if (data) {
        const currentData = JSON.parse(data);
        for (let key in currentData) {
          if (currentData[key].length) {
            currentData[key].forEach(item => {
              receiveRangeList.push(item.label || item.name || item.orgName);
            });
          }
        }
      }
      return receiveRangeList;
    };
    const btnAuth = type => {
      if (isSignFilesDetail.value) {
        return vm.proxy.hasPermission(`${type}SignFilesDetail`);
      } else if (isCancelFilesDetail.value) {
        return vm.proxy.hasPermission(`${type}CancelFilesDetail`);
      } else {
        return true;
      }
    };
    const handleSelectionChange = val => {
      selectList.value = val;
    };
    const viewSignProcess = row => {
      fullscreenLoading.value = true;
      electronicSignature
        .eleTemalateSignProcess({
          id: row.id
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            $refs.signProcess.showDialog(res.data);
          }
        });
    };
    const handleCheckAllFlowStatus = val => {
      formParams.value.flowStatusList = val ? statusSelectKeyList.value : [];
      isIndeterminate.value = false;
    };
    const handleCheckedFlowStatus = val => {
      const checkedQty = val.length;
      checkAllFlowStatus.value = checkedQty === statusSelectList.value.length;
      isIndeterminate.value =
        checkedQty > 0 && checkedQty < statusSelectList.value.length;
    };
    const handleCheckAllNodeStatus = val => {
      formParams.value.nodeStatusList = val ? vm.proxy.myFlowStatusKeyList : [];
      isIndeterminate.value = false;
    };
    const handleCheckedNodeStatus = val => {
      const checkedQty = val.length;
      checkAllFlowStatus.value =
        checkedQty === vm.proxy.myFlowStatusList.length;
      isIndeterminate.value =
        checkedQty > 0 && checkedQty < vm.proxy.myFlowStatusList.length;
      formParams.value.nodeStatusList = val;
    };
    const cancelSignFiles = row => {
      cancelDialogObj.value.isShow = true;
      cancelDialogObj.value.id = row.id;
      cancelDialogObj.value.cancelReason = "";
    };
    const toCancelSignFiles = () => {
      fullscreenLoading.value = true;
      electronicSignature
        .cancelEleTemalateSign({
          id: cancelDialogObj.value.id,
          cancelReason: cancelDialogObj.value.cancelReason
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            cancelDialogObj.value.isShow = false;
            Message.success(`当前明细已作废！`);
            searchList();
          }
        });
    };
    const exportSignList = () => {
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      let ajaxFn = "exportEleTemalateSignList";
      if (isCancelFilesDetail.value) {
        ajaxFn = "exportEleTemalateCancelSignList";
      }
      if (isMyFilesDetail.value) {
        ajaxFn = "exportEleTemalateMySignList";
      }
      electronicSignature[ajaxFn](ajaxParams).then(res => {
        fullscreenLoading.value = false;
        let folderName = "签署文档导出明细";
        if (isCancelFilesDetail.value) {
          folderName = "作废文档导出明细";
        } else if (isMyFilesDetail.value) {
          folderName = "我的签署文档导出明细";
        }
        folderName += `(${moment(new Date().getTime()).format("YYYY-MM-DD")})`;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${folderName}.xlsx`
        );
      });
    };
    const downloadPdf = row => {
      if (isMarket.value) {
        marketDownloadPdf(row);
      } else {
        groupDownloadPdf(row);
      }
    };
    const marketDownloadPdf = async row => {
      const signUrl = await getSignUrl(row);
      window.open(signUrl);
    };
    const groupDownloadPdf = async row => {
      if (!row.flowDocOssKey) {
        Message("正在生成签署文档，请稍后下载");
        return;
      }
      const downloadPdfUrl = await vm.proxy.$upload.downloadPath(
        `${row.flowDocOssKey}`,
        `${row.docTitle}.pdf`,
        1
      );
      saveAs(`${downloadPdfUrl}`, `${row.docTitle}.pdf`);
    };
    const getSignUrl = row => {
      return new Promise((resolve, reject) => {
        fullscreenLoading.value = true;
        let ajaxUrl = "getEleSignUrl";
        if (isMarket.value) {
          ajaxUrl = "getMarketEleSignUrl";
        }
        electronicSignature[ajaxUrl]({ id: row.id }).then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            resolve(res.data);
          } else {
            Message("正在生成签署链接，请稍后再试");
          }
        });
      });
    };
    const copySignUrl = async row => {
      const signUrl = await getSignUrl(row);
      vm.proxy.$copyText(signUrl).then(() => {
        Message.success("复制签署链接成功");
      });
    };
    const handleSign = async row => {
      const signUrl = await getSignUrl(row);
      window.open(signUrl);
    };
    const getSignBtnAuth = row => {
      let hadAuth = false;
      if (isMarket.value) {
        if (
          isMyFilesDetail.value &&
          row.flowStatus === "签署中" &&
          row.signerMobile &&
          row.signerMobile.length === 11
        ) {
          hadAuth = true;
        }
      } else {
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        if (
          isMyFilesDetail.value &&
          row.flowStatus === "签署中" &&
          row.signerMobile === userInfo.account
        ) {
          hadAuth = true;
        }
      }
      return hadAuth;
    };
    const batchUrgEleSign = () => {
      fullscreenLoading.value = true;
      const batchUrgId = [];
      selectList.value.forEach(item => {
        if (
          item.flowStatus === "签署中" &&
          item.signerMobile &&
          item.signerMobile.length === 11
        ) {
          batchUrgId.push(item.id);
        }
      });
      if (!batchUrgId.length) {
        Message("请选择‘签署中’的文档明细进行催办！");
        fullscreenLoading.value = false;
        return;
      }
      electronicSignature.batchUrgeEleSign({ idList: batchUrgId }).then(res => {
        if (res.status) {
          fullscreenLoading.value = false;
          if (res.data.failureList && res.data.failureList.length) {
            let idList = [];
            res.data.failureList.forEach(item => {
              idList.push(item.id);
            });
            exportError.value.dialog = true;
            exportError.value.message = `${idList.join(
              ";"
            )}因频繁发送催办失败，请5分钟后重试！`;
          } else {
            Message.success("成功发送批量催办！");
            searchList();
          }
        }
      });
    };
    const showFileDialog = row => {
      $refs.addFile.showAddFileDialog(row);
    };
    const confirmMeg = () => {
      exportError.value.dialog = false;
      searchList();
    };
    if (route.query.id) {
      formParams.value.insKey = route.query.id;
    }
    if (isMyFilesDetail.value) {
      formParams.value.nodeStatusList = "NOT_PROCESS";
      searchList();
    }
    return {
      fullscreenLoading,
      formParams,
      checkAllFlowStatus,
      isIndeterminate,
      isMarket,
      searchQtyObj,
      tableData,
      total,
      tableHeader,
      fullViewPdf,
      pdfUrl,
      viewAuthority,
      exportError,
      isSignFilesDetail,
      isCancelFilesDetail,
      isMyFilesDetail,
      statusSelectList,
      statusSelectKeyList,
      selectList,
      cancelDialogObj,
      addFile,
      changeClassify,
      updateClassify,
      searchList,
      editInfoDelivery,
      previewPdf,
      urgeELeSign,
      handleBatchDownload,
      getReceiveRange,
      btnAuth,
      handleSelectionChange,
      viewSignProcess,
      handleCheckAllFlowStatus,
      handleCheckedFlowStatus,
      handleCheckAllNodeStatus,
      handleCheckedNodeStatus,
      cancelSignFiles,
      toCancelSignFiles,
      exportSignList,
      downloadPdf,
      copySignUrl,
      handleSign,
      getSignBtnAuth,
      batchUrgEleSign,
      showFileDialog,
      confirmMeg
    };
  }
});
</script>

<style lang="scss" scoped>
.signFilesDetail {
  .orangeColor {
    color: #f59a23;
  }
  .greenColor {
    color: #02830f;
  }
  .elTag {
    margin-right: 5px;
  }
}
::v-deep .signProcessDialog .el-dialog__body {
  max-height: 70vh;
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>
