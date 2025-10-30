<script>
import { Cell, Collapse, CollapseItem, Sticky, Image as VanImage } from "vant";
import Album from "../components/Album.vue";
import req from "@/request.js";
import { mapState } from "vuex";
import filters from "@/views/constructionPunch/filters";

export default {
  name: "punchDetail",
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [Sticky.name]: Sticky,
    // eslint-disable-next-line vue/no-unused-components
    [Collapse.name]: Collapse,
    // eslint-disable-next-line vue/no-unused-components
    [CollapseItem.name]: CollapseItem,
    // eslint-disable-next-line vue/no-unused-components
    [Cell.name]: Cell,
    // eslint-disable-next-line vue/no-unused-components
    [VanImage.name]: VanImage,
    Album
  },
  filters: {
    ...filters
  },
  data() {
    return {
      active: ["1"],
      detail: null
    };
  },
  computed: {
    ...mapState({
      brandCategorys: state => {
        return Object.values(state.ucenterDic.brandCategorys).filter(
          _ => _.category
        );
      }
    })
  },
  mounted() {
    this.getInstallOrderDetail();
  },
  methods: {
    async getInstallOrderDetail() {
      this.detail = await req
        .get(
          window.context.ConsumerService +
            `/installOrder/detail/${this.$route.query.id}`
        )
        .then(res => res.data.data)
        .catch(_ => _);
      if (this.detail) {
        this.detail.installPictures = this.detail.installPictures.map(_ => {
          _.url = window.context.oss + _.ossKey;
          return _;
        });
        this.detail.checkTables = this.detail.checkTables.map(_ => {
          _.url = window.context.oss + _.ossKey;
          return _;
        });
        if (this.detail.categorys) {
          const categories = this.detail.categorys.split(",");
          this.detail.categorys = categories
            .map(category =>
              this.brandCategorys.find(_ => _.category === category)
            )
            .filter(_ => !!_)
            .map(({ name }) => {
              if (name.indexOf("-") !== -1) {
                return name.substring(name.indexOf("-") + 1);
              }
              return name;
            })
            .join(",");
        }
        this.$forceUpdate();
      }
    },
    onpreView(ref) {
      this.$refs[ref].onPreview(0);
    }
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">安装单</span>
      </HeaderBar>
    </van-sticky>
    <template v-if="detail">
      <van-collapse v-model="active">
        <van-collapse-item title="安装信息" name="1">
          <van-cell title="安装人员" :value="detail.installer" />
          <van-cell title="随从服务人员" :value="detail.otherInstallers" />
          <van-cell
            title="品类"
            :value="detail.categoryNames || detail.categorys"
          />
          <van-cell title="其他品类" :value="detail.otherCategoryNames" />
          <van-cell
            v-if="detail.hasOwnProperty('productionOrderContractNo')"
            title="扫码/手选工厂合同自编号"
            :value="detail.productionOrderContractNo"
          ></van-cell>
          <van-cell
            v-if="detail.hasOwnProperty('leaveOrder')"
            title="是否遗留单"
            :value="detail.leaveOrder ? '是' : '否'"
          ></van-cell>
        </van-collapse-item>
        <van-collapse-item title="安装产品明细（可多个产品）" name="3">
          <div
            style="display: block"
            v-if="detail.standardDetails && detail.standardDetails.length"
          >
            <van-cell-group
              v-for="(item, index) in detail.standardDetails"
              :key="index"
              style="border-bottom: dashed 1px #ccc"
            >
              <van-cell title="产品名称" :value="item.productName || '暂无'" />
              <van-cell title="产品型号" :value="item.productModel || '暂无'" />
              <van-cell
                class="last-cell"
                title="条形码"
                :value="item.serialNumber || '暂无'"
              />
            </van-cell-group>
          </div>
        </van-collapse-item>
        <van-collapse-item title="安装佐证资料" name="4">
          <van-cell title="安装后照片/视频" class="album-cell">
            <div style="display: flex;align-items: center">
              <Album
                style="flex: 0.95"
                :show-sum="6"
                ref="album1"
                :list="detail.installPictures"
              ></Album>
              <i
                class="el-icon-more"
                style="padding-left: 10px;flex: 0.05;"
                @click="onpreView('album1')"
              ></i>
            </div>
          </van-cell>
          <van-cell title="客户签字验收表" class="album-cell">
            <div
              style="display: flex;align-items: center"
              v-if="detail.checkTables && detail.checkTables.length"
            >
              <Album
                style="flex: 0.95"
                :show-sum="6"
                ref="album2"
                :list="detail.checkTables"
              ></Album>
              <i
                class="el-icon-more"
                style="padding-left: 10px;flex: 0.05;"
                @click="onpreView('album2')"
              ></i>
            </div>
          </van-cell>
          <van-cell title="补充备注" class="remark-cell" :value="detail.remark">
          </van-cell>
        </van-collapse-item>
        <van-collapse-item title="暂存记录" name="2">
          <template v-if="detail && detail.installOrderTempSaveRecordList">
            <van-cell
              v-for="(item, index) in detail.installOrderTempSaveRecordList"
              :key="index"
              :title="item.reason"
            >
              <template #label>
                <div style="text-align: right;">
                  {{ item.createDt | dateformat }}
                </div>
              </template>
            </van-cell>
          </template>
        </van-collapse-item>
      </van-collapse>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.page {
  background-color: #f3f3f3;
  min-height: 100vh;

  .van-cell {
    padding: 10px 0;
    .van-cell__value {
      color: #666666;
    }
  }
  ::v-deep .van-collapse-item__title {
    background-color: rgba(253, 138, 44, 0.05);
    .van-cell__title:before {
      content: " ";
      height: 15px;
      width: 3px;
      background-color: #fd8a2c;
      display: block;
      position: absolute;
      left: 10px;
      top: 14px;
    }
  }
  .album-cell {
    .van-cell__title {
      width: 20%;
      flex: 0.3;
    }
    .van-image__img,
    .van-image__error,
    .van-image__loading {
      object-fit: cover;
    }
  }
}
::v-deep .last-cell {
  .van-hairline--top-bottom:after,
  .van-hairline-unset--top-bottom:after {
    border-width: 0 !important;
  }
}
</style>
