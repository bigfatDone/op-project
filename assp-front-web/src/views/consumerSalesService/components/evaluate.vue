<template>
  <el-collapse
    v-model="activeNames"
    class="contentBox"
    v-if="isShow"
    v-loading="loading"
  >
    <el-collapse-item title="评价信息" name="1">
      <div class="contentSection">
        <span>服务评价</span>
        <span class="times">{{ formatDate(evaluateData.evaluateTime) }}</span>
        <el-rate
          v-model="evaluateData.score"
          disabled
          show-text
          :texts="['很不满意', '不太满意', '一般满意', '比较满意', '非常满意']"
        >
        </el-rate>
        <div
          class="question"
          v-for="(item, index) in evaluateData.questionnaireEvaluateList"
          :key="index"
        >
          <div v-if="item.topicType !== 'INPUT'">
            {{ index + 1 }}.{{ item.topic }}
          </div>
          <div v-else>
            {{ item.topic }}
          </div>
          <div
            v-for="list in item.questionnaireItemList"
            :key="list.id"
            class="selectSection"
          >
            <i
              class="el-icon-circle-check selectedRight"
              v-if="item.selectedQuestionnaireItemId === list.id"
            ></i>
            <span class="selectText">{{ list.description }}</span>
          </div>
          <div>{{ item.answerContent }}</div>
        </div>
        <div class="evaluatePersonal">
          <div>
            评价对象：<span v-if="evaluateData.evaluateWay === 'CUSTOMER'"
              >【客户】{{ evaluateData.order.customerName }}</span
            >
            <span v-else>【系统】系统评价</span>
          </div>
        </div>
      </div>
    </el-collapse-item>
  </el-collapse>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRoute } from "@/hooks/useVueApi";
import utils from "@/utils.js";
import ucApi from "@/api/uc";

export default defineComponent({
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    },
    pageType: {
      type: Number,
      default: 0
    },

    detailData: {
      type: Object,
      default: null
    }
  },

  setup(props, { emit }) {
    const route = useRoute();
    const activeNames = ["1", "3", "4", "5"];
    const serverType = route.query.serverType;
    let startPageType = route.query.pageType
      ? parseInt(route.query.pageType)
      : props.pageType;
    const loading = ref(false);
    let isShow = ref(false);
    const formatDate = value => {
      return utils.formatDate(value);
    };
    const getUcInfo = () => {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          let roleList = res.data.roleList;
          // 存在售服平台-集团管理员、售服平台-超级管理员：选项值显示全量事业线，默认选中第一个（因为目前只有衣柜所有默认选中衣柜）
          if (
            (roleList.some(
              val =>
                val.code === "SFFZR" ||
                val.code === "SFDJR" ||
                val.code === "商场系统管理员"
            ) &&
              serverType == "agent") ||
            serverType == "group"
          ) {
            isShow.value = true;
            getEvaluateOrder();
          } else {
            isShow.value = false;
            Message.warning("您不具有查看权限");
          }
        }
      });
    };

    let evaluateData = ref({});
    // 获取评价
    const getEvaluateOrder = () => {
      consumerSalesService
        .getEvaluateOrder({ orderId: props.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            evaluateData.value = res.data.data;
            evaluateData.value.score = parseInt(evaluateData.value.score);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    onMounted(() => {
      getUcInfo();
    });
    return {
      route,
      startPageType,
      getEvaluateOrder,
      evaluateData,
      serverType,
      loading,
      formatDate,
      activeNames,
      getUcInfo,
      isShow
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .el-collapse-item__header {
    margin: 0 !important;
    padding: 0 20px;
  }
  .el-collapse-item {
    border: 1px solid rgba(217, 216, 216, 0.615);
    border-bottom: none;
    margin-bottom: 20px;
  }
}

.content-wrapper {
  padding: 0 20px;
  display: flex;
  flex-wrap: wrap;
  .item {
    width: 24%;
    margin-right: 15px;
  }
  .longItem {
    width: calc(48% + 15px);
    margin-right: 15px;
  }
}
.contentSection {
  padding: 0 20px 40px;
  .times {
    margin-left: 20px;
    color: #333;
  }
}

.question {
  margin-top: 20px;
}
.selected {
  color: red;
}
.selectSection {
  position: relative;
}
.selectText {
  position: relative;
  left: 2em;
}
.selectedRight {
  position: absolute;
  color: var(--primary-color);
  font-size: 16px;
  top: 3px;
}
.serviceOrderform {
  margin-bottom: 150px;
}
.appendContent {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.contentBox {
  border-bottom: none !important;
}
.evaluatePersonal {
  margin-top: 20px;
}
.notShow {
  font-size: 20px;
  color: #333;
}
</style>
