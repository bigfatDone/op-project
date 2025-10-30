import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

export const frontTree = ajax().post('/superguide/column/frontTree?id={module}') // 查询前台参数配置树

export const measureList = ajax().post('/superguide/measureGauge/page') // 分页查询量尺记录
export const measureSave = ajax().post('/superguide/measureGauge/save') // 新增量尺记录
export const cmsList = ajax().get('/superguide/material/category/detailByBusinessId/{module}') // cms - 类目分页查询
export const measureDelete = ajax().delete('/superguide/measureGauge/delete?id={module}') // 	删除量尺记录
export const measureUpdate = ajax().post('/superguide/measureGauge/update') // 编辑量尺记录
export const measureInfo = ajax().get('/superguide/measureGauge/{module}') // 查询量尺记录详情

export const measureFamilySave = ajax().post('/superguide/measureFamily/save') // 新增量尺家庭信息
export const measureFamilyUpdate = ajax().post('/superguide/measureFamily/update') // 修改量尺家庭信息
export const getDetailByMeasureGaugeId = ajax().get('/superguide/measureFamily/getDetailByMeasureGaugeId') // 根据量尺记录id查询量尺家庭信息详情
