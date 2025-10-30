<template>
  <div class="add-conference">
    <el-form
      ref="form"
      :model="form"
      :rules="rules"
      label-width="150px"
      v-loading="loading"
    >
      <el-row :gutter="10">
        <el-col :span="12">
          <el-form-item label="会议主题" prop="subject">
            <el-input v-model="form.subject"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属事业部" prop="orgBelongClassifyCode">
            <el-select
              disabled
              v-model="form.orgBelongClassifyCode"
              placeholder="请选择"
              style="width:100%;"
            >
              <el-option
                v-for="item in classidyLists"
                :key="item.value"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议开始时间" prop="meetingStaretTime">
            <el-date-picker
              style="width:100%;"
              v-model="form.meetingStaretTime"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetime"
              placeholder="选择日期时间"
              @change="meetingPick('meetingStart')"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议结束时间" prop="meetingEndDate">
            <el-date-picker
              style="width:100%;"
              value-format="yyyy-MM-dd HH:mm:ss"
              v-model="form.meetingEndDate"
              type="datetime"
              placeholder="选择日期时间"
              @change="meetingPick('meetingEnd')"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="报名开始时间" prop="applyStaretTime">
            <el-date-picker
              style="width:100%;"
              value-format="yyyy-MM-dd HH:mm:ss"
              v-model="form.applyStaretTime"
              type="datetime"
              placeholder="选择日期时间"
              @change="meetingPick('applyStart')"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="报名结束时间" prop="applyEndDate">
            <el-date-picker
              style="width:100%;"
              value-format="yyyy-MM-dd HH:mm:ss"
              v-model="form.applyEndDate"
              type="datetime"
              placeholder="选择日期时间"
              @change="meetingPick('applyEnd')"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议天数" prop="days">
            <el-input v-model="form.days" type="days"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议参与方式" prop="participationType">
            <el-select
              v-model="form.participationType"
              placeholder="请选择"
              style="width:100%;"
              @change="typeChange"
            >
              <el-option
                v-for="item in conferenceTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联参与流程" prop="flowDefKey">
            <el-select
              v-model="form.flowDefKey"
              placeholder="请选择"
              style="width:100%;"
              value-key="id"
              @change="setFlowVal"
            >
              <el-option
                v-for="item in mapFlowList"
                :key="item.id"
                :label="item.name"
                :value="item.defKey"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系电话" prop="mobile">
            <el-input
              v-model="form.mobile"
              @keyup.native="isNumbers(form.mobile)"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="会议地点" prop="address">
            <el-input v-model="form.address" disabled>
              <el-button slot="append" @click="openMap">在地图上选择</el-button>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="可见范围" prop="receiver">
            <uc-selector
              :currentSelected.sync="form.receiver"
              :tabsConfig="['agent_classify', 'agent_market']"
              :showAllSelectType="false"
              classify="OP-YG0"
            ></uc-selector>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="会议内容" prop="content">
            <el-input type="textarea" v-model="form.content"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议封面">
            <HtFileUpload
              accept="jpg,png,ico,jpeg"
              uploadType="ConferenceImg"
              name="上传封面"
              :multiple="false"
              :canShowList="true"
              listType="picture"
              :limit="1"
              v-model="form.cover"
            >
            </HtFileUpload>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="会议附件">
            <HtFileUpload
              accept="pdf,jpg,jpeg,png"
              uploadType="ConferenceFile"
              name="上传附件"
              :multiple="true"
              :canShowList="true"
              :limit="5"
              v-model="form.attachmentInfo"
            >
            </HtFileUpload>
          </el-form-item>
        </el-col>
        <el-col :span="24" class="buttonSection">
          <el-button @click="back()">取消</el-button>
          <el-button type="primary" @click="sendData()">提交</el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script>
import OpMap from "@/components/common/Map";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import UcSelector from "@/components/ucenterAllSelector/Selector";
import { getAsspApiParams } from "@/helper";
import uc from "@/api/uc";

