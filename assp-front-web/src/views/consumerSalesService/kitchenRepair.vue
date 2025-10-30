<template>
  <el-main>
    <el-row class="elRow repairTitle">
      <div>尊敬的欧派用户：</div>
      <div>
        感谢您选择欧派电器百货!为让您体验便捷的报装报修服务，请注意以下事项：
      </div>
    </el-row>
    <el-row class="elRow">
      <div>一、服务范围说明：</div>
      <div>1、本系统仅支持欧派电器百货产品的报装和报修。</div>
      <div>
        2、合作品牌产品需联系对应品牌客服，点击
        <el-button
          type="primary"
          plain
          size="medium"
          @click="toKfPage('/productionBrandMenage')"
          >查看合作品牌联系方式</el-button
        >
      </div>
    </el-row>
    <el-row class="elRow">
      <div>二、服务操作指引及进度查询：</div>
      <div>1、报装厨电产品点击按钮：</div>
      <div>
        请点击按钮
        <el-button
          type="primary"
          plain
          size="medium"
          @click="toPage('/consumerSalesService/installApplyDq?type=install')"
          >我要报装</el-button
        >
        ，或点击按钮
        <el-button
          type="primary"
          plain
          size="medium"
          @click="toConsumerSalesServiceListAll('2')"
          >查看报装进度</el-button
        >
        进入安装单菜单，通过“发起电器报装”按钮发起。
      </div>

      <div>2、报修厨电产品点击按钮：</div>
      <div>
        请点击按钮
        <el-button
          type="primary"
          plain
          size="medium"
          @click="toPage('/consumerSalesService/installApplyDq?type=sales')"
          >我要报修</el-button
        >
        ，或点击按钮
        <el-button
          type="primary"
          plain
          size="medium"
          @click="toConsumerSalesServiceListAll('1')"
          >查看报修进度</el-button
        >
        进入售后单菜单，通过“发起电器报修”按钮发起。
      </div>
    </el-row>
    <el-row class="elRow">
      <div>三、其他注意事项</div>
      <div>报装、报修服务将根据实际情况收取费用，具体以服务单为准。</div>
    </el-row>
  </el-main>
</template>

<script>
import { defineComponent } from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  name: "kitchenRepair",
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const toConsumerSalesServiceListAll = type => {
      sessionStorage.setItem("consumerSalesServiceAll", type);
      window.open(`${process.env.VUE_APP_WORK_ORDER}/service/all`);
      // window.open("/consumerSalesServiceList/all");
    };
    const toKfPage = url => {
      window.open(`${process.env.VUE_APP_WORK_ORDER}${url}`);
    };
    const toPage = url => {
      router.push(url);
    };
    return {
      toConsumerSalesServiceListAll,
      toKfPage,
      toPage
    };
  }
});
</script>

<style scoped lang="scss">
.elRow {
  padding: 15px;
  font-size: 18px;
  line-height: 1.6;

  div {
    margin-bottom: 8px;

    &:not(:first-child) {
      padding-left: 2em;
      text-indent: -1em;
    }
  }
}
.repairTitle {
  font-size: 32px;
}
::v-deep .el-button {
  font-size: 16px;
  margin: 8px 0;
}
</style>
