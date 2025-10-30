<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">查看活动</span>
      </HeaderBar>
    </van-sticky>
    <van-cell-group v-if="detail">
      <van-cell title="活动名称:" :value="detail.name" />
      <van-cell title="活动类型:" :value="detail.activityTypeName || '暂无'" />
      <van-cell title="所属事业部:" :value="detail.belongMarketClassifyName" />
      <van-cell title="活动开始时间:" :value="detail.startDt | dataFormat" />
      <van-cell title="活动结束时间:" :value="detail.endDt | dataFormat" />
      <van-cell
        title="活动描述:"
        style="display: flex; flex-direction: column;"
      >
        <div class="active-description">
          {{ detail.description }}
        </div>
      </van-cell>
    </van-cell-group>
    <van-cell-group style="margin-top: 12px;">
      <van-cell title="相关文件要求">
        <template #icon>
          <div class="right-icon"></div>
        </template>
        <template #label>
          <div class="file-list" v-if="detail">
            <div
              class="file-item"
              v-for="(item, index) in detail.commonAttachmentList"
              :key="index"
              @click="onView(item)"
            >
              <van-icon name="records" size="32px" color="#02a7f0ff" />
              <div class="file-name">
                {{ item.attachmentName }}
              </div>
            </div>
          </div>
        </template>
      </van-cell>
    </van-cell-group>
    <van-goods-action>
      <van-goods-action-button
        type="primary"
        text="开始发起活动申报"
        color="#ff771c"
        @click="navigateToStart"
      />
    </van-goods-action>
    <ViewFiles
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="toShowFileView = false"
    ></ViewFiles>
  </div>
</template>

<script>
import Vue from "vue";
import req from "@/request";
import ViewFiles from "@/components/common/viewFiles.vue";
import {
  Cell,
  CellGroup,
  Sticky,
  Divider,
  GoodsAction,
  GoodsActionButton
} from "vant";

Vue.use(GoodsAction);
Vue.use(GoodsActionButton);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(Divider);
Vue.use(Sticky);
export default {
  name: "applicationForm",
  components: { ViewFiles },
  data() {
    return {
      detail: null,
      toShowFileView: false,
      filesUrl: null
    };
  },
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      const { status, data } = await req
        .get(`${window.apiageway}/comprehensive/activity/detail`, {
          id: this.$route.query.id
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    },
    onView(item) {
      if (item) {
        this.filesUrl = item;
        this.toShowFileView = true;
        this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
          Base64.encode(window.context.oss + item.ossKey)
        )}`;
      }
    },
    navigateToStart() {
      this.$router.push({
        path: `/applicationStart`,
        query: {
          id: this.detail.id,
          flowKey: this.detail.flowKey,
          extendParams: JSON.stringify({
            activity_id: this.detail.id
          })
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
  .active-description {
    padding: 0 0 20px;
    line-height: 22px;
    color: #666666;
    font-size: 12px;
    text-align: left;
  }
  ::v-deep {
    .van-cell__title {
      flex: 0.4;
    }
    .van-cell__value {
      color: #333333;
    }
  }
  ::v-deep .right-icon {
    height: 16px;
    width: 3px;
    background-color: #ff771c;
    margin-right: 4px;
    margin-top: 4px;
  }
  .file-list {
    display: flex;
    flex-direction: column;
    .file-item {
      display: flex;
      flex-direction: row;
      .file-name {
        color: #02a7f0ff;
        padding-left: 10px;
      }
    }
  }
}
</style>
