<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">安装质量反馈</span>
      </HeaderBar>
    </van-sticky>
    <div class="page__banner"></div>
    <div class="page__content">
      <!-- <div class="page__content-card" @click="handleScan(1)">
        <div class="page__content-card-title">申请遗留</div>
        <div class="page__content-card__content">
          <img src="./img/icon1.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc">
              问题板件需要工厂重新发货，申请遗留单，须商场售后人员确认。
            </div>
            <div class="card-link" @click.stop="navigateTo(1)">
              <van-icon name="search" size="12px" /> 若您扫不了板件码，点这里
            </div>
          </div>
        </div>
      </div> -->
      <div
        class="page__content-card"
        @click="checkAuthJump(item.type, 'scan')"
        v-for="(item, index) in tableList"
        :key="index"
        v-show="item.type === 'list' || isAgent"
      >
        <div class="page__content-card-title">
          {{ item.title }}
        </div>
        <div class="page__content-card__content">
          <img :src="item.img" class="card-icon" />
          <div class="card-text" v-if="item.searchDesc">
            <div class="card-desc">
              {{ item.description }}
            </div>
            <div
              class="card-link"
              @click.stop="checkAuthJump(item.type, 'noScan')"
            >
              <van-icon name="search" size="12px" /> {{ item.searchDesc }}
            </div>
          </div>
          <div class="card-text" v-else>
            <div class="card-desc card-desc-last">
              {{ item.description }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, onMounted, ref } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import ucApi from "@/api/uc";
import useUserInfo from "@/hooks/useUserInfo";
import { Dialog, Notify, Sticky } from "vant";
import icon1 from "./img/icon1.png";
import icon2 from "./img/icon2.png";
import icon3 from "./img/icon3.png";
import icon4 from "./img/icon4.png";

Vue.use(Sticky);
export default defineComponent({
  setup(props, { emit }) {
    // 打开扫一扫
    const router = useRouter();
    const { isAgent, isOppein, position, userId, orgNo } = useUserInfo();
    const tableList = ref([
      {
        type: "start",
        title: "问题反馈",
        img: icon1,
        description:
          "倡导安装现场反馈问题，集团收到问题后，将由质量管理人员跟进改善。",
        searchDesc: "若您扫不了板件码，点这里"
      },
      {
        type: "yiliuStart",
        title: "申请遗留",
        img: icon4,
        description:
          "3D看图选板，板件遗留资料线上精准传递商场售后，核实提交后即可传单生产。",
        searchDesc: "若您扫不了板件码，点这里"
      },
      {
        type: "changeSizeStart",
        title: "快速改制",
        img: icon3,
        description:
          "集团特设快速改制点，快速解决客户问题，支持板件原板大小改制/新增不排孔封板。",
        searchDesc: "若您扫不了板件码，点这里"
      },
      {
        type: "list",
        title: "记录查询",
        img: icon2,
        description:
          "查看申请改制记录、申请遗留记录、安装问题反馈记录、保存的草稿。"
      }
    ]);
    function checkAuthJump(status, type) {
      switch (status) {
        case "start":
          navigateTo(2, type, "INSTALL_FEEDBACK");
          break;
        case "yiliuStart":
          navigateTo(2, type, "SPECIAL_APPLY");
          break;
        case "changeSizeStart":
          toChangeSize(type);
          break;
        case "list":
          toList();
          break;
      }
    }
    async function navigateTo(status, type, pageType) {
      if (!hasPermissionToControl(status)) return;
      // TODO: 点击扫码和 没码的交互都带参跳转到myStart页面, type: 点击扫码: scan, 没码: noScan
      router.push({
        name: "qualityFeedbackMyStart",
        query: {
          type: type,
          pageType
        }
      });
    }
    function handleOrder(params) {
      if (!hasPermissionToControl()) return;
      router.push({
        name: "qualityFeedbackOrder"
      });
    }
    function toList() {
      if (!hasPermissionToControl()) return;
      router.push({
        name: "qualityFeedbackList"
      });
    }
    function toChangeSize(type) {
      if (!hasPermissionToControl()) return;
      router.push({
        name: "changeSizeStart",
        query: {
          type: type
        }
      });
    }

    // 1、经销商账号满足一下情况下才能访问：岗位类型【安装师】 和 角色 安装负责人 售服负责人 售服对接人 商场系统管理员
    // status 1 申请遗留  2 问题反馈  3 记录查询
    async function hasPermissionToControl(status) {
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
      // 2、集团账号没有权限
      if (status == 1 && isOppein.value) {
        Notify({
          type: "danger",
          message: "集团人员不可申请遗留"
        });
        return true;
      } else if (!isOppein.value && !agentPermission) {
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
      isAgent,
      handleOrder,
      toList,
      checkAuthJump,
      tableList,
      navigateTo
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  //background-color: #f5f5f5;
  background: #f1f3f5;
  ::v-deep .van-hairline--bottom:after {
    border-bottom-width: 0;
    //border-bottom-color: rgba(0,0,0,0.2);
  }
  &__banner {
    background-image: url("./img/bg.png");
    background-size: 100%;
    background-repeat: no-repeat;
    width: 100%;
    height: 200px;
    color: #ffffff;
    &-title,
    &-desc {
      padding: 30px 35px 0;
    }
    &-title {
      font-size: 30px;
      font-weight: 600;
    }
    &-desc {
      padding-top: 10px;
      font-weight: 300;
      font-size: 14px;
      width: 58%;
    }
  }
  &__content {
    overflow: hidden;
    margin-top: -66px;
    display: flex;
    flex-direction: column;
    padding: 10px;
    box-sizing: border-box;
    &-card {
      border-radius: 12px;
      background-color: #fff;
      padding: 12px 12px 0;
      box-sizing: border-box;
      margin-bottom: 8px;
      &-title {
        font-size: 16px;
        font-weight: 540;
      }
      &__content {
        margin-top: 12px;
        display: flex;
        align-items: flex-start;
      }
      .card {
        &-icon {
          margin-top: 5px;
          height: 44px;
          width: 44px;
          margin-right: 10px;
        }
        &-text {
          width: calc(100% - 70px);
        }
        &-desc {
          color: #333333;
          font-weight: 400;
          font-size: 14px;
          &-last {
            padding: 10px 0px;
            margin-bottom: 15px;
          }
        }
        &-link {
          color: var(--primary-color);
          margin: 10px 0 0 0;
          font-size: 12px;
          font-weight: 400;
          padding-bottom: 10px;
        }
      }
    }
  }
}
</style>
