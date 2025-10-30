<template>
  <div v-loading="fullscreenLoading">
    <el-container>
      <el-header
        style="padding: 10px 0px;background-color: #F2F2F2;"
        height="50px"
      >
        <span
          style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
        >
          意向客户信息</span
        >
        <div style="float: right">
          <el-button
            type="primary"
            size="mini"
            style="margin-right: 20px"
            icon="el-icon-success"
            @click="save"
          >
            保存
          </el-button>
          <el-button
            size="mini"
            icon="el-icon-back"
            @click="$router.push('/customerManagementList')"
          >
            返回
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-form
          label-position="right"
          label-width="100px"
          :rules="rules"
          ref="ruleForm"
          :model="data"
        >
          <el-row>
            <el-col :span="12">
              <el-form-item label="姓名" prop="fullName">
                <el-input v-model="data.fullName"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="data.phone"></el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row>
            <el-form-item label="欲投资城市" prop="cityCode">
              <ht-select
                v-model="data.provinceCode"
                :options="provinceList"
                name="欲投资城市"
                :props="{ key: 'code', value: 'name' }"
                style="display: inline-block;"
                @change="selectChange"
              ></ht-select>
              <ht-select
                v-model="data.cityCode"
                :options="cityList"
                style="display: inline-block;"
                :props="{ key: 'code', value: 'name' }"
                @change="selectcityCode"
              ></ht-select>
            </el-form-item>
          </el-row>
          <el-row>
            <el-form-item label="欲投资品类" prop="categoryList">
              <el-checkbox-group
                v-model="data.categoryList"
                :validate="{ required: true }"
                name="欲投资品类"
              >
                <el-checkbox
                  :disabled="selectCategory.indexOf(item.key) != -1"
                  :label="item.key"
                  v-for="item in categoryList"
                  :key="item.key"
                  :max="categoryList.length"
                  :min="0"
                  >{{ item.name }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-row>
          <el-row>
            <el-form-item label="其他说明">
              <el-input v-model="data.remarks"></el-input>
            </el-form-item>
          </el-row>
          <el-row>
            <el-form-item label="招商联系人">
              <span style="text-decoration:none;">{{ businessContact }}</span>
            </el-form-item>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="录入类型">
                <HtSelectDic
                  v-model="data.type"
                  dickey="typeKey"
                  placeholder="请选择录入类型"
                  style="display: inline-block;"
                  permission="r"
                />
                <span v-if="data.type == 'glylr'" style="margin-left: 5px;"
                  >{{ data.createName }}-{{ data.createAccount }}</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="来源渠道">
                <HtSelectDic
                  v-model="data.channel"
                  dickey="channelKey"
                  placeholder="请选择来源渠道"
                  style="display: inline-block;"
                  permission="r"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-main>
    </el-container>
    <div class="my_table">
      <span
        style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
      >
        历史操作记录</span
      >
      <el-table :data="data.opOperationRecordList">
        <el-table-column prop="date" label="时间" width="180">
          <template v-slot="{ row }">
            {{ row.createTime | dataFormat }}
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作者" width="100" />
        <el-table-column prop="operation" label="操作" width="300" />
      </el-table>
    </div>
  </div>
</template>

<script>
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import req from "@/request.js";

export default {
  name: "customerManagementEdit",
  components: { HtSelectDic },
  data() {
    let checkPhone = (rule, value, callback) => {
      let reg = /^1[345789]\d{9}$/;
      if (!reg.test(value)) {
        callback(new Error("请输入11位手机号"));
      } else {
        callback();
      }
    };
    return {
      data: {
        categoryList: [],
        city: "",
        province: "",
        opOperationRecordList: [],
        cityCode: "",
        provinceCode: "",
        type: "",
        channel: ""
      },
      businessContact: "",
      categoryList: [],
      fullscreenLoading: false,
      provinceList: [],
      cityList: [],
      selectCategory: [],
      rules: {
        fullName: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        phone: [
          { required: true, message: "请输入联系电话", trigger: "blur" },
          {
            type: "number",
            validator: checkPhone,
            message: "请输入11位有效手机号号码",
            trigger: ["blur", "change"]
          }
        ],
        categoryList: [
          {
            required: true,
            message: "请至少选择一个欲投资品类",
            trigger: "change"
          }
        ],
        cityCode: [
          { required: true, message: "请选择欲投资城市", trigger: "change" }
        ]
      }
    };
  },
  watch: {
    "data.cityCode": function(newVal, oldVal) {
      if (newVal != oldVal) {
        if (newVal) {
          let obj = {
            cityCode: newVal,
            provinceCode: this.data.provinceCode,
            categoryList: this.data.categoryList
          };
          this.getBusinessContact(obj);
        }
      }
    },
    "data.categoryList": function(newVal, oldVal) {
      if (newVal != oldVal) {
        if (newVal) {
          let obj = {
            cityCode: this.data.cityCode,
            provinceCode: this.data.provinceCode,
            categoryList: newVal
          };
          this.getBusinessContact(obj);
        }
      }
    }
  },
  created() {
    this.init();
  },
  methods: {
    getName(key) {
      if (key =="OP-DJG1"){
        return "整装大家居";
      }
      let resultLabel = [];
      this.categoryList.forEach(val => {
        if (val.key == key) {
          resultLabel.push(val.name);
        }
      });
      return resultLabel.join(",");
    },
    getBusinessContact(obj) {
      if (obj.cityCode && obj.provinceCode && obj.categoryList) {
        let url = `${
          window.context.portal
        }/assp-investment/opBusinessContact/v1/getBusinessContact`;
        req.post(url, obj).then(res => {
          if (res.data) {
            let businessContact = [];
            res.data.forEach(item => {
              businessContact.push(
                item.investmentCommissioner +
                  item.investmentCommissionerMobile +
                  "(" +
                  this.getName(item.category) +
                  ")"
              );
            });
            this.businessContact = businessContact.join(";");
          }
        });
      } else {
        this.businessContact = "";
      }
    },
    save() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          this.fullscreenLoading = true;
          //判断手机号码是否存在
          let url =
            `${
              window.context.portal
            }/assp/investmentManagement/v1/checkPhone?phone=` + this.data.phone;
          if (!this.data.id) {
            req.get(url).then(res => {
              if (res.data) {
                this.$confirm("已有此手机号码的客户，是否继续保存？", "提示", {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning"
                })
                  .then(() => {
                    this.updateData();
                  })
                  .catch(() => {
                    this.fullscreenLoading = false;
                  });
              } else {
                this.updateData();
              }
            });
          } else {
            this.updateData();
          }
        } else {
          return false;
        }
      });
    },
    updateData() {
      let sb = new Set(this.selectCategory);
      let keys = this.data.categoryList.filter(x => !sb.has(x));
      let msg = "<div style='width: 400px;'>更新客户信息成功</div>";
      if (keys.length > 0) {
        let value = [];
        this.categoryList.filter(item => {
          if (keys.indexOf(item.key) != -1) {
            value.push(item.name);
            return true;
          }
          return false;
        });
        let action = "新增";
        if (this.$route.params.id) {
          action = "更新";
        } else {
          this.data.category = keys.join(",");
        }
        msg =
          "<div style='width: 400px;'>" +
          action +
          "客户信息成功！<br>" +
          '系统已将客户指派给 <span style="text-decoration:none;color:#027DB4;">' +
          value.join("、") +
          " </span>品类。</div>";
        this.data.newCategory = keys.join(",");
      }
      let url = `${window.context.portal}/assp/investmentManagement/v1/save`;
      let this_ = this;
      req
        .post(url, this.data)
        .then(res => {
          if (res.data.state) {
            this.$notify({
              offset: 100,
              title: "成功",
              duration: 2000,
              dangerouslyUseHTMLString: true,
              type: "success",
              message: msg,
              onClose: function() {
                this_.$router.push("/customerManagementList");
              }
            });
          }
        })
        .catch(() => {
          this.fullscreenLoading = false;
        });
    },
    selectcityCode(value) {
      let obj = this.cityList.find(item => {
        return item.code == value;
      });
      this.data.city = obj.name;
    },
    selectChange(value) {
      let obj = this.provinceList.find(item => {
        return item.code == value;
      });
      this.data.province = obj.name;
      this.$http
        .get(
          `${
            window.context.ucenterapi
          }/internal/region/getRegionListByPid?regionPid=${obj.id}`
        )
        .then(resp => {
          this.cityList = resp.data.data;
          let cityObj = this.cityList.find(item => {
            return item.code == this.data.cityCode;
          });
          if (cityObj == undefined) {
            this.data.city = "";
            this.data.cityCode = "";
          }
        });
    },
    init() {
      this.$store.dispatch("ucenterDic/actionLoadProvince").then(res => {
        this.provinceList = res;
      });
      if (this.$route.params.id) {
        let url =
          `${window.context.portal}/assp/investmentManagement/v1/getJson?id=` +
          this.$route.params.id;
        req.get(url).then(res => {
          res.data.categoryList = [];
          if (res.data.category) {
            let list = res.data.category.split(",");
            this.selectCategory = list;
            res.data.categoryList = list;
          }
          this.data = res.data;
          this.selectChange(res.data.provinceCode);
        });
      } else {
        this.data.type = "glylr";
        this.data.channel = "rglr";
      }

      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        this.categoryList = res["categoryKey"];
      });
    }
  }
};
</script>

<style scoped>
.my_table >>> .el-table__row > td {
  /* 去除表格线 */
  border: none;
}

.my_table >>> .el-table th.is-leaf {
  /* 去除上边框 */
  border: none;
}

.my_table >>> .el-table::before {
  /* 去除下边框 */
  height: 0;
}
</style>
