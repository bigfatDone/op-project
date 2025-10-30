<template>
  <div class="px-2">
    <div class="flex flex-row items-center bg-[#f8f8f8] pl-2 pr-2 rounded-lg">
      <div class="text-14px">首页应用</div>
      <div>
        <span v-if="!isEdit"
          ><span
            v-for="(appItem, appIndex) in headerAppList.slice(0, 4)"
            :key="appIndex"
            class="pl-1"
          >
            <SvgIcon
              v-if="!appItem.icon.includes('icon')"
              :icon-class="appItem.icon"
              class="inline-block text-center"
            >
            </SvgIcon>

            <i
              v-else
              class="iconfont text-1xl"
              :class="appItem.icon ?? ''"
              :style="{
                color: appItem.iconColor ?? '',
              }"
            ></i>
          </span> </span
        ><van-icon
          @click="isEdit = !isEdit"
          :name="isEdit ? 'arrow-up' : 'arrow-down'"
          class="pl-1"
        />
      </div>
      <div class="ml-auto !w-100px text-right pb-2">
        <van-button
          square
          class="!mx-auto !mr-1px !w-7/16 !rounded"
          size="mini"
          v-if="isEdit"
          @click="cancel"
          >取消</van-button
        >
        <van-button
          type="success"
          square
          v-if="isEdit"
          class="!mx-auto !ml-1 !w-7/16 !rounded"
          size="mini"
          @click="save"
          >保存</van-button
        >
        <van-button
          type="success"
          square
          v-if="!isEdit"
          class="!mx-auto !ml-1 !w-7/16 !rounded"
          size="mini"
          @click="edit"
          >编辑</van-button
        >
      </div>
    </div>
    <div>
      <div class="grid grid-cols-4 gap-2 content-between pt-10px" v-if="isEdit">
        <AppEditItem
          v-for="(appItem, appIndex) in headerAppList"
          :key="appIndex"
          :isEdit="isEdit"
          :appInfo="appItem"
          :isCommonlyUsedApp="true"
          @handelCommonlyUsedApp="handelCommonlyUsedApp"
          :commonlyUsedApp="headerAppList"
        />
      </div>
      <div class="mt-2" v-for="(appGroup, index) in appDataList" :key="index">
        <div class="py-3 text-base text-slate-800">{{ appGroup.name }}</div>
        <div class="grid grid-cols-4 gap-2 content-between">
          <AppEditItem
            v-for="(appItem, appIndex) in appGroup.children"
            :key="Math.random() + appIndex"
            :isEdit="isEdit"
            :appInfo="appItem"
            @handelCommonlyUsedApp="handelCommonlyUsedApp"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AppEditItem from './appEditItem.vue'
import { reactive, onMounted, ref, toRaw } from 'vue'
import { saveUserCommonlyMenuListToPost } from '@/api/home'
import { useUserStore } from '@/store/modules/user'
import { showToast, showSuccessToast } from 'vant'

const isEdit = ref<boolean>(false)
const userStore = useUserStore()

let headerAppList = ref<any>([])
let appDataList = reactive<any>([])

function edit() {
  isEdit.value = true
}
function cancel() {
  headerAppList.value = JSON.parse(JSON.stringify(toRaw(userStore.headerAppList)))
  judgementIsCommonlyUsedApp()
  isEdit.value = false
}
function save() {
  isEdit.value = false
  let menuIdList: any[] = []
  headerAppList.value.forEach((item: { id: string }) => {
    menuIdList.push(item.id)
  })
  saveUserCommonlyMenuListToPost({
    userId: userStore.userInfo?.id as string,
    menuIdList: menuIdList,
    module: 'YUNPAI',
  }).then(res => {
    if (res.status) {
      showSuccessToast('保存成功')
      userStore.getHeaderAppList()
    }
  })
}
//判断app列表哪些是首页应用,做操作图标显隐
function judgementIsCommonlyUsedApp() {
  appDataList = JSON.parse(JSON.stringify(toRaw(userStore.menuList)))
  for (let i = 0; i < appDataList.length; i++) {
    for (let j = 0; j < headerAppList.value.length; j++) {
      headerAppList.value[j].isCommonlyUsedApp = true
      if (appDataList[i].children !== null) {
        appDataList[i].children.map((item: any) => {
          let list = toRaw(item)
          if (list.name === headerAppList.value[j].name) {
            list.isCommonlyUsedApp = true
          } else if (!list.isCommonlyUsedApp) {
            list.isCommonlyUsedApp = false
          }
        })
      }
    }
    if (headerAppList.value.length <= 0) {
      if (appDataList[i].children !== null) {
        appDataList[i].children.map((item: any) => {
          let list = toRaw(item)
          list.isCommonlyUsedApp = false
        })
      }
    }
  }
}
function changeAppList(data: {
  isCommonlyUsedApp?: Boolean | undefined
  name?: '' | undefined
  id?: any
}) {
  for (let i = 0; i < appDataList.length; i++) {
    appDataList[i].children.map((item: any) => {
      let list = toRaw(item)
      if (list.id === data.id) {
        list.isCommonlyUsedApp = false
      }
    })
  }
}
function handelCommonlyUsedApp(data: {}) {
  let app: { isCommonlyUsedApp?: Boolean; name?: '' } = {}
  app = toRaw(data)
  if (!app.isCommonlyUsedApp && headerAppList.value.length < 4) {
    app.isCommonlyUsedApp = true
    headerAppList.value.push(app)
  } else if (app.isCommonlyUsedApp) {
    changeAppList(app)
    let index = headerAppList.value.findIndex((item: any) => item.name === app.name)
    app.isCommonlyUsedApp = false
    headerAppList.value.splice(index, 1)
  }
  if (!app.isCommonlyUsedApp && headerAppList.value.length >= 4) {
    showToast('首页区块最多添加4个应用，超出的部分请先移除后再添加')
  }
}
// 获取常用应用接口
function getCommonlyMenuListByUser() {
  headerAppList.value = JSON.parse(JSON.stringify(toRaw(userStore.headerAppList)))
  judgementIsCommonlyUsedApp()
}
getCommonlyMenuListByUser()
onMounted(() => {})
</script>
