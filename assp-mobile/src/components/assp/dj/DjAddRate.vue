<template>
  <div class="rate">
    <HeaderBar> <span slot="title">追加评价</span> </HeaderBar>
    <div class="djsInfo">
      <div class="imgAndSubject">
        <img
          class="images"
          :src="`${ossPath}${djsInfo.photo}`"
          alt=""
          @error="imgError('/img/u833.png')"
        />
        <div class="subject">{{ $route.query.instSubject }}</div>
      </div>
      <div class="allGrade">
        <span class="grade">{{ djsInfo.satisfaction }}分</span>
        <el-rate
          class="elRate"
          :disabled="true"
          :colors="['#F59A23', '#F59A23', '#F59A23']"
          disabled-void-color="#ccc"
          v-model="djsInfo.satisfaction"
        ></el-rate>
      </div>
      <div class="msg">
        <span>请您对点将师</span>
        <span class="op-color">{{ djsInfo.fullName }}</span>
        <span>进行追加评价</span>
      </div>
    </div>
    <van-form class="rateForm" ref="rateForm">
      <van-field
        name="radio"
        label="点将成效(效果)"
        required
        :rules="[
          {
            required: true,
            validator: () => valProfession('zyx'),
            message: messageFilter('zyx')
          }
        ]"
      >
        <template #input>
          <van-radio-group v-model="params.zyx" icon-size="16" class="w-full">
            <van-cell v-for="(item, index) in rateList" :key="index">
              <van-radio :name="item.value">{{ item.name }}</van-radio>
            </van-cell>
          </van-radio-group>
          <van-field
            v-if="showReason('zyx')"
            class="w-full input-border"
            v-model="params.zyxReason"
            placeholder="请填写原因"
            show-word-limit
            type="textarea"
            maxlength="500"
            rows="3"
            autosize
          />
        </template>
      </van-field>
      <van-field
        name="radio"
        label="点将人员的专业性(技能、效率、态度)"
        required
        :rules="[
          {
            required: true,
            validator: () => valProfession('jsx'),
            message: messageFilter('jsx')
          }
        ]"
      >
        <template #input>
          <van-radio-group v-model="params.jsx" icon-size="16" class="w-full">
            <van-cell v-for="(item, index) in rateList" :key="index">
              <van-radio :name="item.value">{{ item.name }}</van-radio>
            </van-cell>
          </van-radio-group>
          <van-field
            v-if="showReason('jsx')"
            class="w-full input-border"
            v-model="params.jsxReason"
            placeholder="请填写原因"
            show-word-limit
            type="textarea"
            maxlength="500"
            rows="3"
            autosize
          />
        </template>
      </van-field>
      <van-field name="input" label="请您对点将师进行评价：">
        <template #input>
          <van-field
            class="w-full input-border"
            v-model="params.content"
            placeholder="可在这里输入您的评价"
            show-word-limit
            type="textarea"
            maxlength="1000"
            rows="3"
            autosize
          />
        </template>
      </van-field>
      <div class="tips">
        <EipFont>
          <p>温馨提示（点击下方图片查看详情）：</p>
          <img
            style="max-height: 300px;max-width:100%"
            src="http://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/djTips/yunpai.png"
            alt=""
          />
        </EipFont>
      </div>
    </van-form>
    <div class="submitBox">
      <van-button
        class="submitBtn"
        size="large"
        native-type="submit"
        :loading="loading"
        @click="onSubmit"
        >发表评价</van-button
      >
    </div>
  </div>
</template>

