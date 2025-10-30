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
            <el-form-item label="所属事业部" prop="businessOnlineId">
              <ht-select
                v-model="form.businessOnlineId"
                clearable
                :options="marketClassify"
                @change="clickClassify"
                :props="{ key: 'businessLineId', value: 'businessLine' }"
                placeholder="请选择"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="点将类型" prop="djType">
              <ht-select
                v-model="form.djType"
                placeholder="请选择"
                clearable
                :options="djTypeSelect"
                :props="{ key: 'djType', value: 'djTypeName' }"
                :filterable="true"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="团队名称" prop="teamName">
              <el-input
                v-model="form.teamName"
                placeholder="请输入团队名称"
                maxlength="20"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="团队服务对象:" prop="serviceObject">
              <el-select
                v-model="form.serviceObject"
                placeholder="请选择活动区域"
              >
                <el-option label="经销商人员点将" :value="0"></el-option>
                <el-option label="集团人员点将" :value="1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col>
            <el-form-item label="团队服务项目:" prop="serviceProjects">
              <template>
                <serveProjectManageDialog
                  v-if="form.serviceObject !== undefined"
                  @sentSelectedLists="teamServerProject"
                  :projectScope="form.serviceObject"
                  isShowSearch
                  :djsIdList="form.serviceProjects"
                  :query="{
                    businessLineId: 'OP-CXFZ0'
                  }"
                ></serveProjectManageDialog>
              </template>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col>
            <el-form-item label="团队服务点将师:" prop="djsInfos">
              <template>
                <OpDjsSelect
                  :pageName="'teamManageModalDetails'"
                  @sentSelectedLists="receivedSelectedList"
                  isShowSearch
                  :djsIdList="form.djsInfos"
                  :query="{
                    businessLineId: 'OP-CXFZ0'
                  }"
                ></OpDjsSelect>
              </template>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item label="团队简介" prop="teamProfile" class="editor">
              <el-input
                :rows="5"
                v-model="form.teamProfile"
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
              label="团队介绍"
              prop="teamIntroduction"
              class="editor"
            >
              <op-editor
                v-model="form.teamIntroduction"
                id="oneEdit"
                :height="200"
              ></op-editor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="18">
            <el-form-item label="团队特长" class="editor">
              <op-editor
                v-model="form.teamSpecialty"
                id="twoEdit"
                :height="200"
              ></op-editor>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item label="封面" prop="teamCover">
              <op-file-upload
                accept="jpg,png,jpeg"
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                v-model="form.teamCover"
                :props="propsFn"
                :maxLength="1"
                size="small"
              ></op-file-upload>
              <div>(只能上传图片，只能上传一张，建议尺寸2：1)</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="20">
            <el-form-item
              label="是否推荐:"
              prop="recommend"
              placeholder="请选择"
            >
              <el-select v-model="form.recommend">
                <el-option label="是" :value="1"></el-option>
                <el-option label="否" :value="0"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item
              label="是否上线:"
              prop="onlineStatus"
              placeholder="请选择"
            >
              <el-select v-model="form.onlineStatus">
                <el-option label="是" :value="1"></el-option>
                <el-option label="否" :value="0"></el-option>
              </el-select>
              <div>（上线后，才能在APP展示此团队）</div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <div class="dialog-footer">
            <el-button @click="back()">取 消</el-button>
            <el-button @click="save()" type="primary">保 存</el-button>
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
import OpDjsSelect from "@/components/selector/OpDjSelect.vue";
import serveProjectManageDialog from "@/components/assp/djs/dialog/serveProjectManageDialog.vue";

let that;
export default {
  components: {
    OpEditor,
    HtFileUpload,
    OpFileUpload,
    headback,
    OpDjsSelect,
    serveProjectManageDialog
  },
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
    }
  },
  watch: {
    "form.serviceObject"(val, old) {
      if (val !== old && old !== undefined) {
        this.form.serviceProjects = [];
      }
    }
  },
  data() {
    return {
      form: {
        id: "",
        djType: "",
        djsInfos: [],
        classifyCode: "",
        serviceProjects: [],
        recommend: 0,
        onlineStatus: 1
      },
      caseMaterialsList: [],
      loading: false,
      propsFn: {
        src: "fullPath",
        name: "attachmentName"
      },
      rules: {
        teamName: [{ required: true, message: "必填", trigger: "change" }],
        businessOnlineId: [
          { required: true, message: "必填", trigger: "change" }
        ],
        djType: [{ required: true, message: "必填", trigger: "change" }],
        djsInfos: [{ required: true, message: "必填", trigger: "change" }],
        serviceObject: [{ required: true, message: "必填", trigger: "change" }],
        serviceProjects: [{ required: true, message: "必填", trigger: "blur" }],
        teamProfile: [{ required: true, message: "必填", trigger: "blur" }],
        teamCover: [{ required: true, message: "必填", trigger: "change" }],
        onlineStatus: [{ required: true, message: "必填", trigger: "change" }],
        recommend: [{ required: true, message: "必填", trigger: "change" }]
      },
      dicDjTypeList: [],
      marketClassify: [],
      djType: "",
      businessLineId: "",
      djTypeSelect: []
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
        .get("${portal}/assp/djTeam/v1/getJson?id=" + this.$route.params.id)
        .then(res => {
          if (res.status) {
            let data = res.data.data;
            data.teamCover =
              data.teamCover !== null ? JSON.parse(data.teamCover) : [];
            this.form = data;
            this.clickClassify(this.form.businessOnlineId);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    save() {
      const _this = this;
      _this.$refs["form"].validate(valid => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(this.form));
          params.teamCover =
            params.teamCover && JSON.stringify(params.teamCover);
          req
            .post("${portal}/assp/djTeam/v1/save", params)
            .then(res => {
              if (res.data.status) {
                _this.dialogFormVisible = false;
                _this.$message.success("操作成功");
                _this.back();
              }
            })
            .finally(() => { });
        }
      });
    },
    back() {
      this.$router.go(-1);
    },
    receivedSelectedList(val) {
      let _this = this;
      _this.form.djsInfos = val.map(val => {
        return {
          djsId: val.id,
          djsName: val.fullName
        };
      });
    },
    teamServerProject(val) {
      let _this = this;
      _this.form.serviceProjects = val.map(val => {
        return {
          projectId: val.id,
          projectName: val.name
        };
      });
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          if (this.isDepartmentAdmin) {
            if (this.djTypeSelect[0]) {
              this.djType = this.djTypeSelect[0].djType;
              return;
            }
          }
          this.djType = "";
          return;
        }
      }
      this.djType = "";
      this.djTypeSelect = [];
    },
    getClassify() {
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [0, 1])
        .then(resp => {
          this.marketClassify = resp;
          this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
            this.djsList = resp;
            if (this.marketClassify[0]) {
              this.businessLineId = this.marketClassify[0].businessLineId;
              this.djTypeSelect = this.marketClassify[0].djTypeList;
              if (this.djTypeSelect[0]) {
                this.djType = this.djTypeSelect[0].djType;
              }
            }
          });
        });
    }
  },
  created() {
    this.getClassify();
    that = this;
    if (this.$route.params.id) {
      this.getDetail();
    }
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
