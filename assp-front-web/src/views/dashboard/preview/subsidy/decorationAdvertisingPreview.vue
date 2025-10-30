<script>
import subsidyReport from "@/api/subsidyReport";
import {
  computed,
  getCurrentInstance,
  nextTick,
  onMounted,
  ref,
  unref
} from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { useIndexDB } from "@/views/dashboard/composables/useIndexDB";
import ChartCard from "@/views/dashboard/components/ChartCard.vue";
import useDecorationSample from "@/views/dashboard/composables/useDecorationSample";
import { Message, MessageBox } from "element-ui";
import html2canvas from "html2canvas";
import dayjs from "dayjs";
export default {
  name: "decorationAdvertisingPreview",
  components: { ChartCard },
  props: {
    data: Object,
    type: String,
    pageType: String // 从路由参数传过来的
  },
  setup(props, { emit }) {
    const detail = ref(null);
    const loading = ref(false);
    const route = useRoute();
    const router = useRouter();

    // 页面style
    const singlePage = computed(() => {
      return props.pageType !== "menu" && props.type !== "COMPONENT";
    });

    // 获取当前用户信息
    const userInfo = computed(() => {
      try {
        return JSON.parse(sessionStorage.getItem("currentUser"));
      } catch (error) {
        return null;
      }
    });

    onMounted(async () => {
      if (route.query.id && !props.data) {
        loading.value = true;
        await fetchData();
        loading.value = false;
      } else {
        detail.value = props.data;
      }

      // 渲染图表
      const { initChart } = useDecorationSample();
      if (detail.value && detail.value.chartData) {
        //  && !detail.value.content
        nextTick(() => {
          detail.value.chartData.forEach((item, pIndex) => {
            item.chartDomes.forEach((chart, cIndex) => {
              console.log(
                `decorationSampleSubsidyForm_ ${pIndex}_${cIndex}`,
                chart
              );
              initChart(
                `decorationAdvertisingPreview_${pIndex}_${cIndex}`,
                chart
              );
            });
          });
        });
      }
    });

    async function getChartDataByUserId() {
      const { getChartDataByUserId } = useIndexDB();
      return await getChartDataByUserId(userInfo.value.userId);
    }
    async function fetchData() {
      const { id, sourceFrom, taskId } = route.query;
      const { status, data } = await subsidyReport
        .subsidiesReportSendGetJson({ id, sourceFrom, taskId: taskId || "" })
        .then(res => res.data)
        .finally(() => (loading.value = false));
      // console.log(status, data);
      if (status) {
        if (data && typeof data.chartData === "string") {
          try {
            data.chartData = JSON.parse(data.chartData);
          } catch (error) {
            console.log(error);
          }
        }
        detail.value = data;
      }
    }

    async function send() {
      const option = JSON.parse(JSON.stringify(detail.value));
      option.chartData = JSON.stringify(option.chartData);
      const { deleteDataByUserId } = useIndexDB();
      option.id = null;
      option.expectSendTime = dayjs(option.expectSendTime).format(
        "YYYY-MM-DD HH:mm:ss"
      );
      const { status, data } = await subsidyReport
        .subsidiesReportSendSave(option)
        .then(res => res.data);
      console.log(status, data);
      if (status) {
        Message.success(data || "操作成功！");
        await deleteDataByUserId(userInfo.value.userId);
        emit("back");
      }
    }

    function back() {
      if (props.type === "COMPONENT") {
        emit("back");
      } else {
        router.back();
      }
    }

    async function onConfirm() {
      const confirm = await MessageBox({
        title: "系统提示",
        message: `确认在 <strong>${dayjs(detail.value.expectSendTime).format(
          "YYYY-MM-DD HH:mm:ss"
        )}</strong> 通过OA发送给 <strong style="font-weight: 400;">${
          detail.value.receiverName
        }</strong> 吗 ？`,
        type: "confirm",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        showCancelButton: true,
        dangerouslyUseHTMLString: true
      }).catch(() => {});
      if (confirm === "confirm") {
        // console.log(confirm);
        const { canvas, imgURL } = await captureComponent();
        // console.log(canvas, imgURL);
        detail.value.content = imgURL;
        await send();
      }
    }

    const capture = ref(null);
    async function captureComponent() {
      console.log(capture.value);
      return new Promise((resolve, reject) => {
        html2canvas(capture.value).then(canvas => {
          // 将 canvas 转换为图片
          const imgURL = canvas.toDataURL("image/png");
          resolve({ canvas, imgURL });
        });
      });
    }

    return {
      capture,
      detail,
      loading,
      back,
      onConfirm,
      singlePage
    };
  }
};
</script>

<template>
  <div class="preview-wrapper">
    <div
      v-if="!detail && !loading"
      style="text-align: center;margin-top: 100px;color: #999;font-size: 14px"
    >
      详情错误，请稍后在访问试试，或者联系管理！
    </div>
    <div style="min-height: 600px;" v-loading="loading" v-else>
      <div style="margin: 1em 0px;" v-html="detail.subject"></div>
      <div
        v-if="detail && detail.chartData"
        ref="capture"
        :style="{ paddingBottom: singlePage ? '60px' : '' }"
      >
        <!--        <template v-if="detail.content">-->
        <!--          <img :src="detail.content" alt="preview" style="width: 100%" />-->
        <!--        </template>-->
        <template>
          <el-card
            shadow="never"
            v-for="(item, pIndex) in detail.chartData"
            :key="pIndex"
          >
            <template #header>
              <div
                class="text-center"
                style="text-align: center;font-size: 16px"
              >
                {{ item.name }}
              </div>
            </template>
            <chart-card
              v-for="(chart, cIndex) in item.chartDomes"
              :chart-dom="chart"
              :element-id="`decorationAdvertisingPreview_${pIndex}_${cIndex}`"
              :key="cIndex"
            />
            <template v-if="pIndex === 0">
              <div class="remark">
                装修样品补贴情况简述：
                <div
                  style="margin: 1em 0px;"
                  v-html="detail.renovationSampleDesc"
                ></div>
              </div>
            </template>
            <template v-else-if="pIndex === 1">
              <div class="remark">
                广告补贴情况简述：
                <div
                  style="margin: 1em 0px;"
                  v-html="detail.advertisingSubsidyDesc"
                ></div>
              </div>
            </template> </el-card
        ></template>
      </div>
      <div class="action-panel" :style="[{ width: singlePage ? '100%' : '' }]">
        <el-button type="primary" @click="back" v-if="!singlePage"
          >返回</el-button
        >
        <el-button
          type="primary"
          v-if="type === 'COMPONENT'"
          @click="onConfirm"
        >
          通过OA发送当前内容</el-button
        >
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@import "index";
.preview-wrapper {
  padding-bottom: 100px;
  h4 {
    text-indent: 2rem;
    font-size: 14px;
  }
  .remark {
    border-radius: 4px;
    border: 1px solid #f5f5f5;
    margin-top: 20px;
    padding: 10px 5px;
    display: block;
    color: #666;
    span {
      color: #333;
      text-indent: 2rem;
      display: block;
      margin-top: 4px;
    }
    pre {
      color: #333;
      white-space: pre-wrap;
      margin-top: 4px;
    }
  }
}
</style>
