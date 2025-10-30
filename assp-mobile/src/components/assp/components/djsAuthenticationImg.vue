<template>
  <div class="djsAuthenticationImg">
    <div class="medalImgBox">
      <template v-for="(item, index) in dataList">
        <img
          class="medalImg"
          v-if="getMedalImg(item)"
          :key="index"
          :src="`${ossPath}/${getMedalImg(item)}`"
          @click.stop="handleImg(item, index)"
          alt=""
        />
      </template>
    </div>
  </div>
</template>

<script>
export default {
  name: "djsAuthenticationImg",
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
      return window.context.oss;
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
    handleImg(item, index) {
      this.$router.push({
        name: "djsAuthentication",
        query: {
          id: item.djsId,
          index: index
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.djsAuthenticationImg {
  display: inline-block;
  .medalImgBox {
    white-space: nowrap;
    display: inline-block;
    .medalImg {
      height: 23px;
      margin-right: 5px;
    }
  }
}
</style>
