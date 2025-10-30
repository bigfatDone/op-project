<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{ agreementDetail.name }}填写</span>
      </HeaderBar>
    </van-sticky>
    <div class="content" ref="content">
      <div v-if="agreementDetail.url">
        <iframe
          v-if="agreementDetail.isFile"
          :src="agreementDetail.url"
          frameborder="0"
          width="100%"
          :height="`${windowHeight - 98}px`"
        ></iframe>
        <vuePdfComp
          v-else
          :pdfUrl="agreementDetail.url"
          :pdfHeight="windowHeight - 98"
        ></vuePdfComp>
      </div>
    </div>
    <div class="footer" v-if="canEdit">
      <van-button class="signBtn" @click="handleForm">填写</van-button>
      <van-button @click="handleSubmit">提交</van-button>
      <van-button @click="pagePreview">预览</van-button>
    </div>
    <van-action-sheet v-model="formVisible" title="参数信息">
      <div class="form-container">
        <el-form ref="formRef" :model="formParams" label-width="110px" :rules="formRules">
          <el-form-item v-for="item in formParamsList" :key="item.key" :label="item.name" :prop="item.key">
            <el-input v-model="formParams[item.key]" maxlength="50"/>
          </el-form-item>
        </el-form>
      </div>
      <div class="form-footer">
        <van-button @click="formVisible = false">关闭</van-button>
        <van-button type="primary" @click="handleSubmit">提交</van-button>
        <van-button type="primary" @click="handlePreview">预览</van-button>
      </div>
    </van-action-sheet>
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="fullViewPdfUrl"
      :dialogTitle="dialogTitle"
      :isVuePdf="true"
    ></fullViewPdf>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, onMounted, getCurrentInstance, ref, nextTick, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import investment from "@/api/investment.js";
import fullViewPdf from "@/views/marketInformationFeedback/notifyLetter/fullViewPdf";
import vuePdfComp from "@/views/marketInformationFeedback/notifyLetter/vuePdfComp";
import { Base64 } from "js-base64";
import req from "@/request";
import qualityFeedbackApi from "@/api/qualityFeedback";
import { Toast } from "vant";
import { Sticky } from "vant";
Vue.use(Sticky);

