<template>
  <div class="contentBox" v-loading="loading">
    <div class="evaluatePersonal">
      <div>
        评价对象：<span v-if="evaluateData.appraiserType === 'CUSTOMER'"
          >【客户】{{ evaluateData.appraiserName }}</span
        >
        <span v-else>【系统】系统评价</span>
        <span class="evaluateDate"
          >评价时间：{{ formatDate(evaluateData.evaluateDate) }}</span
        >
      </div>
      <el-button v-if="!evaluateId" type="primary" @click="back"
        >返回</el-button
      >
    </div>
    <div class="evaluateSection">
      <div
        class="contentSection"
        v-for="(item, index) in evaluateData.serviceEvaluateList"
        :key="index"
      >
        <h3 class="evaluateTitle" v-text="tanslateEvaluateType(item.type)"></h3>
        <div class="scoreSection">
          <span class="scoreName">产品质量：</span>
          <el-rate
            v-model="item.productQuality"
            disabled
            :colors="['var(--primary-color)', 'var(--primary-color)', 'var(--primary-color)']"
            show-text
            :texts="[
              '很不满意',
              '不太满意',
              '一般满意',
              '比较满意',
              '非常满意'
            ]"
          >
          </el-rate>
        </div>
        <div class="scoreSection">
          <span class="scoreName">商场服务：</span>
          <el-rate
            :colors="['var(--primary-color)', 'var(--primary-color)', 'var(--primary-color)']"
            v-model="item.mallService"
            disabled
            show-text
            :texts="[
              '很不满意',
              '不太满意',
              '一般满意',
              '比较满意',
              '非常满意'
            ]"
          >
          </el-rate>
        </div>
        <div class="scoreSection">
          <span class="scoreName">销售：</span>
          <el-tag
            v-for="(tagList, tagIndex) in tagLists"
            :key="tagList.label"
            :type="item.sales === tagIndex + 1 ? '' : 'info'"
            :effect="item.sales === tagIndex + 1 ? 'dark' : 'light'"
            size="mini"
            class="scoreTag"
          >
            {{ tagList.label }}
          </el-tag>
        </div>
        <div class="scoreSection">
          <span class="scoreName">设计：</span>
          <el-tag
            v-for="(tagList, tagIndex) in tagLists"
            :key="tagList.label"
            :type="item.design === tagIndex + 1 ? '' : 'info'"
            :effect="item.design === tagIndex + 1 ? 'dark' : 'light'"
            size="mini"
            class="scoreTag"
          >
            {{ tagList.label }}
          </el-tag>
        </div>
        <div class="scoreSection">
          <span class="scoreName">送货：</span>
          <el-tag
            v-for="(tagList, tagIndex) in tagLists"
            :key="tagList.label"
            :type="item.deliver === tagIndex + 1 ? '' : 'info'"
            :effect="item.deliver === tagIndex + 1 ? 'dark' : 'light'"
            size="mini"
            class="scoreTag"
          >
            {{ tagList.label }}
          </el-tag>
        </div>
        <div class="scoreSection">
          <span class="scoreName">安装：</span>
          <el-tag
            v-for="(tagList, tagIndex) in tagLists"
            :key="tagList.label"
            :type="item.install === tagIndex + 1 ? '' : 'info'"
            :effect="item.install === tagIndex + 1 ? 'dark' : 'light'"
            size="mini"
            class="scoreTag"
          >
            {{ tagList.label }}
          </el-tag>
        </div>
        <div
          class="question"
          v-for="(list, index) in item.questionnaireList"
          :key="index"
        >
          <div class="title">{{ index + 1 }}、{{ list.title }}</div>
          <div v-if="list.type === 'CHECKBOX'">
            <div
              v-for="(selectedOption, index) in list.selected"
              :key="index"
              class="selectSection"
            >
              <el-checkbox
                :label="selectedOption"
                disabled
                :value="true"
              ></el-checkbox>
            </div>
            <el-input
              v-if="list.textValue !== ''"
              type="textarea"
              disabled
              v-model="list.textValue"
            ></el-input>
          </div>
          <div v-else>
            <el-input
              v-if="list.textValue !== ''"
              type="textarea"
              disabled
              v-model="list.textValue"
            ></el-input>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  onMounted,
  computed
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import utils from "@/utils.js";
import { Message } from "element-ui";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";

export default defineComponent({
  components: {},
  props: {
    evaluateId: String,
    default: ""
  },

  setup(props, { emit }) {
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const router = useRouter();
    const route = useRoute();
    const id = computed(() => {
      return route.query.id;
    });
    const loading = ref(false);
    const formatDate = value => {
      return utils.formatDate(value);
    };
    let evaluateData = ref({});
    let tagLists = ref([
      { label: "很不满意" },
      { label: "不太满意" },
      { label: "一般满意" },
      { label: "比较满意" },
      { label: "非常满意" }
    ]);
    // 获取评价
    const getEvaluateOrder = () => {
      loading.value = true;
      consumerSalesService
        .installevaluate({ installOrderId: props.evaluateId || id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            evaluateData.value = res.data.data;
            if (evaluateData.value.serviceEvaluateList === null) {
              Message.warning("暂无评价信息");
            }
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const tanslateEvaluateType = value => {
      let text = "";
      switch (value) {
        case "CHUGUI":
          text = "橱";
          break;
        case "YIGUI":
          text = "衣";

          break;
        case "MUMEN":
          text = "木";

          break;
        case "WEIYU":
          text = "卫";
          break;
        default:
          break;
      }
      return text;
    };
    const back = () => {
      router.push({
        name: "installRecord",
        query: { type: "back" }
      });
    };
    onMounted(() => {
      getEvaluateOrder();
    });
    return {
      route,
      getEvaluateOrder,
      evaluateData,
      loading,
      formatDate,
      tanslateEvaluateType,
      tagLists,
      back
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .el-rate {
    display: inline-block;
  }
  .el-rate__text {
    font-size: 13px;
    color: var(--primary-color) !important;
    margin-left: 15px;
  }
  .el-rate__icon {
    // color: var(--primary-color) !important;
  }
  .el-checkbox__input.is-disabled + span.el-checkbox__label {
    font-size: 13px;
    color: rgb(48, 49, 51, 0.8);
  }
}
.scoreSection {
  margin-bottom: 10px;
  font-size: 14px;
}
.evaluateTitle {
  position: relative;
  padding-left: 8px;
  &::before {
    position: absolute;
    content: "";
    top: 2px;
    left: 0;
    height: 17px;
    width: 4px;
    display: inline-block;
    background-color: var(--primary-color)ff;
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
  padding: 0 20px 20px;
  .times {
    margin-left: 20px;
    color: #333;
  }
  flex: 1;
  border: 1px solid rgba(217, 216, 216, 0.615);
  border-right: none;
}
.scoreTag {
  margin-left: 3px;
}
.question {
  margin-top: 15px;
  .title {
    font-size: 14px;
    margin-bottom: 7px;
  }
}
.selected {
  color: red;
}
.selectSection {
  position: relative;
  margin: 7px 0;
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
  width: 100%;
  border-bottom: none !important;
  background-color: #fff;
  height: auto !important ;
}
.evaluateSection {
  display: flex;
  justify-content: space-between;
  :last-child.contentSection {
    border-right: 1px solid rgba(217, 216, 216, 0.615);
  }
}
.evaluatePersonal {
  margin: 15px 0;
  display: flex;
  justify-content: space-between;
}
.notShow {
  font-size: 20px;
  color: #333;
}
.evaluateDate {
  display: inline-block;
  margin-left: 100px;
}
</style>
