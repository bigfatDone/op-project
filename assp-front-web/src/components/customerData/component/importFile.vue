<template>
  <el-dialog
    title="导入"
    :visible.sync="dialogVisible"
    width="600px"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <el-form>
      <el-form-item label="模板品类">
        <el-select
          v-model="urlHref"
          placeholder="请选择品类"
          style="width: 200px;"
        >
          <el-option
            v-for="item in urlList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
        <div class="download-template">
          <a downloadFile :href="urlHref">下载模板</a>
        </div>
      </el-form-item>
      <el-form-item required label="上传文件">
        <op-file-upload
          key="uploadfile"
          appCode="ASSP"
          accept="csv,xls,xlsx"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          :multiple="false"
          v-model="fileList"
          :maxLength="1"
          :maxSize="200"
          size="small"
        ></op-file-upload>
        <div class="el-upload__tip">
          支持格式为 xlsx、xls、csv 文件，大小不超过200MB
        </div>
      </el-form-item>
    </el-form>

    <!-- 数据处理方式 -->
    <div class="data-process">
      <h4>数据处理方式</h4>
      <el-radio-group v-model="importType">
        <el-radio label="APPEND" class="radio_item"
          >默认添加
          <div class="radio_msg">（仅导入增量，不影响历史数据）</div></el-radio
        >
        <el-radio label="OVERWRITE" class="radio_item"
          >按品类和月份批量覆盖导入
          <div class="radio_msg">
            （根据导入表格的品类和统计月份覆盖历史数据）
          </div></el-radio
        >
      </el-radio-group>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import customerData from "@/api/customerData";
export default {
  data() {
    return {
      urlHref:
        "https://mtdsosscdn.oppein.com/comprehensive/survey/%E5%8D%AB%E6%B5%B4.xlsx",
      urlList: [
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E5%8D%AB%E6%B5%B4.xlsx",
          label: "卫浴"
        },
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E6%9C%A8%E9%97%A8.xlsx",
          label: "木门"
        },
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E6%A9%B1%E6%9F%9C.xlsx",
          label: "橱柜"
        },
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E8%BD%AF%E8%A3%85.xlsx",
          label: "软装"
        },
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E9%87%91%E5%B1%9E%E9%97%A8%E7%AA%97.xlsx",
          label: "金属门窗"
        },
        {
          value:
            "https://mtdsosscdn.oppein.com/comprehensive/survey/%E9%9B%86%E6%88%90%E5%AE%B6%E5%B1%85.xlsx",
          label: "集成家居"
        }
      ],
      dialogVisible: false,
      fileList: [],
      importType: "APPEND"
    };
  },
  methods: {
    // 打开弹窗
    openDialog() {
      this.dialogVisible = true;
    },
    // 提交上传
    handleSubmit() {
      console.log(this.fileList);
      if (this.fileList.length === 0) {
        return this.$message.warning("请先选择上传文件");
      }
      // 这里添加实际的上传逻辑
      this.fileSelected();
    },
    fileSelected() {
      console.log(this.fileList[0]);
      let formData = {
        fileUrl: this.fileList[0].fullPath,
        ossKey: this.fileList[0].ossKey,
        fileName: this.fileList[0].filename
      };
      const loading = this.$loading({
        lock: true,
        text: "正在验证是否改变字段",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      customerData
        .validateImport(formData)
        .then(res => {
          console.log(res);
          if (res.status == 200) {
            if (res.data.code == 100000) {
              setTimeout(() => {
                this.handleUpload(formData);
              }, 200);
            } else if (res.data.code == 130001) {
              this.$confirm(
                res.data.message || "字段有修改。",
                "是否新增(当前新增字段不会保存)",
                {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning",
                  customClass: "confirm-dialog",
                  distinguishCancelAndClose: true,
                  closeOnClickModal: false
                }
              ).then(() => {
                this.handleUpload(formData);
              });
            }
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    handleUpload(formData) {
      formData.importType = this.importType;
      const loading = this.$loading({
        lock: true,
        text: "正在导入客情调查数据",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      customerData
        .importData(formData)
        .then(res => {
          if (res.status == 200 && res.data.status) {
            this.$message.success(
              "导入成功，请等待服务器处理，处理结果在“导入文件列表”"
            );
            this.dialogVisible = false;
            this.$emit("refresh");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    // 关闭弹窗
    handleClose() {
      this.fileList = [];
      this.importType = "APPEND";
    }
  }
};
</script>

<style scoped>
.upload-demo {
  margin-bottom: 20px;
}
.upload-demo >>> .el-upload-dragger {
  width: 560px;
  height: 180px;
  padding: 40px 20px;
  border: 2px dashed #ddd;
}
.el-upload__tip {
  color: #999;
  font-size: 12px;
  margin-left: 100px;
}
.data-process {
  margin: 20px 0;
}
.data-process h4 {
  margin-bottom: 10px;
  color: #333;
}
.download-template {
  display: inline-block;
  margin-left: 20px;
}
.download-template a {
  cursor: pointer;
  color: #409eff;
  text-decoration: none;
}
.radio_item {
  width: 200px;
  display: inline-block;
}
.radio_msg {
  padding-left: 10px;
  line-height: 16px;
  font-size: 12px;
}
</style>
