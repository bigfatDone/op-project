<template>
  <el-dialog
    :visible.sync="visible"
    title="飞书席位的区分"
    width="700px"
    @close="handleClose"
  >
    <div class="seat-table">
      <table>
        <thead>
          <tr>
            <th>飞书席位</th>
            <th>支持平台</th>
            <th>云文档<br/>多维表格</th>
            <th>视频会议</th>
          </tr>
        </thead>
        <tbody>
          <tr class="pro-row">
            <td>
              <div style="text-align: center;">A</div>
              <div>专业版Pro</div>
            </td>
            <td>全平台支持(移动/PC/网页)</td>
            <td>无限创建</td>
            <td>1000方参会,无时长限制,支持全部高级功能</td>
          </tr>
          <tr class="a1-row">
            <td>
              <div style="text-align: center;">A2</div>
              <div>一线专业版</div>
            </td>
            <td>全平台支持(移动/PC/网页)</td>
            <td>3次/月/人</td>
            <td>25方参会,单次≤60分钟,月总时长＜120分钟</td>
          </tr>
          <tr class="a2-row">
            <td>
              <div style="text-align: center;">A1</div>
              <div>一线标准版</div>
            </td>
            <td>仅移动端（含iPad）</td>
            <td>无限创建</td>
            <td>25方参会,单次≤60分钟,支持秒记生成</td>
          </tr>
        </tbody>
      </table>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent } from "vue-demi";

export default defineComponent({
  props: {
    visible: Boolean
  },
  emits: ["update:visible"],
  setup(props, { emit }) {
    function handleClose() {
      emit("update:visible", false);
    }

    return {
      handleClose
    };
  }
});
</script>

<style scoped lang="scss">
.seat-table {
  width: 100%;
  overflow-x: auto;

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;

    th, td {
      padding: 12px;
      border: 1px solid #ebeef5;
      font-size: 14px;
      line-height: 1.5;
    }

    th {
      background-color: #f5f7fa;
      color: #606266;
      font-weight: 500;
      text-align: center;
    }

    td {
      color: #606266;

      &:first-child {
        font-weight: bold;
        div:first-child {
          font-size: 16px;
          margin-bottom: 4px;
        }
        div:last-child {
          font-size: 13px;
          color: #909399;
        }
      }
    }

    .pro-row {
      background-color: #f0f9eb;
    }

    .a1-row {
      background-color: #f4f4f5;
    }

    .a2-row {
      background-color: #fdf6ec;
    }
  }
}
</style>
