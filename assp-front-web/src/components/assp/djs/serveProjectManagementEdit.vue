<template>
  <div>
    <headback></headback>
    <el-container>
      <el-form
        ref="form"
        :model="form"
        :rules="rules"
        label-width="120px"
        v-loading="loading"
      >
        <el-row>
          <el-col :span="8">
            <el-form-item label="服务项目名称:">
              <span>{{ form.name }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="所属事业部:">
              <span>{{ form.classifyName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="点将类型:">
              <span>{{ form.djType | transDjType }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="项目所属组织:">
              <span>{{ form.projectOrg | translateprojectOrg }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属分类:">
              <span>{{ form.category }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="项目服务对象:">
              <span
                v-text="form.projectScope ? '经销商人员' : '集团人员'"
              ></span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="是否为项目点将:">
              <span v-text="form.whetherProject ? '是' : '否'"></span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8" v-if="form.classifyCode === 'OP-CXFZ0'">
            <el-form-item label="所属流程:">
              <span>{{ form.flowKey | transFlow }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="是否上线:">
              <span v-if="form.status === 1">已上线</span>
              <span v-else>已下线</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="所属点将师:">
              {{ formatDjsName(form.djsIdList) }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item label="项目介绍" prop="projectDesc" class="editor">
              <el-input
                :rows="5"
                v-model="form.projectDesc"
                type="textarea"
                maxlength="500"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item
              :label="isCX ? '模式简介:' : '价值'"
              prop="modelDesc"
              class="editor"
            >
              <op-editor
                v-if="isCX"
                v-model="form.modelDesc"
                id="oneEdit"
                :height="200"
              ></op-editor>
              <el-input
                v-else
                :rows="5"
                v-model="form.modelDesc"
                type="textarea"
                maxlength="1000"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item
              :label="isCX ? '项目收益:' : '介绍'"
              prop="marketEarning"
              class="editor"
            >
              <op-editor
                v-model="form.marketEarning"
                id="twoEdit"
                :height="200"
              ></op-editor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item
              :label="isCX ? '项目案例:' : '案例'"
              prop="projectCaseDesc"
              class="editor"
            >
              <op-editor
                v-model="form.projectCaseDesc"
                id="projectCaseDesc"
                :height="200"
              ></op-editor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item :label="isCX ? '项目附件:' : '附件'" prop="demoDesc">
              <div>
                （可上传PDF文件/图片/视频，图片支持jpg/png/jpeg格式,尺寸建议720*360,总共最多只支持上传10个；每个不超过300M。视频建议格式mp4，编码h264，分辨率1028：720。
                图片建议大小10M，PDF建议大小100M）
              </div>
              <op-file-upload
                appCode="ASSP"
                accept="pdf,jpg,png,jpeg,mp4,mov,m4v,3gp,3g2,wmv,avi,asf,rm,rmvb,flv,mpeg,mpg"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                :multiple="true"
                v-model="form.demoDesc"
                :maxLength="10"
                :maxSize="300"
                size="small"
              ></op-file-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item
              label="是否需要开启首页广告:"
              prop="homeAd"
              label-width="180px"
            >
              <el-switch
                v-model="form.homeAd"
                :active-value="1"
                :inactive-value="0"
              >
              </el-switch>
              <div>(只能上传一图片，建议尺寸2：1)</div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item v-if="form.homeAd" prop="attachments">
              <op-file-upload
                accept="pdf,jpg,png,jpeg"
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                v-model="form.attachments"
                :props="propsFn"
                :maxLength="1"
                size="small"
              ></op-file-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="isCX">
          <el-col :span="20">
            <el-form-item label="封面：" prop="projectCover">
              <op-file-upload
                accept="pdf,jpg,png,jpeg"
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                v-model="form.projectCover"
                :props="propsFn"
                :maxLength="1"
                size="small"
              ></op-file-upload>
              <div>(只能上传图片，只能上传一图片，建议尺寸2：1)</div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-if="isCX">
          <el-col :span="20">
            <el-form-item label="是否置顶:" prop="top" placeholder="请选择">
              <el-select v-model="form.top">
                <el-option label="是" :value="1"></el-option>
                <el-option label="否" :value="0"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <div class="dialog-footer">
            <el-button @click="cancel()">取 消</el-button>
            <el-button @click="confirm()" type="primary">保 存</el-button>
          </div>
        </el-row>
      </el-form>
    </el-container>
  </div>
</template>

<script>
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import req from "@/request.js";
import utils from "@/utils.js";
import { OpFileUpload } from "@oppein/oppein-component";
import headback from "@/components/headback";

let that;
export default {
  components: { OpEditor, HtFileUpload, OpFileUpload, headback },
  name: "serveProjectManagementEdit",
  filters: {
    transDjType(val) {
      if (that.dicDjTypeList && that.dicDjTypeList.length) {
        for (let i = 0; i < that.dicDjTypeList.length; i++) {
          if (that.dicDjTypeList[i].key == val)
            return that.dicDjTypeList[i].name;
        }
      }
      return "";
    },
    transFlow(val) {
      let flow = "";
      switch (val) {
        case "cxfzbxsf":
          flow = "先收费-经销商";
          break;
        case "cxfzbhsf":
          flow = "后收费-经销商";
          break;
        case "jxsxmdj":
          flow = "项目点将-经销商";
          break;
        case "jtnbdj":
          flow = "集团内部点将-集团";
          break;
        default:
          break;
      }
      return flow;
    },
    translateprojectOrg(val) {
      if (val !== "" && val !== null) {
        let lists = val.split(",").map(Number);
        let belongOrg = [
          {
            name: "创新发展",
            key: 0
          },
          {
            name: "终端商场",
            key: 1
          },
          {
            name: "集团内部",
            key: 2
          },
          {
            name: "集团外部",
            key: 3
          }
        ];
        let orgArr = [];
        lists.forEach(list => {
          orgArr.push(belongOrg.find(item => item.key === list).name);
        });
        return orgArr.join(",");
      }
    }
  },
  data() {
    return {
      form: {
        id: "",
        name: "",
        content: "",
        homeAd: false,
        attachments: [],
        demoDesc: [],
        homeAdImg: "",
        modelDesc: "",
        projectDesc: "",
        marketEarning: "",
        projectCaseDesc: "",
        classifyName: "",
        djType: "",
        top: 0,
        category: "",
        projectScope: "",
        projectOrg: "",
        whetherProject: "",
        flowKey: "",
        djsIdList: [],
        classifyCode: "",
        projectCover: [],
        status: null
      },
      caseMaterialsList: [],
      loading: false,
      propsFn: {
        src: "fullPath",
        name: "attachmentName"
      },
      rules: {
        attachments: [
          { required: true, message: "请上传首页广告", trigger: "change" }
        ],
        marketEarning: [
          { required: true, message: "请输入商场收益", trigger: "blur" }
        ],
        modelDesc: [
          { required: true, message: "请输入模式简介", trigger: "blur" }
        ],
        projectCaseDesc: [
          { required: false, message: "请填写案例", trigger: "change" }
        ],
        demoDesc: [
          { required: false, message: "请上传附件", trigger: "change" }
        ],
        top: [{ required: true, message: "请选择是否置顶", trigger: "change" }]
      },
      dicDjTypeList: []
    };
  },
  computed: {
    isZZ() {
      return this.form.classifyCode === "OP-ZZAO";
    },
    isCX() {
      return this.form.classifyCode === "OP-CXFZ0";
    }
  },
  methods: {
    uploadSuccess(data) {
      this.caseMaterialsList.push(data.file);
    },
    getDetail() {
      this.loading = true;
      req
        .get(
          "${portal}/assp/serviceProject/v1/getDetail?id=" +
            this.$route.params.id
        )
        .then(res => {
          if (res.status) {
            let data = res.data.data;
            let keys = Object.keys(data);
            keys.forEach(item => {
              if (this.form[item] !== undefined) {
                this.form[item] = data[item];
              }
            });
            this.form.top === null
              ? (this.form.top = 0)
              : (this.form.top = this.form.top);
            this.form.attachments[0] =
              this.form.homeAdImg && this.form.homeAdImg != "0"
                ? { fullPath: this.form.homeAdImg }
                : (this.form.attachments = []);
            this.form.demoDesc =
              this.form.demoDesc !== null ? JSON.parse(this.form.demoDesc) : [];
            this.form.projectCover =
              this.form.projectCover !== null
                ? JSON.parse(this.form.projectCover)
                : [];
            if (this.form.classifyCode === "OP-ZZAO") {
              this.rules.projectCaseDesc[0].required = true;
              this.rules.demoDesc[0].required = true;
              this.rules.modelDesc[0].message = "请输入价值";
              this.rules.marketEarning[0].message = "请输入介绍";
            }
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    confirm() {
      const _this = this;
      _this.$refs["form"].validate(valid => {
        if (valid) {
          // let params = JSON.parse(JSON.stringify(_this.form));
          // let params = utils.deepClone(_this.form);
          let params = {
            id: "",
            name: "",
            content: "",
            homeAd: false,
            demoDesc: [],
            homeAdImg: "",
            modelDesc: "",
            projectDesc: "",
            marketEarning: "",
            projectCaseDesc: "",
            classifyName: "",
            djType: "",
            top: null,
            category: "",
            projectScope: "",
            whetherProject: "",
            projectOrg: "",
            flowKey: "",
            djsIdList: [],
            classifyCode: "",
            projectCover: ""
          };
          for (const key in params) {
            if (_this.form[key] !== "") {
              params[key] = _this.form[key];
            } else {
              delete params[key];
            }
          }
          params.homeAdImg =
            _this.form.attachments.length &&
            _this.form.attachments[0].fullPath != "0"
              ? _this.form.attachments[0].fullPath
              : "";
          params.demoDesc =
            _this.form.demoDesc && JSON.stringify(_this.form.demoDesc);
          params.projectCover =
            _this.form.projectCover && JSON.stringify(_this.form.projectCover);
          req
            .post("${portal}/assp/serviceProject/v1/save", params)
            .then(res => {
              if (res.data.status) {
                _this.dialogFormVisible = false;
                _this.$message.success("操作成功");
                _this.cancel();
              }
            })
            .finally(() => {});
        }
      });
    },
    cancel() {
      this.$router.push("/serveProjectManagement");
    },
    formatDjsName(list) {
      let nameLists = [];
      list.forEach(item => {
        nameLists.push(item.djsName);
      });
      return nameLists.join("；");
    }
  },
  created() {
    that = this;
    this.getDetail();
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.dicDjTypeList = res["djlx"];
    });
  }
};
</script>

<style scoped lang="scss">
.el-container {
  padding: 20px;
}
::v-deep {
  .el-form {
    width: 100%;
  }
  .editor .el-form-item__content {
    z-index: 1;
  }
}
#editor {
  .w-e-text-container {
    height: 200px !important;
  }
  .w-e-text {
    min-height: 200px !important;
  }
}
.dialog-footer {
  text-align: center;
}
</style>
