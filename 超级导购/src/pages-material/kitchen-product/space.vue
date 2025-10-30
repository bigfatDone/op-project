<template>
  <!-- 全屋电器 -->
  <div class="safe-padding-bottom">
    <sl-navbar searchType="PRODUCT"></sl-navbar>
    <div v-if="alreadyClick.image" class="image-panel" @click="imagePanelClick">
      <sl-image-custom width="100vw" mode="widthFix" :src="handlePath(alreadyClick.image, 750)"></sl-image-custom>
      <div
        class="hot-area"
        :style="{ left: area.x * 2 + 'rpx', top: area.y * 2 + 'rpx' }"
        v-for="area in alreadyClick.hotAreaList"
        :key="area.name"
        @click.stop="innerHotAreaClick(area, true)"
      >
        <div class="name" :class="{ left: !area.aside, right: area.aside }">{{ area.name }}</div>
      </div>

      <div class="tips-panel" v-if="showTipsPanel">
        <div class="title">{{ innerAlreadyClick.name }}</div>
        <div class="close-panel op-flex-xy-center" @click.stop="showTipsPanel = false">
          <u-icon name="close" color="#fff" size="28rpx"></u-icon>
        </div>
        <div class="tips-list">
          <div class="detail" v-for="text in innerAlreadyClick.text.split('\n')" :key="text">{{ text }}</div>
        </div>
      </div>
    </div>

    <scroll-view :scroll-x="true" class="op-bg-fff">
      <div class="area-list op-flex">
        <div
          class="item"
          :class="{ active: area.checked }"
          v-for="area in alreadyClick.hotAreaList"
          :key="area.name"
          @click="innerHotAreaClick(area)"
        >
          {{ area.name }}
        </div>
      </div>
    </scroll-view>

    <div class="content op-m-t-lg" v-for="x in showList" :key="x.id">
      <div class="title op-flex-xy-center">
        <text class="txt">{{ x.name }}</text>
      </div>
      <div class="list">
        <div class="item op-flex-xy-center op-flex-column" v-for="i in x.children" :key="i.id" @click="jumpToDetailList(i)">
          <sl-image-custom
            width="210rpx"
            height="210rpx"
            :src="handlePath(i.icon || DEFAULT_NO_DATA_IMAGE, 720)"
            :lazyLoad="true"
            bgColor="#eee"
            :showLoading="false"
          ></sl-image-custom>
          <text class="txt op-nowrap">{{ i.name }}</text>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { handlePath, btnCollector } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const imageOssPath = `/MTDS/sale-tool-frontend/images/material/kitchen-product`