export default defineComponent({
  components: {
    fullViewPdf,
    vuePdfComp
  },
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const windowHeight = ref(0);
    const route = useRoute();
    const content = ref(null);
    const agreementDetail = ref({
      height: `calc(100vh - 100px)`,
      name: "",
      url: "",
      isFile: true
    });
    const templateDetail = ref({});
    const formVisible = ref(false);
    const formParams = ref({});
    const formParamsList = ref([]);
    const dataFormParams = ref([]);
    const formRules = ref({})
    const formRef = ref(null);
    const dialogTitle = ref("预览");
    const fullViewPdf = ref(null);
    const fullViewPdfUrl = ref("");
    const taskDetail = ref({});
    const canEdit = ref(false);
    const isEdit = computed(() => route.query.toEdit == true || route.query.toEdit == "true");
    if (isEdit.value) {
      canEdit.value = true;
    }
    const getTemplateDetail = () => {
      return new Promise(async (resolve, reject) => {
        const templateId = taskDetail.value.data.dyfo_dealer_transfer_base.esign_template_id;
        const { status, data } = await req
          .get(`${window.apiageway}/elecsign/template/getById`, {
            id: templateId
          })
          .then(res => res.data);
        if (status) {
          templateDetail.value = data;
          resolve(true);
        }
      })
    }
    const getAgreementDetail = async () => {
      await getTemplateDetail();
      if (isEdit.value) {
        agreementDetail.value.url = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
          Base64.encode(`${window.context.fileview}${templateDetail.value.content}`)
        )}`;
        agreementDetail.value.isFile = true;
      } else {
        const url = await getPreviewUrl();
        agreementDetail.value.url = url;
        agreementDetail.value.isFile = false;
      }
    };
    const handleForm = async () => {
      formVisible.value = true;
    };
    const handleSubmit = async () => {
      if (!formRef.value) {
        Toast('请点击填写按钮填写信息！');
        return;
      }
      formRef.value.validate(async (valid) => {
        if (valid) {
          for (let key in formParams.value) {
            taskDetail.value.data.dyfo_dealer_transfer_custom[key] = formParams.value[key];
          }
          taskDetail.value.data.dyfo_dealer_transfer_custom.is_submit = 1;
          Toast.loading({
            message: '加载中...',
            forbidClick: true,
            duration: 0
          });
          await modifyForm();
          await handleApply();
          Toast.clear();
          setTimeout(async () => {
            await getInstDetail();
            const url = await getPreviewUrl();
            agreementDetail.value.url = url;
            agreementDetail.value.isFile = false;
          }, 500);
        }
      });
    };
    const modifyForm = async () => {
      return new Promise(async (resolve, reject) => {
        const params = {
          bizId: taskDetail.value.businessKey,
          extendParams: {},
          formData: Base64.encode(JSON.stringify(taskDetail.value.data)),
          scenario: "APPLY"
        };
        req
          .post(`${window.apiageway}/investment/defaultFormHandler/modify`, params)
          .then(res => {
            if (res.status) {
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    };
    const handleApply = async () => {
      req
        .post(`${window.apiageway}/workflow/task/apply`, {
          comment: "同意",
          formData: Base64.encode(JSON.stringify(taskDetail.value.data)),
          nextUsers: [],
          taskId: route.query.taskId,
          processInstanceId: taskDetail.value.processInstanceId
        })
        .then(res => {
          if (res.status) {
            canEdit.value = false;
            formVisible.value = false;
          }
        });
    };
    const pagePreview = async () => {
      dialogTitle.value = "全屏预览";
      const url = await getPreviewUrl();
      fullViewPdfUrl.value = url;
      fullViewPdf.value.openDialog();
    }
    const getPreviewUrl = () => {
      return new Promise(async (resolve, reject) => {
        const instanceData = JSON.parse(taskDetail.value.data.dyfo_dealer_transfer_base.instance_data);
        const parmasMap = JSON.parse(taskDetail.value.data.dyfo_dealer_transfer_base.param_to_bo_mapping);
        const dataInstance = instanceData.instanceData;
        parmasMap.forEach(item => {
          const key = item.target.split('.');
          dataInstance[item.colKey] = formParams.value[key[1]];
        });
        req
          .post(`${window.apiageway}/elecsign/template/preview`, {
            content: templateDetail.value.content,
            params: templateDetail.value.params,
            seals: templateDetail.value.seals,
            instanceData: dataInstance
          }, "blob")
          .then(res => {
            if (res.status) {
              const blob = new Blob([res.data], { type: "application/pdf" });
              const url = URL.createObjectURL(blob);
              resolve(url);
            }
          });
      })
    }
    const handlePreview = async () => {
      await formRef.value.validate((valid) => {
        if (valid) {
          formVisible.value = false;
          pagePreview();
        }
      });
    };
    const getTaskDetail = async () => {
      const { status, data } = await req
        .get(`${window.apiageway}/workflow/task`, {
          id: route.query.taskId,
          type: "H5"
        })
        .then(res => res.data);
      if (status) {
        taskDetail.value = data;
        agreementDetail.value.name = taskDetail.value.data.dyfo_dealer_transfer_base.esign_name;
      }
    };  
    const getInstDetail = async () => {
      const { status, data } = await req
        .get(`${window.apiageway}/workflow/processInstance/detail`, {
          id: route.query.instId,
          type: "H5"
        })
        .then(res => res.data);
      if (status) {
        taskDetail.value = data;
        agreementDetail.value.name = taskDetail.value.data.dyfo_dealer_transfer_base.esign_name;
      }
    };
    const getDataFormParams = async () => {
      const parmasMap = JSON.parse(taskDetail.value.data.dyfo_dealer_transfer_base.param_to_bo_mapping);
      dataFormParams.value = parmasMap.map(item => {
        const key = item.target.split('.');
        return {
          name: item.name,
          prop: item.colKey,
          value: "",
          key: key[1]
        }
      });
      const instanceData = JSON.parse(taskDetail.value.data.dyfo_dealer_transfer_base.instance_data);
      dataFormParams.value.forEach(item => {
        item.value = instanceData.instanceData[item.prop];
      });
      formParamsList.value = dataFormParams.value.map(item => ({
        name: item.name,
        prop: item.prop,
        value: item.value,
        key: item.key
      }));
      formParams.value = formParamsList.value.reduce((acc, item) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
      if (!isEdit.value) {
        for (let key in formParams.value) {
          formParams.value[key] = taskDetail.value.data.dyfo_dealer_transfer_custom[key];
        }
      }
      formRules.value = dataFormParams.value.reduce((acc, item) => {
        acc[item.key] = [{ required: true, message: item.name + "不能为空" }];
        return acc;
      }, {});
    };
    onMounted(async () => {
      windowHeight.value = window.innerHeight;
      if (route.query.taskId) {
        await getTaskDetail();
      } else if (route.query.instId) {
        await getInstDetail();
      }
      await getDataFormParams();
      await getAgreementDetail();
    });
    return {
      content,
      formVisible,
      formParams,
      formParamsList,
      formRules,
      formRef,
      dialogTitle,
      fullViewPdf,
      fullViewPdfUrl,
      windowHeight,
      agreementDetail,
      taskDetail,
      isEdit,
      canEdit,
      templateDetail,
      getAgreementDetail,
      handleForm,
      handleSubmit,
      handlePreview,
      pagePreview
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  background-color: #f1f3f5;
  height: 100vh;
  display: flex;
  flex-direction: column;
  ::v-deep .van-action-sheet__content {
    padding-right: 10px;
    display: flex;
    flex-direction: column;
    height: 60vh;
  }
  .content {
    flex: 1;
    overflow-x: hidden;
    overflow-y: scroll;
    border-top: 1px solid #eee;
    border-bottom: 1px solid #eee;
  }
  .footer {
    background-color: #fff;
    padding: 10px;
    color: #666666;
    text-align: center;
    button {
      height: 32px;
      background-color: var(--primary-color);
      border: var(--primary-color);
      color: #fff;
      margin-right: 10px;
    }
  }
  .form-container {
    flex: 1;
    overflow-y: auto;
    padding: 0 10px;
  }
  .form-footer {
    background-color: #fff;
    padding: 10px;
    text-align: center;
    border-top: 1px solid #eee;
    button {
      height: 32px;
      background-color: var(--primary-color);
      border: var(--primary-color);
      color: #fff;
      margin-right: 10px;
    }
  }
}
</style>
