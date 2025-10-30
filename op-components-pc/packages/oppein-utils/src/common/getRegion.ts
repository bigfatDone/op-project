import { RegionCO, reqGetRegion } from '@src/request/ucenterapi/internal/region/selectRegionById/get'
import { reqRegionChildren } from '@src/request/ucenterapi/internal/region/selectRegionListByParentId/get'
import { ref, Ref } from '@vue/composition-api'

const regionMap = new Map<string, Ref<RegionCO | null>>()

/**
 * 根据 行政区划ID 获取行政区划信息，有缓存
 * @param id
 * @returns
 */
export async function getRegion(id: string): Promise<RegionCO> {
  return reqGetRegion(id)
}

/**
 * 根据最后一个id转义完整的区域区域名称
 * @param id
 */
export function transRegion(id: string) {
  if (!id) return ''
  let region = regionMap.get(id)
  if (!region) {
    regionMap.set(id, ref(null))
    region = regionMap.get(id)
  }
  reqGetRegion(id).then((v) => {
    const region = regionMap.get(id)
    if (!region?.value || region.value.id !== v.id || region.value.pidsName !== v.pidsName) {
      region!.value = v
    }
  })
  return region?.value ? region?.value?.pidsName.split('.').join('') || `id:${id}没有维护区域名称` : id
}

const regionListMap = new Map<string, RegionCO[]>()
/**
 * 根据 行政区划PID 获取下级行政区划信息列表
 * @param pid
 * @returns
 */
export async function getRegionChildren(pid: string): Promise<RegionCO[]> {
  let find = regionListMap.get(pid)
  if (find) return find
  const res = await reqRegionChildren(pid)
  find = regionListMap.get(pid)
  if (!find) {
    res.forEach((r) => {
      const region = regionMap.get(r.id)
      if (region) {
        if (!region.value) {
          region.value = r
        }
      } else {
        regionMap.set(r.id, ref(r))
      }
    })
    regionListMap.set(pid, res)
    return res
  } else {
    return find
  }
}
