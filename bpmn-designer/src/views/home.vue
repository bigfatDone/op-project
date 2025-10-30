<template>
  <el-main>
    <el-row :gutter="10">
      <el-col :span="8" v-for="(item, idx) in menus" :key="idx">
        <el-card>
          <div class="menu-item" @click="navigateTo(item.path)">
            <i :class="[item.icon, 'menu-icon']"></i>
            <h1>{{ item.title }}</h1>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-col :span="24" style="margin-top: 10px;">
      <el-card header="测试数据">
        <h1>Hello OPPEIN!</h1>
        <router-link to="/work-flow/start-flow?flowKey=XTHZBLC2022&flowId=XTHZBLC2022_1%3A1%3A716369901119901696">Go to OPPEIN</router-link>
        <h3>code: {{this.$route.query.code || null}}</h3>
        <h5>{{getToken()}}</h5>
      </el-card>
    </el-col>
  </el-main>
</template>

<script>
import WXAuth from "@/views/mixins/WXAuth";
import {getToken} from "@/helper";
export default {
  name: 'home',
  mixins: [WXAuth],
  data() {
    return {
      getToken,
      menus: [
        {
          title: '待办任务',
          icon: 'el-icon-s-order',
          path: 'todoTaskList'
        },
        {
          title: '已办任务',
          icon: 'el-icon-document-checked',
          path: 'todoTaskList'
        },
        {
          title: '待阅任务',
          icon: 'el-icon-s-order',
          path: 'todoTaskList'
        },
        {
          title: '已阅任务',
          icon: 'el-icon-s-order',
          path: 'todoTaskList'
        },
        {
          title: '我传阅的',
          icon: 'el-icon-s-order',
          path: 'todoTaskList'
        },
        {
          title: '我转办的',
          icon: 'el-icon-s-order',
          path: 'todoTaskList'
        },
        {
          title: '我的流程',
          icon: 'el-icon-s-marketing',
          path: 'flowInstanceList'
        },
        {
          title: '定义列表',
          icon: 'el-icon-s-operation',
          path: 'flowDefineList'
        },
      ]
    }
  },
  created() {

  },
  methods: {
    navigateTo(name) {
      this.$router.push({ name })
    }
  }
};
</script>

<style scoped>
::v-deep .el-card{
  margin-bottom: 10px;
}
.menu-item{
  display: flex;
  justify-content: space-around;
  align-items: center;
}
.menu-icon{
  font-size: 35px;
  font-weight: bold;
}
@media screen and (max-width: 992px) {
  .menu-item{
    flex-direction: column;
    justify-content: center;
  }
  h1{
    font-size: 14px !important;
    font-weight: 500;
  }
}
</style>
