<template>
  <div>
    <!-- 意大利展示设计文章 -->
    <div class="ydlArticleDialog">
      <div class="selectSampleButton">
        <el-button
          type="primary"
          class="dialogButton"
          @click="dialogTableVisible = true"
          >外协设计机构简介</el-button
        >
      </div>
      <el-dialog
        width="95%"
        top="50px"
        :visible.sync="dialogTableVisible"
        :modal="false"
        :append-to-body="true"
        :before-close="handleClose"
      >
        <article class="ydlArticle">
          <div class="content">
            <h1 class="title">外 协 机 构 简 介</h1>
            <h2>一、近境制作空间设计咨询(上海)有限公司</h2>
            <p class="text">
              近境制作总部位于台北，是一个国际化知名设计团队。设计总监唐忠汉先生，安邸AD100中国最具影响力100位设计精英，中国室內设计十大年度人物、Andrew Martin国际室內设计大奖得主，意大利A’Design铂金奖得主，「臺式风格」设计的代表人物，台湾新生代设计界的领军人物。
            </p>
            <p class="text">
              近境制作专精于住宅、地产项目及商业空间的设计规划。公司荣获德国红点传达设计奖、日本优良设计奖、香港APIDA亚太区室内设计大奖、意大利A’Design Award、居然杯CIDA中国室内设计大奖、亚洲最具影响力设计奖等，与国内众多地产开发商合作并推出多项代表性作品。
              业务范围建包含筑讨论平面优化、硬装深化、软装采购及执行，业务特长在于结合户外与室内将空间感受作适当融合，结合硬装与软装，将设计效果作完整发挥。
            </p>

            <h2>二、本觉室内设计工作室</h2>
            <p class="text">
              本觉设计事务所专注店面展示和全国豪宅设计。公司已完成多家欧派铂尼思店面设计并完美交付。
            </p>
            <p class="text">
              本觉将会把公司10年+豪宅设计经验和铂尼思产品以及当地市场客户特色深度结合打造出独具自身特色的展厅，为各位经销商提供更具市场竞争力的设计方案。
            </p>
            <h2>三、今朝风日好设计工作室</h2>
            <p class="text">
              今朝风日好设计（One Fine Day Studio &amp;
              Partners）2010年初建于汕头大学，2013年正式成立广州公司，专注于视觉设计（Visual
              Design）、空间设计（Interior Design）、艺术装置（Art
              Installation）、品牌整合（Brand Integration）。
            </p>
            <p class="text">
              我们倡导设计的差异化，从品牌中挖掘个性基因，为客户解决传播的个性化和系统化问题；我们拥有跨越不同媒介的设计能力，力求通过多元的方法为品牌与消费者之间建立最有效的沟通；我们探索消费时尚与品牌战略的完美结合，为品牌塑造以及提升提供更多方向的可能性。
            </p>
            <h2>四、WEI 建筑与室内设计事务所</h2>
            <p class="text">
              WEI建筑与室内设计事务所，由中国知名设计师魏士能先生最早创立于2007年，公司设计团队45人，分别由建筑组、室内组、软装组、景观组、商业策划组以及行政人事部、财务部、综合管理部构成。是国内较早实践于全案设计领域的设计公司。
            </p>
            <p class="text">
              创始人魏士能先生毕业于东南大学设计硕士，从建筑转向室内，先后包揽美国、日本、意大利等国内外各大知名奖项，同时兼任多个奖项的评委导师。魏士能先生专注于全案设计领域研究14年，创建了针对装饰和设计公司转型全案的“3-8-24住宅EPC全案设计体系”和针对家居行业经销商的“3-6-18全案经销商营建体系”，为家居行业整体转型全案时代，做出了杰出贡献。WEI 建筑与室内设计事务所，作为中国首个专注于“全案设计”的设计平台：WCDA中国全案设计联盟的创始发起单位，先后在全国10多个城市设立WCDA的分支机构，旨在推动中国全案设计的发展，迭代中国设计。
            </p>
            <p class="text">
              WEI
              建筑与室内设计事务所，在商业空间领域，服务过酒店、会所、展厅、办公空间以及十几万方的商业综合体等。近6年以来，WEI
              建筑与室内设计事务所，深耕家居行业商业空间设计，服务过17个品牌，跨越43个城市，成功打造了近100个展厅，也是意大利VenetaCucine、意大利Caccaro、图森、瑞士劳芬卫浴等品牌的战略合作设计公司。
            </p>
            <p class="text">
              WEI
              建筑与室内设计事务所认为以人为本的设计前提是“在地设计”，我们始终坚持的设计理念是“让每一寸空间与人的陪伴和交互都刚刚好”。
            </p>
            <h2>五、日升空间设计（广州）有限公司</h2>
            <p class="text">
              日升空间设计（广州）有限公司团队创建于2020年，总部设于广州美术学院。
            </p>
            <p class="text">
              设计理念：我们的理念是基于功能、美学和个性之间的平衡。
            </p>
            <p class="text">
              日升团队：RISSON一个创意团队，团队核心成员组建于2016年，美学基础扎实，先后毕业于专业美术院校（四川美术学院）长年耕耘于定制家居展厅空间设计，产品外观优化，团队核心曾任职头部上市定制家居企业，十五年定制家居从业经验，对定制家居建材终端展厅有独特见解，结合其展厅定位，遵循商业空间成交流程的逻辑，打造专属性商业展陈空间，为终端成交助力，为品牌宣传做媒介。其团队以创造完美平衡的设计而闻名，对于每一位客户，团队在功能性、美学和个性间把控其完美平衡，链条式的服务跟进流程，力求为客户打造完美空间。
            </p>
            <p class="text">合作品牌：欧派、志邦、金牌、百得胜、派克道具等</p>
          </div>
        </article>
      </el-dialog>
    </div>
  </div>
</template>
<script>
export default {
  name: "eip-YDLArticle-selector",

  data() {
    return {
      dialogTableVisible: false
    };
  },
  watch: {
    // tableData: {
    //   handler(val, oldVal) {
    //     if (val) {
    //       this.createTimeSort();
    //     }
    //     if (val.length > 0 || oldVal.length > 0) {
    //       this.$emit("input", JSON.stringify(val));
    //     }
    //   },
    //   deep: true,
    // },
  },
  async mounted() {
    // this.$nextTick((_) => {
    //   if (this.value !== "") {
    //     this.tableData = JSON.parse(this.value);
    //   } else {
    //     this.getSample();
    //   }
    // });
  },
  methods: {
    handleClose() {
      this.dialogTableVisible = false;
    }
  }
};
</script>
<style scoped lang="scss">
::v-deep {
  .ydlArticleDialog {
    .el-dialog {
      height: 90vh;
      overflow: scroll;
      text-align: left;
      z-index: 999999;
    }

    .el-dialog__body {
      padding-top: 0;
    }
  }

  .el-dialog__header {
    height: 30px;
    background: none;
  }

  .el-dialog__close {
    font-size: 20px;
  }
}

.ydlArticle {
  .title {
    text-align: center;
  }

  .content {
    padding: 15px;
  }

  .fullheight {
    height: auto;
  }

  h2 {
    font-size: 1em;
  }

  p.text {
    margin: 0.5em 0;
    text-indent: 2em;
  }
}
</style>