export default {
  components: {
    OpMap,
    HtFileUpload,
    UcSelector
  },
  watch: {},
  data() {
    const validateReceiver = (rule, value, callback) => {
      const receiver = value;
      const receiverKeys = receiver && Object.keys(receiver);
      if (
        !receiver ||
        receiverKeys.every(item => {
          return !receiver[item].length;
        })
      ) {
        callback(new Error("请选择可见范围"));
      } else {
        callback();
      }
    };
    return {
      locationData: {
        lng: "",
        lat: "",
        address: ""
      },
      form: {
        orgBelongClassifyCode: "OP-YG0",
        subject: "",
        meetingStaretTime: "",
        meetingEndDate: "",
        applyStaretTime: "",
        applyEndDate: "",
        flowDefKey: "",
        flowDefName: "",
        participationType: "",
        address: "",
        longitude: "",
        latitude: "",
        content: "",
        receiver: {
          oppein: [],
          position: [],
          users: [],
          markets: [],
          skills: [],
          classify: [{ classifyId: "4014", classifyName: "欧派集成家居营销线" }]
        },
        cover: [],
        show: 0,
        publish: 0,
        attachmentInfo: [],
        mobile: "",
        days: ""
      },
      conferenceTypeList: [
        {
          label: "指定人员参与",
          value: "ZDRYCY"
        },
        {
          label: "主动参与",
          value: "ZDCY"
        }
      ],
      flowList: [
        {
          defKey: "yjjxszdbmlc",
          name: "衣柜经销商主动报名流程"
        },
        {
          defKey: "zdrycylc",
          name: "指定人员参与流程"
        }
      ],
      pagination: {
        page: 1,
        pageSize: 100,
        total: 0
      },
      id: "",
      loading: false,
      classidyLists: [],
      rules: {
        subject: [{ required: true, message: "请填写主题", trigger: "blur" }],
        days: [{ required: true, message: "请填写会议天数", trigger: "blur" }],
        mobile: [{ required: true, message: "请填写电话", trigger: "blur" }],
        meetingStaretTime: [
          { required: true, message: "请选择会议开始时间", trigger: "blur" }
        ],
        meetingEndDate: [
          { required: true, message: "请选择会议结束时间", trigger: "blur" }
        ],
        applyStaretTime: [
          { required: true, message: "请选择报名开始时间", trigger: "blur" }
        ],
        applyEndDate: [
          { required: true, message: "请选择报名结束时间", trigger: "blur" }
        ],
        participationType: [
          { required: true, message: "请选择会议参与方式", trigger: "change" }
        ],
        flowDefKey: [
          { required: true, message: "请选择关联流程", trigger: "change" }
        ],
        address: [
          { required: true, message: "请选择会议地点", trigger: "change" }
        ],
        longitude: [{ required: true, message: "", trigger: "blur" }],
        receiver: [
          { required: true, validator: validateReceiver, trigger: "change" }
        ],
        orgBelongClassifyCode: [
          { required: true, message: "", trigger: "blur" }
        ],
        content: [{ required: true, message: "填写会议内容", trigger: "blur" }]
      }
    };
  },
  computed: {
    // TODO: 要换成关系维护，根据指定类型来获取流程
    mapFlowList() {
      if (this.form.participationType === "ZDRYCY") {
        return this.flowList.filter(x => x.defKey === "zdrycylc");
      } else if (this.form.participationType === "ZDCY") {
        return this.flowList.filter(x => x.defKey === "yjjxszdbmlc");
      } else {
        return [];
      }
    }
  },
  methods: {
    openMap() {
      OpMap({
        initLocation: {
          address: this.form.address,
          lng: this.form.lng,
          lat: this.form.lat
        }
      }).then(val => {
        if (val === null) {
          this.form.address = "广东省广州市白云区人和镇欧派家居集团";
          this.form.longitude = "113.242741";
          this.form.latitude = "23.298998";
        } else {
          this.form.address = val.locationAddress;
          this.form.longitude = val.lng;
          this.form.latitude = val.lat;
        }
      });
    },
    sendData() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.loading = true;
          let form = JSON.parse(JSON.stringify(this.form));
          form.receiver = JSON.stringify(form.receiver);
          let params = { ...form };
          params.attachmentInfo = JSON.stringify(this.form.attachmentInfo);
          params.cover = JSON.stringify(this.form.cover);
          this.$store.dispatch("meetingManage/save", params).then(res => {
            if (res.status) {
              this.loading = false;
              this.$router.push({
                path: "/conferenceManagement",
                query: { updated: true }
              });
            }
          });
        } else {
          return false;
        }
      });
    },
    typeChange() {
      this.form.flowDefKey = "";
    },
    getflowId() {
      let querys = [
        getAsspApiParams("TYPE_KEY_", "bmlx", "main", "IN", "AND"),
        getAsspApiParams("TYPE_GROUP_KEY_", "FLOW_TYPE", "main", "IN", "AND")
      ];
      let data = {
        pageBean: this.pagination,
        querys
      };
      this.$store.dispatch("oftenFlow/getTypeFlow", data).then(res => {
        if (res.status === 200) {
          this.flowList = res.data.rows; //这里先写死，这个接口有角色数据权限
        }
      });
    },
    back() {
      this.$router.go(-1);
    },
    setFlowVal(item) {
      if (item !== null) {
        this.form.flowDefName = item.name;
      }
    },
    getDetails() {
      this.loading = true;
      let params = {
        id: this.id,
        type: 1
      };
      this.$store.dispatch("meetingManage/getJson", params).then(res => {
        this.loading = false;
        let data = res.data.value;
        data.cover = JSON.parse(data.cover);
        data.attachmentInfo = JSON.parse(data.attachmentInfo);
        data.receiver = JSON.parse(data.receiver);
        this.form = data;
      });
    },
    // 获取全部事业部
    getClassify() {
      uc.getLineTreeList().then(res => {
        if (res) {
          this.classidyLists = res.map(item => {
            return {
              name: item.belongDepartmentName,
              code: item.belongMarketClassify
            };
          });
        }
      });
    },
    meetingPick(type) {
      let start =
        this.form.meetingStaretTime !== ""
          ? new Date(this.form.meetingStaretTime).getTime()
          : "";
      let end =
        this.form.meetingEndDate !== ""
          ? new Date(this.form.meetingEndDate).getTime()
          : "";
      let applyStart =
        this.form.applyStaretTime !== ""
          ? new Date(this.form.applyStaretTime).getTime()
          : "";
      let applyEnd =
        this.form.applyEndDate !== ""
          ? new Date(this.form.applyEndDate).getTime()
          : "";
      switch (type) {
        case "meetingStart":
          this.form.applyStaretTime = "";
          this.form.applyEndDate = "";
          if (start > end && end !== "") {
            this.form.meetingStaretTime = "";
            this.$message("会议开始时间不能迟于会议结束时间");
          }
          break;
        case "meetingEnd":
          this.form.applyStaretTime = "";
          this.form.applyEndDate = "";
          if (start > end) {
            this.form.meetingEndDate = "";
            this.$message("会议结束时间不能迟于会议开始时间");
          }
          break;
        case "applyStart":
          if (applyStart > applyEnd && applyEnd !== "") {
            this.form.applyStaretTime = "";
            this.$message("报名开始时间不能迟于报名结束时间");
          }
          if (applyStart > start && start !== "") {
            this.form.applyStaretTime = "";
            this.$message("报名开始时间不能迟于会议开始时间");
          }
          break;

        case "applyEnd":
          if (applyStart > applyEnd) {
            this.form.applyEndDate = "";
            this.$message("报名结束时间不能迟于报名开始时间");
          }
          if (applyEnd > start && start !== "") {
            this.form.applyEndDate = "";
            this.$message("报名结束时间不能迟于会议开始时间");
          }
          break;
        default:
          break;
      }
    },
    isNumbers(val) {
      let reg = /^[0-9]*$/;
      if (!reg.test(val)) {
        this.form.mobile = this.form.mobile.replace(/[^\d]/g, "");
      }
    }
  },
  created() {
    this.getflowId();
    this.getClassify();
  },
  mounted() {
    this.id = this.$route.query.id;
    if (this.id !== undefined) {
      this.getDetails();
    }
  }
};
</script>
<style lang="scss" scoped>
.buttonSection {
  margin-top: 50px;
  display: flex;
  justify-content: center;
}
</style>
