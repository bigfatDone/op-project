<template>
  <div>
    <el-row :gutter="10" style="margin-top: 12px" v-if="!isPointWillDivision">
      <el-col
        :span="12"
        v-if="
          hasPermission('mobile_create_dj', 'MTDS') ||
          !this.isAgent ||
          isYiGuiDepartment
        "
      >
        <el-container>
          <el-header>
            <van-image
              @click="startFlow()"
              width="66"
              height="50"
              src="/img/icon_add.png"
            />
          </el-header>
          <el-main> 发起点将 </el-main>
        </el-container>
      </el-col>
      <el-col
        :span="12"
        v-if="hasPermission('mobile_my_djlist', 'MTDS') || !this.isAgent"
      >
        <el-container>
          <el-header>
            <van-image
              @click="myDjRequest"
              width="66"
              height="50"
              src="/img/icon_apply.png"
            />
          </el-header>
          <el-main> 我的点将申请 </el-main>
        </el-container>
      </el-col>
    </el-row>
    <el-row
      :gutter="10"
      style="margin-top: 12px"
      v-else-if="isPointWillDivision"
    >
      <el-col v-if="isYiGuiDepartment" :span="8">
        <el-container>
          <el-header>
            <van-image
              @click="startFlow()"
              width="66"
              height="50"
              src="/img/icon_add.png"
            />
          </el-header>
          <el-main> 发起点将 </el-main>
        </el-container>
      </el-col>
      <el-col :span="isYiGuiDepartment ? 8 : 12">
        <el-container>
          <el-header>
            <van-image
              @click="myDjRecord"
              width="66"
              height="50"
              src="/img/icon_record.png"
            />
          </el-header>
          <el-main> 我的点将记录 </el-main>
        </el-container>
      </el-col>
      <el-col :span="isYiGuiDepartment ? 8 : 12">
        <el-container>
          <el-header>
            <van-image
              @click="myDjsInfoEdit"
              width="66"
              height="50"
              src="/img/icon_edit.png"
            />
          </el-header>
          <el-main> 我的信息维护 </el-main>
        </el-container>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser.js";
import Permission from "@/mixins/permission.js";
export default {
  name: "HomeHeader",
  mixins: [Permission],
  data() {
    return {
      isPointWillDivision: false,
      isYiGuiDepartment: false,
      isAgent: false
    };
  },
  mounted() {
    this.isPointWillDivision = CurrentUser.isPointWillDivision(); //
    this.isAgent = CurrentUser.isAgent(); //经销商
    this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
    console.log(this.isYiGuiDepartment);
  },
  methods: {
    startFlow() {
      this.$router.push("/selectDjScondition");
    },
    myDjRequest() {
      this.$router.push("/myDjRequestList");
    },
    myDjRecord() {
      this.$router.push("/myDjRecordList");
    },
    myDjsInfoEdit() {
      this.$router.push("/myDjsInfoEdit");
    }
  }
};
</script>

<style scoped></style>
