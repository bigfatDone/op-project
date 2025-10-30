import { computed, getCurrentInstance, ref } from "vue-demi";

export default function useUserInfo() {
  const orgId = ref("");
  const userId = ref("");
  const userName = ref("");
  const account = ref("");
  const allBelongClassify = ref([]);
  const authorities = ref([]);
  const orgNo = ref("");
  const orgName = ref("");
  const attributes = ref({});

  const vm = getCurrentInstance();
  if (!vm) throw new Error("must be called in setup");

  const currentUserInfo = vm.proxy.$currentUser.currentUser();
  orgId.value = currentUserInfo.attributes.orgId;
  orgNo.value = currentUserInfo.attributes.departmentNo;
  orgName.value = currentUserInfo.attributes.orgName;
  userId.value = currentUserInfo.userId;
  userName.value = currentUserInfo.fullname || currentUserInfo.name;
  account.value = currentUserInfo.account;
  allBelongClassify.value = currentUserInfo.allBelongClassify || [];
  authorities.value = currentUserInfo.authorities.map(item => item.authority);
  attributes.value = currentUserInfo.attributes;
  const hasAuthority = authority => {
    return authorities.value.includes(authority);
  };

  const isYXZNBM = computed(() => {
    return allBelongClassify.value.includes("OP-YXZNBM");
  });

  const isOppein = currentUserInfo.attributes.departmentType === "oppein";
  return {
    orgId,
    userId,
    userName,
    account,
    allBelongClassify,
    hasAuthority,
    isYXZNBM,
    isOppein,
    orgNo,
    orgName,
    attributes,
    currentUserInfo
  };
}
