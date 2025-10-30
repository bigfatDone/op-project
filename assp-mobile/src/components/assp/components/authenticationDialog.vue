<template>
  <div class="authenticationDialog">
    <el-dialog title="所属认证" :visible.sync="dialogVisible" width="100%">
      <el-carousel
        ref="carousel"
        :autoplay="false"
        arrow="always"
        :initial-index="initialIndex"
        indicator-position="outside"
      >
        <el-carousel-item v-for="(item, index) in dataList" :key="index">
          <div class="carouselItem">
            <div>认证名称：{{ item.authName }}</div>
            <div>
              <span>认证勋章：</span>
              <op-file-upload
                v-if="item.authMedal.length"
                key="uploadfile"
                appCode="ASSP"
                accept="jpg,png,jpeg"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                :multiple="true"
                v-model="item.authMedal"
                size="mini"
                :isDelete="false"
                :isUpload="false"
              ></op-file-upload>
            </div>
            <div>
              <span>认证证书：</span>
              <op-file-upload
                v-if="item.authCertificate.length"
                key="uploadfile"
                appCode="ASSP"
                accept="jpg,png,jpeg"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                :multiple="true"
                v-model="item.authCertificate"
                size="mini"
                :isDownload="false"
                :isUpload="false"
                :isDelete="false"
              ></op-file-upload>
            </div>
            <div>
              <span>认证简介：</span><span v-html="item.authProfile"></span>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "authenticationDialog",
  props: {
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      initialIndex: 0
    };
  },
  methods: {
    showDialog(index) {
      this.dialogVisible = true;
      setTimeout(() => {
        this.$refs.carousel.setActiveItem(index);
      }, 0);
    }
  }
};
</script>

<style lang="scss" scoped>
.authenticationDialog {
  .medalImg {
    height: 50px;
    margin-right: 20px;
  }
  .carouselItem {
    height: 500px;
    overflow-x: hidden;
    overflow-y: scroll;
  }
}
</style>
