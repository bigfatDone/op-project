<template>
  <view>
    <view class="button-list">
      <slot />
    </view>
    <wd-cell
      title="购买类型-产品分类"
      prop="userInfo.name"
      required
      custom-class="category-cell"
    >
      <view
        style="display: flex;justify-content: flex-end;align-items: center;"
        @click="onSelectCategory"
      >
        <view>{{ problemTypesValue && setCategoryToString(problemTypesValue.quality) || '请选择品牌品类' }}</view>
        <wd-icon
          name="arrow-right"
          color="#999999"
        />
      </view>
    </wd-cell>
    <view
      v-if="problemTypes.serviceIssuer"
      class="service-box"
    >
      <view class="service-box__title">
        选择服务问题标签（可多选）：
      </view>


      <view class="service-box__tags">
        <view
          class="tag-item"
          v-for="(item, index) in problemTypesUse.service.list"
          :key="index">
          <wd-tag
            round
            custom-class="custom-class-tag"
            :type="item.issuer ? 'primary' : 'default'"
            :plain="!item.issuer"
            @click="onSelectTag(item.label)"
          >{{item.label}}</wd-tag>
          <wd-icon v-if="!serviceTagList.includes(item.label)"
                   name="close-outline"
                   custom-class="tag-close"
                   @click="onDeleteTagItem(item.label)"
                   size="16px"></wd-icon>
        </view>
        <wd-tag
          round
          icon="add-circle"
          type="primary"
          plain
          custom-class="custom-class-tag"
          @click="() => createTagDialog.prompt()"
        >添加</wd-tag>
      </view>
    </view>
    <create-tag-dialog ref="createTagDialog" @confirm="onSelectTag"/>
  </view>
</template>

<script setup>
import {uniNavigateTo} from "../utils/uni";
import {computed, nextTick, onMounted, ref, unref, watch} from "vue";
import CreateTagDialog from "./CreateTagDialog.vue";
import {__GET} from "../service/request";
import {useMessage} from "wot-design-uni";
const message = useMessage()
const serviceTagList = ref(['商场服务','安装问题','沟通协调不到位','服务态度差','商场未及时跟进','处理周期过长','售后问题'])
const props = defineProps({
  problemTypes: {
    type: Object,
    default: () => {
      return {
        quality: "",
        service: [],
      }
    }
  },
  switchType: {
    type: String,
    default: ''
  }
})
const createTagDialog = ref(null)
const emits = defineEmits(['update:problemTypes'])
// 默认初始化值
const _problemTypesUse = {
  quality: {
    issuer: props.switchType === 'quality',
    list: ""
  },
  service: {
    issuer: props.switchType === 'service',
    list: serviceTagList.value.map(_ => {
      return { issuer: false, label: _ }
    })
  }
}
// 页面绑定对象
const problemTypesUse = ref(_problemTypesUse)

onMounted(async () => {
  // 根据字典接口初始化标签列表
  await getUCDictCOTreeListByRegexpLeftCode()
  // 缓存回填
  if(props.problemTypes && props.problemTypes.service.length) {
    const list = serviceTagList.value.filter(label => !props.problemTypes.service.includes(label))
    _problemTypesUse.service.list = props.problemTypes.service.map(label => {
      return { issuer: true, label }
    })
    const _list = list.map(label => { return { issuer: false, label }})
    _problemTypesUse.service.list.push(..._list)
  } else {
    // 首次创建初始化
    _problemTypesUse.service.list = serviceTagList.value.map(_ => {
      return { issuer: false, label: _ }
    })
  }
  problemTypesUse.value = _problemTypesUse
  // 默认加载一次顺序，为后续删除元素不改变顺序做准备，low了点
  problemTypesUse.value = Object.assign({}, problemTypesUse.value)
})

