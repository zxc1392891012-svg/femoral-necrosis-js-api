// api/predict.js
export default async function handler(req, res) {
  // 设置CORS头（非常重要！）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // 处理OPTIONS请求（CORS预检）
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 处理GET请求（健康检查）
  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'OK',
      service: 'Femoral Head Necrosis Prediction API',
      version: '1.0.0',
      endpoints: {
        '/predict': 'POST - 预测股骨头坏死风险'
      }
    });
  }
  
  // 处理POST请求（预测）
  if (req.method === 'POST') {
    try {
      // 解析请求数据
      const data = req.body;
      
      console.log('收到预测请求:', data);
      
      // 模拟预测逻辑
      // 这里可以添加复杂的预测算法
      let probability = 0.3; // 基础风险
      
      // 根据输入调整风险
      if (data.Trauma_mechanism == 2) { // 高暴力损伤
        probability += 0.15;
      }
      if (data.Garden >= 3) { // Garden III/IV
        probability += 0.12 * (data.Garden / 4);
      }
      if (data.Reset_quality >= 3) { // 复位质量差
        probability += 0.10 * (data.Reset_quality / 4);
      }
      if (data.TT > 7) { // 受伤时间超过7天
        probability += 0.05 * Math.min(1, data.TT / 30);
      }
      if (data.NEU > 7.5) { // 高中性粒细胞
        probability += 0.05 * Math.min(1, (data.NEU - 7.5) / 10);
      }
      
      // 确保概率在合理范围内
      probability = Math.max(0.1, Math.min(0.9, probability));
      
      // 计算百分比
      const probabilityPercent = probability * 100;
      
      // 确定风险等级
      let riskLevel, riskDesc, riskColor;
      
      if (probabilityPercent >= 70) {
        riskLevel = "极高风险";
        riskDesc = "极高风险 (概率 > 70%)";
        riskColor = "#dc3545";
      } else if (probabilityPercent >= 50) {
        riskLevel = "高风险";
        riskDesc = "高风险 (概率 50-70%)";
        riskColor = "#fd7e14";
      } else if (probabilityPercent >= 30) {
        riskLevel = "中风险";
        riskDesc = "中风险 (概率 30-50%)";
        riskColor = "#ffc107";
      } else {
        riskLevel = "低风险";
        riskDesc = "低风险 (概率 < 30%)";
        riskColor = "#28a745";
      }
      
      // 构建响应
      const response = {
        probability: Math.round(probabilityPercent * 100) / 100,
        risk_level: riskLevel,
        risk_description: riskDesc,
        risk_color: riskColor,
        status: "success",
        timestamp: new Date().toISOString(),
        model_used: "rule_based"
      };
      
      console.log('返回预测结果:', response);
      return res.status(200).json(response);
      
    } catch (error) {
      console.error('预测错误:', error);
      return res.status(400).json({
        error: error.message,
        status: "error"
      });
    }
  }
  
  // 其他请求方法
  return res.status(405).json({ error: 'Method not allowed' });
}