<template>
  <div class="caseDetail">
    <HeaderBar
      ><span slot="title">{{ caseDetail.name }}</span></HeaderBar
    >
    <div class="scrollList" :style="scrollListStyle">
      <PullDownUpScroll
        ref="pullDownUpScroll"
        class="list"
        :is-empty="djslist === 0"
        :load-status="loadStatus"
        :refresh-status="refreshStatus"
        @refresh="onRefresh"
        @load="onInfinite"
      >
        <div class="content">
          <div class="modelDesc">
            <div class="modelDescLabel">案例简介</div>
            <div
              class="modelDescContent"
              v-html="caseDetail.introduction"
            ></div>
          </div>
          <div
            class="projectCase"
            v-if="caseDetail.attachments && caseDetail.attachments.length"
          >
            <div class="projectCaseLabel">案例附件</div>
            <div class="projectCaseContent">
              <div
                v-for="(item, index) in caseDetail.attachments"
                :key="index"
                class="caseItem"
              >
                <div v-if="['mp4'].includes(item.type)">
                  <VideoJs
                    ref="videoJs"
                    :videoUrl="`${ossPath}${item.url}`"
                    :height="videoJsHeight"
                    :isTwoMounted="true"
                  ></VideoJs>
                  <div class="caseName op-nowrap">{{ item.name }}</div>
                </div>
                <div v-else>
                  <div v-if="['jpg', 'png', 'jpeg', 'gif'].includes(item.type)">
                    <img
                      :src="`${ossPath}${item.url}`"
                      alt=""
                      @error="imgError()"
                      @click="toViewFiles(item.url)"
                    />
                  </div>
                  <div v-else>
                    <img
                      class="noImg"
                      :src="`${ossPath}CMS/Public/681113307939610624.png`"
                      alt=""
                      @click="toViewFiles(item.url)"
                    />
                  </div>
                  <div class="caseName op-nowrap">{{ item.name }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="projectDjs" v-if="djslist.length">
            <div class="projectDjsLabel">推荐老师</div>
            <div class="djsList">
              <DjsItem
                v-for="(item, index) in djslist"
                :key="index"
                :item="item"
                @toDj="toDj"
                :multiDetail="toDjDetail"
              ></DjsItem>
            </div>
          </div>
        </div>
      </PullDownUpScroll>
    </div>
    <div class="djsFixed" @click="toScrollDjs" v-if="djslist.length">
      <div class="title">推荐老师</div>
    </div>
    <ViewFiles
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="closeViewFiles"
    ></ViewFiles>
    <yiguiDjPopup ref="yiguiDjPopup"></yiguiDjPopup>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import { Base64 } from "js-base64";
import VideoJs from "@/components/common/videoJs.vue";
import ViewFiles from "@/components/common/viewFiles.vue";
import DjsItem from "../components/djsItem";
import yiguiDjPopup from "./yiguiDjPopup.vue";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
export default {
  mixins: [imgError],
  name: "caseDetail",
  components: {
    VideoJs,
    ViewFiles,
    DjsItem,
    yiguiDjPopup,
    PullDownUpScroll
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      classifyCode: "",
      caseDetail: {},
      toShowFileView: false,
      filesUrl: "",
      djslist: [],
      loading: false,
      finished: false,
      refreshing: false,
      djsListParams: {
        pageBean: {
          page: 1,
          pageSize: 20,
          total: 1
        },
        querys: [
          {
            group: "main",
            operation: "EQUAL",
            property: "business_id",
            relation: "AND",
            value: this.$route.query.detailId
          }
        ]
      },
      refreshStatus: "none",
      loadStatus: "none"
    };
  },
  computed: {
    videoJsHeight() {
      const videoJsHeight = window.innerWidth / 2 - 24;
      return videoJsHeight;
    },
    scrollListStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      return `height: calc(100vh - ${header}px)`;
    }
  },
  mounted() {
    this.initData();
  },
  methods: {
    async initData() {
      this.$toast.loading({
        duration: 0,
        message: "加载中",
        forbidClick: true
      });
      this.loadStatus = "loading";
      this.refreshStatus = "refreshing";
      this.djsListParams.pageBean.page = 1;
      await this.getProjectDetail();
      await this.onLoad();
      this.$toast.clear();
    },
    toDj(item) {
      this.$refs.yiguiDjPopup.toDj(item, this.classifyCode);
    },
    toDjDetail(item, query) {
      this.$refs.yiguiDjPopup.toDjDetail(item, query);
    },
    toScrollDjs() {
      this.$refs.pullDownUpScroll.scrollToElement(
        document.querySelector(".projectDjs")
      );
    },
    toViewFiles(url) {
      const path = `${this.ossPath}${url}`;
      this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(path)
      )}`;
      this.$store.dispatch("filesUpload/setIsToGoBack", false);
      this.toShowFileView = true;
    },
    closeViewFiles() {
      this.toShowFileView = false;
      this.$store.dispatch("filesUpload/setIsToGoBack", true);
    },
    onRefresh() {
      this.initData();
    },
    onInfinite() {
      this.djsListParams.pageBean.page += 1;
      this.loadStatus = "loading";
      this.onLoad();
    },
    async onLoad() {
      return new Promise(resolve => {
        if (this.djsListParams.pageBean.page === 1) {
          this.loadStatus = "none";
          this.refreshStatus = "none";
          this.$refs.pullDownUpScroll.scrollToTop();
          this.djslist = [];
        }
        req
          .post(
            this.portal + "/assp/djsBusinessRelation/v1/getDjsList",
            this.djsListParams
          )
          .then(response => {
            if (response.status) {
              var djsList = this.formatDjsList(response.data.rows);
              if (this.djsListParams.pageBean.page === 1) {
                this.djslist = djsList;
              } else {
                this.djslist = this.djslist.concat(djsList);
              }
              this.$nextTick(() => {
                this.refreshStatus = "success";
                if (response.data.total == this.djslist.length) {
                  this.loadStatus = "finished";
                } else {
                  this.loadStatus = "success";
                }
              });
            }
            resolve(true);
          });
      });
    },
    formatDjsList(list) {
      var newList = [];
      var classifyCode = this.caseDetail.classifyCode;
      this.classifyCode = classifyCode;
      list.forEach(item => {
        if (item.djsServiceInfoList && item.djsServiceInfoList.length) {
          let djsServiceInfoList = [];
          item.djsServiceInfoList.forEach(obj => {
            if (obj.businessLineId == classifyCode) {
              djsServiceInfoList.push(obj);
            }
          });
          if (djsServiceInfoList.length) {
            item.djsServiceInfoList = djsServiceInfoList;
            newList.push(item);
          }
        }
      });
      return newList;
    },
    async getProjectDetail() {
      return new Promise(resolve => {
        req
          .get(this.portal + "/assp/casePromotion/v1/getJson", {
            id: this.$route.query.detailId
          })
          .then(response => {
            const res = response.data;
            if (res.status) {
              res.data.attachments = JSON.parse(res.data.attachments);
              if (res.data.attachments && res.data.attachments.length) {
                res.data.attachments.forEach(item => {
                  item.type = item.suffix.toLowerCase();
                  item.name = item.name.replace(`.${item.suffix}`, "");
                });
              }
              this.caseDetail = res.data;
              this.$nextTick(() => {
                if (this.$refs.videoJs && this.$refs.videoJs.length) {
                  this.$refs.videoJs[0].initData();
                }
              });
            }
            resolve(true);
          });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.caseDetail {
  .scrollList {
    height: calc(100vh - 46px);
    overflow-x: hidden;
    overflow-y: scroll;
    background-color: #f5f5f5;
  }
  .content {
    //height: calc(100vh - 46px - 12px);
    //overflow-x: hidden;
    //overflow-y: scroll;
    padding: 12px 12px 0 12px;
    .modelDesc,
    .marketEarning,
    .projectCase,
    .projectDjs {
      background-color: #fff;
      margin-bottom: 8px;
      border-radius: 6px;
      padding: 12px;
      .modelDescLabel,
      .marketEarningLabel,
      .projectCaseLabel,
      .projectDjsLabel {
        font-weight: bold;
        color: #333;
        padding-bottom: 8px;
        font-size: 16px;
      }
      .projectCaseContent {
        .caseItem {
          img,
          video {
            width: 100%;
            object-fit: contain;
          }
          img {
            height: calc(100vw / 2 - 24px);
          }
          .noImg {
            max-height: 100px;
          }
          .caseName {
            color: #333;
            padding: 12px 0;
            text-align: center;
          }
        }
      }
    }
  }
  .djsFixed {
    position: absolute;
    top: 70vh;
    right: 0;
    z-index: 100;
    background-color: #ff7f26;
    height: 24px;
    opacity: 0.8;
    .title {
      padding: 3px 5px;
      color: #fff;
    }
  }
  .djsFixed:after {
    content: "";
    position: absolute;
    border: 12px solid transparent;
    border-right-color: #ff7f26;
    top: 0;
    left: -24px;
  }
}
</style>
<style lang="scss">
.modelDescContent,
.marketEarningContent {
  img,
  video {
    max-width: 100%;
  }
}
</style>
