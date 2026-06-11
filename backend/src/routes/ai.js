import { Router } from 'express'

const router = Router()

const knowledgeBase = {
  '门禁': '宿舍楼门禁时间为晚上23:00，周末延长至23:30。晚归需提前向宿管报备。',
  '熄灯': '宿舍统一熄灯时间为晚上23:30，考试周期间延长至24:00。',
  '用电': '宿舍禁止使用大功率电器（如电热水壶、电热毯、电饭煲等），违者将予以警告处分。每间宿舍每月免费电量为30度，超出部分按0.6元/度收取。',
  '访客': '访客进入宿舍楼需在门卫处登记，并出示有效证件。异性访客不得进入宿舍楼内，仅可在楼外公共区域会客。',
  '换宿': '学生因特殊原因需要调换宿舍的，需填写《宿舍调换申请表》，经辅导员、宿管中心审批后方可办理。每学期第1-2周集中受理换宿申请。',
  '报修': '宿舍设施损坏可通过本系统在线报修，也可拨打后勤服务热线 8888-1234。一般故障24小时内响应，紧急故障2小时内上门处理。',
  '卫生': '宿舍卫生检查每周三下午进行，评分标准包括地面整洁、桌面有序、床铺整理、阳台清洁等。连续两次不合格将通报批评。',
  '网络': '宿舍网络由学校信息中心统一管理，有线网络带宽100Mbps，无线网络覆盖全楼。网络故障可拨打 8888-5678 报修。',
  '水费': '宿舍热水供应时间为早上6:30-8:30、中午11:30-13:30、晚上17:00-23:30。冷水免费，热水按0.05元/升计费。',
  '假期': '寒暑假期间需要留校住宿的学生，需提前两周在系统中提交留校申请，经审批后统一安排集中住宿。'
}

const defaultReplies = [
  '这个问题我需要查询一下相关规定，请稍等...根据宿舍管理条例，您可以查看系统的规章制度板块获取详细信息。',
  '收到您的问题！建议您通过系统的"报修"或"请假"功能直接提交申请，这样处理效率会更高哦。',
  '关于这个问题，我可以帮您转接宿管老师，或者您也可以查看左侧的规章制度面板了解更多细节。',
  '这是一个很好的问题！根据目前的管理规定，建议您直接联系所属楼栋的宿管阿姨/叔叔进行确认。'
]

router.post('/chat', (req, res) => {
  const { message } = req.body
  console.log('AI chat received:', message)
  if (!message) {
    return res.status(400).json({ error: '消息不能为空' })
  }

  // 简单的关键词匹配
  let reply = null
  for (const [keyword, answer] of Object.entries(knowledgeBase)) {
    if (message.includes(keyword)) {
      reply = answer
      console.log('Matched keyword:', keyword)
      break
    }
  }

  if (!reply) {
    reply = defaultReplies[Math.floor(Math.random() * defaultReplies.length)]
  }

  // 模拟思考延迟
  setTimeout(() => {
    res.json({ reply, timestamp: new Date().toISOString() })
  }, 600 + Math.random() * 800)
})

export default router
