<template>
  <div>
    <div class="medalImgBox">
      <template v-for="(item, index) in dataList">
        <img
          class="medalImg"
          v-if="getMedalImg(item)"
          :key="index"
          :src="`${ossPath}/${getMedalImg(item)}`"
          @click="handleImg(index)"
          alt=""
        />
      </template>
    </div>
    <authenticationDialog
      ref="authenticationDialog"
      :dataList="dataList"
    ></authenticationDialog>
  </div>
</template>

<script>
import req from "@/request";
import authenticationDialog from "@/components/assp/djs/components/authenticationDialog";
export default {
  name: "djsAuthenticationImg",
  components: {
    authenticationDialog
  },
  props: {
    list: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    dataList() {
      this.list.forEach(item => {
        if (item.authMedal && typeof item.authMedal === "string") {
          item.authMedal = JSON.parse(item.authMedal);
        }
        if (item.authCertificate && typeof item.authCertificate === "string") {
          item.authCertificate = JSON.parse(item.authCertificate);
        }
      });
      return this.list;
    },
    ossPath() {
      return req.getContext().oss;
    }
  },
  methods: {
    getMedalImg(item) {
      let authMedalImg = "";
      if (item.authMedal && item.authMedal.length) {
        authMedalImg = item.authMedal[0].path;
      }
      return authMedalImg;
    },
    handleImg(index) {
      this.$refs.authenticationDialog.showDialog(index);
    }
  }
};
</script>

<style lang="scss" scoped>
.medalImgBox {
  white-space: nowrap;
  .medalImg {
    height: 25px;
    margin-right: 20px;
  }
}
</style>
