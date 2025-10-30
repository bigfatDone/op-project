<template>
  <el-dialog
    :title="pageType ? '修改集团人员权限' : '添加集团人员'"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    width="600px"
    destroy-on-close
    @close="handleClose"
  >
    <div class="dialog-content">
      <p class="tip-text" v-if="!pageType">是否将以下名单，都开通权限</p>
      <el-form label-width="100px">
        <el-form-item label="集团人员:" v-if="pageType">
          {{ userData.userName }} ({{ userData.account }})
        </el-form-item>
        <el-form-item label="选择人员:" required v-else>
          <op-user-selector
            v-model="user.name"
            :append-to-body="true"
            checked-status-key="id"
            :config="{
              id: 'user.id',
              account: 'user.account'
            }"
            @onConfirm="onConfirmUser"
          />
        </el-form-item>
        <el-form-item label="选择事业部:" required>
          <el-select
            v-model="belongMarketClassics"
            style="width: 100%"
            multiple
            filterable
            placeholder="请选择事业线"
          >
            <el-option
              v-for="(item, index) in classifyList"
              :key="index"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { ref, computed, toRefs } from "vue-demi";
import { Message } from "element-ui";
import customerData from "@/api/customerData";
export default {
  props: {
    classifyList: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { classifyList } = toRefs(props);
    const dialogVisible = ref(false);
    const belongMarketClassics = ref([]);
    const userData = ref({});
    const pageType = ref(0);
    const user = ref({
      name: "",
      id: "",
      account: ""
    });
    const userList = ref([]);
    const onConfirmUser = users => {
      let ids = [],
        accounts = [];
      users.forEach(item => {
        ids.push(item.id);
        accounts.push(item.account);
      });
      user.value.id = ids.join(",");
      user.value.account = accounts.join(",");
      userList.value = users;
    };

    const belongMarketClassifyNames = computed(() => {
      if (!belongMarketClassics.value || !classifyList.value.length) return "";
      const belongMarketClassifyNameList = [];
      classifyList.value.forEach(item => {
        if (belongMarketClassics.value.includes(item.value)) {
          belongMarketClassifyNameList.push(item.label);
        }
      });
      return belongMarketClassifyNameList.join(",");
    });
    const handleConfirm = () => {
      pageType.value === 1 ? handleModify() : handleCreate();
    };

    const handleCreate = () => {
      if (!belongMarketClassifyNames.value) {
        Message.warning("请选择所属事业线");
        return;
      }
      if (!userList.value.length) {
        Message.warning("请选择集团人员");
        return;
      }
      const params = userList.value.map(item => {
        return {
          belongMarketClassify: belongMarketClassics.value.join(","),
          belongMarketClassifyName: belongMarketClassifyNames.value,
          orgName: item.orgName,
          orgNo: item.orgNo,
          userName: item.name,
          account: item.account,
          rightsStatus: "OPEN"
        };
      });
      customerData.surveyDataRightsCreate(params).then(res => {
        if (res.status == 200 && res.data.status) {
          Message.success("添加成功");
          emit("onRefresh");
          dialogVisible.value = false;
        }
      });
    };
    const handleModify = () => {
      if (!belongMarketClassifyNames.value) {
        Message.warning("请选择所属事业线");
        return;
      }
      const params = {
        id: userData.value.id,
        belongMarketClassify: belongMarketClassics.value.join(","),
        belongMarketClassifyName: belongMarketClassifyNames.value,
        orgName: userData.value.orgName,
        orgNo: userData.value.orgNo,
        userName: userData.value.userName,
        account: userData.value.account,
        rightsStatus: userData.value.rightsStatus
      };
      customerData.surveyDataRightsModify(params).then(res => {
        if (res.status == 200 && res.data.status) {
          Message.success("修改成功");
          emit("onRefresh", 1);
          dialogVisible.value = false;
        }
      });
    };

    const handleClose = () => {
      belongMarketClassics.value = [];
      user.value = {
        name: "",
        id: "",
        account: ""
      };
      pageType.value = 0;
      userList.value = [];
    };

    const open = user => {
      if (user) {
        pageType.value = 1;
        userData.value = { ...user };
        belongMarketClassics.value = user.belongMarketClassify
          ? user.belongMarketClassify.split(",")
          : [];
      }
      dialogVisible.value = true;
    };

    return {
      pageType,
      dialogVisible,
      user,
      userData,
      onConfirmUser,
      belongMarketClassics,
      handleConfirm,
      handleClose,
      open
    };
  }
};
</script>

<style scoped>
.tip-text {
  margin-bottom: 16px;
  color: #606266;
}

.data-list {
  margin-bottom: 16px;
  color: #409eff;
  word-break: break-all;
}
</style>
