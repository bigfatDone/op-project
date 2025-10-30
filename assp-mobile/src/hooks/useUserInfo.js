import { type } from "jquery";
import { computed, getCurrentInstance, ref } from "vue-demi";

export default function useUserInfo() {
  const orgId = ref("");
  const orgNo = ref("");
  const userId = ref("");
  const userName = ref("");
  const account = ref("");
  const loginUserCategory = ref("");
  const allBelongClassify = ref([]);
  const authorities = ref([]);
  const position = ref({
    id: "",
    name: "",
    type: ""
  });

  const vm = getCurrentInstance();
  if (!vm) throw new Error("must be called in setup");

  const currentUserInfo = vm.proxy.$currentUser.currentUser();
  // 没值默认数据结构
  if (!currentUserInfo.attributes) currentUserInfo.attributes = {};
  if (!currentUserInfo.authorities) currentUserInfo.authorities = [];
  orgId.value = currentUserInfo.attributes.orgId;
  orgNo.value = currentUserInfo.attributes.departmentNo;
  userId.value = currentUserInfo.userId || currentUserInfo.id;
  userName.value = currentUserInfo.fullname || currentUserInfo.name;
  account.value = currentUserInfo.account;
  loginUserCategory.value =
    currentUserInfo.loginUserCategory || "OPPEIN_ACCOUNT";
  allBelongClassify.value = currentUserInfo.allBelongClassify || [];
  // 角色
  authorities.value = currentUserInfo.authorities.map(item => item.authority);
  // 岗位
  position.value = {
    name: currentUserInfo.attributes.positionName,
    id: currentUserInfo.attributes.positionId,
    type: currentUserInfo.attributes.positionType
  };

  const hasAuthority = authority => {
    return authorities.value.includes(authority);
  };

  const isYXZNBM = computed(() => {
    return allBelongClassify.value.includes("OP-YXZNBM");
  });

  const isAgent = computed(() => {
    return orgId.value !== "1";
  });

  const isOppein = computed(() => {
    return orgId.value === "1";
  });
  return {
    orgId,
    userId,
    userName,
    account,
    loginUserCategory,
    allBelongClassify,
    position,
    hasAuthority,
    isYXZNBM,
    isAgent,
    isOppein,
    currentUserInfo,
    orgNo
  };
}
