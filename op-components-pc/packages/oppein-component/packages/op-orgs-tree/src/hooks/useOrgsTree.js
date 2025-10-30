import { ref } from 'vue-demi'
import { proxyGetCurrentInstance } from '@/helper/getCurrentInstance'
import { getOrganizationalStructureList } from '~pkg/request-server/api/uc'
import { tile2nest } from '@/helper/utils'
const OrganizationalStructureList = 'OrganizationalStructureList'
const OrganizationalStructureList_expires = 'OrganizationalStructureList_expires'
export function useOrgsTree() {
  const { root } = proxyGetCurrentInstance()
  const orgs = ref([])
  const loadOrgTree = async () => {
    const cacheVal = getCacheData()
    if (cacheVal) {
      orgs.value = cacheVal
      return
    }
    const res = await getOrganizationalStructureList({
      orgType: 'OPPEIN',
      type: 'department'
    })
    const departmentList = tile2nest(res.data.departmentList, 'id', 'superiorId', 'children')
    orgs.value = [
      {
        name: '欧派家居集团',
        id: '1',
        superiorId: '-1',
        children: departmentList
      }
    ]
    cacheData(orgs.value)
  }
  function cacheData(tree) {
    root.$data[OrganizationalStructureList] = tree
    root.$data[OrganizationalStructureList_expires] = new Date().valueOf()
  }

  function getCacheData() {
    const _val = root.$data[OrganizationalStructureList]
    const _expries = root.$data[OrganizationalStructureList_expires]
    if (_val && new Date().valueOf() - _expries < 60 * 60 * 1000 * 2) {
      return _val
    } else {
      return null
    }
  }
  return {
    orgs,
    loadOrgTree
  }
}
