<template>
  <div class="appTest">
    <HeaderBar>
      <span slot="title">应用表单测试demo</span>
    </HeaderBar>
    <div class="pickBox">
      <van-field
        readonly
        clickable
        name="picker"
        :value="form.appconfig"
        label="应用"
        placeholder="点击选择应用"
        @click="picker.appconfig = true"
      />
      <van-popup v-model="picker.appconfig" position="bottom">
        <van-picker
          show-toolbar
          :columns="appconfigList"
          @confirm="onConfirm"
          @cancel="picker.appconfig = false"
        />
      </van-popup>
      <van-field
        readonly
        clickable
        name="picker"
        :value="form.tag"
        label="应用"
        placeholder="点击选择应用"
        @click="picker.tag = true"
      />
      <van-popup v-model="picker.tag" position="bottom">
        <van-picker
          show-toolbar
          :columns="tagList"
          @confirm="onConfirm2"
          @cancel="picker.tag = false"
        />
      </van-popup>
      <div class="pickBtn">
        <van-button color="#ff976a" class="proFormBtn" @click="onSubmit(1)">生成表单</van-button>
        <van-button color="#ff976a" class="proFormBtn" @click="onSubmit(2)">纯表单详情</van-button>
        <van-button color="#ff976a" @click="onSubmit(3)">新权限详情表单</van-button>
      </div>
    </div>
    <appForm ref="appForm" @getDataId="getDataId" :appId="appConfig.appId" :statusId="appConfig.statusId" :dataId="appConfig.dataId" :formKey="appConfig.formKey" :version="appConfig.version" :viewDetail="appConfig.viewDetail"></appForm>
  </div>
</template>

<script>
import Vue from "vue";
import { Field, Picker } from "vant";
Vue.use(Field);
Vue.use(Picker);
import appForm from "@/components/appConfig/appForm.vue";
export default {
  name: "appTest",
  components: {
    appForm,
  },
  data() {
    return {
      form: {
        appconfig: '',
        tag: '',
      },
      picker: {
        appconfig: false,
        tag: false,
      },
      appconfigList: [],
      tagList: [],
      appConfig: {
        appId: "",
        statusId: "",
        dataId: "",
        formKey: "",
        version: "",
        viewDetail: false
      }
    };
  },
  mounted() {
    this.getAppconfigList();
  },
  methods: {
    getAppconfigList() {
      this.appconfigList = [];
      this.$http
        .post(
          window.context.portal +
          `/assp/commonFormAppRel/v1/listJson`, {
            querys: [
              {
                property: "isMain",
                value: "Y",
                group: "defaultQueryGroup",
                operation: "EQUAL",
                relation: "AND"
              }
            ]
          }
        )
        .then(res => {
          if (res.data.status) {
            this.appconfigList = res.data.data.rows;
            this.appconfigList.forEach((item) => {
              item.value = item.id;
              item.text = item.appName;
            })
          }
        });
    },
    onConfirm(data) {
      this.appConfig.appId = data.id;
      this.appConfig.formKey = data.formKey;
      this.form.appconfig = data.appName;
      this.picker.appconfig = false;
      this.tagList = [];
      this.$http
        .get(
          window.context.portal +
          `/assp/commonFormAppStatus/v1/getJson?appId=` + data.id
        )
        .then(res => {
          if (res.data.status) {
            this.tagList = res.data.data.statusList;
            this.tagList.forEach((item) => {
              item.value = item.id;
              item.text = item.statusName;
            })
          }
        });
    },
    onConfirm2(data) {
      this.appConfig.statusId = data.id;
      this.form.tag = data.statusName;
      this.picker.tag = false;
    },
    getDataId(val) {
      this.appConfig.dataId = val;
    },
    async onSubmit(type) {
      if (type === 2) {
        this.appConfig.viewDetail = true;
      }
      this.$refs.appForm.showForm();
    }
  }
}
</script>

<style lang="scss" scoped>
.appTest {
  .pickBox {
    .pickBtn {
      text-align: center;
      padding: 10px;
      .proFormBtn {
        margin-right: 10px;
      }
      button {
        height: 34px;
      }
    }
  }
}
</style>
