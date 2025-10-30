<template>
  <div>
    <el-dialog :visible.sync="visible" title="查看进度" width="100%">
      <el-steps direction="vertical" :active="processData.length">
        <el-step v-for="(item, index) in processData" :key="index">
          <template slot="description">
            <div class="time">{{ formatDate(item.createDt) }}</div>
            <div class="title">
              <span>{{ item.handler }} [{{ item.handlerType }}]</span>&nbsp;
              <span>{{ item.processTitle || item.title }}</span>
            </div>
            <div class="content">{{ item.processContent || item.content }}</div>
          </template>
        </el-step>
      </el-steps>
      <div class="noData" v-if="processData.length === 0">
        <span>暂无数据</span>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";

export default defineComponent({
  setup(props) {
    let orderDetail = ref([]);
    let processData = ref([]);
    const visible = ref(false);
    const openDialog = (data) => {
      visible.value = true;
      processData.value = [];
      orderDetail.value = data;
      if (orderDetail.value.scCode == "SZLB") {
        processData.value = orderDetail.value.scProcessRecord.split(";").map(x => {
          const xList = x.split(" ");
          return {
            createDt: xList[0] + " " + xList[1],
            handler: xList[2],
            handlerType: "服务商",
            processTitle: xList[3],
            processContent: xList[4]
          };
        });
        processData.value.length = processData.value.length - 1;
      } else if (orderDetail.value.scCollCode) {
        getReplyData();
      }
    };
    const getReplyData = () => {
      consumerSalesService
        .getXTOrderDetail({ no: orderDetail.value.scCollCode })
        .then(res => {
          if (res.status) {
            processData.value = res.data.orderProcessingRecordList.map(
              x => {
                if (res.data.orderAssignmentRecord.serviceProviderName == "安得") {
                  let title = x.content,
                    content = "";
                  if (x.content.length > 4 && x.content.indexOf("派工") == 0) {
                    title = "派工";
                    content = x.content;
                  }
                  return {
                    createDt: x.createDt,
                    handler: x.handler,
                    handlerType: "服务商",
                    processTitle: title,
                    processContent: content
                  };
                }
                return {
                  createDt: x.createDt,
                  handler: x.handler,
                  handlerType: "服务商",
                  processTitle: x.title,
                  processContent: x.content
                };
              }
            );
          }
        })
        .finally(() => {});
    };
    const formatDate = value => {
      return utils.formatDate(value);
    };
    return { 
      getReplyData, 
      orderDetail, 
      formatDate, 
      openDialog,
      visible,
      processData
    };
  }
});
</script>

<style lang="scss" scoped>
.processsingRecord {
  line-height: 20px;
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
  .is-vertical {
    margin: unset;
  }
}
</style>