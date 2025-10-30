<template>
  <div v-if="previewUrl">
    <iframe
      v-if="!isMobile"
      :src="previewUrl"
      frameborder="0"
      width="100%"
      height="100%"
    ></iframe> 
    <vuePdfComp
      v-else
      :pdfUrl="previewUrl"
      :pdfHeight="700"
    ></vuePdfComp>
  </div>
</template>

<script>
import { defineComponent, onMounted, getCurrentInstance, ref, computed } from "vue-demi";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import { useRoute } from "@/hooks/useVueApi";
import VuePdfComp from "./components/VuePdfComp.vue";
export default defineComponent({
  name: "groupInvestmentExternalProcessApply",
  components: {
    VuePdfComp
  },
  setup() {
    const route = useRoute();
    const previewUrl = ref("");
    const templateDetail = ref({});
    const isMobile = computed(() => {
      let isMobile = false;
      if (window.top && window.top.location.href) {
        if (window.top.location.href.includes("massp")) {
          isMobile = true;
        }
      } else if (window.location.href.includes("massp")) {
        isMobile = true;
      }
      return isMobile;
    });
    function getTemplatePdf() {
      return new Promise((resolve, reject) => {
        electronicSignatureNew
          .getByIdEleTemalate({
            id: route.query.templateId
        })
        .then(res => {
          templateDetail.value = res.data;
          if (!route.query.formData) {
            previewUrl.value = `${window.context.oss}${res.data.content}`;
          }
          resolve(true);
        });
      });
    }
    function getFormDataPdf() {
      const formData = JSON.parse(localStorage.getItem('zhaoshanxieyiFormData'));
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
        previewUrl.value = url;
      });
    }
    onMounted(async () => {
      await getTemplatePdf();
      if (route.query.formData) {
        getFormDataPdf();
      }
    });
    return {
      previewUrl,
      isMobile
    };
  }
});
</script>
