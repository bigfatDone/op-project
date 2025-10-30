<template>
  <div class="processsingRecord">
    <el-steps direction="vertical" :active="data.length">
      <el-step v-for="(item, index) in data" :key="index">
        <template slot="description">
          <div class="time">{{ formatDate(item.createDt) }}</div>
          <div class="title">
            <span>{{ item.handler }}</span>
            <span v-if="item.handlerType"> [{{ item.handlerType }}]</span>
            &nbsp;
            <span>{{ item.processTitle || item.title }}</span>
          </div>
          <div class="content">{{ item.processContent || item.content }}</div>
        </template>
      </el-step>
    </el-steps>
  </div>
</template>

<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";

export default defineComponent({
  props: {
    orderId: "",
    showAll: {
      type: Boolean,
      default: false
    },
    list: {
      type: Array,
      default: () => {
        return [];
      }
    }
  },
  setup(props) {
    let data = ref([]);
    console.log(props);
    const getReplyData = () => {
      consumerSalesService
        .orderProcessRecord({ orderId: props.orderId, showAll: props.showAll })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            data.value = res.data.data;
          }
        })
        .finally(() => {});
    };
    const formatDate = value => {
      return utils.formatDate(value);
    };
    if (props.orderId) {
      getReplyData();
    }
    if (props.list) {
      data.value = props.list;
    }
    return { getReplyData, data, formatDate };
  }
});
</script>

<style lang="scss" scoped>
.processsingRecord {
  line-height: 20px;
  max-height: 70vh;
  overflow-y: scroll;
}
::v-deep {
  .el-step__main {
    padding-bottom: 20px;
  }
  .time {
    color: rgba(51, 51, 51, 0.629);
  }
  .content {
    color: rgba(51, 51, 51, 0.839);
    font-size: 13px;
  }
  .title {
    margin: 2px 0;
  }
}
</style>
