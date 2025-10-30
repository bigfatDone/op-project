<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar> <span slot="title">发起经销商退出申请</span> </HeaderBar>
    </div>
    <div class="list_content">
      <van-pull-refresh
        v-model="refreshing"
        @refresh="onRefresh"
        style="padding: 0 10px"
      >
        <ul class="list">
          <li v-for="(item, index) in list" :key="index">
            <div class="Card">
              <div class="cardTitle">
                经营权编码：{{ item.orgMarketManageRightCode }}
              </div>
              <div class="currentNode">
                <span class="cardLeft">所属事业部：</span>
                <span class="color333">{{
                  item.orgBelongMarketClassifyName
                }}</span>
              </div>
              <div>
                <span class="cardLeft">法人：</span>
                <span class="color333">{{ item.orgLegalPersonName }}</span>
              </div>
              <div>
                <span class="cardLeft">品牌品类：</span>
                <span class="color333">{{
                  item.marketManageRightDetailBrandStrName
                }}</span>
              </div>
              <div>
                <span class="cardLeft">招商渠道：</span>
                <span class="color333">{{
                  item.marketManageRightDetailChannelStrName
                }}</span>
              </div>
              <div>
                <span class="cardLeft">区域名称：</span>
                <span class="color333">{{ item.orgMarketManageAreaName }}</span>
              </div>
              <div class="draf" @click.stop="toDetail(item)">
                发起经销商退出申请
              </div>
            </div>
          </li>
        </ul>
      </van-pull-refresh>
    </div>
  </div>
</template>

<script>
import UC from "@/api/uc";
import flowCenter from "@/api/flowCenter";
export default {
  name: "reportRecord",
  data() {
    return {
      refreshing: false,
      loading: false,
      list: []
    };
  },
  methods: {
    onRefresh() {
      this.loading = true;
      this.refreshing = false;
      this.onLoad();
    },
    onLoad() {
      this.getSubsidyFillList();
    },
    async getSubsidyFillList() {
      this.loading = true;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      const params = {
        orgNo: user.attributes.departmentNo,
        pageNo: 1,
        pageSize: 200
      };
      try {
        const response = await UC.selectOrgManageRightInfoListByCon(params);
        this.list = response.data.records;
      } catch (error) {
        console.error("获取数据失败", error);
      }
    },
    // 查看是否已经有发起流程
    async testRight(row, flowKey) {
      this.loading = true;
      const response = await flowCenter.getPumaFlowDef(flowKey);
      if (!response.status || !response.data || !response.data.total) {
        this.loading = false;
        this.$message.warning(
          `该经营权属于${row.orgBelongMarketClassifyName}，暂不支持退出`
        );
        return false;
      }
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          status: { value: ["APPLYING", "REJECT"], queryType: "IN" },
          modelKey: { value: ["_TCLC_"], queryType: "LIKE" }
        },
        formTableParam: [
          {
            formTableName: "dyfo_market_rights_base",
            selectFieldList: [
              {
                fieldName: "rights_code",
                value: [row.orgMarketManageRightCode],
                queryType: "IN"
              }
            ]
          }
        ],
        pageSize: 1,
        pageNo: 1
      };
      const res = await flowCenter.getFlowInstListByEs(params);
      this.loading = false;
      if (res.status) {
        if (res.data.records.length) {
          this.$message("该经营权已发起过退出流程，请勿重复发起");
          return false;
        }
        return true;
      }
    },
    async toDetail(item) {
      const classify = item.orgBelongMarketClassify.replace(/-/g, "_");
      const flowKey = `${classify}_TCLC_SC`;
      if (!(await this.testRight(item, flowKey))) return;
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      const queryOb = {
        user,
        mallMsg: item
      };
      sessionStorage.setItem(
        "mallManage",
        Base64.encode(JSON.stringify(queryOb))
      );
      this.$router.push({
        path: "/flowStart",
        query: {
          flowKey,
          type: "investment"
        }
      });
    }
  },
  async mounted() {
    this.onLoad();
  }
};
</script>

<style scoped>
.content {
  height: 100%;
  overflow: hidden;
}
.tab-bar {
  height: 46px;
}
.list_content {
  height: calc(100% - 46px);
  overflow: auto;
}
.list {
  padding-top: 10px;
}
.Card {
  position: relative;
  box-shadow: 1px 2px 5px #00000059;
  padding: 10px 10px 20px;
  margin-bottom: 10px;
  border-radius: 5px;
  line-height: 1.8;
}
.cardTitle {
  font-size: 16px;
  font-weight: bold;
  padding-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.reportStatus {
  padding: 4px 0;
}
.currentNode {
  display: flex;
}
.currentNodeLeft {
  width: 3em;
}
.color333 {
  color: #333;
}
.cardLeft {
  color: #999;
}
.draf {
  position: absolute;
  right: 20px;
  bottom: 15px;
  background-color: rgb(253, 138, 44);
  border-radius: 5px;
  padding: 2px 8px 0px;
  color: white;
}
</style>
