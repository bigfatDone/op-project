<template>
  <div>
    <el-form :model="form" label-width="120px" ref="contentForm" :rules="rules">
      <el-row>
        <el-col :span="24">
          <el-form-item label="内容名称" prop="name">
            <el-input
              v-model="form.name"
              maxlength="50"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="内容对应型号" prop="productModel">
            <el-input
              v-model="form.productModel"
              maxlength="20"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品分类" prop="category">
            <el-select v-model="form.category" placeholder="请选择产品分类">
              <el-option label="百货电器" value="CDBH"></el-option>
              <el-option label="智能马桶" value="ZNMT"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="所属栏目" prop="bannerIds">
            <el-cascader
              ref="bannersCascader"
              v-model="form.bannerIds"
              :options="columnData"
              @change="handleChangeColumn"
              :props="{ checkStrictly: true, label: 'name', value: 'id' }"
            ></el-cascader>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属标签" prop="labelIds">
            <el-cascader
              ref="labelsCascader"
              v-model="form.labelIds"
              :options="labelData"
              @change="handleChangelabel"
              :props="{ checkStrictly: true, label: 'name', value: 'id' }"
            ></el-cascader>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="文件类型" prop="type">
            <el-radio-group v-model="form.type" @change="form.fileList = []">
              <el-radio label="VIDEO" :disabled="handleType == 'edit'"
                >视频</el-radio
              >
              <el-radio label="PDF" :disabled="handleType == 'edit'"
                >PDF</el-radio
              >
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="说明">
            <el-input
              type="textarea"
              maxlength="200"
              :rows="5"
              show-word-limit
              placeholder="请输入内容"
              v-model="form.remark"
            >
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24"> </el-col>
        <el-form-item
          class="contentWrap"
          label="上传视频："
          prop="fileList"
          v-if="form.type === 'VIDEO'"
        >
          <span>(限1个 限300M以内)</span>
          <op-file-upload
            :maxSize="300"
            :maxLength="1"
            accept="avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
            v-model="form.fileList"
            size="mini"
            business-type="Public"
            sysPlatForm="ASSP"
            businessType="Public"
          ></op-file-upload>
        </el-form-item>
        <el-form-item
          class="contentWrap"
          label="上传PDF："
          prop="fileList"
          v-if="form.type === 'PDF'"
        >
          <span>(限1个 pdf格式 不超过100M)</span>
          <op-file-upload
            :maxSize="100"
            :maxLength="1"
            accept="pdf"
            v-model="form.fileList"
            size="mini"
            business-type="Public"
            sysPlatForm="ASSP"
            businessType="Public"
          ></op-file-upload>
          <!-- :isUpload="startPageType !== 3 && serverType === 'agent'"
              :isDelete="startPageType !== 3 && serverType === 'agent'"
            ></op-file-upload> -->
        </el-form-item>
      </el-row>
      <div class="handleSection">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, watch } from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import consumerSalesService from "@/api/consumerSalesService";
import { MessageBox, Message } from "element-ui";
import library from "./hooks/library.js";

export default defineComponent({
  setup() {
    const route = useRoute();
    const router = useRouter();
    let form = ref({
      name: "",
      bannerIds: "",
      banners: "",
      bannerCodes: "",
      productModel: "",
      category: "",
      labelIds: "",
      labels: "",
      remark: "",
      fileList: [],
      type: "VIDEO"
    });
    let contentForm = ref(null);
    let bannersCascader = ref(null);
    let labelsCascader = ref(null);
    const handleType = ref("creat");
    let rules = ref({
      name: [{ required: true, message: "请填写内容名称", trigger: "blur" }],
      productModel: [
        { required: true, message: "请填写内容对应型号", trigger: "blur" }
      ],
      labelIds: [
        { required: true, message: "请选择所属标签", trigger: "blur" }
      ],
      category: [
        { required: true, message: "请选择产品分类", trigger: "blur" }
      ],
      bannerIds: [
        { required: true, message: "请选择所属栏目", trigger: "blur" }
      ],
      type: [{ required: true, message: "请选择文件类型", trigger: "blur" }],
      fileList: [{ required: true, message: "请上传附件", trigger: "blur" }]
    });
    const save = () => {
      contentForm.value.validate(valid => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(form.value));
          params.bannerIds = params.bannerIds.join(",");
          params.labelIds = params.labelIds.join(",");
          params.ossKey = form.value.fileList[0].url;
          delete params.fileList;
          let url =
            handleType.value === "creat"
              ? ["createContentPage"]
              : ["updateContentPage"];
          consumerSalesService[url](params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
                setTimeout(() => {
                  router.back();
                }, 500);
              }
            })
            .finally(() => {});
        }
      });
    };
    const cancel = () => {
      router.back();
    };
    const { columnData, labelData } = library();
    const handleChangeColumn = (data, selectedData) => {
      let nodesObj = bannersCascader.value.getCheckedNodes(true)[0];
      let bannerCodesList = [];
      let bannerNamesList = [];
      nodesObj.pathNodes.map(item => {
        if (item.data.code != null) {
          bannerCodesList.push(item.data.code);
        }
      });
      nodesObj.pathNodes.map(item => {
        if (item.data.name != null) {
          bannerNamesList.push(item.data.name);
        }
      });
      form.value.banners = bannerNamesList.join("/");
      form.value.bannerCodes = bannerCodesList.join(",");
    };
    const handleChangelabel = data => {
      let nodesObj = labelsCascader.value.getCheckedNodes(true)[0];
      form.value.labels = nodesObj.data.name;
    };
    const getQuery = () => {
      handleType.value = "edit";
      let data = route.query;
      for (var key in form.value) {
        form.value[key] = data[key];
      }
      form.value.labelIds = data.labelIds.split(",");
      form.value.bannerIds = data.bannerIds.split(",");
      form.value.fileList = [{ url: "", name: "" }];
      form.value.fileList[0].url = data.ossKey;
      form.value.fileList[0].filename = data.name;
      form.value.id = data.id;
    };
    onMounted(() => {
      if (route.query.id !== undefined) {
        getQuery();
      }
    });
    return {
      form,
      contentForm,
      cancel,
      save,
      columnData,
      labelData,
      handleChangeColumn,
      handleChangelabel,
      labelsCascader,
      bannersCascader,
      rules,
      handleType
    };
  }
});
</script>

<style lang="scss" scoped>
.handleSection {
  text-align: center;
}
</style>
