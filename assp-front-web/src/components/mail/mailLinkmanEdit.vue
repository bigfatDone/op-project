<template>
  <el-container>
    <el-header>
      <el-row>
        <el-col :span="22"> <h5 class="title">编辑邮箱联系人</h5> </el-col>
        <el-col :span="2">
          <el-button
            class="back"
            @click="back"
            size="small"
            type="danger"
            icon="el-icon-back"
            plain
            >返回</el-button
          >
        </el-col>
      </el-row>
    </el-header>
    <el-main>
      <el-form
        :model="data"
        status-icon
        :rules="rules"
        ref="data"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="联系人名称：">
          <el-input v-model="data.linkName"></el-input>
        </el-form-item>
        <el-form-item label="邮箱地址：">
          <el-input v-model="data.mailId"></el-input>
        </el-form-item>
        <el-form-item label="联系人电话：">
          <el-input v-model="data.phone"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitForm()" size="small"
            >保存</el-button
          >
          <el-button @click="back" size="small">取消</el-button>
        </el-form-item>
      </el-form>
    </el-main>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  props: ["id"],
  name: "mailLinkmanEdit",
  data() {
    return {
      rules: {
        userId: [{ required: true, message: "请输入用户ID", trigger: "blur" }],
        linkAddress: [
          { required: true, message: "请输入联系人地址", trigger: "blur" }
        ]
      }
    };
  },
  computed: mapState({
    data: state => state.mail.mailLinkmanData
  }),
  methods: {
    back() {
      this.$router.go(-1); //返回上一层
    },
    submitForm() {
      if (this.data.linkName == "") {
        this.$message.warning("联系人名称");
        return false;
      }
      if (this.data.mailId == "") {
        this.$message.warning("请填写邮箱地址");
        return false;
      }
      this.$store.dispatch("mail/saveMailLinkman", this.data).then(() => {
        this.back();
      });
    }
  },
  created() {
    this.$store.dispatch("mail/getMailLinkmanById", this.id);
  }
};
</script>

<style lang="stylus" scoped>
.el-container{
    background-color: #fff;
}
.el-header {
    padding-top:10px;
    border-bottom :1px solid #E7EAEC;
}
.back{
    float :right;
    margin-top:4px;
}
.title{
    font-size:16px;
    margin:0;
    margin-top:10px;
}
</style>
