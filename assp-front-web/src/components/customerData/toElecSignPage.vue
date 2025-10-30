<template>
  <div class="file-generating-container">
    <el-dialog
      :visible="visible"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      width="500px"
      custom-class="file-generating-dialog"
    >
      <template #title>
        <div class="dialog-title">
          <span>文件生成中</span>
        </div>
      </template>

      <div class="dialog-content">
        <div class="generating-icon">
          <i v-if="isGenerating" class="el-icon-loading"></i>
          <i v-else class="el-icon-success"></i>
        </div>
        <p class="generating-text">
          {{
            isGenerating
              ? "正在为您快速生成签署文件"
              : "请点击“签署”按钮跳转到电子签页面"
          }}
        </p>
        <p class="generating-time">
          {{ isGenerating ? "大约需要1分钟" : "签署文件已生成" }}
        </p>

        <div class="generating-tip">
          <p>您可以：</p>
          <p>
            请耐心等待,完成后点击跳转到签署页面【签署】或点击【后台生成】，我们会将签署链接发送至法人的手机短信、飞书消息或云派平台,您随时可以处理。
          </p>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <!-- 隐藏的a标签用于跳转，避免浏览器拦截 -->
          <a
            ref="signLink"
            :href="signUrl"
            target="_blank"
            style="display: none;"
          ></a>
          <el-button
            type="primary"
            :disabled="isGenerating"
            @click="handleSignClick"
            class="sign-btn"
          >
            签署
          </el-button>
          <el-button plain @click="backToListPage()" class="background-btn">
            后台生成
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import { Message } from "element-ui";
import customerData from "@/api/customerData";
import investment from "@/api/investment";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import utils from "@/utils.js";
export default defineComponent({
  setup() {
    const isGenerating = ref(true);
    const signLink = ref(null);
    const signUrl = ref(null);
    const visible = ref(true);

    const router = useRouter();
    const route = useRoute();
    const draftId = route.query && route.query.id ? route.query.id : ""; //流程id
    let elecId = ""; //电子签名id
    const backToListPage = status => {
      if (status)
        Message.warning("获取电子签名地址失败，请到飞书或云π平台查看！");
      utils.closeTag("toElecSignPage");
      router.push("/customerData/allData");
    };
    function openElecSignPage() {
      setTimeout(async () => {
        await openElecSign();
      }, 20000);
    }
    async function openElecSign() {
      if (!elecId) {
        const res = await customerData.getElecSignId(draftId);
        if (res.status == 200 && res.data && res.data.data)
          elecId = res.data.data;
      }
      if (elecId) {
        const elecRes = await investment.signUrlContractInst({
          id: elecId
        });
        if (elecRes.status) {
          signUrl.value = elecRes.data;
          isGenerating.value = false;
          return;
        }
      }
      openElecSignPage();
    }
    // 处理签署按钮点击
    const handleSignClick = () => {
      if (!isGenerating.value) {
        // 直接触发隐藏的a标签点击，避免浏览器拦截
        signLink.value && signLink.value.click();
      }
      backToListPage();
    };
    onMounted(() => {
      draftId ? openElecSignPage() : backToListPage(1);
    });
    return {
      visible,
      isGenerating,
      signLink,
      signUrl,
      handleSignClick,
      backToListPage
    };
  }
});
</script>
<style scoped>
.file-generating-container {
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB",
    Arial, sans-serif;
}

.dialog-title {
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.dialog-content {
  text-align: center;
  padding: 0 20px;
}

.generating-icon {
  font-size: 48px;
  color: #409eff;
  margin: 20px 0;
}

.generating-text {
  margin: 10px 0;
  color: #606266;
  font-size: 14px;
}

.generating-time {
  margin: 10px 0 20px;
  color: #909399;
  font-size: 13px;
}

.generating-tip {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  text-align: left;
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin: 15px 0 25px;
}

.generating-tip p:first-child {
  margin-top: 0;
}

.generating-tip p:last-child {
  margin-bottom: 0;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.sign-btn {
  min-width: 100px;
}

.background-btn {
  min-width: 100px;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 覆盖Element UI对话框样式 */
:deep(.file-generating-dialog) {
  border-radius: 8px;
}

:deep(.file-generating-dialog .el-dialog__header) {
  padding: 15px 20px;
  background-color: #ecf5ff;
  border-bottom: 1px solid #ebeef5;
}

:deep(.file-generating-dialog .el-dialog__body) {
  padding: 30px 20px;
}

:deep(.file-generating-dialog .el-dialog__footer) {
  padding: 15px 20px 20px;
}
</style>
