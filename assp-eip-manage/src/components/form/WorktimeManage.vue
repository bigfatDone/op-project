<template>
  <div class="worktime_warp">
    <div
      class="worktime_item"
      style="width: 66%;height: 60px;margin-bottom: 0.8%;padding: 14px;"
    >
      <span style="line-height: 30px;font-size: 14px;">
        <el-tooltip
          v-if="workTimeObj && workTimeObj.remark"
          effect="dark"
          :content="workTimeObj.remark"
        >
          <i size="medium" class="el-icon-warning-outline"></i>
        </el-tooltip>
        {{ workTime }}
      </span>
      &nbsp;&nbsp;&nbsp;
      <el-button type="primary" @click="setWorkTime">编辑上班时间</el-button>
    </div>
    <div
      class="worktime_item"
      style="width: 33%;height: 60px;margin-bottom: 0.8%;padding: 14px;"
    >
      <el-button type="primary" @click="clearCache">手动清除配置缓存</el-button>
    </div>
    <div class="worktime_item" style="width: 49.5%;padding: 15px;">
      <div>
        <el-date-picker
          v-model="daterange"
          type="daterange"
          align="right"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
          @change="changeDaterange"
          value-format="yyyy-MM-dd"
        >
        </el-date-picker>
        &nbsp;&nbsp;&nbsp;
        <el-button type="primary" @click="getTimeList">检索</el-button>
        <el-button type="success" @click="addDate">新增调整时间</el-button>
        <el-button type="danger" @click="deleList">批量删除</el-button>
      </div>
      <div style="margin: 10px 0;">
        <el-table
          :data="tableList"
          stripe
          border
          style="width: 100%"
          @selection-change="handleChecked"
        >
          <el-table-column type="selection" width="40" align="center" />
          <el-table-column type="index" width="40" align="center" />
          <el-table-column prop="adjustDt" label="调整时间" align="center" />
          <el-table-column prop="adjustType" label="调整类型" align="center">
            <template slot-scope="scope">
              <span
                v-if="scope.row.adjustType == 'holidayTime'"
                style="color: green;"
                >休假</span
              >
              <span v-else style="color: red;">上班</span>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="说明"></el-table-column>
          <el-table-column prop="lastUpdator" label="更改人" align="center" />
          <el-table-column label="操作" width="120" align="center">
            <template slot-scope="scope">
              <el-button
                @click="dayClick1(scope.row)"
                type="primary"
                icon="el-icon-edit"
                size="small"
                plain
              ></el-button>
              <el-button
                @click="dayDele1(scope.row)"
                type="danger"
                icon="el-icon-delete"
                size="small"
                plain
              ></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination
        v-if="tableList && tableList.length"
        small
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
      ></el-pagination>
    </div>
    <div class="worktime_item" style="width: 49.5%;">
      <full-calendar
        :events="calendarData"
        class="test-fc"
        first-day="1"
        locale="fr"
        lang="zh"
        @changeMonth="changeMonth"
        @eventClick="eventClick"
        @dayClick="dayClick"
        @moreClick="moreClick"
      ></full-calendar>
    </div>
    <el-dialog
      title="调整上班/休假日期"
      :visible.sync="dialogVisible"
      width="500px"
      :before-close="handleClose"
    >
      <el-form
        :rules="rules"
        :model="ruleForm"
        ref="ruleForm"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="调整日期" prop="adjustDt">
          <el-date-picker
            key="adjustDtList"
            v-if="isAddDate"
            v-model="ruleForm.adjustDt"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
          <el-date-picker
            key="adjustDt"
            v-else
            type="date"
            placeholder="选择日期"
            v-model="ruleForm.adjustDt"
            style="width: 100%;"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="调整类型" prop="adjustType">
          <el-radio-group v-model="ruleForm.adjustType">
            <el-radio label="holidayTime">休假</el-radio>
            <el-radio label="workTime">上班</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注说明" prop="remark">
          <el-input type="textarea" v-model="ruleForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleAddWorkTime">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      title="编辑上班时间"
      :visible.sync="dialogVisible1"
      width="600px"
      :before-close="handleClose"
    >
      <el-form
        :rules="rules"
        :model="ruleForm1"
        ref="ruleForm1"
        label-width="130px"
        class="demo-ruleForm"
      >
        <el-form-item label="上班/下班时间" required>
          <el-col :span="11">
            <el-form-item prop="workingStartTime">
              <el-time-picker
                placeholder="选择上班时间"
                value-format="HH:mm:ss"
                v-model="ruleForm1.workingStartTime"
                style="width: 100%;"
              ></el-time-picker>
            </el-form-item>
          </el-col>
          <el-col class="line" :span="2">-</el-col>
          <el-col :span="11">
            <el-form-item prop="workingEndTime">
              <el-time-picker
                placeholder="选择下班时间"
                value-format="HH:mm:ss"
                v-model="ruleForm1.workingEndTime"
                style="width: 100%;"
              ></el-time-picker>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="午休时间" required>
          <el-col :span="11">
            <el-form-item prop="noonBreakStartTime">
              <el-time-picker
                placeholder="午休开始时间"
                value-format="HH:mm:ss"
                v-model="ruleForm1.noonBreakStartTime"
                style="width: 100%;"
              ></el-time-picker>
            </el-form-item>
          </el-col>
          <el-col class="line" :span="2">-</el-col>
          <el-col :span="11">
            <el-form-item prop="noonBreakEndTime">
              <el-time-picker
                placeholder="午休结束时间"
                value-format="HH:mm:ss"
                v-model="ruleForm1.noonBreakEndTime"
                style="width: 100%;"
              ></el-time-picker>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="是否跳过周六" required>
          <el-switch v-model="ruleForm1.skipSaturday"></el-switch>
        </el-form-item>
        <el-form-item label="是否跳过周日" required>
          <el-switch v-model="ruleForm1.skipSunday"></el-switch>
        </el-form-item>
        <el-form-item label="备注说明" prop="remark">
          <el-input type="textarea" v-model="ruleForm1.remark"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible1 = false">取 消</el-button>
        <el-button type="primary" @click="handleEditWorkTime">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import FullCalendar from "vue-fullcalendar";
