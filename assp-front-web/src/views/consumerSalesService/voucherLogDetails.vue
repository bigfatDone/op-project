<template>
  <el-form ref="form" :model="form" label-width="150px" v-loading="loading">
    <el-row>
      <el-col :span="6">
        <el-form-item label="供应商名称:">
          <span class="contentText">{{ data.supplierName }}</span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="供应商编码:">
          <span class="contentText">{{ data.supplierCode }}</span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="接口名称:">
          <span class="contentText">{{ data.interfaceName }}</span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="接口code:">
          <span class="contentText">{{ data.interfaceCode }}</span>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="24">
        <el-form-item label="内部请求参数:">
          <span class="contentText">{{ data.localRequestParam }}</span>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="24">
        <el-form-item label="请求参数:">
          <span class="contentText">{{ data.requestParam }}</span>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="24">
        <el-form-item label="接口返回内容:">
          <span class="contentText">{{ data.responseContent }}</span>
        </el-form-item>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="6">
        <el-form-item label="状态:">
          <span class="contentText">{{ translateStatus(data.status) }}</span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="是否能再次同步:">
          <span
            class="contentText"
            v-text="data.againSync ? '是' : '否'"
          ></span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="创建人:">
          <span class="contentText">{{ data.creator }}</span>
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="创建时间:">
          <span class="contentText">{{ utils.formatDate(data.createDt) }}</span>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { useRoute } from "@/hooks/useVueApi";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";

export default defineComponent({
  setup() {
    let form = ref({});
    let data = ref({});
    const route = useRoute();
    let loading = ref(false);
    const isCollaborative = ref(false);
    const search = id => {
      loading.value = true;
      let ajaxUrl = "logDetail";
      if (isCollaborative.value) {
        ajaxUrl = "getAccessLogDetail";
      }
      consumerSalesService[ajaxUrl]({ id: id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            data.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "SUCCESS":
          text = "成功";
          break;
        case "FAIL":
          text = "失败";
          break;
        default:
          break;
      }
      return text;
    };
    onMounted(() => {
      if (route.query.isCollaborative) {
        isCollaborative.value = route.query.isCollaborative;
      }
      if (route.query.id) {
        search(route.query.id);
      }
    });
    return {
      form,
      loading,
      data,
      translateStatus,
      utils
    };
  }
});
</script>

<style lang="scss" scoped>
.contentText {
  word-break: break-word;
}
</style>
