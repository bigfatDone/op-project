<template>
  <div>
    <full-view-pdf 
      ref="fullViewPdfRef"
      :pdfUrl="pdfUrl"
      :dialogTitle="dialogTitle"
      :isVuePdf="true"
    ></full-view-pdf>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import fullViewPdf from "@/views/marketInformationFeedback/notifyLetter/fullViewPdf.vue";
import { Base64 } from "js-base64";
export default defineComponent({
  name: "flowPreviewPdf",
  components: {
    fullViewPdf
  },
  setup() {
    const pdfUrl = ref("");
    const templateDetail = ref({});
    const fullViewPdfRef = ref(null);
    const dialogTitle = ref("全屏预览");
    function getTemplatePdf(templateId, isOldFile) {
      return new Promise((resolve, reject) => {
        if (templateDetail.value.id) {
          showOldFilePdf(isOldFile);
          resolve(true);
          return;
        }
        electronicSignatureNew
          .getByIdEleTemalate({
            id: templateId
        })
        .then(res => {
          templateDetail.value = res.data;
          showOldFilePdf(isOldFile);
          resolve(true);
        });
      });
    }
    function showOldFilePdf(isOldFile) {
      if (isOldFile) {
        pdfUrl.value = `${window.context.oss}${templateDetail.value.content}`;
        dialogTitle.value = "原文件预览";
        fullViewPdfRef.value.openDialog();
      }
    }
    async  function handleOldFileView(data) {
      const copyData = JSON.parse(JSON.stringify(data));
      const formData = copyData.formData;
      console.log(formData);
      await getTemplatePdf(formData.dyfo_dealer_transfer_base.esign_template_id, true);
    }
    async  function handleViewPdf(data) {
      const copyData = JSON.parse(JSON.stringify(data));
      const formData = copyData.formData;
      await getTemplatePdf(formData.dyfo_dealer_transfer_base.esign_template_id);
      let instanceData = JSON.parse(
        formData.dyfo_dealer_transfer_base.instance_data
      );
      const ajaxInstanceData = instanceData.instanceData;
      const paramToBoMapping = JSON.parse(
        formData.dyfo_dealer_transfer_base.param_to_bo_mapping
      );
      paramToBoMapping.forEach(item => {
        var key = item.target.split(".");
        ajaxInstanceData[item.colKey] = formData[key[0]][key[1]];
      });
      const params = {
        content: templateDetail.value.content,
        params: templateDetail.value.params,
        seals: templateDetail.value.seals,
        instanceData: ajaxInstanceData,
      };
      electronicSignatureNew.previewEleTemalateItem(params).then(res => {
        const blob = new Blob([res], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        pdfUrl.value = url;
        dialogTitle.value = "参数预览";
        fullViewPdfRef.value.openDialog();
      });
    }
    return {
      pdfUrl,
      dialogTitle,
      fullViewPdfRef,
      handleViewPdf,
      handleOldFileView
    }
  }
})
</script>
