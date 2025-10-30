<script>
import { mapState, mapActions } from "vuex";
import dayjs from "dayjs";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import ChartCard from "@/views/dashboard/components/ChartCard.vue";
import DecorationAdvertisingPreview from "@/views/dashboard/preview/subsidy/decorationAdvertisingPreview.vue";
import useDecorationSample from "@/views/dashboard/composables/useDecorationSample";
import { useIndexDB } from "@/views/dashboard/composables/useIndexDB";
import SimpleEditor from "@/views/dashboard/components/SimpleEditor.vue";

export default {
  name: "decorationAdvertisingForm",
  components: {
    ChartCard,
    HtSelectDic,
    DecorationAdvertisingPreview,
    SimpleEditor
  },
  data() {
    return {
      loading: false,
      visiblePreview: false,
      form: {
        title: "",
        receiverName: "",
        receiverNo: "",
        expectSendTime: "",
        subject: "",
        renovationSampleDesc: "",
        advertisingSubsidyDesc: "",
        chartData: [],
        content: ""
      },
      defaultTime: dayjs()
        .add(3, "minute")
        .format("HH:mm:ss"), // 默认获取三分钟后时间
      pickerOptions: {
        disabledDate(date) {
          return (
            date.getTime() <
            dayjs()
              .subtract(1, "day")
              .valueOf()
          );
        }
      }
    };
  },
  computed: {
    ...mapState({
      currentChartDomes: state => state.dashboardStore.currentChartDomes
    })
  },
  async mounted() {
    this.form.title = this.$route.query.title;
    // 获取当前页面的图表数据
    if (this.currentChartDomes) {
      const { updateData } = useIndexDB();
      this.form.chartData = this.currentChartDomes;
      await updateData(this.$currentUser.currentUser().userId, {
        chartData: this.currentChartDomes
      });
    }
    // 获取缓存
    const data = await this.getChartDataByUserId();
    if (data) {
      this.form = JSON.parse(data.data);
      this.setCurrentChartDomes(this.form.chartData);
    }
    // 渲染图表
    const { initChart } = useDecorationSample();
    if (this.currentChartDomes && this.currentChartDomes.length > 0) {
      const renderChart = (chartDomes, pIndex) => {
        chartDomes.forEach((chart, cIndex) => {
          initChart(`decorationSampleSubsidyForm_${pIndex}_${cIndex}`, chart);
          console.log(`decorationSampleSubsidyForm_ ${pIndex}_${cIndex}`);
        });
      };
      this.$nextTick(() =>
        this.currentChartDomes.forEach((item, pIndex) =>
          renderChart(item.chartDomes, pIndex)
        )
      );
    }
  },
  methods: {
    ...mapActions({
      setCurrentChartDomes: "dashboardStore/setCurrentChartDomes"
    }),
    async getChartDataByUserId() {
      const { getChartDataByUserId } = useIndexDB();
      return await getChartDataByUserId(this.$currentUser.currentUser().userId);
    },
    async saveTempData() {
      const { addData, getChartDataByUserId, updateData } = useIndexDB();
      const options = {
        ...this.form,
        userId: this.$currentUser.currentUser().userId,
        chartData: this.currentChartDomes
      };
      options.expectSendTime = "";
      const userId = this.$currentUser.currentUser().userId;
      this.loading = true;
      console.log("saveTempData", options, userId);
      let response = null;
      const flag = await getChartDataByUserId(userId);
      if (flag) {
        const _options = {
          data: JSON.stringify(options)
        };
        _options.userId = userId;
        response = await updateData(userId, _options);
      } else {
        const _options = {
          data: JSON.stringify(options)
        };
        _options.userId = userId;
        response = await addData(_options);
      }
      console.log("saveTempData", response);
      this.loading = false;
      if (response) {
        this.$message.success("暂存成功");
      } else {
        this.$message.error("暂存失败，稍后再试试！");
      }
    },
    onConfirm(data) {
      if (data && data.length) {
        this.form.receiverNo = data.map(item => item.account).join(",");
      }
    },
    previewShow() {
      if (!this.form.receiverNo) {
        return this.$message.error("请选择接收人");
      }
      if (!this.form.expectSendTime) {
        return this.$message.error("请选择接收时间");
      }
      if (!this.form.subject) {
        return this.$message.error("请输入主题");
      }
      if (!this.form.renovationSampleDesc && this.form.chartData.length > 0) {
        return this.$message.error("请输入装修样品补贴情况简述");
      }
      if (!this.form.advertisingSubsidyDesc && this.form.chartData.length > 1) {
        return this.$message.error("请输入广告补贴情况简述");
      }
      this.visiblePreview = true;
    },
    onchange(date) {
      if (dayjs(date).valueOf() <= dayjs().valueOf()) {
        this.form.expectSendTime = null;
        return this.$message.error("请选择未来时间");
      }
    },
    onBack() {
      this.visiblePreview = false;
      this.$router.back();
    }
  }
};
</script>

