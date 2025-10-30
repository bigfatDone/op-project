<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="viewInfoDetails">
    <goBackHeader
      :noBack="noBack"
      :noBackMessage="noBackMessage"
      routerName="infoDetails"
    >
      <div>
        <el-button
          v-if="infoDetail.infoType === 'NOTIFY'"
          @click="getInfoDetail"
          icon="el-icon-refresh"
          >刷新</el-button
        >
        <el-button
          v-if="infoDetail.infoType === 'NOTIFY'"
          @click="fullView"
          icon="el-icon-full-screen"
          >预览</el-button
        >
        <el-button v-if="infoDetail.infoType === 'NOTIFY'" @click="downloadPdf"
          >下载</el-button
        >
        <el-button v-if="infoDetail.infoType === 'NOTIFY'" @click="toPrint"
          >打印</el-button
        >
      </div>
    </goBackHeader>
    <div class="baseInfo">
      <div v-for="item in baseInfoArr" :key="item.value">
        <span class="baseInfoLabel">{{ item.label }}：</span>
        <span v-if="item.type === 'time'">{{
          infoDetail[item.value] | dataFormat("YYYY-MM-DD HH:mm:ss")
        }}</span>
        <span v-else-if="item.type === 'infoDeliveryDic'">{{
          infoDeliveryDic[infoDetail[item.value]]
        }}</span>
        <span v-else>{{ infoDetail[item.value] }}</span>
      </div>
    </div>
    <div class="mainInfo" ref="mainInfo">
      <div v-if="infoDetail.infoType === 'REPORT'">
        <!-- 最多暂时支持5级表头       -->
        <el-table
          :data="infoDetail.infoInstanceDataList"
          style="width: 100%"
          border
        >
          <el-table-column
            v-for="item in infoDetail.tableHeader"
            :prop="item.colKey"
            :label="item.name"
          >
            <template v-if="item.children && item.children.length">
              <el-table-column
                v-for="it in item.children"
                :prop="it.colKey"
                :label="it.name"
              >
                <template v-if="it.children && it.children.length">
                  <el-table-column
                    v-for="i in it.children"
                    :prop="i.colKey"
                    :label="i.name.replace('\n', '')"
                  >
                    <template v-if="i.children && i.children.length">
                      <el-table-column
                        v-for="ii in i.children"
                        :prop="ii.colKey"
                        :label="ii.name.replace('\n', '')"
                      >
                        <template v-if="ii.children && ii.children.length">
                          <el-table-column
                            v-for="iii in ii.children"
                            :prop="iii.colKey"
                            :label="iii.name.replace('\n', '')"
                          >
                          </el-table-column>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table-column>
                </template>
              </el-table-column>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else ref="pdfBox" class="pdfBox">
        <div class="pdfLeft">
          <iframe
            :src="pdfParams.url"
            frameborder="0"
            width="100%"
            :height="`${mainInfoStyle.height.value}px`"
          ></iframe>
        </div>
        <div class="pdfRight">
          <handleDetail
            v-if="infoDetail.infoType === 'NOTIFY'"
            :infoDetail="infoDetail"
            :pagrHeight="mainInfoStyle.height.value"
            @handleSign="handleSign"
          ></handleDetail>
        </div>
      </div>
    </div>
    <handleDetail
      v-if="infoDetail.infoType === 'REPORT'"
      :infoDetail="infoDetail"
      @handleSign="handleSign"
    ></handleDetail>
    <fullViewPdf ref="fullViewPdf" :pdfUrl="pdfParams.url"></fullViewPdf>
  </div>
</template>

<script>
import {
  computed,
  defineComponent,
  reactive,
  ref,
  onMounted,
  onUnmounted
} from "vue-demi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import goBackHeader from "../components/goBackHeader";
import fullViewPdf from "../components/fullViewPdf";
import handleDetail from "@/views/infoFeedbackManage/components/handleDetail";
import vuePdfJs from "vue-pdf";
import CMapReaderFactory from "vue-pdf/src/CMapReaderFactory";
import projectMixins from "../mixins/index";
import { Message } from "element-ui";
import { saveAs } from "file-saver";
import printJS from "@/libs/print-js/src/index";
import { Base64 } from "js-base64";
import { useElementBounding } from "@vueuse/core";

