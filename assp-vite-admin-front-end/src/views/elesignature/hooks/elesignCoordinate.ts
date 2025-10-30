import { ref } from 'vue'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'
export default function useElesignCoordinate() {
  // const top = ref(null) // 放store
  // const left = ref(null)
  const useElesignature = useElesignatureStore()
  const { top, left } = storeToRefs(useElesignature)
  const marginLeft = ref(140)
  const translatePoi = (x: number, y: number, type = '', scrollY = 0) => {
    let domyHeight = 20
    if (type === 'sign') {
      domyHeight = 100
    }
    const pdfx = Number((x - left.value).toFixed(0))
    const pdfy = Number((841 + top.value - y - scrollY).toFixed(0))
    const domx = Number((x - left.value + marginLeft.value).toFixed(0))
    const domy = Number((y - top.value - domyHeight - scrollY).toFixed(0))
    console.log('domx, domy', pdfx, pdfy, domx, domy)
    return {
      left: pdfx,
      bottom: pdfy,
      domx,
      domy,
    }
  }
  const judgePoiInPdf = (pdfLeft: number, pdfBottom: number) => {
    return !(pdfLeft < 0 || pdfLeft > 595 || pdfBottom < 0 || pdfBottom > 841)
  }
  return {
    marginLeft,
    translatePoi,
    judgePoiInPdf,
  }
}