<template>
  <div class="form-container" v-loading="loading">
    <el-card shadow="never">
      <template #header
        ><span style="font-size: 16px">{{ $route.query.title }}</span></template
      >
      <el-form label-width="120px;" v-form>
        <el-form-item label="接收人" required>
          <op-user-selector
            style="margin: 0 70px"
            :appendToBody="true"
            v-model="form.receiverName"
            checked-status-key="id"
            :config="{
              id: 'form.id',
              name: 'form.receiverName',
              account: 'form.receiverNo'
            }"
            @onConfirm="onConfirm"
          />
        </el-form-item>
        <el-form-item label="接收时间" required>
          <el-date-picker
            v-model="form.expectSendTime"
            type="datetime"
            placeholder="请选择接收时间"
            :picker-options="pickerOptions"
            :default-time="defaultTime"
            @change="onchange"
          ></el-date-picker>
        </el-form-item>
        <el-form-item
          label="通过OA发送，请输入前情提要，让接收人清晰发送目的"
          required
        >
          <simple-editor
            v-model="form.subject"
            id="subject"
            :height="200"
            placeholder="尊敬的领导，以下是装修补贴、广告的补贴各数据情况报表，请查阅。"
          ></simple-editor>
        </el-form-item>
        <div ref="capture">
          <el-card
            shadow="never"
            v-for="(item, pIndex) in form.chartData"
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
              :element-id="`decorationSampleSubsidyForm_${pIndex}_${cIndex}`"
              :key="cIndex"
              @show="value => $refs.nodeViewDialog.show(value)"
            />
            <template v-if="pIndex === 0">
              <el-form-item :label="`装修样品补贴情况简述：`" required>
                <simple-editor
                  v-model="form.renovationSampleDesc"
                  id="renovationSampleDesc"
                  :height="200"
                  placeholder="请输入内容..."
                ></simple-editor>
              </el-form-item>
            </template>
            <template v-else-if="pIndex === 1">
              <el-form-item :label="`广告补贴情况简述：`" required>
                <simple-editor
                  v-model="form.advertisingSubsidyDesc"
                  id="advertisingSubsidyDesc"
                  :height="200"
                  placeholder="请输入内容..."
                ></simple-editor>
              </el-form-item>
            </template>
          </el-card>
        </div>
      </el-form>
    </el-card>
    <div class="action-panel">
      <el-button type="primary" @click="saveTempData">暂存</el-button>
      <el-button type="primary" @click="previewShow">预览效果</el-button>
      <el-button
        type="primary"
        @click="$router.push('/decorationAdvertisingLogs')"
        >查看历史发送记录</el-button
      >
    </div>

    <el-dialog
      title="预览效果"
      style="margin-bottom: 0;"
      width="100%"
      top="0"
      height="100vh"
      :visible.sync="visiblePreview"
      append-to-body
    >
      <el-scrollbar style="height: calc(100vh - 110px);">
        <decoration-advertising-preview
          ref="DecorationAdvertisingPreview"
          type="COMPONENT"
          :data="form"
          @back="onBack"
        />
      </el-scrollbar>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.form-container {
  .action-panel {
    height: 60px;
    line-height: 60px;
    position: fixed;
    bottom: 0;
    right: 0;
    background-color: #fff;
    z-index: 30;
    display: flex;
    align-items: center;
    width: calc(100% - 190px);
    justify-content: center;
    border-top: 1px solid #eee;
  }
}
::v-deep .el-dialog {
  margin-bottom: 0;
  .action-panel {
    width: 100%;
  }
}
</style>
