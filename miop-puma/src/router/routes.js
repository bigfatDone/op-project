import appCenter from './routes/appCenter'
import fromCenter from './routes/formCenter'
import flow from './routes/flow'
import messageCenter from './routes/messageCenter'
import searchCenter from './routes/searchCenter'
import payCenter from './routes/payCenter'
import userBehavior from './routes/userBehavior'
import orderCenter from './routes/orderCenter'
import pointCenter from './routes/pointCenter'
import tagManage from './routes/tagManage'
import unifySearchCenter from './routes/unifySearchCenter'
import commodityCenter from './routes/commodityCenter'
import pdfTemplateManager from './routes/pdfTemplateManager'
export default [
  ...appCenter,
  ...fromCenter,
  ...flow,
  ...messageCenter,
  ...searchCenter,
  ...payCenter,
  ...userBehavior,
  ...orderCenter,
  ...pointCenter,
  ...tagManage,
  ...unifySearchCenter,
  ...commodityCenter,
  ...pdfTemplateManager,
]
