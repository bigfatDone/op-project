<template>
  <el-dialog
    custom-class="appendComment"
    title="追加评论"
    :visible.sync="dialogVisible"
    width="80%"
    top="8vh"
    @close="onShow(false)"
  >
    <div class="flex">
      <div class="left">
        <img
          :src="userPhoto"
          style="object-fit: contain;max-width:100%;"
          @click="$refs.case.update()"
        />
      </div>
      <div class="right">
        <p>{{ row.SUBJECT_ }}</p>
        <p v-if="djsInfo">
          满意度:{{ djsInfo.satisfaction || "-" }}分
          <el-rate
            v-if="djsInfo.satisfaction"
            v-model="djsInfo.satisfaction"
            disabled
            style="display: inline-block;margin-left:8px;"
          >
          </el-rate>
        </p>
      </div>
    </div>
    <h3 v-if="djsInfo">
      请您对点将师<span style="color:orange">{{ djsInfo.fullName }}</span
      >进行评价
    </h3>
    <el-form
      :model="appendComment"
      :rules="rules"
      ref="appendComment"
      label-width="160px"
    >
      <el-form-item label="点将成效(效果):" prop="djsEffect">
        <el-radio-group v-model="appendComment.djsEffect">
          <el-radio
            v-for="(item, index) in scoreList"
            style="line-height: 2;margin-right: 50px;margin-left: 0"
            :key="index"
            :label="item.value"
            >{{ item.label }}</el-radio
          >
        </el-radio-group>
      </el-form-item>
      <el-form-item
        label="点将人员的专业性(技能、效率、态度):"
        prop="djsProfession"
      >
        <el-radio-group v-model="appendComment.djsProfession">
          <el-radio
            v-for="(item, index) in scoreList"
            style="line-height: 2;margin-right: 50px;margin-left: 0"
            :key="index"
            :label="item.value"
            >{{ item.label }}</el-radio
          >
        </el-radio-group>
      </el-form-item>
      <el-form-item label="服务支持满意度:" prop="serviceSupportSatisfaction">
        {{ serviceSupportSatisfaction }}
      </el-form-item>
      <div class="tips-wrap">
        <EipFont>
          <p>温馨提示（点击下方图片查看详情）：</p>
          <img
            style="max-height: 300px;max-width:100%"
            src="http://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/djTips/yunpai.png"
            alt=""
          />
        </EipFont>
      </div>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="submitForm('appendComment')"
        >确认</el-button
      >
      <el-button @click="onShow(false)">取消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import EipFont from "@/components/eipControl/EipFont.vue";
export default {
  props: {
    row: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    EipFont
  },
  data() {
    return {
      tipsInfo: {
        "OP-CG0": {
          email: "opcgyx@oppein.com"
        },
        "OP-YG0": {
          email: "opjcyxfw.oppein.com"
        },
        "OP-CXFZ0": {
          email: "188365514@qq.com"
        }
      },
      scoreList: [
        {
          label: "非常满意（远超预期）",
          value: 5
        },
        {
          label: "满意（达成预期）",
          value: 4
        },
        {
          label: "基本满意（略低于预期）",
          value: 3
        },
        {
          label: "不太满意（与预期有一定差距）",
          value: 2
        },
        {
          label: "非常不满意（远低于预期）",
          value: 1
        }
      ],
      appendComment: {
        instId: "",
        orgNo: "",
        orgName: "",
        djType: "",
        djsId: "",
        evaluationType: 0, // 是否首评 1 是 0 否
        evaluationMode: "1",
        djsProfession: "",
        djsEffect: "",
        score: ""
      },
      permission: {
        djsProfession: false,
        djsEffect: false
      },
      rules: {
        djsProfession: [
          {
            required: true,
            message: "请评价点将人员的专业性(技能、效率、态度)",
            trigger: "change"
          }
        ],
        djsEffect: [
          { required: true, message: "请评价点将成效(效果)", trigger: "change" }
        ]
      },
      djsInfo: null,
      userPhoto: "",
      dialogVisible: false
    };
  },
  watch: {},
  computed: {
    serviceSupportSatisfaction() {
      let percent = this.row.score_weight
        ? this.row.score_weight.split(",")
        : [0.5, 0.5];
      return (
        this.appendComment.djsEffect * percent[0] +
        this.appendComment.djsProfession * percent[1]
      ).toFixed(2);
    }
  },
  created() {},
  methods: {
    onShow(isShow) {
      this.dialogVisible = isShow;
      if (!this.row.DJS_ID_) {
        this.$message.warning("请重试");
        return;
      }
      this.appendComment.instId = this.row.ID_;
      this.appendComment.orgNo = this.row.ORG_ID_;
      this.appendComment.orgName = this.row.ORG_NAME_;
      this.appendComment.djType = this.row.DJS_TYPE_;
      this.appendComment.djsId = this.row.DJS_ID_;
      if (isShow) {
        this.getData();
        this.$refs.appendComment && this.$refs.appendComment.resetFields();
      }
    },
    getData() {
      this.$store
        .dispatch("dj/getDjsInfo", { id: this.row.DJS_ID_ })
        .then(res => {
          if (res) {
            this.djsInfo = res.djsInfo;
            this.userPhoto = this.djsInfo.photo
              ? req.getContext().oss + this.djsInfo.photo
              : "/img/u833.png";
          }
        });
    },
    submitForm(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          this.appendComment.score = this.serviceSupportSatisfaction;
          this.$store
            .dispatch("dj/saveDjsComment", this.appendComment)
            .then(res => {
              if (res.status) {
                this.$emit("onSuccess");
                this.onShow(false);
                this.$message({
                  message: "谢谢您的评价，我们已经收到！",
                  type: "success",
                  duration: 1500
                });
              }
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    }
  }
};
</script>
<style scoped lang="scss">
.flex {
  display: flex;
  align-items: center;
  .left {
    width: 80px;
    height: 80px;
    margin-right: 15px;
    overflow: hidden;
    display: block;
    background: #f5f7fa;
  }
  .right {
    flex: 1;
  }
}
.tips-wrap {
  padding: 15px;
  background-color: #f8f8f8;
  border-radius: 15px;
  margin-bottom: 15px;
  .orange {
    color: #f60;
  }
  ul {
    padding-left: 30px;
    li {
      list-style: decimal;
    }
  }
}
::v-deep .appendComment .el-dialog__body {
  max-height: 70vh;
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>
