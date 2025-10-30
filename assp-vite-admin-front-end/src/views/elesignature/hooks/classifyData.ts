import { computed } from 'vue'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'
import { useUserStore } from '/@/store/modules/user.ts'
const { userInfo } = useUserStore()
const useElesignature = useElesignatureStore()
const { eleClassifyList } = storeToRefs(useElesignature)
export default function useClassifyData() {
  const classifyKeySortList = ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OP-MM0', 'OP-RZ0', 'OB-OBL1', 'OP-JSMC0', 'OP-BNS0', 'OP-YC0']
  const classifyList = ref([])
  const userType = computed(() => {
    let userType = ''
    const roleList = userInfo?.authorities
    const isAdminList = new Set(['asspAdmin', 'asspdianziqianAdmin'])
    const isClassifyAdmin = new Set([
      'asspelectronicvisabusinesslineadmin',
      'asspelectronicvisaDepartmentAdmin',
      'asspELeSignMarketAdmin',
      'asspxinxiscgliyuan',
      'ASSPsignaturetemplateadministratorAmdin',
    ])
    if (roleList?.some((x) => isAdminList.has(x.authority))) {
      userType = 'isAdmin'
    } else if (roleList?.some((x) => isClassifyAdmin.has(x.authority))) {
      userType = 'isClassifyAdmin'
    }
    return userType
  })
  const getUserClassify = async () => {
    if (userType.value === 'isAdmin') {
      await useElesignature.getEleClassifyList({ pageNo: 1, pageSize: 500 })
    } else if (userType.value === 'isClassifyAdmin') {
      await useElesignature.getEleClassifyListFromClassify({ type: 2 })
    }
    let copyEleClassifyList = JSON.parse(JSON.stringify(eleClassifyList.value))

    const uniqueValues = new Set(copyEleClassifyList.map((item: any) => item.value))
    copyEleClassifyList = Array.from(uniqueValues)
      .map((value: any) => copyEleClassifyList.find((item: any) => item.value === value))
      .filter(Boolean)

    copyEleClassifyList = copyEleClassifyList.sort((a: any, b: any) => {
      const indexA = classifyKeySortList.indexOf(a.value)
      const indexB = classifyKeySortList.indexOf(b.value)
      if (indexA === -1) {
        return 1
      } else if (indexB === -1) {
        return -1
      } else {
        return indexA - indexB
      }
    })

    classifyList.value = JSON.parse(JSON.stringify(copyEleClassifyList))
    return classifyList.value
  }
  return {
    userType,
    getUserClassify,
  }
}