const image = {
  pengrenqu: `${imageOssPath}/pengrenqu.jpg`,
  jingxiqu: `${imageOssPath}/jingxiqu.jpg`,
  beicanqu: `${imageOssPath}/beicanqu.jpg`,
  chucangqu: `${imageOssPath}/chucangqu.jpg`,
  xiaojiadianqu: `${imageOssPath}/xiaojiadianqu.jpg`,
  yongcanqu: `${imageOssPath}/yongcanqu.jpg`,
  hongbeiqu: `${imageOssPath}/hongbeiqu.jpg`,
  jiushuibaqu: `${imageOssPath}/jiushuibaqu.jpg`
}
export default {
  data() {
    return {
      image: image.all,
      DEFAULT_NO_DATA_IMAGE,
      showTipsPanel: false,
      query: { title: '' },
      hotAreaList: [
        {
          name: '烹饪区',
          image: image.pengrenqu,
          hotAreaList: [
            {
              name: '中高区域',
              x: 109,
              y: 82,
              checked: true,
              text: `痛点：烟机吊柜的余留收纳空间窄小，空间利用率低。
              \n解决方案：烟机吊柜放置低频的轻质厨用物品囤货（如保鲜膜、餐盒、闲置物品），普通吊柜下层空间利用底板收纳配件，高效取物。`
            },
            {
              name: '操作台区',
              x: 240,
              y: 160,
              checked: false,
              text: `痛点：烹饪工具小杂多；烹饪过程中，锅盖、厨具、调味品等物品不知道往哪放好，不能及时找到想要的物品；油烟重地，容易脏污。
              \n解决方案：通过墙面收纳、台上收纳，为常用锅盖、厨具、调味品预留合理空间，可视化摆放取用；灶具背墙应用易洁板，脏污一抹即净方便打理。`
            },
            {
              name: '台下区域',
              x: 116,
              y: 215,
              checked: false,
              text: `痛点：纵向空间利用率低，物品无法一目了然，物品杂乱无法很好归类取用，不高效且不卫生。
              \n解决方案：层板设置灵活分割配件，归类放置常用的锅煲工具；
              \n利用好抽屉、门板后空间，放置使用频率中等的碗碟、调味酱料、工具等存货；通风保持透气卫生。`
            }
          ]
        },
        {
          name: '净洗区',
          image: image.jingxiqu,
          hotAreaList: [
            {
              name: '中高区域（若无窗）',
              x: 224,
              y: 90,
              checked: true,
              text: `痛点：一般用于收纳低频清洁工具、清洁物品囤货、碗碟等洗涤用具。
              \n解决方案：上方空间放置低频物品，下层空间利用柜内收纳配件实现方便取物，可植入灯光做光源补充。`
            },
            {
              name: '操作台区',
              x: 126,
              y: 167,
              aside: true,
              checked: false,
              text: `痛点：需要有清洁工具、洗洁精等的摆放位置，清洗出来的厨余垃圾需要妥善处理，洗好的碗碟锅盘还要考虑晾干问题。利用水龙头上方空间及水槽周边位置，植入集成功能配件，分区摆放物品。`
            },
            {
              name: '台下区域',
              x: 245,
              y: 246,
              checked: false,
              text: `痛点：水槽柜内管道复杂，且对防潮有强需求，不像常规地柜一样好收纳物品，空间利用率低。
              \n解决方案：水槽地柜植入洗净垃电器之余，利用门板收纳及柜内收纳配件，放置轻便的清洁用品，同时建议配置容水板和通风除湿的透气配件。`
            }
          ]
        },
        {
          name: '备餐区',
          image: image.beicanqu,
          hotAreaList: [
            {
              name: '中高区域',
              x: 234,
              y: 79,
              checked: true,
              text: `痛点：一般用于收纳低频工具、干货、腌制品等物品，但吊柜上方空间太高又太深不方便拿取物品，吊柜，吊柜遮光导致操作台空间不够明亮。
              \n解决方案：上方空间放置低频物品，通过收纳盒收纳，下层空间利用柜内收纳配件实现方便取物。`
            },
            {
              name: '操作台区',
              x: 210,
              y: 169,
              checked: false,
              text: `痛点：操作台兼具食材准备与备餐功能，备餐工具小杂多，操作空间容易不够用。
              \n解决方案：台面做好高频工具的收纳（如刀具、砧板），设置下翻/抽屉式隐藏操作台横向扩容，利用台上收纳及壁挂系统纵向扩容。`
            },
            {
              name: '台下区域',
              x: 160,
              y: 220,
              checked: false,
              text: `痛点：备餐菜蔬没有专门收纳，散乱放置在台面甚至直接放在地上，备餐相关的器具多样，需要精细化收纳。
              \n解决方案：柜内新鲜菜蔬分类收纳，门板外置便携垃圾桶，收集备餐厨余；上层抽拉操作台为台面扩容， 中层抽屉精细化收纳器具，下方放置米箱。`
            }
          ]
        },
        {
          name: '储藏区',
          image: image.chucangqu,
          hotAreaList: [
            {
              name: '中高区域',
              aside: true,
              x: 113,
              y: 90,
              checked: true,
              text: `痛点：高处深处物品取拿不便，空间利用率低。
              \n解决方案：上层用做不常用大件物品、储纳盒收纳，中间层做零食囤货等分类收纳，利用柜内层板收纳配件收纳物品。`
            },
            {
              name: '操作台区',
              aside: true,
              x: 142,
              y: 183,
              checked: false,
              text: `痛点：根据个人习惯的高频物品收纳，如水杯、茶杯、餐碗碟、小电器、保健品等摆放收纳。
              \n解决方案：通过收纳架、分隔板等划分区域，墙面壁挂和层板吊架收纳小物品。`
            },
            {
              name: '台下区域',
              x: 160,
              y: 226,
              checked: false,
              text: `痛点：基本都是层板收纳，空间利用率低。
              \n解决方案：抽屉收纳按需分类放置个人物品，联动配件或摘云台等便捷拿取，零食收纳可考虑推车收纳，自由移动灵活取用。`
            },
            {
              name: '高柜区域',
              x: 251,
              y: 80,
              checked: false,
              text: `痛点：储藏区高柜一般做内嵌冰箱等电器，高处空间利用率低。
              \n解决方案：高处区域可做下拉拉篮方便取用或放置低频物品，电器相关的配件如电器下扣、电器透气网等。`
            }
          ]
        },
        {
          name: '小家电区',
          image: image.xiaojiadianqu,
          hotAreaList: [
            {
              name: '台上区域',
              x: 271,
              y: 95,
              checked: true,
              text: `痛点：主要解决各种不常用小家电及相关工具等的收纳分类问题。
              \n解决方案：通过分隔件合理分类储藏厨房小电器及其配套工具。`
            },
            {
              name: '操作台区',
              x: 145,
              y: 151,
              aside: true,
              checked: false,
              text: `痛点：需要满足不同小家电操作便利，高频的小物件目视化取用。
              \n解决方案：供电配件满足常用小家电操作，移门及壁挂让原材料及工具取放更方便。`
            },
            {
              name: '台下区域',
              x: 261,
              y: 197,
              checked: false,
              text: `痛点：主要解决各种不常用小家电及相关工具等的收纳分类问题。
              \n解决方案：通过柜内分隔件合理收纳储藏厨房小电器。`
            }
          ]
        },
        {
          name: '用餐区',
          image: image.yongcanqu,
          hotAreaList: [
            {
              name: '岛台区域',
              x: 217,
              y: 230,
              checked: true,
              text: `痛点：要满足就餐用具的易拿取及清洁卫生，必要时能用作亲子互动、闺蜜共享下厨等活动。
              \n解决方案：通过柜内及岛台收纳配件，实现餐具碗碟便利取用及一些佐料食品的保鲜，植入供电配件能满足充电及多媒体娱乐功能。`
            },
            {
              name: '吧台区域',
              aside: true,
              x: 156,
              y: 96,
              checked: false,
              text: `痛点：需要既能满足独享时光，又能实现社交聚餐的用餐区域。
              \n解决方案：通过供电配件、收纳配件实现更多餐桌台功能，设计感的餐/吧台脚和氛围感灯光提升颜值。`
            }
          ]
        },
        {
          name: '西厨烘焙区',
          image: image.hongbeiqu,
          hotAreaList: [
            {
              name: '中高区域',
              x: 107,
              y: 68,
              checked: true,
              aside: true,
              text: `痛点：高处深处物品取拿不便，空间利用率低。
              \n解决方案：上层用做储纳盒收纳，中间层利用柜内层板收纳配件放托盘、烘焙工具物品。`
            },
            {
              name: '操作台区',
              x: 114,
              y: 155,
              aside: true,
              checked: false,
              text: `痛点：西厨工具物件大，操作台基本没有多余空间，台面需要卫生干净且需要方便接水。
              \n解决方案：通过收纳配件放置必备物品如纸巾、拌勺、常用杯子等，植入易洁层板干净卫生更易打理。`
            },
            {
              name: '台下区域',
              x: 100,
              y: 201,
              aside: true,
              checked: false,
              text: `痛点：主要放置面粉、打面机等原材料及工具，缺乏精细化收纳方案。
              \n解决方案：通过抽屉分割件精细化收纳，健康防护配件保持环境干燥。`
            },
            {
              name: '高柜区域',
              x: 271,
              y: 91,
              checked: false,
              text: `痛点：高柜一般选择嵌入蒸烤电器、主要考虑电器安全及操作便利。
              \n解决方案：建议上层放置闲置大件物品/收纳盒，电器配置相关透气配件，下层选择抽屉配件放置烘焙工具（量杯、手套等）物品。`
            }
          ]
        },
        {
          name: '酒水吧区',
          image: image.jiushuibaqu,
          hotAreaList: [
            {
              name: '中高区域',
              x: 113,
              y: 100,
              checked: true,
              aside: true,
              text: `痛点：主要用于茶酒物品收纳，最好能满足茶饮礼盒藏品展示。
              \n解决方案：通过玻璃吊柜或带灯隔板架，开放式收纳茶饮礼盒藏品，打造格调空间。`
            },
            {
              name: '操作台及地柜',
              x: 181,
              y: 170,
              checked: false,
              text: `痛点：台面操作空间不大，放上水壶水杯/净饮机/咖啡机基本就满了，同时容易在台面上留下水渍污垢；
              \n地柜主要放置冲调产品与一些个性化的茶饮/调酒工具，品类多，经常不能很快找到想要的东西。
              \n解决方案：台面收纳配件放置必备物品如纸巾、拌勺、常用杯子等，植入易洁层板干净卫生更易打理；地柜区通过抽屉分割件精细化收纳，内置健康配件保持环境干燥。`
            },
            {
              name: '吧台区域',
              x: 88,
              y: 189,
              aside: true,
              checked: false,
              text: `痛点：需要专门保存酒和酒杯的恒温干燥空间。
              \n解决方案：通过酒收纳层板和酒杯收纳配件妥善陈列酒及酒杯，植入带消毒功能灯或健康配件保证柜内卫生消毒又恒温干燥。`
            },
            {
              name: '高柜区域',
              x: 267,
              y: 117,
              checked: false,
              text: `痛点：满足休闲畅饮的场所，兼具颜值与功能。
              \n解决方案：根据实际需求选择台上收纳件与供电插座，加入导轨可变身移动吧台，通过灯光、选择设计感吧台脚打造高颜吧台。`
            }
          ]
        }
      ], // 热点列表
      dataList: [] // 电器列表
    }
  },
  computed: {
    alreadyClick() {
      return this.hotAreaList.find((x) => x.name === this.query.title) || { hotAreaList: [] }
    },
    innerAlreadyClick() {
      return this.alreadyClick.hotAreaList.find((x) => x.checked)
    },
    showList() {
      if (this.innerAlreadyClick) {
        return this.dataList.filter((x) => x.parent.includes(this.innerAlreadyClick.name))
      } else {
        return this.dataList
      }
    }
  },
  methods: {
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    biCollectFn(e) {
      btnCollector(`sale-tool-kitchen-product-click`, e)
    },
    imagePanelClick(e) {
      console.log(e)
    },
    innerHotAreaClick(area, showTipsPanel) {
      this.biCollectFn({ name: this.alreadyClick.name + '-' + area.name })
      if (showTipsPanel) {
        this.showTipsPanel = true
      }

      this.innerAlreadyClick.checked = false
      area.checked = true
    },
    jumpToDetailList(item) {
      // console.log('jumpToDetailList', item)
      this.biCollectFn()
      uni.setStorageSync('goodThingsThirdCategory', item)
      this.$jumpTo({
        name: 'material-kitchen-product-list',
        // name: 'material-good-things-list',
        params: {
          // marketClassify: this.marketClassify,
          recommendCategoryId: item.recommendCategoryId || '140199', // 猜你喜欢用的id
          categoryId: item.id,
          title: item.name
        }
      })
    }
  },
  onLoad(query) {
    this.query.title = query.title
    const list = this.$storage.getItem('material-kitchen-product-space-data')
    const find = list.find((x) => x.name === query.title)
    if (!find) {
      return
    }
    this.dataList = Array.prototype.concat.apply(
      [],
      find.children.map((x) => x.children.map((y) => ({ ...y, parent: x.name })))
    )
  },
  onUnLoad() {
    this.$storage.removeItem('material-kitchen-product-space-data')
  }
}
</script>

