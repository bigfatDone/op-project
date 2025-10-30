import {onPullDownRefresh, onReachBottom} from "@dcloudio/uni-app";

export const usePageLoad = (fetchData, pageInfo) => {

    onPullDownRefresh(() => {
        pageInfo.pageNo = 1
        fetchData().finally(() => uni.stopPullDownRefresh());
    })
    onReachBottom((e) => {
        if (pageInfo.pageNo < pageInfo.pages) {
            pageInfo.pageNo += 1
            fetchData()
        }
    })

    return {
        pageInfo
    }
}