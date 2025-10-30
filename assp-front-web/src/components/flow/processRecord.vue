<template>
  <div>
    <div class="record-container"><span>处理记录</span></div>
    <div class="record-content">
      <el-table
        :data="opinions"
        :row-key="getRowKeys"
        style="width: 100%"
        stripe
        border
        :header-cell-style="{ color: '#374151' }"
      >
        <el-table-column width="50" align="center" label="序号">
          <template slot-scope="scope">
            <span>{{ opinions.length - scope.$index }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="qualfiedNames"
          label="审批人"
          width="110"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="auditorName"
          label="处理人"
          width="110"
          align="center"
        ></el-table-column>
        <el-table-column label="处理意见" show-overflow-tooltip align="center">
          <template slot-scope="scope">
            <strong>{{ scope.row.opinion }}</strong>
            <div
              class="div_fj"
              v-if="scope.row.files && scope.row.files.length != 0"
            >
              <br />
              <span class="title">附件：</span>
              <span
                style="float: left;"
                v-for="(item, index) in scope.row.files"
                :key="index"
              >
                <span v-if="index == 0">
                  <span class="files fj_right" @click="search(item)">{{
                    item.name
                  }}</span
                  ><br />
                </span>
                <span v-if="index != 0">
                  <span class="files fj_left" @click="search(item)">{{
                    item.name
                  }}</span
                  ><br />
                </span>
              </span>
            </div>
            <div
              class="div_fj"
              v-if="scope.row.zfiles && scope.row.zfiles.length != 0"
            >
              <br />
              <span class="title">正文：</span>
              <span
                style="float: left;"
                v-for="(item, index) in scope.row.zfiles"
                :key="index"
              >
                <span v-if="index == 0">
                  <span class="files fj_right" @click="search(item)">{{
                    item.name
                  }}</span
                  ><br />
                </span>
                <span v-if="index != 0">
                  <span class="files fj_left" @click="search(item)">{{
                    item.name
                  }}</span
                  ><br />
                </span>
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" label="处理情况" width="110">
          <template slot-scope="scope">
            <span
              v-if="scope.row.isRead == 0 && scope.row.statusVal == '待审批'"
              >待阅</span
            >
            <span
              v-if="scope.row.isRead == 1 && scope.row.statusVal == '待审批'"
              >已阅</span
            >
            <span v-if="scope.row.statusVal != '待审批'">{{
              scope.row.statusVal
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="createTime"
          label="创建时间"
          width="170"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="completeTime"
          label="操作时间"
          width="170"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="taskName"
          label="处理步骤"
          width="170"
          align="center"
        ></el-table-column>
        <!-- <el-table-column label="审批状态"  width="78" align="center">
            <template slot-scope="scope">
                <span v-if="scope.row.isRead==0">待阅</span>
                <span v-if="scope.row.isRead==1">已阅</span>
            </template>
        </el-table-column> -->
      </el-table>
    </div>
    <!-- 预览压缩文件-->
    <FileTree ref="fileTreeSearch" :fileTree="fileTree" :fileId="fileId" />
    <!-- 预览pdf.word等文件格式 -->
    <Pdf ref="pdfSearch" :src="src" :fileId="fileId" />
    <!-- 预览excel.jpg.png.txt等文件格式 -->
    <IframeSrc ref="iframeSrcSearch" :iframeSrc="iframeSrc" :fileId="fileId" />
  </div>
</template>
<script>
import { mapState, mapActions } from "vuex";
import req from "@/request.js";
import Pdf from "@/components/common/pdf.vue";
import IframeSrc from "@/components/common/iframeSrc.vue";
import FileTree from "@/components/common/fileTree.vue";
export default {
  name: "processRecord",
  components: { Pdf, IframeSrc, FileTree },
  props: ["instId"],
  data() {
    return {
      src: "",
      iframeSrc: "",
      data: "",
      fileId: "",
      fileTree: "",
      // 获取row的key值
      getRowKeys(row) {
        return row.id;
      }
    };
  },
  watch: {
    instId: function(newVal, oldVal) {
      this.data = newVal; //newVal即是instId
      this.$store.dispatch("storeProcess/getOpinionsById", this.data);
    }
  },
  computed: mapState({
    opinions: state => state.storeProcess.opinions
  }),
  methods: {
    //查看附件
    search(row) {
      req.downloadFile(req.getContext().oss + row.filePath, row.name);
    }
  },
  created() {
    if (this.instId != undefined) {
      this.data = this.instId;
      this.$store.dispatch("storeProcess/getOpinionsById", this.data);
    }
  }
};
</script>
<style lang="stylus" scoped>
.div_fj{
  text-align: left;
  padding: 5px 0px;
}
.fj_left{
  padding: 0 15px;
  border-left: 1px solid #d8d8d8;
}
.fj_right{
  padding: 0 15px 0 0;
}
.title{
  display: block;
  color: #a2a2a2;
  font-weight: bold;
}
.record-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.record-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.record-content {
  padding: 20px 10px;
}

.files{
  cursor: pointer;
  font-size :12px;
  color :#5eade6;
}

.files:hover {
  color: #2761ff;
}
>>>.el-table .cell.el-tooltip {
    min-width: 50px;
}
>>>.el-table .cell {
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: normal;
    word-break: break-all;
    line-height: 23px;
    padding-left: 10px;
    padding-right: 10px;
}
</style>
