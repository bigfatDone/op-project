<template>
  <div v-loading="loading">
    <div style="margin-top:15px">
      <op-table :data="tableData" v-loading="loading">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :label="column.name"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.key"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        ></op-column>
        <op-column label="操作" width="270" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleClick('view', scope.row)"
              >预览</el-button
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
              v-if="['SIGNING'].includes(scope.row.flowStatus)"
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
import electronicSignature from "@/api/electronicSignature";
import moment from "moment"; //日期格式化插件
import signProcess from "@/views/infoFeedbackManage/components/signProcess";
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";
import { saveAs } from "file-saver";

export default defineComponent({
  name: "ContractInfo",
  components: {
    signProcess,
    fullViewPdf
  },
  setup() {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const tableHeader = ref([
      { name: "序号", width: 50, type: "index" },
      { name: "流程编号", key: "id", width: 150 },
      {
        name: "标题",
        key: "docTitle",
        width: 350,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "所属线别", key: "belongLineName", width: 100 },
      { name: "商场组织编码", key: "orgNo", width: 100 },
      { name: "商场名称", key: "orgName", width: 140 },
      { name: "商场省份", key: "orgProvince", width: 120 },
      {
        name: "发起时间",
        key: "flowStartDt",
        width: 140,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.flowStartDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        name: "状态",
        key: "flowStatus",
        width: 100,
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
      { name: "签署方", key: "flowSigners", width: 300, showTooltip: true },
      { name: "待签署人", key: "signer", width: 100 },
      { name: "签署手机号码", key: "signerMobile", width: 120 },
      {
        name: "签署时间",
        key: "flowEndDt",
        width: 140,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.flowEndDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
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
      },
      {
        name: "原文档流程编号",
        key: "cancelId",
        width: 160
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      sendStatusList: ["SUCCESS"],
      businessId: route.query.id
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
      } else if (type == "urge") {
        loading.value = true;
        electronicSignature
          .urgeEleSign({
            id: row.id
          })
          .then(res => {
            if (res.status) {
              if (res.data.failureList && res.data.failureList.length) {
                Message("因频繁发送催办失败，请5分钟后重试！");
              } else {
                row.urgeNum += 1;
                Message.success("成功发送催办！");
              }
            }
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (type == "signProcess") {
        loading.value = true;
        electronicSignature
          .eleTemalateSignProcess({
            id: row.id
          })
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
        electronicSignature
          .getEleSignUrl({ id: row.id })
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
      }
    }
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        orderDescs: [
          {
            col: "last_update_dt",
            desc: true
          }
        ]
      };
      loading.value = true;
      electronicSignature
        .getEleTemalateSignList(params)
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
      loading,
      optionsList,
      signProcess,
      fullViewPdf,
      pdfUrl,
      search,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
