<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <div v-if="state == 'exist'">
      <el-form
        :model="form"
        disabled
        label-position="right"
        label-width="200px"
        ref="eBookForm"
        :rules="rules"
        @submit.native.prevent
      >
        <el-row>
          <el-col :span="16">
            <el-form-item label="电子书籍名称" prop="name">
              <el-input v-model="form.name"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="22">
            <el-form-item label="分类" prop="categoryName">
              <el-input v-model="form.categoryName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="22">
            <el-form-item label="有效时间" prop="startDt">
              <el-date-picker
                v-model="activeTime"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd HH:mm:ss"
                @change="onDateChange"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="22">
            <el-form-item label="书籍描述" prop="content">
              <el-input
                v-model="form.content"
                type="textarea"
                :rows="2"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="22">
            <el-form-item label="附件" prop="attachments">
              <div
                v-for="item in form.attachments"
                :key="item.ossKey"
                class="attachments"
                @click="handleDownload(item)"
              >
                <img src="@/assets/icon/pdf.svg" class="attachments-img" />
                <span>{{ item.name }}</span>
              </div>
              <el-button
                size="mini"
                :disabled="false"
                style="margin: 10px 5px;"
                v-if="form.attachments.length > 1"
                @click="batchDownload"
                >批量下载</el-button
              >
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <h2
      v-else-if="state"
      style="text-align: center;height: 100px;line-height: 100px;"
    >
      该书籍{{ state == "down" ? "已下线" : "已删除" }}
    </h2>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  toRefs,
  onMounted,
  getCurrentInstance
} from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import activity from "@/api/activity";
import asspFlow from "@/api/flow";
import moment from "moment";
import { MessageBox } from "element-ui";

