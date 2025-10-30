<template>
  <div>
    <el-dialog
      class="service-project"
      :visible.sync="visibelServiceProject"
      title="请选择项目"
    >
      <p v-if="afterProject.length">后收费项目：</p>
      <div class="project-wrap">
        <el-button
          v-for="item in afterProject"
          :key="item.id"
          size="small"
          @click="onConfirmProject(item)"
          >{{ item.name }}</el-button
        >
      </div>
      <p v-if="earlyProject.length">
        先收费项目：
        <span class="tips"
          >（先收费服务项目点将师仅供参考，具体点将师将进行分配）</span
        >
      </p>
      <div class="project-wrap">
        <el-button
          v-for="item in earlyProject"
          :key="item.id"
          size="small"
          @click="onConfirmProject(item)"
          >{{ item.name }}</el-button
        >
      </div>
      <div class="project-wrap">
        <el-button
          v-for="item in otherProject"
          :key="item.id"
          size="small"
          @click="onConfirmProject(item)"
          >{{ item.name }}</el-button
        >
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visibelServiceProject = false">取 消</el-button>
        <el-button type="primary" @click="onConfirm">发起点将</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request.js";

export default {
  name: "djServiceProject",
  components: {},
  props: {
    curDepartmentType: String,
    data: Array
  },
  data() {
    return {
      visibelServiceProject: false,
      index: 0,
      row: null, // 牌价信息
      project: null,
      otherProject: [],
      afterProject: [],
      earlyProject: []
    };
  },
  created() {},
  mounted() {},
  methods: {
    onConfirmProject(item) {
      this.project = item;
    },
    onConfirm() {
      this.visibelServiceProject = false;
      if (this.row) {
        // 点将师详情
        this.$emit("onConfirmRow", this.row, this.project); // row 牌价信息；project 服务项目信息；
      } else {
        // 点将师列表
        this.$emit("onConfirm", this.index, this.project);
      }
    },
    // param { index } 点将师列表会传 data 列表内容和索引，点将师详情直接传点将师信息 djsInfo 对象
    // param { row } 点将师详情 点击选中的牌价信息
    checkServiceProject(index, row) {
      this.row = row;
      this.index = index;
      // 根据点将师id和项目上线状态查询服务项目
      let params = {
        groupRelation: "AND",
        pageBean: {
          page: 1,
          pageSize: 10,
          showTotal: true
        },
        querys: [
          {
            property: "pd.djs_id",
            value: this.data ? this.data[index].id : index.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "status",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "projectScope",
            value: this.curDepartmentType === "oppein" ? 1 : 0, // 项目所属范围”字段值为“经销商人员点将 0”; 集团人员点将 1
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "whetherProject",
            value: 0, // 且“是否为项目点将”字段值为“否
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "DESC",
            property: "last_update_dt"
          }
        ]
      };
      this.$store.dispatch("dj/djsServiceProject", params).then(res => {
        if (res.status) {
          if (res.data.rows.length) {
            this.afterProject = res.data.rows.filter(_ => {
              return _.flowKey === "cxfzbhsf";
            });
            this.earlyProject = res.data.rows.filter(_ => {
              return _.flowKey === "cxfzbxsf";
            });
            this.otherProject = res.data.rows.filter(_ => {
              return _.flowKey != "cxfzbxsf" && _.flowKey != "cxfzbhsf";
            });
            this.visibelServiceProject = true;
          } else {
            this.$alert(
              "点将师没有可服务的项目，不可发起点将，请联系管理员！",
              "",
              {
                center: true,
                confirmButtonText: "我知道了"
              }
            );
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.service-project {
  p {
    font-size: 14px;
    font-weight: bold;
    .tips {
      font-size: 12px;
      color: #666;
      font-weight: normal;
    }
  }
  .el-button {
    margin-right: 5px;
    margin-bottom: 5px;
  }
  .project-wrap {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
}
</style>
