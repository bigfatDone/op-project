<template>
  <div class="page">
    <van-popup
      @close="onClose"
      position="bottom"
      closeable
      style="height: 60vh;"
      v-model="isShow"
    >
      <div class="page_content">
        <div class="page_content_title">
          <span>生产进度</span>
        </div>
        <div class="page_content_container">
          <div
            class="page_content_card"
            v-for="item in showData"
            :key="item.id"
          >
            <div class="page_content_card_top">
              <div class="page_content_card_top_left">
                <span>{{ item.name }}</span>
              </div>
              <div class="page_content_card_top_right">
                <span>{{ item.OperateTime }}</span>
              </div>
            </div>
            <div class="page_content_card_bottom">
              <span>{{ item.content }}</span>
            </div>
          </div>
          <div
            class="page_content_card_more"
            v-if="!isShowMore"
            @click="isShowMore = true"
          >
            <span>展开查看更多进度<van-icon name="arrow-down"/></span>
          </div>
          <div class="page_content_card_more_text" v-else>
            没有更多了
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import { defineComponent, onMounted, ref, watch, computed } from "vue-demi";
import elementDate from "element-ui/lib/utils/date";
import qualityFeedback from "@/api/qualityFeedback";
import { Icon, Toast } from "vant";
Vue.use(Icon);
export default defineComponent({
  name: "popupOrder",
  props: {
    isShow: {
      type: Boolean,
      default: false
    },
    orderSelfId: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const data = ref([]);
    const isShowMore = ref(false);
    function onClose() {
      isShowMore.value = false;
      emit("update:isShow", false);
    }
    watch(
      () => {
        return props.isShow;
      },
      val => {
        if (val) {
          getProgress();
        } else {
          onClose();
        }
      },
      { immediate: true }
    );
    const showData = computed(() => {
      return data.value.filter((item, index) => {
        return isShowMore.value ? true : index < 4;
      });
    });
    function getProgress() {
      if (!props.orderSelfId) {
        data.value = [];
        return;
      }
      const params = {
        pageNo: 1,
        pageSize: 200,
        productionOrderId: props.orderSelfId,
        sidx: "operate_dt",
        sord: "desc"
      };
      const isLoading = Toast.loading({
        duration: 0,
        message: "正在加载..."
      });
      qualityFeedback.getProgress(params).then(res => {
        if (res.data.records) {
          data.value = res.data.records.map(item => {
            return {
              ...item,
              OperateTime: elementDate.format(
                item.operateDt,
                "yyyy-MM-dd HH:mm:ss"
              )
            };
          });
        }
        isLoading.clear();
      });
    }
    return {
      showData,
      isShowMore,
      onClose
    };
  }
});
</script>

<style lang="scss" scoped>
.page {
  height: 60vh;
  width: 100%;
  &_content {
    width: 100vw;
    padding-top: 65px;
    background: #fff;
    padding: 0px;
    box-sizing: border-box;
    &_title {
      font-weight: bold;
      text-align: center;
      line-height: 40px;
      background-color: var(--primary-color);
      font-size: 16px;
      color: white;
    }
    &_container {
      height: calc(65vh - 90px);
      overflow-y: auto;
    }
    &_card {
      padding: 6px;
      margin: 10px 10px 0px;
      box-shadow: 0 0 6px #ccc;
      border-radius: 5px;
      &_top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 10px;
        &_left {
          flex: 1;
          font-size: 14px;
          color: #333;
        }
        &_right {
          flex: 1;
          font-size: 13px;
          color: #666;
        }
      }
      &_bottom {
        padding: 3px 10px;
        font-size: 12px;
        color: #666;
        line-height: 1.6;
      }
      &_more {
        color: #666;
        margin-top: 15px;
        margin-left: 20px;
      }
      &_more_text {
        text-align: center;
        color: #666;
        margin-top: 15px;
      }
    }
  }
}
</style>
<style scoped>
.page >>> .van-popup__close-icon--top-right {
  top: 10px;
}
</style>
