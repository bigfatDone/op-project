<template>
  <div>
    <div class="djsItem" @click="toDjsDetail(item)">
      <div class="itemImg">
        <img
          :src="`${ossPath}${item.photo}`"
          alt=""
          @error="imgError('/img/u833.png')"
        />
      </div>
      <div class="djsContent">
        <div class="djsName">{{ item.fullName }}</div>
        <div class="djsServiceNumber">
          服务单数：<span>{{ item.serviceNumber || "-" }}单</span>
        </div>
        <div class="djsScore">
          <div class="score">{{ item.satisfaction || "-" }}分</div>
          <div class="rate">
            <el-rate
              v-if="item.satisfaction"
              :disabled="true"
              :colors="['#F59A23', '#F59A23', '#F59A23']"
              disabled-void-color="#ccc"
              v-model="item.satisfaction"
            ></el-rate>
          </div>
        </div>
        <div class="djsPaijia">
          <div class="label">点将牌价：</div>
          <div class="quotationPrice">
            <span>{{ item.quotationPrice }}</span>
            <span v-if="item.chargeType == '1'">元/项目</span>
            <span v-else-if="item.chargeType == '2'">元/天</span>
            <span v-else>元/㎡</span>
          </div>
        </div>
      </div>
      <div class="djsDjBtn">
        <div @click.stop="() => {}">
          <van-button :disabled="isYiGuiDepartment" @click.stop="toDj(item)"
            >我要点将</van-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import { imgError } from "@/mixins/imgError.js";
import CurrentUser from "@/currentUser.js";
import Vue from "vue";
import { mapState } from "vuex";
import { Rate, Popup, Toast } from "vant";
Vue.use(Rate);
Vue.use(Popup);
Vue.use(Toast);
export default {
  mixins: [imgError],
  name: "djsItem",
  props: {
    item: {
      type: Object,
      default() {
        return {};
      }
    },
    projectId: {
      type: String,
      default: ""
    },
    multiDetail: Function
  },
  computed: {
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  },
  data() {
    return {
      ossPath: window.context.oss,
      portal: req.getContext().portal,
      isYiGuiDepartment: false
    };
  },
  mounted() {
    this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
  },
  methods: {
    toDj(item) {
      this.$emit("toDj", item);
    },
    getflowObj(item) {
      return new Promise((resolve, reject) => {
        this.$loading({ fullscreen: true });
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: item.businessLineId,
            djType: item.djType
          })
          .then(res => {
            this.$loading().close();
            if (
              res.data.status &&
              res.data.data &&
              res.data.data[0] &&
              res.data.data[0].flowDefId
            ) {
              resolve(res.data.data[0].flowDefId);
            } else {
              this.$toast(
                "您当前商场所属品牌品类无法发起该点将,请联系商场管理员!"
              );
              reject(false);
            }
          });
      });
    },
    async toDjsDetail(item) {
      const flowObj = this.isYiGuiDepartment ? {} : await this.getflowObj(item);
      let query = {
        whetherCrossRegional: flowObj.whetherCrossRegional, // 是否跨区
        whetherOverlap: flowObj.whetherOverlap, // 是否重叠点将
        isCreateNew: item.businessLineId === "OP-CXFZ0" ? true : false
      };
      if (this.projectId) {
        query.projectId = this.projectId;
      }
      if (this.multiDetail) {
        this.multiDetail(item, query);
        return;
      }
      this.$router.push({
        path: "/pointGeneralGet/" + item.id + "/show",
        query: query
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.djsItem {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
  background-color: #fff;
  .itemImg {
    margin-right: 12px;
    width: 22.7vw;
    img {
      width: 22.7vw;
      height: 22.7vw;
      object-fit: cover;
    }
  }
  .djsContent {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: #999;
    overflow: hidden;
    white-space: nowrap;
    .djsName {
      font-size: 16px;
      font-weight: bold;
      color: #333;
      line-height: 26px;
    }
    .djsServiceNumber {
      font-size: 12px;
      line-height: 17px;
    }
    .djsScore {
      display: flex;
      align-items: center;
      .score {
        margin-right: 6px;
      }
      .rate {
        .van-rate {
          flex-wrap: nowrap;
        }
      }
    }
    .djsPaijia {
      .label {
        display: inline-block;
      }
      .quotationPrice {
        display: inline-block;
        color: #ff7f26;
        font-size: 16px;
      }
    }
  }
  .djsDjBtn {
    display: flex;
    flex-direction: column-reverse;
    padding-bottom: 6px;
    .van-button {
      background-color: #ff7f26;
      color: #fff;
      height: 34px;
      border-radius: 4px;
      padding: 0 10px;
    }
  }
}
.djsItem:last-child {
  border: unset;
}
.djPopup {
  height: 100%;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  color: #333;
  .djPopupList {
    flex: 1;
    overflow-x: hidden;
    overflow-y: scroll;
    .popupItem {
      background-color: #fff;
      padding: 10px 16px;
      margin-bottom: 10px;
      .title {
        color: #333;
        font-weight: bold;
      }
      .msg {
        color: #666;
        font-size: 12px;
        padding-top: 3px;
      }
      .projectList {
        .projectItem {
          display: inline-block;
          width: calc(50% - 6px);
          text-align: center;
          background-color: #f5f5f5;
          line-height: 36px;
          border-radius: 90px;
        }
        .projectItemActive {
          background-color: #ff7f26;
          color: #fff;
        }
        .projectItem:nth-child(odd) {
          margin: 12px 6px 0 0;
        }
        .projectItem:nth-child(even) {
          margin: 12px 0 0 6px;
        }
      }
    }
  }
  .popupBtn {
    height: 70px;
    background-color: #fff;
    box-sizing: border-box;
    padding: 12px;
    display: flex;
    .closeBtn,
    .toDjBtn {
      flex: 1;
      height: 100%;
      border-radius: 4px;
    }
    .closeBtn {
      margin-right: 6px;
      color: #333;
    }
    .toDjBtn {
      margin-left: 6px;
      background-color: #ff7f26;
      color: #fff;
    }
  }
}
@media (max-width: 375px) {
  .djsItem {
    .djsDjBtn .van-button {
      font-size: 12px;
    }
    .djsPaijia {
      font-size: 12px !important;
      .quotationPrice {
        font-size: 13px !important;
      }
    }
  }
}
</style>
<style lang="scss">
.djsItem {
  .el-rate__icon {
    margin: unset;
  }
}
</style>
