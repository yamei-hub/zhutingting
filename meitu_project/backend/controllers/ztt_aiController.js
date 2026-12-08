/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：AI 修图建议接口控制器（LLM 代理 + 本地降级）
 */
const { ztt_ok, ztt_fail, ztt_async } = require('../utils/ztt_helpers');

// 函数功能：未配置大模型 Key 时，根据分类返回本地规则生成的修图建议
function ztt_localSuggest(category, style, title) {
  const rules = {
    '人像美容': ['磨皮强度控制在 30%–40%，保留皮肤纹理更自然', '肤色统一降低脸颊泛红，整体偏暖 10', '眼睛与唇部局部提亮，锐化不超过 15'],
    '风景调色': ['先提高对比度 15–20 找回层次', '高光压回 10 保留天空细节，阴影提亮 20', '最后加轻微暗角，把视线收拢到主体'],
    '美食滤镜': ['整体饱和度降低 10，避免颜色过艳', '单独提升红色与黄色明度，让食物更透亮', '叠加奶油白滤镜，画面更柔和高级'],
    '萌宠日常': ['保留背景高光虚化，色温调暖 15', '局部提亮眼睛高光，增强神态', '轻加颗粒 10–15，模拟胶片质感'],
    '拼图模板': ['选择统一色系的模板，避免风格冲突', '主图占 60% 面积，其余图片做留白', '统一圆角与间距，画面更整洁'],
    '证件照': ['背景与服装颜色保持对比，避免同色', '面部居中，头顶留出约 10% 空间', '轻度磨皮与提亮，保持真实五官']
  };
  const tips = rules[category] || ['先调整曝光与对比，再统一色调', '适度磨皮与锐化，避免过度处理', '最后根据画面氛围叠加滤镜'];
  return `【AI 修图建议 · 本地规则】\n\n针对「${title || '你的作品'}」（${category || '通用'} · ${style || '自然'}风格），建议这样处理：\n\n1. ${tips[0]}\n2. ${tips[1]}\n3. ${tips[2]}\n\n小贴士：调整时随时对比原图，参数每次不超过 20，画面会更耐看。配置大模型 Key 后可获得更个性化的建议。`;
}

// 函数功能：POST /api/ai/suggest 生成修图建议，优先调用大模型，失败自动降级
const ztt_aiSuggest = ztt_async(async (req, res) => {
  const title = (req.body.title || '').trim();
  const category = (req.body.category || '').trim();
  const style = (req.body.style || '').trim();
  if (!title && !category) return ztt_fail(res, 400, '请提供作品标题或分类');

  const apiKey = process.env.LLM_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;
  if (!apiKey || !baseUrl || !model) {
    console.log('[AI] 未配置 LLM，使用本地规则降级');
    return ztt_ok(res, { source: 'local', content: ztt_localSuggest(category, style, title) });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: '你是美图秀秀的资深修图师，用中文给出 3 条具体、可执行的修图参数建议，总字数 150 字以内。' },
          { role: 'user', content: `作品：${title}；分类：${category}；风格：${style}。请给出修图建议。` }
        ]
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!response.ok) throw new Error(`LLM HTTP ${response.status}`);
    const json = await response.json();
    const content = json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content
      : '';
    if (!content) throw new Error('LLM 返回内容为空');
    console.log('[AI] 大模型调用成功');
    return ztt_ok(res, { source: 'llm', content });
  } catch (err) {
    console.error('[AI] 大模型调用失败，降级为本地规则：', err.message);
    return ztt_ok(res, { source: 'local', content: ztt_localSuggest(category, style, title) });
  }
});

module.exports = { ztt_aiSuggest };
