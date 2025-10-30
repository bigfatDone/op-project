<template>
  <div class="projectDetail">
    <HeaderBar
      ><span slot="title">{{ $route.query.title }}项目详情</span></HeaderBar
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
          <div class="modelDesc" v-if="projectDetail.modelDesc">
            <div class="modelDescLabel">{{ categoryIsProject ? "项目" : "课程" }}价值</div>
            <div
              class="modelDescContent"
              v-html="projectDetail.modelDesc"
            ></div>
          </div>
          <div class="marketEarning" v-if="projectDetail.marketEarning">
            <div class="marketEarningLabel">{{ categoryIsProject ? "项目" : "课程" }}介绍</div>
            <div
              class="marketEarningContent"
              v-html="projectDetail.marketEarning"
            ></div>
          </div>
          <div class="marketEarning" v-if="projectDetail.projectCaseDesc">
            <div class="marketEarningLabel">优秀案例</div>
            <div
              class="marketEarningContent"
              v-html="projectDetail.projectCaseDesc"
            ></div>
          </div>
          <div class="projectCase" v-if="projectDetail.demoDesc && projectDetail.demoDesc.length">
            <div class="projectCaseLabel">附件</div>
            <div class="projectCaseContent">
              <div
                v-for="(item, index) in projectDetail.demoDesc"
                :key="index"
                class="caseItem"
              >
                <div v-if="['mp4'].includes(item.type)">
                  <VideoJs ref="videoJs" :videoUrl="`${ossPath}${item.url}`" :height="videoJsHeight" :isTwoMounted="true"></VideoJs>
                  <div class="caseName op-nowrap">{{item.name}}</div>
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
                      :src="`${ossPath}ASSP/fileType/pdf.png`"
                      alt=""
                      @click="toViewFiles(item.url, item.type)"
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
                :projectId="$route.query.detailId"
                @toDj="toDj(item)"
              ></DjsItem>
            </div>
          </div>
        </div>
      </PullDownUpScroll>
    </div>
    <div class="djsFixed" @click="toScrollDjs" v-if="djslist.length">
      <div class="title">推荐老师</div>
    </div>
    <div class="toDjBox" v-if="categoryIsProject">
      <van-button size="large" class="toDjBtn" @click="toDj()">我要点将</van-button>
    </div>
    <ViewFiles
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="closeViewFiles"
    ></ViewFiles>
    <DjServicePopup
      ref="djServicePopup"
      :projectDetail="projectDetail"
    ></DjServicePopup>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import { Base64 } from "js-base64";
import VideoJs from "@/components/common/videoJs.vue";
import ViewFiles from "@/components/common/viewFiles.vue";
import DjsItem from "../components/djsItem";
import DjServicePopup from "../components/djServicePopup";
import PullDownUpScroll from "@/components/betterScrollCom/PullDownUpScroll";
import CurrentUser from "@/currentUser.js";
export default {
  mixins: [imgError],
  name: "projectDetail",
  components: {
    VideoJs,
    ViewFiles,
    DjsItem,
    DjServicePopup,
    PullDownUpScroll
  },
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      projectDetail: {},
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
            property: "service_project_id",
            relation: "AND",
            value: this.$route.query.detailId
          },
          {
            group: "main",
            operation: "EQUAL",
            property: "whetherCrossRegional",
            relation: "AND",
            value: false
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "ID_"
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
      return videoJsHeight
    },
    scrollListStyle() {
      const header = this.$asspMobileUtils.getWin().isWechat ? 0 : 46;
      let djBtn = 0;
      if (this.categoryIsProject) {
        djBtn = 70;
      }
      return `height: calc(100vh - ${header}px - ${djBtn}px);`;
    },
    categoryIsProject() {
      return this.projectDetail.category === "点对点帮扶";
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
      this.$refs.djServicePopup.toDj(item);
    },
    toScrollDjs() {
      this.$refs.pullDownUpScroll.scrollToElement(
        document.querySelector(".projectDjs")
      );
    },
    toViewFiles(url, type) {
      const path = `${this.ossPath}${url}`;
      this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(path)
      )}`;
      if (type === "pdf") {
        this.filesUrl = `${this.ossPath}/studyyigui/pdf/web/viewer.html?file=${path}`
      }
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
        if (this.categoryIsProject) {
          this.$nextTick(() => {
            this.refreshStatus = "success";
            this.loadStatus = "finished";
          })
          resolve(true);
          return;
        }
        if (this.djsListParams.pageBean.page === 1) {
          this.loadStatus = "none";
          this.refreshStatus = "none";
          this.$refs.pullDownUpScroll.scrollToTop();
          this.djslist = [];
        }
        if (!CurrentUser.isAgent()) {
          this.djsListParams.querys[1].value = true
        }
        req
          .post(
            this.portal + "/assp/djsInfo/v1/selectDjsList",
            this.djsListParams
          )
          .then(response => {
            if (response.status) {
              if (this.djsListParams.pageBean.page === 1) {
                this.djslist = response.data.rows;
              } else {
                this.djslist = this.djslist.concat(response.data.rows);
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
    async getProjectDetail() {
      return new Promise(resolve => {
        req
          .get(this.portal + "/assp/serviceProject/v1/getDetail", {
            id: this.$route.query.detailId
          })
          .then(response => {
            const res = response.data;
            if (res.status) {
              res.data.demoDesc = JSON.parse(res.data.demoDesc);
              if (res.data.demoDesc && res.data.demoDesc.length) {
                res.data.demoDesc.forEach(item => {
                  item.type = item.suffix.toLowerCase();
                  item.name = item.name.replace(`.${item.suffix}`, "");
                });
              }
              this.projectDetail = res.data;
              this.$nextTick(() => {
                if (this.$refs.videoJs && this.$refs.videoJs.length) {
                  this.$refs.videoJs[0].initData();
                }
              })
            }
            resolve(true);
          });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.projectDetail {
  .scrollList {
    height: calc(100vh - 46px);
    overflow-x: hidden;
    overflow-y: scroll;
    background-color: #f5f5f5;
  }
  .content {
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
          padding-bottom: 5px;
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
    .projectCase {
      padding-bottom: 0;
    }
  }
  .djsFixed {
    position: fixed;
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
  .toDjBox {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: 50px;
    background-color: #fff;
    padding: 10px;
    .toDjBtn {
      background-color: #FF7F26;
      color: #fff;
    }
  }
}
</style>
<style lang="scss">
.modelDescContent,
.marketEarningContent {
  word-break: break-all;
  white-space: pre-line;
  img,
  video {
    max-width: 100%;
  }
}
</style>
