<template>
  <div class="page">
    <van-sticky>
      <HeaderBar :noBack="noBack" :noBackMessage="noBackMessage">
        <span slot="title">通知详情</span>
        <span
          v-if="infoDetail.infoType === 'NOTIFY'"
          slot="right"
          class="fullViewBtn"
          @click="fullView"
          ><i class="fullIcon el-icon-full-screen"></i>预览</span
        >
      </HeaderBar>
    </van-sticky>
    <div class="baseInfo">
      <div v-for="(item, index) in baseInfoArr" :key="index" class="baseItem">
        <div class="name">{{ item.label }}</div>
        <div class="value" v-if="item.type === 'time'">
          {{ infoDetail[item.value] | dateformat }}
        </div>
        <div class="value" v-else-if="item.type === 'infoDeliveryDic'">
          {{ infoDeliveryDic[infoDetail[item.value]] }}
        </div>
        <div class="value" v-else>{{ infoDetail[item.value] }}</div>
      </div>
    </div>
    <div class="content" ref="content">
      <div v-if="infoDetail.infoType === 'REPORT'">
        <!-- 最多暂时支持5级表头       -->
        <el-table :data="infoDetail.infoInstanceDataList" style="width: 100%">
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
      <div v-else>
        <!--        <vuePdfJs-->
        <!--          v-if="infoDetail.ossPath"-->
        <!--          class="pdf"-->
        <!--          :src="infoDetail.ossPath"-->
        <!--          :page="pdfParams.pageNum"-->
        <!--        ></vuePdfJs>-->
        <iframe
          :src="pdfParams.url"
          frameborder="0"
          width="100%"
          :height="`${pdfParams.height}px`"
        ></iframe>
      </div>
    </div>
    <div class="footer">
      <div>信息提示：{{ infoDetail.notice }}</div>
      <div v-if="isNeedFeedback">
        <van-field
          v-model="infoDetail.feedbackMessage"
          :disabled="isConfirm"
          rows="2"
          autosize
          label="回执:"
          type="textarea"
          maxlength="200"
          placeholder="请输入回执"
          show-word-limit
        />
      </div>
      <div class="confirmBox" v-if="isMarket">
        <van-button v-if="getSignBtnAuth()" class="signBtn" @click="handleSign"
          >签署</van-button
        >
        <van-button v-if="!isConfirm" @click="handleConfirm">确认</van-button>
      </div>
    </div>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfParams.url"
      :dialogTitle="dialogTitle"
    ></fullViewPdf>
    <fullViewPdf
      ref="signDialog"
      :pdfUrl="signUrl"
      :dialogTitle="dialogTitle"
      @updataSignInfo="getInfoDetail"
    ></fullViewPdf>
  </div>
</template>

<script>
import Vue from "vue";
import { PullRefresh, List, Sticky, Toast } from "vant";
import req from "@/request";
import dayjs from "dayjs";
import vuePdfJs from "vue-pdf";
import CMapReaderFactory from "vue-pdf/src/CMapReaderFactory";
import { Base64 } from "js-base64";
import fullViewPdf from "./fullViewPdf";

