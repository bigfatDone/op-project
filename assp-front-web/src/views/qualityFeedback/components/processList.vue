<template>
  <el-dialog
    width="30%"
    title="生产进度"
    :visible.sync="isShow"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => onClose(false)"
    v-loading="loading"
  >
    <div class="page" v-if="orderSelfId">
      <div class="page_content">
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
            <span>展开查看更多进度<i class="el-icon-arrow-down"/></span>
          </div>
          <div class="page_content_card_more_text" v-else>
            没有更多了
          </div>
        </div>
      </div>
    </div>
    <div class="page" v-else>
      <div class="page_no_content">
        暂无进度
      </div>
    </div>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, watch, computed } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message, MessageBox } from "element-ui";
import useUserInfo from "@/hooks/useUserInfo";
import moment from "moment"; //日期格式化插件

export default defineComponent({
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
    const loading = ref(false);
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
        return;
      }
      const params = {
        pageNo: 1,
        pageSize: 200,
        productionOrderId: props.orderSelfId,
        sidx: "operate_dt",
        sord: "desc"
      };
      loading.value = true;
      consumerSalesService.getProgress(params).then(res => {
        if (res.data.records) {
          data.value = res.data.records.map(item => {
            return {
              ...item,
              OperateTime: moment(item.operateDt).format("YYYY-MM-DD HH:mm:ss")
            };
          });
        }
        loading.value = false;
      });
    }
    return {
      showData,
      isShowMore,
      onClose,
      loading
    };
  }
});
</script>

<style lang="scss" scoped>
.page {
  &_no_content {
    text-align: center;
    color: #666;
    margin-top: 15px;
  }
  &_content {
    padding-top: 65px;
    background: #fff;
    padding: 0px;
    box-sizing: border-box;
    &_title {
      font-weight: bold;
      text-align: center;
      line-height: 40px;
      background-color: #f08519;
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
