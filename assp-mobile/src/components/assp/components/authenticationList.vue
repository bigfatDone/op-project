<template>
  <div class="authenticationList op-nowrap">
    <div v-for="(item, index) in authenticationList" :key="index" class="item">
      <div class="itemName">
        <span class="nameIndex">{{
          index > 8 ? index : "0" + (index + 1)
        }}</span
        ><span>{{ item.authName }}</span>
      </div>
      <div class="itemImg" v-if="getMedalImg(item)">
        <img :src="`${ossPath}/${getMedalImg(item)}`" alt="" />
      </div>
      <div class="itemProfile op-2nowrap" v-html="item.authProfile"></div>
      <div class="itemMore">
        <span @click="handleMore(item, index)">更多>></span>
      </div>
    </div>
    <authenticationDialog
      ref="authenticationDialog"
      :dataList="authenticationList"
    ></authenticationDialog>
  </div>
</template>

<script>
import req from "@/request.js";
import authenticationDialog from "@/components/assp/components/authenticationDialog";
export default {
  name: "authenticationList",
  components: {
    authenticationDialog
  },
  data() {
    return {
      authenticationList: [],
      ossPath: window.context.oss
    };
  },
  mounted() {
    this.getAuthenticationList();
  },
  methods: {
    getAuthenticationList() {
      let ajaxParams = {
        querys: [
          {
            property: "djs_id",
            value: this.$route.params.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      req
        .post("${portal}/assp/djAuthentication/v1/listJson", ajaxParams)
        .then(res => {
          if (res.data.status) {
            if (res.data.data.rows && res.data.data.rows.length) {
              res.data.data.rows.forEach(item => {
                item.authMedal = JSON.parse(item.authMedal);
                item.authCertificate = JSON.parse(item.authCertificate);
              });
            }
            this.authenticationList = res.data.data.rows;
          }
        });
    },
    getMedalImg(item) {
      let authMedalImg = "";
      if (item.authMedal && item.authMedal.length) {
        authMedalImg = item.authMedal[0].path;
      }
      return authMedalImg;
    },
    handleMore(item, index) {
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
.authenticationList {
  width: calc(100vw - 32px);
  .item {
    .itemName {
      color: var(--primary-color);
      font-size: 15px;
      font-weight: bold;
      padding-bottom: 5px;
      .nameIndex {
        padding-right: 10px;
      }
    }
    .itemImg {
      padding-left: 1em;
      img {
        height: 25px;
      }
    }
    .itemProfile {
      padding-left: 1em;
      margin-bottom: 5px;
      ::v-deep p {
        margin: 6px 0 !important;
      }
    }
    .itemMore {
      text-align: right;
      color: #2abff2;
      padding: 0 5px;
    }
  }
}
</style>