import req from "@/request.js";
import utils from "@/utils.js";
export default {
  name: "property-panel",
  props: [],
  components: { FullCalendar },
  data() {
    var timeRule = [
      {
        required: true,
        message: "请选择时间",
        trigger: "change"
      }
    ];
    return {
      ruleForm: {
        id: "",
        adjustDt: "",
        adjustType: "",
        remark: ""
      },
      isAddDate: true,
      ruleForm1: {
        id: "",
        workingStartTime: "",
        workingEndTime: "",
        noonBreakStartTime: "",
        noonBreakEndTime: "",
        skipSaturday: false,
        skipSunday: false,
        remark: ""
      },
      rules: {
        adjustDt: [
          {
            required: true,
            message: "请选择日期",
            trigger: "change"
          }
        ],
        workingStartTime: timeRule,
        workingEndTime: timeRule,
        noonBreakStartTime: timeRule,
        noonBreakEndTime: timeRule,
        adjustType: [
          { required: true, message: "请选择调整类型", trigger: "change" }
        ]
      },
      tableList: [],
      checkBoxData: [],
      workTime: "上班时间",
      workTimeObj: {},
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      daterange: [],
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            }
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            }
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            }
          }
        ]
      },
      calendarData: [],
      calendarList: [],
      dialogVisible: false,
      dialogVisible1: false,
      changeMonthData: []
    };
  },
  methods: {
    // 选择月份
    changeMonth(start, end, current) {
      this.changeMonthData = [start, end, current];
      var that = this;
      this.$loading({ fullscreen: true });
      req
        .post("${portal}/assp/workTimeAdjustConf/v1/listJson", {
          pageBean: {
            pageSize: 50,
            pageNo: 1
          },
          querys: [
            {
              property: "adjustDt",
              value: [this.formatDate1(start), this.formatDate1(end)],
              group: "main",
              operation: "BETWEEN",
              relation: "AND"
            }
          ]
        })
        .then(function(resp) {
          var tableList = [];
          if (resp.data.success && resp.data.data && resp.data.data.rows) {
            tableList = resp.data.data.rows;
          }
          that.calendarData = [];
          that.calendarList = tableList;
          tableList.map(item => {
            that.calendarData.push({
              title: item.adjustType == "holidayTime" ? "休假" : "上班",
              start: item.adjustDt,
              end: item.adjustDt,
              cssClass: item.adjustType == "holidayTime" ? "green" : "red"
            });
            if (item.remark)
              that.calendarData.push({
                title: item.remark,
                start: item.adjustDt,
                end: item.adjustDt
              });
          });
        })
        .finally(() => {
          that.$loading().close();
        });
    },
    // 点击事件
    eventClick(event, jsEvent, pos) {
      console.log("eventClick", event, jsEvent, pos);
      this.handleEditItem(event.start);
    },
    // 点击当天
    dayClick(day, jsEvent) {
      console.log("dayClick", day, jsEvent);
      this.handleEditItem(this.formatDate(day));
    },
    // 点击当天
    dayClick1(row) {
      console.log("dayClick", row);
      this.handleEditItem(row, 1);
    },
    handleEditItem(data, type) {
      this.isAddDate = data.adjustDt ? false : true;
      if (!type) {
        let flag = false;
        for (let i = 0; i < this.calendarList.length; i++) {
          if (this.calendarList[i].adjustDt == data) {
            data = this.calendarList[i];
            flag = true;
            break;
          }
        }
        if (!flag) {
          data = { adjustDt: data };
        }
      }
      for (let key in this.ruleForm) {
        this.ruleForm[key] = data[key] || "";
      }
      this.dialogVisible = true;
    },
    dayDele1(row) {
      this.handleDele([row]);
    },
    deleList() {
      this.handleDele(this.checkBoxData);
    },
    handleDele(deleList) {
      var ids = deleList.map(item => {
        return item.id;
      });
      var that = this;
      this.$confirm("是否确定删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        that.$loading({ fullscreen: true });
        req
          .remove(
            "${portal}/assp/workTimeAdjustConf/v1/remove?ids=" + ids.join(",")
          )
          .then(function(resp) {
            if (resp.data.success) {
              that.$message.success("删除成功");
              that.changeMonth(...that.changeMonthData);
              that.getTimeList();
            } else {
              that.$message.error(resp.data.message || "删除失败");
            }
          })
          .finally(() => {
            that.$loading().close();
          });
      });
    },
    addDate() {
      this.handleEditItem({}, 1);
    },
    handleAddWorkTime() {
      this.$refs["ruleForm"].validate(valid => {
        if (valid) {
          var that = this;
          this.$loading({ fullscreen: true });
          var ajaxData = { confType: "default" };
          for (let key in this.ruleForm) {
            if (this.ruleForm[key]) {
              ajaxData[key] = this.ruleForm[key];
            }
          }
          if (this.isAddDate) {
            ajaxData.adjustDtList = utils.getDateList(
              ajaxData.adjustDt[0],
              ajaxData.adjustDt[1]
            );
            ajaxData.adjustDt = "";
          }
          req
            .post("${portal}/assp/workTimeAdjustConf/v1/save", ajaxData)
            .then(function(resp) {
              if (resp.data.success) {
                that.$message.success("保存调整时间成功");
                that.changeMonth(...that.changeMonthData);
                that.getTimeList();
                that.dialogVisible = false;
              } else {
                that.$message.error(resp.data.message || "保存调整时间失败");
              }
            })
            .finally(() => {
              that.$loading().close();
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    handleEditWorkTime() {
      this.$refs["ruleForm1"].validate(valid => {
        if (valid) {
          var that = this;
          this.$loading({ fullscreen: true });
          var ajaxData = { confType: "default" };
          for (let key in this.ruleForm1) {
            ajaxData[key] = this.ruleForm1[key];
          }
          req
            .post("${portal}/assp/workTimeConf/v1/save", ajaxData)
            .then(function(resp) {
              if (resp.data.success) {
                that.$message.success("上下班时间保存成功");
                that.getWorkTime();
                that.dialogVisible1 = false;
              } else {
                that.$message.error(resp.data.message || "上下班时间保存失败");
              }
            })
            .finally(() => {
              that.$loading().close();
            });
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    // 查看更多
    moreClick(day, events, jsEvent) {
      console.log("moreCLick", day, events, jsEvent);
    },
    handleChecked(value) {
      this.checkBoxData = value;
    },
    changeDaterange(value) {
      this.pagination.page = 1;
      this.getTimeList();
    },
    getTimeList() {
      var that = this;
      this.$loading({ fullscreen: true });
      req
        .post("${portal}/assp/workTimeAdjustConf/v1/listJson", {
          pageBean: {
            pageSize: this.pagination.pageSize,
            page: this.pagination.page
          },
          querys: [
            {
              property: "adjustDt",
              value: this.daterange,
              group: "main",
              operation: "BETWEEN",
              relation: "AND"
            }
          ]
        })
        .then(function(resp) {
          if (resp.data.success && resp.data.data && resp.data.data.rows) {
            var list = resp.data.data;
            that.tableList = list.rows;
            that.pagination = {
              page: list.page,
              pageSize: list.pageSize,
              total: list.total
            };
          } else {
            that.tableList = [];
            that.pagination = {
              page: 1,
              pageSize: that.pagination.pageSize,
              total: 0
            };
          }
        })
        .finally(() => {
          that.$loading().close();
        });
    },
    handleSizeChange: function(size) {
      this.pagination.page = 1;
      this.pagination.pageSize = size;
      this.getTimeList();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.getTimeList();
    },
    clearCache() {
      var that = this;
      this.$loading({ fullscreen: true });
      req
        .get("${portal}/assp/workTimeAdjustConf/v1/clearConfCache")
        .then(function(resp) {
          if (resp.data.success) {
            that.$message.success("手动清理缓存成功");
          } else {
            that.$message.error(resp.data.message || "手动清理缓存失败");
          }
        })
        .finally(() => {
          that.$loading().close();
        });
    },
    getWorkTime() {
      var that = this;
      this.$loading({ fullscreen: true });
      req
        .post("${portal}/assp/workTimeConf/v1/listJson", {
          pageBean: {
            pageSize: 10,
            pageNo: 1
          },
          querys: []
        })
        .then(function(resp) {
          if (resp.data.success && resp.data.data && resp.data.data.rows) {
            var workTime = resp.data.data.rows[0] || {};
            that.workTimeObj = workTime;
            that.workTime = workTime.noonBreakStartTime
              ? `上午上班时间: ${workTime.workingStartTime} ~ ${workTime.noonBreakStartTime};  下午上班时间:  ${workTime.noonBreakEndTime} ~ ${workTime.workingEndTime}`
              : `上班时间: ${workTime.workingStartTime} ~ ${workTime.workingEndTime}`;
          } else {
            that.workTimeObj = {};
            that.workTime = "上班时间获取失败";
          }
        })
        .finally(() => {
          that.$loading().close();
        });
    },
    setWorkTime() {
      this.dialogVisible1 = true;
      for (let key in this.ruleForm1) {
        this.ruleForm1[key] = this.workTimeObj[key];
      }
      console.log(this.ruleForm1);
    },
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    formatDate: date => {
      let y = date.getFullYear();
      let MM = date.getMonth() + 1;
      MM = MM < 10 ? "0" + MM : MM;
      let d = date.getDate();
      d = d < 10 ? "0" + d : d;
      return y + "-" + MM + "-" + d;
    },
    formatDate1(date) {
      var newDate = new Date();
      var dates = date.split("-");
      dates[0] && newDate.setFullYear(parseInt(dates[0]));
      dates[1] && newDate.setMonth(parseInt(dates[1]) - 1);
      dates[2] && newDate.setDate(parseInt(dates[2]));
      newDate.setTime(newDate.getTime() + 3600 * 1000 * 24 * 7);
      return this.formatDate(newDate);
    }
  },
  watch: {},
  mounted() {
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
    this.daterange = [this.formatDate(start), end.getFullYear() + "-12-31"];
    this.getWorkTime();
    this.getTimeList();
  }
};
</script>
<style lang="scss" scoped>
.worktime_warp {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 2px 5px 3px;
  overflow: auto;
  ::v-deep .red {
    background-color: red !important;
    color: #fff !important;
  }
  ::v-deep .green {
    background-color: green !important;
    color: #fff !important;
  }
  .worktime_item {
    box-sizing: border-box;
    overflow: auto;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);
  }
}
.line {
  text-align: center;
}
</style>
