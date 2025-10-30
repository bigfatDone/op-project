<script>
import {
  Cell,
  CellGroup,
  ImagePreview,
  Sticky,
  Tab,
  Tabs,
  Tag,
  Toast
} from "vant";
import req from "@/request.js";
import ViewFiles from "@/components/common/viewFiles.vue";
import { Base64 } from "js-base64";
import { Clipboard } from "../../../helper/clipboard";

export default {
  name: "orderDetail",
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [Sticky.name]: Sticky,
    // eslint-disable-next-line vue/no-unused-components
    [Tab.name]: Tab,
    // eslint-disable-next-line vue/no-unused-components
    [Tabs.name]: Tabs,
    // eslint-disable-next-line vue/no-unused-components
    [Cell.name]: Cell,
    // eslint-disable-next-line vue/no-unused-components
    [Tag.name]: Tag,
    // eslint-disable-next-line vue/no-unused-components
    [CellGroup.name]: CellGroup,
    ViewFiles
  },
  data() {
    return {
      active: 0,
      toShowFileView: false,
      list: [],
      filesUrl: null,
      detail: null
    };
  },
  mounted() {
    this.fetchData();
    this.fetchProductionOrderDetail();
  },
  methods: {
    async fetchData() {
      if (!this.$route.query.productionOrderNo) return;
      const _loading = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      const { data, status, message } = await req
        .get(
          window.context.ConsumerService +
            `/productionOrder/attachement/JS00004423052900007`
          // `/productionOrder/attachement/${this.$route.query.productionOrderNo}`
        )
        .then(res => res.data)
        .finally(() => _loading.clear());
      if (!status) {
        return Toast.fail(message || "数据异常！");
      }
      this.list = data;
    },
    async fetchProductionOrderDetail() {
      if (!this.$route.query.id) return;
      const _loading = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      const { data, status, message } = await req
        .get(
          window.context.ConsumerService +
            `/productionOrder/${this.$route.query.id}`
        )
        .then(res => res.data)
        .finally(() => _loading.clear());
      if (!status) {
        return Toast.fail(message || "数据异常！");
      }
      this.detail = data;
    },
    preview(item) {
      switch (item.suffix.toUpperCase()) {
        case ".PDF":
        case ".DOCX":
        case ".DOC":
        case ".XLS":
          this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
            Base64.encode(`${window.context.oss}${item.path}`)
          )}`;
          this.$store.dispatch("filesUpload/setIsToGoBack", false);
          this.toShowFileView = true;
          return;
        case ".PNG":
        case ".GIF":
        case ".JPEG":
        case ".JPG":
          return ImagePreview([`${window.context.oss}${item.path}`], 0);
      }
    },
    closeViewFiles() {
      this.toShowFileView = false;
      this.$store.dispatch("filesUpload/setIsToGoBack", true);
    },
    copy(text) {
      const _text = Clipboard.copy(
        text || this.$route.query.productionOrderContractNo
      );
      if (_text) Toast.success("复制成功!");
    }
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">查看客户订单</span>
      </HeaderBar>
    </van-sticky>
    <van-tabs v-model="active" color="#fd8a2c">
      <van-tab title="附件">
        <div class="card-group">
          <div class="card-group-title">
            <span> {{ $route.query.productionOrderContractNo }} </span>
            <span @click="copy">复制</span>
          </div>
          <div
            class="card-item"
            v-for="(item, index) in list"
            :key="index"
            @click="preview(item)"
          >
            <i class="el-icon-document" style="font-size: 36px"></i>
            <div class="card-item__content">
              <div>{{ item.name }}</div>
              <div class="desc">
                [{{ item.lastUpdateDt }}] {{ (item.size / 1024).toFixed(3) }} KB
              </div>
            </div>
            <div class="button-action">
              <i class="el-icon-view"></i>
            </div>
          </div>
        </div>
      </van-tab>
      <van-tab title="订单信息">
        <div
          class="card-group"
          style="padding: 0; background-color: transparent;"
          v-if="detail"
        >
          <div
            class="card-group-title"
            style="margin-bottom: 5px;padding: 0 10px;"
          >
            <span> {{ $route.query.productionOrderContractNo }} </span>
            <span @click="copy">复制</span>
          </div>
          <van-cell-group>
            <van-cell title="客户姓名">
              <div @click="copy(detail.customerName)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.customerName }}</span>
              </div>
            </van-cell>
            <van-cell title="客户电话">
              <div @click="copy(detail.customerTel)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.customerTel }}</span>
              </div>
            </van-cell>
            <van-cell
              title="客户地址行政区划"
              :value="detail.customerRegionName"
            />
            <van-cell title="客户具体地址">
              <div @click="copy(detail.customerAddress)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.customerAddress }}</span>
              </div>
            </van-cell>
            <van-cell title="空间产品">
              <div @click="copy(detail.spaceProduct)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.spaceProduct }}</span>
              </div>
            </van-cell>
            <van-cell
              class="expect"
              title="客户期望安装日期"
              :value="detail.expectDeliveryDt"
            />
            <van-cell title="创建人" :value="detail.creator" />
            <van-cell title="创建时间" :value="detail.createDt" />
            <van-cell title="设计师">
              <div @click="copy(detail.designer)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.designer }}</span>
              </div>
            </van-cell>
            <van-cell title="设计师电话">
              <div @click="copy(detail.designerTel)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.designerTel }}</span>
              </div>
            </van-cell>
            <van-cell title="门店编码" :value="detail.shopNo" />
            <van-cell title="门店名称" :value="detail.shopName" />
            <van-cell title="收货人手机">
              <div @click="copy(detail.receiverTel)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.receiverTel }}</span>
              </div>
            </van-cell>
            <van-cell title="收货地址">
              <div @click="copy(detail.receiveAddress)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.receiveAddress }}</span>
              </div>
            </van-cell>
          </van-cell-group>
          <van-cell-group>
            <van-cell title="合同号">
              <div @click="copy(detail.mainContractNo)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.mainContractNo }}</span>
              </div>
            </van-cell>
            <van-cell title="订单编号">
              <div @click="copy(detail.no)">
                <van-tag plain>复制</van-tag>
                <span>{{ detail.no }}</span>
              </div>
            </van-cell>
            <van-cell title="是否遗留单" :value="detail.old ? '是' : '否'" />
            <van-cell
              title="是否补单"
              :value="detail.repeatOrder ? '是' : '否'"
            />
            <van-cell title="当前进度" :value="detail.progressName" />
            <van-cell title="订单状态" :value="detail.statusName" />
            <van-cell
              title="是否传单"
              :value="detail.syncStatus ? '是' : '否'"
            />
          </van-cell-group>
        </div>
      </van-tab>
    </van-tabs>
    <view-files
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="closeViewFiles"
    />
  </div>
</template>

<style lang="scss" scoped>
.page {
  background-color: #f3f3f3;
  min-height: 100vh;
  .card-group {
    background-color: #ffffff;
    margin: 10px;
    border-radius: 6px;
    padding: 10px;
    box-sizing: border-box;
    .card-group-title {
      font-size: 14px;
      color: #333333;
      display: flex;
      justify-content: space-between;
      span:last-child {
        color: #aa7700;
        font-weight: bold;
      }
    }
    .card-item {
      border: solid 1px #ededed;
      border-radius: 6px;
      display: flex;
      padding: 15px 5px;
      margin-top: 10px;
      position: relative;
      &__content {
        line-height: 20px;
        padding-left: 5px;
        font-size: 14px;
        overflow: hidden;
        text-emphasis: #ededed;
        .desc {
          margin-top: 5px;
          font-size: 12px;
        }
      }
      .button-action {
        position: absolute;
        display: flex;
        right: 10px;
        bottom: 5px;
        justify-content: space-between;
        align-items: center;
        width: 25px;
        i {
          font-size: 20px;
        }
      }
    }
    .van-cell {
      padding: 10px 0;
      &__title {
        flex: 0.25;
      }
      &__value {
        color: #666666;
        flex: 0.75;
      }
    }
    .expect {
      .van-cell {
        padding: 10px 0;
        &__title {
          flex: 0.4;
        }
        &__value {
          color: #666666;
          flex: 0.6;
        }
      }
    }
  }
  .van-cell-group {
    margin-bottom: 10px;
    padding: 10px;
    border-radius: 6px;
  }
  .van-tag {
    margin-right: 5px;
  }
}
</style>
