<template>
  <div v-loading.fullscreen.lock="loading">
    <div style="margin-top:15px">
      <op-table :data="tableData">
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        ></op-column>
        <op-column label="操作" width="300" fixed="right">
          <template slot-scope="scope">
            <div v-if="['SENDFAIL'].includes(scope.row.sendStatus)">
              <el-button
                type="text"
                size="small"
                @click="handleClick('detail', scope.row)"
                >详情</el-button
              >
            </div>
            <div v-else>
              <el-button
                type="text"
                size="small"
                @click="handleClick('view', scope.row)"
                >预览</el-button
              >
              <el-button
                v-if="
                  ['SIGNING', 'SIGNED'].includes(scope.row.flowStatus) &&
                    !scope.row.hasCancel &&
                    currentProgress != 'COMPLETED' &&
                    route.query.type == 'edit'
                "
                type="text"
                size="small"
                @click="handleClick('cancel', scope.row)"
                >撤回</el-button
              >
              <el-button
                v-if="
                  ['SIGNING'].includes(scope.row.flowStatus) &&
                    scope.row.signerMobile &&
                    scope.row.signerMobile.length === 11
                "
                type="text"
                size="small"
                @click="handleClick('urge', scope.row)"
                >催办</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleClick('signProcess', scope.row)"
                >签署进度</el-button
              >
              <el-button
                v-if="
                  ['SIGNING'].includes(scope.row.flowStatus) &&
                    route.query.type == 'edit'
                "
                type="text"
                size="small"
                @click="handleClick('copySignUrl', scope.row)"
                >复制签署链接</el-button
              >
              <el-button
                v-if="['SIGNED'].includes(scope.row.flowStatus)"
                type="text"
                size="small"
                @click="handleClick('down', scope.row)"
                >下载</el-button
              >
            </div> 
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      title="签署文档明细详情页"
    ></fullViewPdf>
    <signProcess ref="signProcess"></signProcess>
    <eleSignImportData ref="eleSignImportDataRef" @updateExportList="search"></eleSignImportData>
  </div>
</template>
<script>
import { brandCategories } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";

import {
  defineComponent,
  ref,
  onMounted,
  watch,
  getCurrentInstance
} from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件
import signProcess from "@/views/infoFeedbackManage/components/signProcess";
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";
import eleSignImportData from "@/views/groupInvestment/components/EleSIgnImportData";
import { saveAs } from "file-saver";
import projectMixins from "@/views/electronicSignature/mixins/index";

export default defineComponent({
  name: "SignatureFile",
  mixins: [projectMixins],
  components: {
    signProcess,
    fullViewPdf,
    eleSignImportData
  },
  props: {
    currentProgress: {
      type: String,
      default: ""
    }
  },
  setup() {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const eleSignImportDataRef = ref(null);
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "id",
        label: "编号",
        width: 150
      },
      {
        prop: "docTitle",
        label: "标题",
        width: 250
      },
      {
        prop: "businessType",
        label: "签署文件类型",
        width: 140,
        template: (h, props) => {
          return h(
            "span",
            vm.proxy.getListName(vm.proxy.templateTypeList, props.row.businessType, "value", "label")
          );
        }
      },
      {
        prop: "createDt",
        label: "发起时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "hasCancel",
        label: "是否撤回",
        width: 100,
        template: (h, props) => {
          return h("span", props.row.hasCancel ? "是" : "否");
        }
      },
      {
        prop: "flowStatus",
        label: "签署状态",
        width: 150,
        template: (h, props) => {
          const flowStatusObj = {
            SIGNING: "签署中",
            SIGNED: "签署完成",
            FREEZE: "已冻结",
            CANCEL: "已作废",
            NO_SIGN: "无需签署",
            REJECT: "已拒签"
          };
          return h("span", flowStatusObj[props.row.flowStatus]);
        }
      },
      {
        prop: "flowSigners",
        label: "签署方",
        width: 150
      },
      {
        prop: "signer",
        label: "待签署人",
        width: 150
      },
      {
        prop: "signerMobile",
        label: "签署人手机号码",
        width: 150
      },
      {
        prop: "flowEndDt",
        label: "签署时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.flowEndDt
              ? moment(props.row.flowEndDt).format("YYYY-MM-DD HH:mm:ss")
              : ""
          );
        }
      },
      {
        prop: "sendStatus",
        label: "发送状态",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            vm.proxy.getListName(vm.proxy.sendStatusList, props.row.sendStatus, "value", "label")
          );
        }
      },
      {
        prop: "sendFailureReason",
        label: "失败原因",
        width: 150,
        template: (h, props) => {
          return h("span", props.row.sendStatus == 'SENDFAIL' ? props.row.sendFailureReason : "");
        }
      },
      {
        prop: "sendDt",
        label: "具体发送时间",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.sendDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
      },
      {
        prop: "publisher",
        label: "发布人",
        width: 150
      },
      {
        prop: "pubName",
        label: "电子签发布名称",
        width: 150
      },
      {
        prop: "tempBusinessKey",
        label: "所属电子签模板ID",
        width: 150
      },
      {
        prop: "tempVersion",
        label: "所属电子签模板版本",
        width: 150
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      potentialCustomerId: route.query.id,
    });
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      brandCategories: brandCategories
    });
    const signProcess = ref(null);
    const fullViewPdf = ref(null);
    const pdfUrl = ref("");
    async function handleClick(type, row) {
      if (type === "view") {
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
      } else if (type == "cancel") {
        MessageBox.confirm("是否确认要撤回，撤回后不可再恢复", "撤回确认", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          loading.value = true;
          investment
            .cancelContractInst({ id: row.id, hasCancel: 1 })
            .then(res => {
              if (res.status) {
                Message.success("撤回成功");
                search();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        });
      } else if (type == "urge") {
        loading.value = true;
        investment
          .urgeContractInst({ id: row.elecsignInstId })
          .then(res => {
            if (res.status) {
              Message.success("已成功发送催办！");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (type == "signProcess") {
        loading.value = true;
        investment
          .signDetailContractInst({ id: row.elecsignInstId })
          .then(res => {
            if (res.status) {
              signProcess.value.showDialog(res.data);
            }
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (type == "copySignUrl") {
        loading.value = true;
        investment
          .signUrlContractInst({ id: row.elecsignInstId })
          .then(res => {
            if (res.status) {
              vm.proxy.$copyText(res.data).then(() => {
                Message.success("复制签署链接成功");
              });
            }
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (type == "down") {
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
      } else if (type == "detail") {
        eleSignImportDataRef.value.openDialog(row);
      }
    }
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        orderDescs: [
          {
            col: "create_dt",
            desc: true
          }
        ]
      };
      loading.value = true;
      investment
        .contractInstListNew(params)
        .then(res => {
          tableData.value = res.data.records;
          pageParams.value.total = res.data.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    onMounted(async () => {
      search();
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      pageParams,
      eleSignImportDataRef,
      loading,
      optionsList,
      signProcess,
      fullViewPdf,
      pdfUrl,
      route,
      search,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