export default defineComponent({
  name: "electronicBookDetail",
  setup(props, { emit }) {
    const fullscreenLoading = ref(true);
    const eBookForm = ref(null);
    const detail = ref(null);
    const downloadFileName = ref(null);
    const state = ref(null);
    const router = useRouter();
    const route = useRoute();
    const activeTime = ref([]);
    const vm = getCurrentInstance();
    const form = ref({
      name: "",
      categoryName: "",
      startDt: "",
      endDt: "",
      content: "",
      receiver: {},
      id: "",
      status: "",
      attachments: []
    });
    const rules = ref({
      name: [
        { required: true, message: "请输入电子书籍名称", trigger: "blur" }
      ],
      startDt: [{ required: true, message: "请选择有效时间", trigger: "blur" }],
      receiver: [
        { required: true, message: "请选择接收范围", trigger: "blur" }
      ],
      attachments: [{ required: true, message: "请上传附件", trigger: "blur" }]
    });
    // Object.keys(form.value).forEach(key => {
    //   form.value[key] = detail.value[key];
    // });
    // if (detail.value.startDt)
    //   activeTime.value = [
    //     moment(detail.value.startDt).format("YYYY-MM-DD HH:mm:ss"),
    //     moment(detail.value.endDt).format("YYYY-MM-DD HH:mm:ss")
    //   ];
    // if (detail.value.receiver)
    //   form.value.receiver = JSON.parse(detail.value.receiver);
    // if (detail.value.attachments && detail.value.attachments != "null") {
    //   form.value.attachments = JSON.parse(detail.value.attachments);
    // } else {
    //   form.value.attachments = [];
    // }
    function onDateChange(value) {
      form.value.startDt = (value && value[0]) || "";
      form.value.endDt = (value && value[1]) || "";
    }
    function batchDownload() {
      handleDownload({}, true);
    }
    // TODO: 调用后端接口生成水印文件
    async function handleDownload(item, isBatch = false) {
      console.log(item);
      console.log("下载");
      getDownloadFileName(item, isBatch);
      let fileVal = await getFiles(detail.value.id);
      if (fileVal == "PROCESSING") {
        toFilesList();
        return;
      }
      if (fileVal) {
        await downloadFile(fileVal);
        return;
      }
      let ossToken = await activity.getOssUploadToken({});
      let params = {
        bucketName: ossToken.bucket,
        fileName: downloadFileName.value,
        multipartDownload: true,
        addWatermark: true,
        bizId: detail.value.id,
        files: {
          ossKey: item.ossKey,
          fileName: item.filename
        }
      };
      if (isBatch) {
        params.files = form.value.attachments.map(item => {
          return {
            ossKey: item.ossKey,
            fileName: item.filename
          };
        });
      }
      let res = await activity.addAttachmentDownload(params);
      if (res.status) {
        toFilesList();
      }
    }
    function toFilesList() {
      console.log(window);
      let isIframe = window.parent != window.self;
      let msg = `请到附件下载管理查看《${downloadFileName.value}》`;
      MessageBox.confirm(msg, "提示", {
        confirmButtonText: "确定",
        showCancelButton: false,
        closeOnClickModal: false,
        showClose: false,
        type: "warning"
      }).then(() => {
        if (!isIframe) {
          // 没有iframe
          router.push({
            name: "fieldsList"
          });
        }
      });
    }
    async function getFiles(bizId) {
      let fileList = [];
      const res = await asspFlow.getAttachment({
        bizId,
        fileName: downloadFileName.value,
        pageNo: 1,
        pageSize: 200
      });
      let { status, data } = res.data;
      if (status) {
        fileList = data.records;
      }
      let val = fileList.find(item => item.bizId == bizId);
      let attachment =
        val && val.taskStatus == "FINISH" && val.cited ? val : null;
      let isProcess = val && val.taskStatus == "PROCESSING" && val.cited;
      if (isProcess) {
        return "PROCESSING";
      }
      if (attachment) {
        const isAdd = await activity.addAttachmentDownloadCount({
          relaDownloadId: attachment.id
        });
      }
      return attachment;
    }
    async function downloadFile(row) {
      const url = await vm.proxy.$upload.downloadPath(
        row.downloadUrl,
        row.fileName,
        1
      );
      window.open(url);
    }
    function getDownloadFileName(item, isBatch = false) {
      if (isBatch) {
        downloadFileName.value = `${detail.value.name}_批量下载`;
      } else {
        const idx = item.filename.indexOf(".");
        downloadFileName.value = `${
          detail.value.name
        }_${item.filename.substring(0, idx)}`;
      }
    }
    function getMessageToGrand(param) {
      console.log(param);
    }
    async function getDetails() {
      fullscreenLoading.value = true;
      let params = {
        eBookId: route.query.eBookId,
        taskNoticeId: route.query.taskNoticeId
      };
      const res = await activity.getEbookDetail(params);
      fullscreenLoading.value = false;
      if (res.status) {
        detail.value = res.data || {};
        state.value = detail.value.status == 2 ? "exist" : "down";
        Object.keys(form.value).forEach(key => {
          form.value[key] = detail.value[key];
        });
        if (detail.value.startDt)
          activeTime.value = [
            moment(detail.value.startDt).format("YYYY-MM-DD HH:mm:ss"),
            moment(detail.value.endDt).format("YYYY-MM-DD HH:mm:ss")
          ];
        if (detail.value.receiver)
          form.value.receiver = JSON.parse(detail.value.receiver);
        if (detail.value.attachments && detail.value.attachments != "null") {
          form.value.attachments = JSON.parse(detail.value.attachments);
        } else {
          form.value.attachments = [];
        }
      } else {
        state.value = "delete";
      }
    }
    onMounted(() => {
      getDetails();
    });
    return {
      fullscreenLoading,
      form,
      rules,
      state,
      activeTime,
      onDateChange,
      eBookForm,
      handleDownload,
      batchDownload,
      getMessageToGrand
    };
  }
});
</script>
<style lang="scss" scoped>
.attachments {
  display: flex;
  align-items: center;
  cursor: pointer;
  .attachments-img {
    width: 18px;
    padding: 0 4px 0 10px;
  }
  :hover {
    color: #ff7f26;
  }
}
</style>