export default defineComponent({
  name: "viewInfoDetails",
  mixins: [projectMixins],
  components: {
    goBackHeader,
    vuePdfJs,
    fullViewPdf,
    handleDetail
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const infoDetail = ref({});
    const baseInfoArr = [
      { label: "发布部门", value: "publishDepartment" },
      { label: "发布人", value: "publisher" },
      { label: "发布时间", value: "publishDt", type: "time" },
      { label: "信息类型", value: "infoType", type: "infoDeliveryDic" },
      { label: "接收范围", value: "receiveRangeString" }
    ];
    const noBack = computed(() => {
      return (
        isMarket.value &&
        (!isConfirm.value || (getSignBtnAuth() && !signBtnClickQty.value))
      );
    });
    const noBackMessage = computed(() => {
      if (!isConfirm.value) {
        return "您未点击确认 ，无法离开当前页面！";
      } else if (getSignBtnAuth() && !signBtnClickQty.value) {
        return "您未进行签署，无法离开当前页面！";
      }
    });
    const pdfParams = reactive({
      pageNum: 1,
      totalPageNum: 0,
      url: ""
    });
    const mainInfo = ref(null);
    const mainInfoStyle = useElementBounding(mainInfo);
    const fullViewPdf = ref(null);
    const isMarket = computed(() => {
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    });
    const isConfirm = computed(() => {
      return (
        route.query.confirmStatus === true ||
        route.query.confirmStatus === "true"
      );
    });
    const isNeedFeedback = computed(() => {
      return infoDetail.value.needFeedback;
    });
    const signBtnClickQty = ref(0);
    const getInfoDetail = () => {
      fullscreenLoading.value = true;
      infoFeedbackManage
        .getInfoDetail({ instanceId: route.query.id })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            if (isMarket.value && !route.query.readStatus) readInfoDetail();
            infoDetail.value = res.data;
            // 获取接收范围
            let receiveRangeList = [];
            if (infoDetail.value.receiveRange) {
              const receiveRange = JSON.parse(infoDetail.value.receiveRange);
              for (let key in receiveRange) {
                if (receiveRange[key].length) {
                  receiveRange[key].forEach(item => {
                    receiveRangeList.push(item.label || item.name);
                  });
                }
              }
            }
            infoDetail.value.receiveRangeString = receiveRangeList.join(";");
            // 获取表头
            if (
              infoDetail.value.infoHeadStructureList &&
              infoDetail.value.infoHeadStructureList.length
            ) {
              let tableHeader = [];
              treeS(infoDetail.value.infoHeadStructureList, "0", tableHeader);
              infoDetail.value.tableHeader = tableHeader;
            }
            // 错误提示
            if (infoDetail.value.infoType === "NOTIFY") {
              if (!infoDetail.value.ossPath) {
                Message("函告文件获取失败");
              }
            } else if (infoDetail.value.infoType === "REPORT") {
              if (
                !infoDetail.value.infoHeadStructureList ||
                (infoDetail.value.infoHeadStructureList &&
                  !infoDetail.value.infoHeadStructureList.length)
              ) {
                Message("报表获取失败");
              }
            }
            // 获取pdf页数
            if (infoDetail.value.infoType === "NOTIFY") {
              const currntPdf = vuePdfJs.createLoadingTask({
                url: infoDetail.value.ossPath,
                CMapReaderFactory
              });
              currntPdf.promise.then(pdf => {
                pdfParams.totalPageNum = pdf._pdfInfo.numPages;
              });
              pdfParams.url = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
                Base64.encode(infoDetail.value.ossPath)
              )}`;
            }
          }
        });
    };
    const treeS = (oldArr, id, newArr) => {
      oldArr.forEach(i => {
        if (i.parentId === id) {
          newArr.push(i);
        }
      });
      newArr.forEach(item => {
        item.children = [];
        treeS(oldArr, item.id, item.children);
      });
    };
    const handleConfirm = () => {
      infoFeedbackManage
        .confirmInfoDetail({
          id: route.query.id,
          feedbackMessage: infoDetail.value.feedbackMessage
        })
        .then(res => {
          if (res.status) {
            Message.success("您已确认回执！");
            router.push({
              name: "infoDetails"
            });
          } else if (res.code === "118008") {
            router.push({
              name: "infoDetails"
            });
          }
        });
    };
    const readInfoDetail = () => {
      infoFeedbackManage.readInfoDetail({
        instanceId: route.query.id
      });
    };
    const changePage = num => {
      pdfParams.pageNum = pdfParams.pageNum + num;
    };
    const downloadPdf = () => {
      if (!infoDetail.value.ossPath) {
        Message("没有函告文件，无法下载");
        return;
      }
      saveAs(infoDetail.value.ossPath, "函告文件.pdf");
    };
    const toPrint = () => {
      if (infoDetail.value.infoType === "NOTIFY") {
        if (!infoDetail.value.ossPath) {
          Message("没有函告文件，无法打印");
          return;
        }
        infoFeedbackManage
          .getInfoDetail({ instanceId: route.query.id })
          .then(res => {
            if (res.status) {
              printJS(res.data.ossPath, false);
            }
          });
      }
    };
    const fullView = () => {
      fullViewPdf.value.openDialog();
    };
    const getSignBtnAuth = () => {
      let hadAuth = false;
      if (
        infoDetail.value.flowStatus === "SIGNING" &&
        infoDetail.value.signerMobile &&
        infoDetail.value.signerMobile.length === 11
      ) {
        hadAuth = true;
      }
      return hadAuth;
    };
    const handleSign = async () => {
      signBtnClickQty.value++;
      const signUrl = await getSignUrl();
      window.open(signUrl);
    };
    const getSignUrl = () => {
      return new Promise((resolve, reject) => {
        fullscreenLoading.value = true;
        infoFeedbackManage
          .getInfoSignUrl({ id: infoDetail.value.id })
          .then(res => {
            fullscreenLoading.value = false;
            if (res.status) {
              resolve(res.data);
            } else {
              Message("正在生成签署链接，请稍后再试");
            }
          });
      });
    };
    const watchSign = () => {
      document.addEventListener("visibilitychange", watchSignFn);
    };
    const watchSignFn = () => {
      if (document.visibilityState === "visible") {
        if (getSignBtnAuth()) {
          getInfoDetail();
        }
      }
    };
    onUnmounted(() => {
      document.removeEventListener("visibilitychange", watchSignFn);
    });
    watchSign();
    getInfoDetail();
    return {
      fullscreenLoading,
      infoDetail,
      baseInfoArr,
      noBack,
      noBackMessage,
      pdfParams,
      mainInfo,
      mainInfoStyle,
      fullViewPdf,
      isMarket,
      isConfirm,
      isNeedFeedback,
      signBtnClickQty,
      getInfoDetail,
      handleConfirm,
      changePage,
      downloadPdf,
      toPrint,
      fullView,
      getSignBtnAuth,
      handleSign
    };
  }
});
</script>

<style lang="scss" scoped>
.viewInfoDetails {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  .baseInfo {
    margin: 20px 0;
    padding: 10px 20px;
    background-color: #eee;
    .baseInfoLabel {
      display: inline-block;
      width: 5em;
      text-align: right;
      color: #666;
    }
  }
  .mainInfo {
    flex: 1;
    overflow: hidden;
    .pdfBox {
      display: flex;
      .pdfLeft {
        flex: 1;
        .pdf {
          width: 700px;
          margin: 0 auto;
        }
      }
      .pdfRight {
        width: 500px;
        padding-left: 10px;
      }
    }
  }
}
</style>
