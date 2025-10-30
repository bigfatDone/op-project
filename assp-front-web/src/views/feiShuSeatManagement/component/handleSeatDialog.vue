<template>
  <el-dialog
    :visible.sync="visible"
    :title="props.row.type === 'change' ? '更换席位' : '温馨提示'"
    width="400px"
    @close="handleClose"
  >
    <div class="user-info">
      <span class="user-name">{{ props.row.userName }}</span>
      <span class="user-name seat-version">{{ props.row.seatVersion }}</span>
      <el-tag size="mini" type="primary" v-if="props.row.seatVersion === 'A'">{{
        getSeatVersion(props.row.seatVersion)
      }}</el-tag>
      <el-tag
        size="mini"
        type="success"
        v-else-if="props.row.seatVersion === 'A1'"
        >{{ getSeatVersion(props.row.seatVersion) }}</el-tag
      >
      <el-tag
        size="mini"
        type="warning"
        v-else-if="props.row.seatVersion === 'A2'"
        >{{ getSeatVersion(props.row.seatVersion) }}</el-tag
      >
    </div>
    <div class="user-detail">
      <div>手机：{{ props.row.mobile }}</div>
      <div>部门：{{ props.row.departmentName }}</div>
      <div>职位：{{ props.row.positionName }}</div>
    </div>
    <el-form :model="form" class="form-wrap" v-if="props.row.type === 'change'">
      <el-form-item label="分配飞书席位">
        <el-select v-model="form.seatType" placeholder="请选择">
          <el-option
            v-for="item in props.seatOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.left <= 0"
          >
            <span>{{ item.label }}</span>
            <span style="color: #999; font-size: 12px;"
              >（剩余席位：{{ item.left }}）</span
            >
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div v-else-if="props.row.type === 'delete'" class="delete-tip">
      是否删除？删除后不可恢复数据，请谨慎操作。
    </div>
    <div v-else-if="props.row.type === 'disable'" class="delete-tip">
      是否禁用，禁用后仍占用席位？
    </div>
    <div v-else-if="props.row.type === 'enable'" class="delete-tip">
      是否启用该账号?
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, watch } from "vue-demi";
import { MessageBox, Message } from "element-ui";
import fsSeat from "@/api/fsSeat";

export default defineComponent({
  props: {
    visible: Boolean,
    row: Object,
    orgId: String,
    seatOptions: Array
  },
  emits: ["update:visible", "confirm"],
  setup(props, { emit }) {
    const form = ref({
      seatType: ""
    });

    watch(
      () => props.row,
      val => {
        if (val) {
          // form.value.seatType = val.seatVersion;
          console.log(val);
        }
      },
      { immediate: true }
    );

    function handleClose() {
      form.value.seatType = "";
      emit("update:visible", false);
    }

    function handleConfirm() {
      if (props.row.type === "change") {
        if (!form.value.seatType) {
          MessageBox.alert("请选择飞书席位", "提示", {
            confirmButtonText: "确定",
            type: "warning"
          });
          return;
        }
        fsSeat
          .getAllocationChange({
            orgId: props.orgId,
            mainUserId: props.row.mainUserId,
            seatVersion: form.value.seatType
          })
          .then(res => {
            if (res.status) {
              Message.success("更换席位成功");
              handleClose();
              emit("confirm", {});
            } else {
              Message.error(res.message);
            }
          })
          .catch(err => {
            console.log(err);
          });
      } else if (props.row.type === "delete") {
        fsSeat
          .getAllocationLeave({
            mainUserId: props.row.mainUserId
          })
          .then(res => {
            if (res.status) {
              Message.success("删除成功");
              handleClose();
              emit("confirm", {});
            } else {
              Message.error(res.message);
            }
          })
          .catch(err => {
            console.log(err);
          });
      } else if (props.row.type === "enable" || props.row.type === "disable") {
        fsSeat[
          props.row.type === "enable"
            ? "getAllocationEnable"
            : "getAllocationDisable"
        ]({
          mainUserId: props.row.mainUserId,
          enable: props.row.type === "enable"
        })
          .then(res => {
            if (res.status) {
              Message.success(
                `${props.row.type === "enable" ? "启用" : "禁用"}成功`
              );
              handleClose();
              emit("confirm", {});
            } else {
              Message.error(res.message);
            }
          })
          .catch(err => {
            console.log(err);
          });
      }
    }
    function getSeatVersion(seatVersion) {
      const seatOptions = props.seatOptions;
      return seatOptions.find(item => item.value === seatVersion).label;
    }
    return {
      props,
      form,
      handleClose,
      handleConfirm,
      getSeatVersion
    };
  }
});
</script>

<style scoped lang="scss">
.user-info {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
  padding-left: 24px;
}
.user-name {
  margin-right: 8px;
}
.seat-version {
  font-size: 15px;
  font-weight: 500;
}
.user-detail {
  color: #666;
  margin-bottom: 16px;
  font-size: 14px;
  padding-left: 30px;
  div {
    margin-bottom: 8px;
  }
}
.form-wrap {
  margin-top: 20px;
  border-top: 1px solid #ccc;
  :deep(.el-form-item) {
    margin-top: 16px !important;
  }
}
.delete-tip {
  padding-top: 20px;
  border-top: 1px solid #ccc;
  color: #f56c6c;
  font-size: 14px;
  text-align: center;
}
</style>
