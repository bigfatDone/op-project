<template>
  <div v-loading.fullscreen.lock="loading">
    <div class="btn">
      <el-button
        type="primary"
        size="mini"
        icon="el-icon-refresh"
        @click="search()"
      >
        刷新
      </el-button>
      <el-button size="mini" icon="el-icon-back" @click="goBack()">
        返回
      </el-button>
    </div>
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
        <op-column label="操作" width="300">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleClick(scope.row)"
              >预览</el-button
            >
          </template>
        </op-column>
      </op-table>
    </div>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      title="签署文档明细详情页"
    ></fullViewPdf>
  </div>
</template>
<script>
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
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";

export default defineComponent({
  name: "SignatureFileMall",
  components: {
    fullViewPdf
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
    const flowStatusObj = {
      SIGNING: "签署中",
      SIGNED: "签署完成",
      FREEZE: "已冻结",
      CANCEL: "已作废",
      NO_SIGN: "无需签署",
      REJECT: "已拒签"
    };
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
        width: 400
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
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    // 搜索逻辑
    const fullViewPdf = ref(null);
    const pdfUrl = ref("");
    async function handleClick(row) {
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
    }
    function search() {
      const params = {
        potentialCustomerId: route.query.id,
        pageNo: 1,
        pageSize: 200,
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
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function goBack() {
      router.go(-1);
    }

    onMounted(async () => {
      search();
    });
    return {
      tableHeader,
      tableData,
      eleSignImportDataRef,
      loading,
      fullViewPdf,
      pdfUrl,
      route,
      search,
      goBack,
      handleClick
    };
  }
});
</script>
<style lang="scss" scoped></style>
