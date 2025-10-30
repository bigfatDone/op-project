// CMS列表通用参数配置（注意这是CMS！！！）
export const handleCmsParams = ({ websiteIds, categoryIds }) => {
  const params = {
    infoType: 'info_article,info_vidio',
    pageNum: 1,
    pageSize: 20,
    searchKeyWords: '',
    categoryId: categoryIds,
    websiteId: websiteIds,
    liveStatus: '',
    isAnd: '1',
    sidx: '',
    sord: '',
    status: 1
  }
  return params
}

// MCS列表通用参数配置（注意这是MCS！！！）
export const handleMcsParams = ({ catalogId }) => {
  const params = {
    articleStatus: 'published',
    searchType: 'mtds_superguide',
    sortList: [
      {
        col: 'is_top',
        desc: true
      },
      {
        col: 'publish_dt',
        desc: true
      }
    ],
    searchKeyword: '',
    catalogId: catalogId,
    pageNo: 1,
    pageSize: 10
  }
  return params
}

// CMS导购工具内容管理
export const cmsWebsiteIds = {
  UAT: 'ae27c6a0aa9144469333ccae22aeb409',
  PRO: '4e39046d294e49ca80ff77a542c93de5'
}
