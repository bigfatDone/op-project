<template>
  <div style="padding: 20px">
    <op-file-upload v-model="attachments" :props="props" :isDelete="false" :isUpload="false" business-type="BS"></op-file-upload>
  </div>
</template>

<script>
import req from "@/request.js";
export default {
  name: "BSViewFile",
  data() {
    return {
      props: {
        name: "name1",
        src: "url1"
      },
      attachments: []
    }
  },
  mounted() {
    this.getFiles();
  },
  methods: {
    getFiles() {
      this.$toast.loading({
        duration: 0,
        message: "加载中",
        forbidClick: true
      });
      req
        .post(req.getContext().ssms + "/projectAttachment/getAttachmentByQry", {
          projectInstanceEventId: this.$route.params.id
        })
        .then(response => {
          this.$toast.clear();
          const res = response.data;
          if (res.status) {
            this.attachments = JSON.parse(res.data[0].ossKey);
          }
        })
    }
  }
}
</script>

<style scoped>

</style>