// 监听标签绑定，并初更新和原始值合并
watch(() => props.problemTypes.service,
    (service, _) => {
      if (service && Array.isArray(service)) {
        service.map(_s => {
          let needUpdate = serviceTagList.value.includes(_s) || problemTypesUse.value.service.list.find(_ => _.label === _s)
          if (needUpdate) {
            problemTypesUse.value.service.list.map(_sItem => {
              if (_sItem.label === _s) {
                _sItem.issuer = true
                return _sItem
              }
            })
          } else {
            problemTypesUse.value.service.list.push({ label: _s, issuer: true })
          }
        })
      }
    }, { deep: true, immediate: true })
// TODO 监听分类更新
watch(() => props.problemTypes.quality,
    (quality, _) => {
      problemTypesUse.value.quality.list = quality
    }, { deep: true, immediate: true })

const problemTypesValue = computed({
  get() {
    return props.problemTypes;
  },
  set(value) {
    emits("update:problemTypes", value);
  },
});

function onSelectTag(tagLabel) {
  const _index = problemTypesUse.value.service.list.findIndex(tag => tag.label === tagLabel)
  if (_index !== -1) {
    problemTypesUse.value.service.list[_index].issuer = !problemTypesUse.value.service.list[_index].issuer
    problemTypesUse.value = Object.assign({}, problemTypesUse.value)
  } else {
    problemTypesUse.value.service.list.push({ issuer: true, label: tagLabel })
    problemTypesUse.value = Object.assign({}, problemTypesUse.value)
  }
  const service = problemTypesUse.value.service.list.filter(_ => _.issuer).map(_ => _.label)
  problemTypesValue.value = Object.assign(problemTypesValue.value, {service})
}

function onDeleteTagItem(label) {
  problemTypesUse.value = Object.assign({}, problemTypesUse.value)
  problemTypesUse.value.service.list = problemTypesUse.value.service.list.filter(item => item.label !== label)
}

function setCategoryToString(data) {
  return data.map(_item => {
    return _item.children.map(_child => _item.label + '-' + _child.label).join(',')
  }).join(',')
}

function onSelectCategory() {
  uniNavigateTo({ url: '/pages/feedbackForm/productCategory?list='+JSON.stringify(problemTypesUse.value.quality.list) })
  uni.$on('update:category',function(data){
    const _quality = unref(data.filter(_ => _.children.length))
    console.log('监听到事件来自 update ，携带参数 msg 为：', _quality);
    problemTypesValue.value = Object.assign(problemTypesValue.value, { quality: _quality })
  })
}
// 标签字典值
async function getUCDictCOTreeListByRegexpLeftCode() {
  const resp = await __GET('/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_init_service_label')
  if (resp && resp.status && resp.data && resp.data[0] && resp.data[0].children) {
    serviceTagList.value = resp.data[0].children.map(_ => _.label) || []
  }
}
</script>
<style>
.tag-close{
  color: #999999 !important;
  position: absolute;
  top: -5px;
  right: 0;
}
</style>
<style lang="scss" scoped>
.button-list{
  display: flex;
  &__item {
    width: 100px;
    height: 32px;
    border-radius: 4px;
    font-size: 14px;
    color: #ff771c;
    display: flex;
    border: solid 1px #ff771c;
    justify-content: center;
    align-items: center;
    margin-right: 10px;
    ::v-deep .uv-icon {
      margin-right: 10px;
    }
    &-active {
      background-color: #ff771c !important;
      color: #FFFFFF;
      ::v-deep .uv-icon {
        margin-right: 10px;
        color: #FFFFFF !important;
      }
    }
  }
}

.service-box {
  padding: 0 0 12px;
  &__title {
    font-size: 14px;
    color: #333333;
    padding-bottom: 10px;
  }
  &__tags {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    ::v-deep .uv-tags-wrapper {
      margin: 0 10px 10px 0;
      .uv-tag__text--medium {
        font-size: 12px;
      }
    }
  }
}
::v-deep .service-box .uv-icon__icon {
  font-size: 10px !important;
}
::v-deep .uv-form-item__body__right__content__slot{
  justify-content: flex-end;
}
.custom-class {
  color: #666666 !important;
}
:deep(.custom-class) {
  padding-left: 0 !important;
}
:deep(.category-cell .wd-cell__left) {
  flex: 0.65;
}
.tag-item {
  position: relative;
}
</style>