Vue.use(PullRefresh);
Vue.use(List);
Vue.use(Sticky);
Vue.use(Toast);
export default {
  name: "detail",
  components: {
    vuePdfJs,
    fullViewPdf
  },
  data() {
    return {
      infoDetail: {},
      baseInfoArr: [
        { label: "发布部门", value: "publishDepartment" },
        { label: "发布人", value: "publisher" },
        { label: "发布时间", value: "publishDt", type: "time" },
        { label: "信息类型", value: "infoType", type: "infoDeliveryDic" },
        { label: "接收范围", value: "receiveRangeString" }
      ],
      infoDeliveryDic: {
        NOTIFY: "函告",
        REPORT: "业绩数据表"
      },
      pdfParams: {
        pageNum: 1,
        totalPageNum: 0,
        url: "",
        height: 0
      },
      signBtnClickQty: 0,
      dialogTitle: "",
      signUrl: "",
      isConfirm: false
    };
  },
  filters: {
    dateformat(date) {
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
    }
  },
  computed: {
    isNeedFeedback() {
      return this.infoDetail.needFeedback;
    },
    isMarket() {
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    },
    noBack() {
      return (
        this.isMarket &&
        (!this.isConfirm || (this.getSignBtnAuth() && !this.signBtnClickQty))
      );
    },
    noBackMessage() {
      if (!this.isConfirm) {
        return "您未点击确认 ，无法离开当前页面！";
      } else if (this.getSignBtnAuth() && !this.signBtnClickQty) {
        return "您未进行签署，无法离开当前页面！";
      }
    }
  },
  mounted() {
    this.getInfoDetail();
    this.$nextTick(() => {
      this.pdfParams.height = this.$refs.content.scrollHeight;
    });
  },
  methods: {
    getSignBtnAuth() {
      let hadAuth = false;
      if (
        this.infoDetail.flowStatus === "SIGNING" &&
        this.infoDetail.signerMobile &&
        this.infoDetail.signerMobile.length === 11
      ) {
        hadAuth = true;
      }
      return hadAuth;
    },
    async getInfoDetail() {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/info/instance/detail/` +
          this.$route.query.id
      );
      if (status) {
        this.infoDetail = data.data;
        if (
          this.infoDetail.readStatus === "NOT_READ_YET" ||
          !this.infoDetail.readStatus
        )
          this.readInfoDetail();
        this.isConfirm = Boolean(this.infoDetail.feedbackDt);
        // 获取接收范围
        let receiveRangeList = [];
        if (this.infoDetail.receiveRange) {
          const receiveRange = JSON.parse(this.infoDetail.receiveRange);
          for (let key in receiveRange) {
            if (receiveRange[key].length) {
              receiveRange[key].forEach(item => {
                receiveRangeList.push(item.label || item.name);
              });
            }
          }
        }
        this.infoDetail.receiveRangeString = receiveRangeList.join(";");
        // 获取表头
        if (
          this.infoDetail.infoHeadStructureList &&
          this.infoDetail.infoHeadStructureList.length
        ) {
          let tableHeader = [];
          this.treeS(this.infoDetail.infoHeadStructureList, "0", tableHeader);
          this.infoDetail.tableHeader = tableHeader;
        }
        // 错误提示
        if (this.infoDetail.infoType === "NOTIFY") {
          if (!this.infoDetail.ossPath) {
            Toast("函告文件获取失败");
          }
        } else if (this.infoDetail.infoType === "REPORT") {
          if (
            !this.infoDetail.infoHeadStructureList ||
            (this.infoDetail.infoHeadStructureList &&
              !this.infoDetail.infoHeadStructureList.length)
          ) {
            Toast("报表获取失败");
          }
        }
        // 获取pdf页数
        if (this.infoDetail.infoType === "NOTIFY") {
          const currntPdf = vuePdfJs.createLoadingTask({
            url: this.infoDetail.ossPath,
            CMapReaderFactory
          });
          currntPdf.promise.then(pdf => {
            this.pdfParams.totalPageNum = pdf._pdfInfo.numPages;
          });
          this.pdfParams.url = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
            Base64.encode(this.infoDetail.ossPath)
          )}`;
        }
      }
    },
    changePage(num) {
      this.pdfParams.pageNum = this.pdfParams.pageNum + num;
    },
    treeS(oldArr, id, newArr) {
      oldArr.forEach(i => {
        if (i.parentId === id) {
          newArr.push(i);
        }
      });
      newArr.forEach(item => {
        item.children = [];
        this.treeS(oldArr, item.id, item.children);
      });
    },
    readInfoDetail() {
      req.post(
        `${window.apiageway}/comprehensive/info/instance/read/` +
          this.$route.query.id
      );
    },
    async handleConfirm() {
      const { status, data } = await req.post(
        `${window.apiageway}/comprehensive/info/instance/feedback`,
        {
          id: this.$route.query.id,
          feedbackMessage: this.infoDetail.feedbackMessage
        }
      );
      if (status && data.status) {
        Toast("您已确认回执！");
        this.$router.push({
          path: "/notifyLetter"
        });
      } else if (status && data.code === "118008") {
        this.$router.push({
          path: "/notifyLetter"
        });
      }
    },
    async handleSign() {
      this.signBtnClickQty++;
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/info/instance/signUrl`,
        {
          id: this.$route.query.id
        }
      );
      if (status) {
        this.signUrl = data.data;
        this.dialogTitle = "签署";
        if (window.plus) {
          window.plus.runtime.openURL(this.signUrl);
        } else {
          this.$refs.signDialog.openDialog();
        }
      }
    },
    fullView() {
      this.dialogTitle = "全屏预览";
      this.$refs.fullViewPdf.openDialog();
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  height: 100vh;
  display: flex;
  flex-direction: column;
  ::v-deep .van-grid-item__icon {
    color: var(--primary-color);
  }
  .fullViewBtn {
    color: #fff;
    .fullIcon {
      padding-right: 4px;
    }
  }
  .baseInfo {
    background-color: #ffffff;
    padding: 10px;
    .baseItem {
      display: flex;
      line-height: 20px;
      color: #666666;
      .name {
        width: 28%;
      }
      .value {
        flex: 1;
        text-align: right;
      }
    }
  }
  .content {
    flex: 1;
    overflow-x: hidden;
    overflow-y: scroll;
    border-top: 1px solid #eee;
    border-bottom: 1px solid #eee;
  }
  .footer {
    background-color: #fff;
    padding: 10px;
    color: #666666;
    .confirmBox {
      text-align: center;
      button {
        height: 32px;
        background-color: var(--primary-color);
        border: var(--primary-color);
        color: #fff;
      }
      .signBtn {
        margin-right: 20px;
      }
    }
  }
}
</style>