<style scoped lang="scss">
.image-panel {
  position: relative;
  .hot-area {
    position: absolute;
    .name {
      position: absolute;
      top: -22rpx;

      height: 44rpx;
      background-color: rgba(0, 0, 0, 0.4);
      border-radius: 8rpx;
      text-align: center;
      line-height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #ffffff;
      text-shadow: 0px 2px 4px rgba(0, 0, 0, 0.5);
      word-break: keep-all;
      padding: 0 12rpx;
      white-space: nowrap;
      &.active {
        background-color: #4378ff;
      }
      &.left {
        left: 28rpx;
      }
      &.right {
        right: 28rpx;
      }
    }
    &::before {
      content: '';
      display: block;
      width: 20rpx;
      height: 20rpx;
      background: #ffffff;
      // border: 10rpx solid rgba(0, 0, 0, 0.2);
      box-shadow: 0 0 0 10rpx rgba(0, 0, 0, 0.2);
      border-radius: 50%;
      position: absolute;
      left: -10rpx;
      top: -10rpx;
    }
    &::after {
      content: '';
      display: block;
      width: 20rpx;
      height: 20rpx;
      background: #ffffff;
      border-radius: 50%;
      position: absolute;
      left: -10rpx;
      top: -10rpx;

      -webkit-animation: vabDot 1.2s ease-in-out infinite;
      animation: vabDot 1.2s ease-in-out infinite;
    }
  }
  .tips-panel {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 544rpx;
    background-color: rgba(0, 0, 0, 0.7);
    border-radius: 8rpx;
    color: #fff;
    .title {
      margin-top: 28rpx;
      line-height: 45rpx;
      font-family: PingFangSC-SNaNpxibold;
      font-weight: 600;
      font-size: 32rpx;
      text-align: center;
    }
    .close-panel {
      position: absolute;
      right: 20rpx;
      top: 20rpx;
      width: 50rpx;
      height: 50rpx;
    }
    .tips-list {
      padding: 21rpx 34rpx 32rpx;

      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 24rpx;
      color: #ffffff;
      line-height: 46rpx;
    }
  }
}

