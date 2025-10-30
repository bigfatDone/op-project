<template>
  <el-dialog
    :visible.sync="visible"
    title="席位资源告急"
    width="500px"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <div class="alert-content">
      <!-- 已分配用户 -->
      <div v-if="assignedUsers.length > 0" class="success-section">
        <p class="success-text">
          <span v-for="(user, index) in assignedUsers" :key="user.mobile">
            {{ user.userName }}（{{ user.mobile }}）<span v-if="index < assignedUsers.length - 1">、</span>
          </span>
          <span class="success-text-item">
            已成功分配席位
          </span>
        </p>
      </div>

      <!-- 未分配用户 -->
      <div v-if="unassignedUsers.length > 0" class="warning-section">
        <p class="warning-text">
          <span v-for="(user, index) in unassignedUsers" :key="user.mobile">
            {{ user.userName }}（{{ user.mobile }}）<span v-if="index < unassignedUsers.length - 1">、</span>
          </span>
          <span class="warning-text-item">
            因席位不足，未分配席位，请增购席位
          </span>
        </p>
      </div>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleBuySeat">
        增购席位
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, computed } from "vue-demi";

export default defineComponent({
  props: {
    visible: Boolean,
    assignedUsers: {
      type: Array,
      default: () => []
    },
    unassignedUsers: {
      type: Array,
      default: () => []
    }
  },
  emits: ["update:visible", "buySeat"],
  setup(props, { emit }) {
    function handleClose() {
      emit("update:visible", false);
    }

    function handleBuySeat() {
      emit("buySeat", props.unassignedUsers);
      handleClose();
    }

    return {
      handleClose,
      handleBuySeat
    };
  }
});
</script>

<style scoped lang="scss">
.alert-content {
  padding: 10px 0;

  .success-section {
    margin-bottom: 15px;

    .success-text {
      font-size: 14px;
      line-height: 1.5;
      margin: 0;
      .success-text-item {
        display: block;
        margin-top: 5px;
        color: #7f7f7f;
      }
    }
  }

  .warning-section {
    margin-top: 15px;
    .warning-text {
      font-size: 14px;
      line-height: 1.5;
      margin: 0;
      .warning-text-item {
        display: block;
        margin-top: 5px;
        color: #f56c6c;
      }
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>
