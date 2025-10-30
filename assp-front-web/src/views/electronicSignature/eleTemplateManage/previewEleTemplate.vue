<template>
  <div v-loading.fullscreen.lock="fullscreenLoading"></div>
</template>

<script>
import { defineComponent, ref, nextTick, onMounted } from "vue-demi";
import electronicSignatureNew from "@/api/electronicSignatureNew";
import electronicSignature from "@/api/electronicSignature";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  name: "previewEleTemplate",
  components: {
  },
  setup() {
    const route = useRoute();
    const fullscreenLoading = ref(false);
    const templateDetail = ref({});
    const getEleTemplate = () => {
      return new Promise((resolve) => {
        electronicSignature
          .getByIdEleTemalate({ id: route.query.id })
          .then((res) => {
            if (res.status) {
              templateDetail.value = res.data;
              resolve(true);
            }
          });
      });
    };
    const getPreviewPdf = () => {
      return new Promise((resolve) => {
        const params = JSON.parse(templateDetail.value.params);
        params.forEach((item) => {
          item.paramsName = item.paramsName + '123';
        });
        electronicSignature
          .previewEleTemalateItem({
            content: templateDetail.value.content,
            params: JSON.stringify(params),
            seals: templateDetail.value.seals
          })
          .then((res) => {
            const blob = new Blob([res], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            window.location.href = url;
            resolve(true);
          });
      });
    };
    onMounted(async () => {
      fullscreenLoading.value = true;
      await getEleTemplate();
      await getPreviewPdf();
      fullscreenLoading.value = false;
    });
    return {
      fullscreenLoading,
      templateDetail,
      getEleTemplate,
      getPreviewPdf
    };
  }
});
</script>

<style scoped></style>