@-webkit-keyframes vabDot {
  0% {
    opacity: 0.6;
    transform: scale(0.8);
  }

  to {
    opacity: 0;
    transform: scale(2.4);
  }
}

@keyframes vabDot {
  0% {
    opacity: 0.6;
    transform: scale(0.8);
  }

  to {
    opacity: 0;
    transform: scale(2.4);
  }
}

.area-list {
  padding: 28rpx 36rpx;
  background-color: #fff;
  .item {
    padding: 0 36rpx;
    height: 64rpx;
    line-height: 64rpx;
    border-radius: 32rpx;
    font-size: 28rpx;
    font-weight: 400;
    white-space: nowrap;
    margin-right: 21rpx;
    color: #333;
    background-color: #f1f3f5;
    &.active {
      color: #fff;
      background: #4378ff;
    }
  }
}
.content {
  padding: 36rpx 0;
  background-color: #fff;
  .title {
    position: relative;
    .txt {
      height: 50rpx;
      line-height: 50rpx;
      font-size: 36rpx;
      background: linear-gradient(180deg, #f1f3f5 0%, #4378ff 100%);
      background-size: 100% 16rpx;
      background-repeat: no-repeat;
      background-position: bottom;
      border-radius: 1rpx;
    }
  }
  .list {
    padding-left: 36rpx;
    &::after {
      content: '';
      display: block;
      clear: both;
    }
  }
  .item {
    float: left;
    margin-top: 36rpx;
    margin-right: 24rpx;
    .txt {
      width: 210rpx;
      text-align: center;
      margin-top: 20rpx;
      height: 42rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
      line-height: 42rpx;
    }
  }
}
</style>
