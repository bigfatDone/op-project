<template>
  <el-dialog
    width="50%"
    :title="title"
    :visible="dialogVisible"
    destroy-on-close
    :before-close="handleClose"
  >
    <el-form
      :model="formFiled"
      ref="formFiled"
      label-width="160px"
      :disabled="type == 'view'"
    >
      <el-row type="flex" class="row-flex">
        <el-col :span="12">
          <el-form-item label="所属事业部：">
            <span> {{ formFiled.belongMarketClassifyName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商场名称：">
            <span> {{ formFiled.orgName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商场组织编码：">
            <span> {{ formFiled.orgNo }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门店名称：">
            <span> {{ formFiled.shopName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门店编码：">
            <span> {{ formFiled.shopNo }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门店自编号">
            <el-input
              v-model="formFiled.shopCode"
              size="mini"
              style="width: 65%;"
              placeholder="请输入门店自编号"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="卖场类型：">
            <el-select
              size="mini"
              v-model="formFiled.marketType"
              placeholder="请选择卖场类型"
            >
              <el-option
                v-for="(item, itemIndex) in marketType"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="整改类型：">
            <el-select
              size="mini"
              v-model="formFiled.shopDecorateType"
              placeholder="请选择整改类型"
            >
              <el-option
                v-for="(item, itemIndex) in shopDecorateType"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="店面类型：">
            <el-select
              size="mini"
              v-model="formFiled.shopType"
              placeholder="请选择店面类型"
            >
              <el-option
                v-for="(item, itemIndex) in shopType"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门店状态：">
            <span> {{ formFiled.shopStatus ? "关闭" : "正常" }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="店面位置：">
            <el-select
              size="mini"
              v-model="formFiled.shopPositionType"
              placeholder="请选择店面位置"
            >
              <el-option
                v-for="(item, itemIndex) in shopPositionType"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="店面渠道：">
            <el-select
              size="mini"
              v-model="formFiled.shopChannel"
              placeholder="请选择店面渠道"
            >
              <el-option
                v-for="(item, itemIndex) in shopChannel"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="卖场布局：">
            <el-select
              size="mini"
              v-model="formFiled.marketLayout"
              placeholder="请选择卖场布局"
            >
              <el-option
                v-for="(item, itemIndex) in marketLayout"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="客户性质：">
            <el-select
              size="mini"
              v-model="formFiled.customerProperty"
              placeholder="请选择客户性质"
            >
              <el-option
                v-for="(item, itemIndex) in customerProperty"
                :key="itemIndex"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="店面总面积：">
            <el-input-number
              v-model="formFiled.shopTotalArea"
              :min="0"
              :precision="2"
              :step="0.1"
              size="mini"
            ></el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验收面积：">
            <el-input-number
              v-model="formFiled.acceptanceArea"
              :min="0"
              :precision="2"
              :step="0.1"
              size="mini"
            ></el-input-number>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上一次全新装修时间：">
            <el-date-picker
              v-model="formFiled.lastCompleteRenovationTime"
              type="datetime"
              placeholder="选择日期时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="首套下样时间：">
            <el-date-picker
              v-model="formFiled.firstSampleDate"
              type="datetime"
              placeholder="选择日期时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最后一套下样时间：">
            <el-date-picker
              v-model="formFiled.lastSampleDate"
              type="datetime"
              placeholder="选择日期时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验收时间：">
            <el-date-picker
              v-model="formFiled.acceptanceTime"
              type="datetime"
              placeholder="选择日期时间"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验收结果：">
            <el-select
              size="mini"
              v-model="formFiled.acceptanceResult"
              placeholder="请选择验收结果"
            >
              <el-option label="验收通过" value="验收通过"></el-option>
              <el-option label="验收不通过" value="验收不通过"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button
        size="mini"
        v-if="type !== 'view'"
        type="primary"
        @click="submit"
        >确 定</el-button
      >
      <el-button size="mini" :loading="btnLoading" @click="handleClose"
        >返回</el-button
      >
    </span>
  </el-dialog>
</template>
<script>
import subsidyMarketing from "@/api/subsidyMarketing";
export default {
  name: "EditEntityShop",
  props: [
    "marketType",
    "shopDecorateType",
    "shopType",
    "marketLayout",
    "customerProperty",
    "shopPositionType",
    "shopChannel"
  ],
  data() {
    return {
      dialogVisible: false,
      btnLoading: false,
      formFiled: {},
      title: "修改门店信息",
      type: null
    };
  },
  methods: {
    onShow(row, type) {
      this.dialogVisible = true;
      this.formFiled = {};
      this.shopId = undefined;
      this.type = type;
      if (type === "edit") {
        this.title = "修改门店信息";
        this.formFiled = JSON.parse(JSON.stringify(row));
      } else if (type === "view") {
        this.title = "查看门店信息";
        this.formFiled = JSON.parse(JSON.stringify(row));
      } else {
        this.title = "新增门店信息";
        this.shopId = row.id;
        this.formFiled.belongMarketClassifyName =
          row.shopBelongMarketClassifyName;
        this.formFiled.belongMarketClassifyCode = row.shopBelongMarketClassify;
        this.formFiled.orgName = row.orgName;
        this.formFiled.orgNo = row.orgNo;
        this.formFiled.shopName = row.shopName;
        this.formFiled.shopNo = row.shopNo;
        this.formFiled.shopStatus = row.shopClosed;
      }
    },
    handleClose() {
      this.dialogVisible = false;
    },
    submit() {
      this.btnLoading = true;
      let params = {
        id: this.shopId ? undefined : this.formFiled.id,
        shopId: this.shopId,
        belongMarketClassify: this.formFiled.belongMarketClassifyCode,
        belongMarketClassifyName: this.formFiled.belongMarketClassifyName,
        orgName: this.formFiled.orgName,
        orgNo: this.formFiled.orgNo,
        shopName: this.formFiled.shopName,
        shopNo: this.formFiled.shopNo,
        shopStatus: this.formFiled.shopStatus,
        shopDecorateType: this.formFiled.shopDecorateType,
        shopType: this.formFiled.shopType,
        marketType: this.formFiled.marketType,
        shopPositionType: this.formFiled.shopPositionType,
        shopChannel: this.formFiled.shopChannel,
        marketLayout: this.formFiled.marketLayout,
        customerProperty: this.formFiled.customerProperty,
        shopTotalArea: this.formFiled.shopTotalArea,
        acceptanceArea: this.formFiled.acceptanceArea,
        shopCode: this.formFiled.shopCode,
        lastCompleteRenovationTime: this.formFiled.lastCompleteRenovationTime,
        firstSampleDate: this.formFiled.firstSampleDate,
        lastSampleDate: this.formFiled.lastSampleDate,
        acceptanceTime: this.formFiled.acceptanceTime,
        acceptanceResult: this.formFiled.acceptanceResult
      };
      subsidyMarketing.modifyShopInfo(params).then(res => {
        this.btnLoading = false;
        if (res.data.status) {
          this.$message.success(
            this.shopId ? "新增门店信息成功" : "修改门店信息成功"
          );
          this.handleClose();
          this.$emit("success");
        }
      });
    }
  }
};
</script>
<style scoped>
.row-flex {
  flex-wrap: wrap;
}
</style>
