<template>
  <div>
    <el-table
      :data="tableData"
      :max-height="400"
      border
      style="width: 100%"
      class="recordTable"
    >
      <el-table-column label="序号" type="index" width="50" align="center">
      </el-table-column>
      <el-table-column
        v-for="item in tableDataHeader"
        :prop="item.prop"
        align="center"
        :label="item.label"
        :width="item.width"
        :min-width="item.minwidth"
      >
        <template slot-scope="scope">
          <div v-if="['authCertificate', 'authMedal'].includes(item.prop)">
            <op-file-upload
              v-if="scope.row[item.prop].length"
              key="uploadfile"
              appCode="ASSP"
              accept="jpg,png,jpeg"
              subAppCode="ASSPPC001"
              sysPlatForm="ASSP"
              businessType="Public"
              :multiple="true"
              v-model="scope.row[item.prop]"
              size="mini"
              :isDelete="false"
              :isUpload="false"
            ></op-file-upload>
          </div>
          <div
            v-else-if="item.prop === 'authProfile'"
            v-html="scope.row[item.prop]"
          ></div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" align="center" fixed="right">
        <template slot-scope="scope" align="center">
          <el-button
            v-if="
              hasPermission('authenticationEdit') && operateBtn.includes('edit')
            "
            type="text"
            size="small"
            @click="handleEdit(scope.row)"
            >编辑</el-button
          >
          <span>&nbsp;&nbsp;</span>
          <el-popconfirm
            v-if="
              hasPermission('authenticationDelete') &&
                operateBtn.includes('delete')
            "
            title="删除后不可恢复，请确认是否继续删除？"
            @confirm="handleDelete(scope.row)"
          >
            <el-button type="text" size="small" slot="reference"
              >删除</el-button
            >
          </el-popconfirm>
          <span>&nbsp;&nbsp;</span>
          <el-button
            v-if="operateBtn.includes('view')"
            type="text"
            size="small"
            @click="handleView(scope.$index)"
            >查看</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <authenticationDialog
      ref="authenticationDialog"
      :dataList="tableData"
    ></authenticationDialog>
  </div>
</template>

<script>
import req from "@/request";
import authenticationDialog from "@/components/assp/djs/components/authenticationDialog";
import Permission from "@/mixins/permission.js";
export default {
  name: "authenticationList",
  mixins: [Permission],
  components: {
    authenticationDialog
  },
  props: {
    djsId: {
      type: String,
      default: ""
    },
    operateBtn: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      tableData: [],
      tableDataHeader: [
        { label: "认证名称", prop: "authName", width: "180" },
        { label: "认证分类", prop: "authClassify", width: "180" },
        { label: "认证勋章", prop: "authMedal", width: "180" },
        { label: "认证证书", prop: "authCertificate", width: "400" },
        { label: "认证简介", prop: "authProfile", minwidth: "180" }
      ],
      dataList: []
    };
  },
  methods: {
    getTableData() {
      let ajaxParams = {
        querys: [
          {
            property: "djs_id",
            value: this.djsId,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      req
        .post("${portal}/assp/djAuthentication/v1/listJson", ajaxParams)
        .then(res => {
          if (res.data.status) {
            if (res.data.data.rows && res.data.data.rows.length) {
              res.data.data.rows.forEach(item => {
                item.authMedal = JSON.parse(item.authMedal);
                item.authCertificate = JSON.parse(item.authCertificate);
              });
            }
            this.tableData = res.data.data.rows;
            this.$emit("getTableDataLength", this.tableData.length);
          }
        });
    },
    handleEdit(row) {
      this.$emit("editAuthentication", row);
    },
    handleDelete(row) {
      this.$emit("deleteAuthentication", row);
    },
    handleView(index) {
      this.$refs.authenticationDialog.showDialog(index);
    }
  },
  mounted() {
    this.getTableData();
  }
};
</script>

<style scoped></style>
