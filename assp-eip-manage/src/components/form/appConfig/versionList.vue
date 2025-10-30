<template>
  <div style="height: calc(100% - 20px); margin: 10px">
    <ht-table
      @load="loadData"
      :data="versionList"
      :selectable="false"
      :pageResult="pageResult"
      :nopagination="false"
      :show-export="false"
      :show-custom-column="false"
      ref="htTable"
    >
      <ht-table-column type="index" width="50" align="center" label="序号" />
      <ht-table-column
        prop="isMain"
        label="是否主版本"
        width="150"
        :filters="[
          { text: '主版本', value: 'Y' },
          { text: '非主版本', value: 'N' }
        ]"
      >
        <template v-slot="{ row }">
          <el-tag type="success" v-if="row.isMain == 'Y'">主版本</el-tag>
          <el-tag type="info" v-if="row.isMain == 'N'">非主版本</el-tag>
        </template>
      </ht-table-column>
      <ht-table-column
        prop="version"
        width="80"
        align="center"
        label="版本号"
      />
      <ht-table-column prop="updateBy" label="最后修改人" />
      <ht-table-column prop="updateTime" label="最后修改时间">
        <template v-slot="{ row }">
          {{ row.updateTime | dateformat("yyyy-MM-dd HH:mm:ss") }}
        </template>
      </ht-table-column>
      <ht-table-column prop="createTime" label="创建时间">
        <template v-slot="{ row }">
          {{ row.createTime | dateformat("yyyy-MM-dd HH:mm:ss") }}
        </template>
      </ht-table-column>
      <ht-table-column width="230" label="操作" align="left">
        <template v-slot="{ row }">
          <el-button
            size="mini"
            v-if="row.isMain == 'N'"
            icon="el-icon-setting"
            @click="switchMainVersion(row)"
            >设为主版本</el-button
          >
          <el-button
            size="mini"
            icon="el-icon-edit"
            v-if="row.isMain == 'N' && listPage"
            @click="handleEditVersion(row)"
            >编辑</el-button
          >
        </template>
      </ht-table-column>
    </ht-table>
  </div>
</template>

<script>
import { Message } from "element-ui";
import req from "@/request.js";
export default {
  name: "FlowVersionList",
  props: ["basicInfo", "listPage", "handleEditVersion"],
  data() {
    return {
      data: {}, //版本明细信息
      versionList: [], //列表数据
      pageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      sort: [{ direction: "ASC", property: "updateTime" }]
    };
  },
  methods: {
    //设为主版本
    switchMainVersion(data) {
      const this_ = this;
      req
        .post(
          "${portal}/assp/commonFormAppRel/v1/setDefaultVersion?id=" +
            data.id +
            "&appKey=" +
            data.appKey
        )
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.$message.success(res.data);
            data.isMain = "Y";
            !this.listPage && this.$emit("setBasicInfo", data);
            this.loadData(null, () => {});
          }
        });
    },
    //页面加载显示数据
    loadData(param, cb) {
      let ajaxParam = {};
      ajaxParam.pageBean = this.pageBean;
      ajaxParam.sort = this.sort;
      ajaxParam.querys = [
        {
          property: "appKey",
          value: this.basicInfo.appKey,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      req
        .post("${portal}/assp/commonFormAppRel/v1/listJson", ajaxParam)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.versionList = res.data.rows.filter(x => x.version);
            this.pageResult = {
              page: res.data.page,
              pageSize: this.pageResult.pageSize,
              total: res.data.total
            };
          }
        })
        .finally(() => cb());
    }
  }
};
</script>
<style lang="scss" scoped>
.el-main {
  padding-top: 0px;
}
.urgent-text .inputs {
  width: 100%;
}
</style>
