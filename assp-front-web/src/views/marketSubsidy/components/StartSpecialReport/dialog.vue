<template>
  <el-dialog
    width="60%"
    title="请选择特批填报活动"
    :visible.sync="dialogVisible"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <div>
      <op-table :data="tableData" :max-height="500" :loading="loading">
        <op-column width="80">
          <template slot-scope="scope">
            <el-radio
              v-model="selectId"
              :label="scope.row.id"
              @change.native="handleSelectChange(scope.row)"
              >{{ "" }}</el-radio
            >
          </template>
        </op-column>
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
        ></op-column>
      </op-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        style="text-align: right;paddingTop: 10px;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <div class="start-special-report">
      <div class="content">
        <div class="des">
          <el-button @click="handleClose" size="mini">关闭</el-button>
          <el-button type="primary" @click="handleSubmit" size="mini"
            >确定并复制链接</el-button
          >
        </div>
        <div class="tips">商场可通过链接/二维码直接填报。</div>
        <div class="qrcodeImg">
          <img :src="qrcodeImg" width="150" />
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { useStore } from "@/hooks/useVueApi";
import { useClipboard } from "@vueuse/core";
import QRCode from "qrcode";
import { Message } from "element-ui";
export default defineComponent({
  props: {
    detail: {
      type: Object,
      default: () => {}
    }
  },
  setup(props, { emit }) {
    const { detail } = props;
    const store = useStore();
    const { copy } = useClipboard();
    const params = ref({
      pageBean: { page: 1, pageSize: 20, total: 0 },
      type: "",
      searchKey: ""
    });
    let selectId = ref(null);
    let dialogVisible = ref(true);
    let loading = ref(false);
    let tableData = ref([]);
    let rowData = ref({});
    let url = ref("");
    let qrcodeImg = ref("");
    let tableHeader = [
      {
        prop: "year",
        label: "所属年份",
        width: 120
      },
      {
        prop: "activityName",
        label: "活动名称"
      },
      {
        prop: "classifyName",
        label: "所属事业部",
        width: 180
      },
      {
        prop: "status",
        label: "状态",
        width: 80,
        template: (h, props) => {
          return h("span", "上线");
        }
      },
      {
        prop: "startDt",
        label: "活动开始时间",
        width: 180
      },
      {
        prop: "endDt",
        label: "活动结束时间",
        width: 180
      }
    ];
    const getLists = () => {
      loading.value = true;
      let postData = {
        isCheckTimeRange: true,
        status: 1,
        type: 14
      };
      if (detail.classifyCode) {
        postData.classifyCodeList = [detail.classifyCode];
      }
      postData.pageBean = {
        page: params.value.pageBean.page,
        pageSize: params.value.pageBean.pageSize
      };
      store
        .dispatch("subsidyMarketing/subsidiesActivity", postData)
        .then(res => {
          if (res.status === 200) {
            loading.value = false;
            let data = res.data.data;
            tableData.value = data.rows.map(item => {
              item.classifyName = item.mainProject.classifyName;
              item.year = item.mainProject.year;
              return item;
            });
            params.value.pageBean.total = data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const handleSelectChange = row => {
      rowData.value = row;
    };
    const handleClose = () => {
      dialogVisible.value = false;
      emit("close");
    };
    const handleSubmit = () => {
      if (!selectId.value) {
        Message.warning("请选择特批填报活动");
        return;
      }
      const receiver = {
        oppein: [],
        position: [],
        users: [],
        markets: [
          {
            orgId: detail.orgId,
            orgName: detail.orgName,
            orgNo: detail.orgNo,
            orgRegion: ""
          }
        ],
        skills: [],
        classify: [],
        channel: []
      };
      store
        .dispatch("subsidyMarketing/saveAuthority", {
          id: selectId.value,
          receiver: JSON.stringify(receiver)
        })
        .then(res => {
          if (res.status === 200) {
            url.value = `${
              req.getContext().mobile
            }/marketActivityIndependentDetail?detailId=${
              selectId.value
            }&formKey=${rowData.value.formKey || "jtyxbthd"}&name=${
              rowData.value.activityName
            }&boAlias=${rowData.value.boAlias || "yxhdjbxx"}`;
            // 生成二维码
            QRCode.toDataURL(url.value, { width: 192, margin: 1 }).then(res => {
              qrcodeImg.value = res;
            });
            copy(url.value);
            Message.success("确定并复制链接成功");
          }
        });
    };
    onMounted(() => {
      getLists();
    });
    return {
      params,
      selectId,
      dialogVisible,
      loading,
      tableData,
      rowData,
      qrcodeImg,
      tableHeader,
      getLists,
      handleSelectChange,
      handleClose,
      handleSubmit
    };
  }
});
</script>
<style lang="scss">
.start-special-report {
  text-align: center;
  .content {
    height: 150px;
    position: relative;
    .des {
      padding-top: 50px;
    }
    .tips {
      color: red;
      margin-top: 15px;
      font-size: 12px;
    }
    .qrcodeImg {
      position: absolute;
      bottom: -15px;
      right: 50px;
    }
  }
}
</style>