<script>
import { imgError } from "@/mixins/imgError.js";
import EipFont from "@/components/eipControl/EipFont.vue";
import Vue from "vue";
import req from "@/request.js";
import { Rate, Toast } from "vant";
import { Form } from "vant";
import { Field } from "vant";
Vue.use(Form);
Vue.use(Field);
Vue.use(Rate);
Vue.use(Toast);
export default {
  mixins: [imgError],
  name: "DjAddRate",
  components: {
    EipFont
  },
  data() {
    return {
      ossPath: window.context.oss,
      loading: false,
      params: {
        zyx: "",
        zyxReason: "",
        jsx: "",
        jsxReason: "",
        content: ""
      },
      paramAlias: {
        zyx: "djsEffect",
        zyxReason: "effectReason",
        jsx: "djsProfession",
        jsxReason: "professionReason",
        content: "content"
      },
      rateList: [
        { name: "非常满意（远超预期）", value: "5" },
        { name: "满意（达成预期）", value: "4" },
        { name: "基本满意（略低于预期）", value: "3" },
        { name: "不太满意（与预期有一定差距）", value: "2" },
        { name: "非常不满意（远低于预期）", value: "1" }
      ],
      djsInfo: {},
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
      }
    };
  },
  created() {
    this.getDjsInfo();
  },

  methods: {
    // 获取点将师信息
    getDjsInfo() {
      req
        .get(
          "${portal}/assp/djsInfo/v1/getJson?id=" +
            this.$route.query.djsId +
            "&associated=true"
        )
        .then(res => {
          this.djsInfo = res.data.djsInfo;
          this.$nextTick(() => {
            console.dir(document.querySelector(".djsInfo").clientHeight); // rateForm
            console.dir(document.querySelector(".rateForm").offsetTop);
            const rateFormOffsetTop = document.querySelector(".rateForm")
              .offsetTop;
            document.querySelector(
              ".rateForm"
            ).style.height = `calc(100vh - ${rateFormOffsetTop}px - 74px)`;
          });
        });
    },
    valProfession(type) {
      const choices = ["5", "1"];
      return choices.some(i => this.params[type] === i)
        ? !!this.params[type + "Reason"]
        : !!this.params[type];
    },
    messageFilter(type) {
      const choices = ["5", "1"];
      return choices.some(i => this.params[type] === i)
        ? "请填写原因"
        : "请给点将师评分";
    },
    showReason(type) {
      const choices = ["5", "1"];
      return choices.some(i => this.params[type] === i);
    },
    onSubmit() {
      const params = {
        evaluationMode: "1",
        evaluationType: 0,
        instId: this.$route.query.instId,
        djType: this.$route.query.djType,
        djsId: this.$route.query.djsId,
        orgNo: this.$route.query.orgNo,
        orgName: this.$route.query.orgName
      };
      Object.keys(this.params).forEach(key => {
        if (this.params[key]) {
          params[this.paramAlias[key]] = this.params[key];
        }
      });
      this.loading = true;
      req
        .post("${portal}/assp/djsComment/v1/save", params)
        .then(res => {
          if (res.data.status) {
            this.$message.success("谢谢您的评价，我们已经收到！");
            this.$router.go(-1);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    }
  }
};
</script>
<style lang="scss" scoped>
.rate {
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
  font-size: 14px;
  .djsInfo {
    background-color: #fff;
    padding: 18px;
    margin-bottom: 8px;
    .imgAndSubject {
      display: flex;
      align-items: center;
      .images {
        width: 50px;
        height: 50px;
        object-fit: cover;
        border-radius: 99px;
        margin-right: 8px;
      }
      .subject {
        flex: 1;
        color: #333;
        font-weight: bold;
      }
    }
    .allGrade {
      height: 50px;
      line-height: 50px;
      display: flex;
      align-items: center;
      .grade {
        color: #333;
        font-size: 18px;
        font-weight: bold;
        margin-right: 8px;
      }
    }
    .msg {
      font-size: 16px;
      color: #333;
      font-weight: bold;
    }
  }
  .op-color {
    color: #ff7f26;
  }
  .rateForm {
    height: calc(100vh - 260px);
    overflow-x: hidden;
    overflow-y: scroll;
    color: #333;
    .input-border {
      border: 1px solid #ebedf0;
    }
  }
  .submitBox {
    padding: 12px;
    background-color: #fff;
    .submitBtn {
      background-color: #ff7f26;
      color: #fff;
    }
  }
  .tips {
    margin: 10px 10px;
    border-radius: 10px;
    background-color: #ececec;
    font-size: 13px;
    line-height: 22px;
    padding: 10px;
  }
}
</style>
<style scoped>
.w-full {
  width: 100%;
}
.rateForm >>> .van-cell__title {
  font-size: 15px;
}
.rateForm >>> .van-cell {
  flex-wrap: wrap;
}
.rateForm >>> .van-field__label {
  width: 100% !important;
  font-weight: bold;
}
.rateForm >>> .van-field__control {
  flex-wrap: wrap;
  color: #323233;
}
.rateForm >>> .van-field__control::placeholder,
.rateForm >>> .van-field__control::-webkit-input-placeholder {
  color: #969799;
}
.rateForm >>> .van-radio__icon--checked .van-icon-success {
  background-color: #ff7f26;
  border-color: #ff7f26;
}
</style>
<style lang="scss">
.elRate {
  display: inline-block;
  .el-rate__icon {
    margin: unset;
  }
}
</style>
