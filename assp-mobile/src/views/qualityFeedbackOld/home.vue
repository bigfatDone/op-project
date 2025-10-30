<template>
  <div>
    <HeaderBar>
      <span slot="title">安装反馈</span>
    </HeaderBar>
    <div class="container">
      <div @click="handleScan" class="card">
        <svg-icon icon-class="scan" class="scan-icon"></svg-icon>
        <span>扫板件二维码，反馈问题</span>
      </div>
      <div @click="handleOrder" class="card">
        <svg-icon icon-class="feed" class="feed-icon"></svg-icon>
        <span>无法扫码，输入工厂合同自编号，反馈问题</span>
      </div>
      <div @click="toList" class="card">
        <svg-icon icon-class="tasklist" class="list-icon"></svg-icon>
        <span>
          安装问题反馈记录，查看问题分析和处理方案
        </span>
      </div>
    </div>
  </div>
</template>
<script>
import { defineComponent } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import ucApi from "@/api/uc";
import useUserInfo from "@/hooks/useUserInfo";
import { Dialog } from "vant";
import useScan from "@/views/qualityFeedbackOld/composables/useScan";
export default defineComponent({
  setup(props, { emit }) {
    // 打开扫一扫
    const router = useRouter();
    const { isAgent, isOppein, position, userId } = useUserInfo();
    const { openScan } = useScan();
    function handleScan() {
      if (!hasPermissionToControl()) return;
      // TODO: 这里需要优化交互，app弹出交互窗口，微信和企微直接调用wx.scanQRCode
      openScan();
    }
    function handleOrder(params) {
      if (!hasPermissionToControl()) return;
      router.push({
        name: "qualityFeedbackOrderOld"
      });
    }
    function toList() {
      if (!hasPermissionToControl()) return;
      router.push({
        name: "qualityFeedbackListOld"
      });
    }

    // 1、经销商账号满足一下情况下才能访问：岗位类型【安装师】 和 角色 安装负责人 售服负责人 售服对接人 商场系统管理员
    async function hasPermissionToControl() {
      const res = await ucApi.getUserAllInfo({
        userId: userId.value,
        platformType: "MTDS"
      });
      const roleList = res && res.roleList ? res.roleList : [];
      const hasRoleList = roleList.some(x => {
        return (
          x.code === "安装负责人" ||
          x.code === "SFFZR" ||
          x.code === "SFDJR" ||
          x.code === "商场系统管理员"
        );
      });
      // const hasRole =
      const agentPermission =
        isAgent &&
        (position.value.type === "AnZhuangShi" ||
          position.value.type === "anzhaungfuzeren" ||
          hasRoleList);
      // 2、集团账号统一有权限
      if (!isOppein.value && !agentPermission) {
        await Dialog.alert({
          title: "系统提示",
          confirmButtonText: "返回",
          message:
            "您没有权限操作本模块！请联系您的经销商超管添加权限：安装师岗位、安装负责人角色、售服负责人角色、售服对接人角色  才具有权限"
        });
        router.back();
        return false;
      } else {
        return true;
      }
    }
    hasPermissionToControl();

    return {
      handleScan,
      handleOrder,
      toList
    };
  }
});
</script>
<style lang="scss" scoped>
.container {
  padding: 0 10px;
  .card {
    font-size: 16px;
    margin-top: 10px;
    padding: 30px 10px;
    background-color: #fff;
    border-radius: 5px;
    box-shadow: 0 0 5px #ccc;
    cursor: pointer;
    display: flex;
    align-items: center;
  }
  .scan-icon {
    font-size: 46px;
    color: var(--primary-color);
    margin: 0 20px 0px 16px;
  }
  .feed-icon {
    font-size: 50px;
    color: var(--primary-color);
    margin: 0 20px;
  }
  .list-icon {
    font-size: 52px;
    color: var(--primary-color);
    margin: 0 20px;
  }
}
</style>
