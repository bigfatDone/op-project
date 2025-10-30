<template>
  <div>
    <el-dialog
      title="选择节点审核人"
      :visible.sync="countersignDialog"
      width="50%"
    >
      <el-form v-form>
        <el-form-item
          label="请选择事业部负责人会签节点审核人："
          label-width="300px"
        >
          <op-user-selector
            v-model="user.name"
            :append-to-body="true"
            checked-status-key="id"
            :config="{
              id: 'user.id',
              account: 'user.account',
              orgNo: 'user.orgNo',
              orgType: 'user.orgType'
            }"
            @onConfirm="onConfirm"
          />
        </el-form-item>
        <el-form-item
          v-if="isOnlyCreatePage"
          label="是否需要总经室审批"
          label-width="300px"
          prop="needAudit"
        >
          <el-select
            v-model="needAudit"
            placeholder="全部"
            clearable
            @change="changeAudit"
          >
            <el-option label="是" :value="true"></el-option>
            <el-option label="否" :value="false"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="请选择总经室审批节点审核人："
          label-width="300px"
          v-if="needAudit"
        >
          <op-user-selector
            v-model="user1.name"
            :append-to-body="true"
            checked-status-key="id"
            :config="{
              id: 'user1.id',
              account: 'user1.account',
              orgNo: 'user1.orgNo',
              orgType: 'user1.orgType'
            }"
            @onConfirm="onConfirm1"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="countersignDialog = false">取 消</el-button>
        <el-button type="primary" @click="confirmCountersign">确 认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { computed, defineComponent, ref } from "vue-demi";
import eventBus from "@/views/electronicSignature/components/eventbus";
import { Message } from "element-ui";
import uc from "@/api/uc";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  name: "flowCountersign",
  props: {
    detailData: {
      type: Object,
      default: () => {}
    }
  },
  setup(props, { emit }) {
    const route = useRoute();
    const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
    const countersignDialog = ref(false);
    const user = ref({
      name: "",
      id: "",
      account: "",
      orgNo: "",
      orgType: "",
      list: []
    });
    const user1 = ref({
      name: "",
      id: "",
      account: "",
      orgNo: "",
      orgType: "",
      list: []
    });
    const selectUsers = ref([]);
    const selectUsers1 = ref([]);
    const needAudit = ref("");
    const isOnlyCreatePage = computed(() => {
      return (
        ["createEleDeliver", "createInfoDelivery"].includes(route.name) ||
        route.query.isDraft
      );
    });
    const showCountersignDialog = data => {
      countersignDialog.value = true;
    };
    const onConfirm = users => {
      selectUsers.value = users;
    };
    const onConfirm1 = users => {
      selectUsers1.value = users;
    };
    const containsIds = (personType, ids) => {
      for (let obj of personType) {
        if (ids.includes(obj.userId)) {
          return true;
        }
      }
      return false;
    };
    const testPersonType = (ids, ids1) => {
      return new Promise((resolve, reject) => {
        let personType = [];
        uc.getAccountEducationExperienceList({
          accountIdList: ids.concat(ids1)
        }).then(res => {
          if (res.status) {
            res.data.forEach(item => {
              if (
                !(
                  item.personType &&
                  (item.personType.toLowerCase().includes("c") ||
                    item.personType.toLowerCase().includes("d") ||
                    item.personType.toLowerCase().includes("e"))
                )
              ) {
                personType.push(item);
              }
            });
            if (!personType.length) {
              resolve(true);
            } else {
              let nodeList = [];
              const contains = containsIds(personType, ids);
              const contains1 = containsIds(personType, ids1);
              if (contains) nodeList.push("事业部负责人节点");
              if (contains1) nodeList.push("总经室负责人节点");
              Message(
                `${nodeList.join(",")}只能选择C级或C级以上的用户，请重新选择！`
              );
              reject(false);
            }
          }
        });
      });
    };
    const confirmCountersign = async () => {
      if (!selectUsers.value.length) {
        Message("请选择事业部负责人!");
        return;
      }
      if (isOnlyCreatePage.value && needAudit.value === "") {
        Message("请选择是否需要总经室审批!");
        return;
      }
      if (needAudit.value && !selectUsers1.value.length) {
        Message("请选择总经室负责人!");
        return;
      }
      if (
        selectUsers.value.find(x => x.id === currentUser.userId) ||
        selectUsers1.value.find(x => x.id === currentUser.userId)
      ) {
        Message("不能选自己，请重新选择！");
        return;
      }
      let allUserId = [];
      let allUserId1 = [];
      allUserId = selectUsers.value.map(x => x.id);
      allUserId1 = selectUsers1.value.map(x => x.id);
      await testPersonType(allUserId, allUserId1);
      emit(
        "countersignUsers",
        selectUsers.value,
        selectUsers1.value,
        needAudit.value
      );
      eventBus.$emit("getUsers", {
        selectUsers: selectUsers.value,
        selectUsers1: selectUsers1.value
      });
    };
    const changeAudit = data => {
      if (!data) {
        selectUsers1.value = [];
        for (let key in user1.value) {
          if (key === "list") {
            user1.value[key] = [];
          } else {
            user1.value[key] = "";
          }
        }
      }
    };
    return {
      countersignDialog,
      user,
      user1,
      selectUsers,
      needAudit,
      isOnlyCreatePage,
      showCountersignDialog,
      onConfirm,
      onConfirm1,
      confirmCountersign,
      changeAudit
    };
  }
});
</script>

<style scoped></style>
