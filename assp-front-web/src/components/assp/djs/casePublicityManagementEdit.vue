<template>
  <el-container>
    <el-form
      ref="form"
      :model="form"
      :rules="rules"
      label-width="130px"
      v-loading="loading"
    >
      <el-row>
        <el-col :span="24">
          <el-form-item label="所属事业部:" prop="classifyCode">
            <ht-select
              v-model="form.classifyCode"
              clearable
              style="display: inline-block;"
              :options="marketClassify"
              :permission="businessLineIdPermission"
              :props="{ key: 'belongMarketClassify', value: 'name' }"
              placeholder="请选择"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="案例名称:" prop="name">
            <el-input
              v-model="form.name"
              maxlength="20"
              clearable
              show-word-limit
              placeholder="请输入案例名称"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row v-if="isShowDjsSelect">
        <el-col :span="8">
          <el-form-item label="所属点将师:" prop="djsIds">
            <op-djs-select
              @sentSelectedLists="receivedSelectedList"
              :djsIdList="form.djsIds"
              :isShowSearch="true"
              :query="{
                businessLineId: form.classifyCode
              }"
            ></op-djs-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="18">
          <el-form-item label="案例简介:" prop="introduction" class="editor">
            <op-editor
              v-model="form.introduction"
              id="introduction"
              :height="200"
            ></op-editor>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="案例附件:" prop="attachments">
            <p class="tips">
              (可上传PDF文件/图片/视频，图片支持jpg/png/jpeg格式,尺寸建议720*360,总共最多只支持上传10个；每个不超过300M。视频建议格式mp4，编码h264，分辨率1028：720。
              图片建议大小10M，PDF建议大小100M）
            </p>
            <op-file-upload
              appCode="ASSP"
              accept="pdf,jpg,png,jpeg,mp4,mov,m4v,3gp,3g2,wmv,avi,asf,rm,rmvb,flv,mpeg,mpg"
              subAppCode="ASSPPC001"
              sysPlatForm="ASSP"
              businessType="Public"
              :multiple="true"
              v-model="form.attachments"
              :maxLength="10"
              :maxSize="300"
              size="small"
            ></op-file-upload>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="案例封面:" prop="cover">
            <p class="tips">
              （只能上传一张图片，建议尺寸2：1）
            </p>
            <op-file-upload
              appCode="ASSP"
              accept="jpg,png,jpeg"
              subAppCode="ASSPPC001"
              sysPlatForm="ASSP"
              businessType="Public"
              :multiple="true"
              v-model="form.cover"
              :maxLength="1"
              size="small"
            ></op-file-upload>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="20">
          <el-form-item label="是否为推荐案例:" prop="recommend">
            <el-select v-model="form.recommend" placeholder="请选择">
              <el-option label="否" :value="0"></el-option>
              <el-option label="是" :value="1"></el-option>
            </el-select>
            <p class="tips">（设置为推荐案例，将在首页推荐案例下展示）</p>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="20">
          <el-form-item label="首页轮播图:" prop="whetherBanner">
            <el-switch
              v-model="form.whetherBanner"
              :active-value="1"
              :inactive-value="0"
            >
            </el-switch>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row v-if="form.whetherBanner">
        <el-col :span="20">
          <el-form-item prop="banner">
            <p class="tips">
              （只能上传一张图片，建议尺寸2：1）
            </p>
            <op-file-upload
              accept="jpg,png,jpeg"
              appCode="ASSP"
              subAppCode="ASSPPC001"
              sysPlatForm="ASSP"
              businessType="Public"
              v-model="form.banner"
              :props="propsFn"
              :maxLength="1"
              size="small"
            ></op-file-upload>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="20">
          <el-form-item label="是否上线:" prop="status">
            <el-select v-model="form.status" placeholder="请选择">
              <el-option label="否" :value="0"></el-option>
              <el-option label="是" :value="1"></el-option>
            </el-select>
            <p class="tips">（上线后，才能在首页展示此案例）</p>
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
</template>

<script>
import { mapState } from "vuex";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import req from "@/request.js";
import { OpFileUpload } from "@oppein/oppein-component";
import OpDjsSelect from "@/components/selector/OpDjSelect.vue";

export default {
  components: { OpEditor, HtFileUpload, OpFileUpload, OpDjsSelect },
  name: "casePublicityManagementEdit",
  data() {
    return {
      isShowDjsSelect: true,
      businessLineIdPermission: "w",
      form: {
        id: "",
        classifyCode: "", // 事业部
        classifyName: "", // 事业部名称
        name: "", // 案例名称
        introduction: "", // 案例简介
        cover: [], // 案例封面
        djsIds: [], // 点将师
        attachments: [], // 案例附件
        banner: [], // 首页轮播图
        whetherBanner: null, // 是否首页轮播图
        recommend: 0, // 是否推荐
        status: 1 // 是否上线
      },
      caseMaterialsList: [],
      loading: false,
      propsFn: {
        src: "fullPath",
        name: "attachmentName"
      },
      rules: {
        classifyCode: [
          { required: true, message: "请选择所属事业部", trigger: "blur" }
        ],
        name: [{ required: true, message: "请输入案例名称", trigger: "blur" }],
        djsIds: [
          {
            type: "array",
            required: true,
            message: "请选择所属点将师",
            trigger: "change"
          }
        ],
        cover: [{ required: true, message: "请上传案例封面", trigger: "blur" }],
        recommend: [
          { required: true, message: "请选择是否为推荐案例", trigger: "blur" }
        ],
        status: [
          { required: true, message: "请选择是否上线", trigger: "blur" }
        ],
        banner: [
          { required: false, message: "请上传首页轮播图", trigger: "change" }
        ]
      }
    };
  },
  computed: {
    ...mapState({
      marketClassify: state => state.dj.marketClassify
    })
  },
  mounted() {
    if (this.marketClassify && this.marketClassify.length === 1) {
      this.form.classifyCode = this.marketClassify[0].value;
      this.businessLineIdPermission = "r";
    }
  },
  watch: {
    "form.whetherBanner"(nval, oval) {
      this.rules.banner[0].required = !!nval;
    }
  },
  methods: {
    receivedSelectedList(val) {
      let _this = this;
      _this.form.djsIds = val.map(val => {
        return {
          djsId: val.id,
          djsName: val.fullName
        };
      });
    },
    uploadSuccess(data) {
      this.caseMaterialsList.push(data.file);
    },
    getDetail() {
      if (this.$route.params.id === "0") return;
      this.isShowDjsSelect = false; // 暂时不展示点将师选择，等数据请求回来再展示
      this.businessLineIdPermission = "r";
      this.loading = true;
      this.getDjsList(); // 点将师列表
      req
        .get(
          "${portal}/assp/casePromotion/v1/getJson?id=" + this.$route.params.id
        )
        .then(res => {
          if (res.status) {
            let data = res.data.data;
            let keys = Object.keys(data);
            keys.forEach(key => {
              if (
                this.form[key] !== undefined &&
                data[key] !== "" &&
                key !== "djsIds"
              ) {
                if (["cover", "banner", "attachments"].includes(key)) {
                  this.form[key] = JSON.parse(data[key]);
                } else {
                  this.form[key] = data[key];
                }
              }
            });
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getDjsList() {
      const postData = {
        pageBean: {
          page: 1,
          pageSize: 20
        },
        querys: [
          {
            property: "business_id",
            value: this.$route.params.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      req
        .post("${portal}/assp/djsBusinessRelation/v1/getDjsList", postData)
        .then(res => {
          if (res.status) {
            this.isShowDjsSelect = true;
            let data = res.data.rows;
            this.form.djsIds = data.reduce((prev, cur) => {
              prev.push({
                djsId: cur.id,
                djsName: cur.fullName
              });
              return prev;
            }, []);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    confirm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          let params = {};
          Object.keys(this.form).map(key => {
            // 0 可以提交
            if (this.form[key] !== "") {
              if (["cover", "banner", "attachments"].includes(key)) {
                params[key] = JSON.stringify(this.form[key]);
              } else {
                params[key] = this.form[key];
              }
            }
          });
          params.djsIds = this.form.djsIds.extractByKey("djsId");
          params.classifyName = this.marketClassify.filter(_ => {
            return _.value === this.form.classifyCode;
          })[0].name;
          let _this = this;
          req
            .post("${portal}/assp/casePromotion/v1/save", params)
            .then(res => {
              if (res.data.status) {
                this.$message.success("操作成功");
                this.cancel();
              }
            })
            .finally(() => {});
        }
      });
    },
    cancel() {
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.name != "casePublicityManagementEdit";
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
      this.$router.push("/casePublicityManagement");
    }
  },
  created() {
    this.getDetail();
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
.tips {
  font-size: 12px;
  color: gray;
  margin: 0;
}
</style>
