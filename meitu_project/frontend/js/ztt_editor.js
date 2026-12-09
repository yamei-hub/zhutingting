/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：AI 修图脚本（Canvas 滤镜、预设、下载、AI 对话建议）
 */

const ztt_editorImage = new Image();
let ztt_hasImage = false;

// 函数功能：读取当前三个滑杆值，返回滤镜参数对象
function ztt_getFilter() {
  return {
    brightness: Number(document.getElementById('ztt_brightness').value),
    contrast: Number(document.getElementById('ztt_contrast').value),
    saturate: Number(document.getElementById('ztt_saturate').value)
  };
}

// 函数功能：更新滑杆旁边的数值显示
function ztt_syncSliderText() {
  document.getElementById('ztt_brightnessVal').textContent = document.getElementById('ztt_brightness').value;
  document.getElementById('ztt_contrastVal').textContent = document.getElementById('ztt_contrast').value;
  document.getElementById('ztt_saturateVal').textContent = document.getElementById('ztt_saturate').value;
}

// 函数功能：按原图尺寸初始化画布并绘制滤镜效果
function ztt_drawImage() {
  if (!ztt_hasImage) return;
  const canvas = document.getElementById('ztt_canvas');
  const ctx = canvas.getContext('2d');
  const maxWidth = 1080;
  const scale = Math.min(1, maxWidth / ztt_editorImage.naturalWidth);
  canvas.width = Math.round(ztt_editorImage.naturalWidth * scale);
  canvas.height = Math.round(ztt_editorImage.naturalHeight * scale);
  const f = ztt_getFilter();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%)`;
  ctx.drawImage(ztt_editorImage, 0, 0, canvas.width, canvas.height);
  ctx.filter = 'none';
}

// 函数功能：把上传/加载的图片显示到画布上
function ztt_showImage(src) {
  ztt_editorImage.onload = () => {
    ztt_hasImage = true;
    document.getElementById('ztt_editorEmpty').classList.add('ztt_hidden');
    document.getElementById('ztt_canvas').classList.remove('ztt_hidden');
    ztt_drawImage();
    ztt_toast('图片已载入，拖动滑杆试试');
  };
  ztt_editorImage.onerror = () => ztt_toast('图片加载失败，请换一张试试', 'error');
  ztt_editorImage.src = src;
}

// 函数功能：处理本地图片选择
function ztt_bindUpload() {
  document.getElementById('ztt_fileInput').addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      ztt_toast('请选择图片文件', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      ztt_toast('图片不能超过 8MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => ztt_showImage(reader.result);
    reader.readAsDataURL(file);
  });
}

// 函数功能：绑定滤镜预设按钮
function ztt_bindPresets() {
  document.querySelectorAll('.ztt_preset').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ztt_preset').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('ztt_brightness').value = btn.dataset.b;
      document.getElementById('ztt_contrast').value = btn.dataset.c;
      document.getElementById('ztt_saturate').value = btn.dataset.s;
      ztt_syncSliderText();
      ztt_drawImage();
    });
  });
}

// 函数功能：绑定滑杆实时预览
function ztt_bindSliders() {
  ['ztt_brightness', 'ztt_contrast', 'ztt_saturate'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      ztt_syncSliderText();
      ztt_drawImage();
    });
  });
}

// 函数功能：下载当前画布为 JPG 图片
function ztt_download() {
  if (!ztt_hasImage) return ztt_toast('请先上传图片', 'error');
  const canvas = document.getElementById('ztt_canvas');
  const link = document.createElement('a');
  link.download = 'ztt-meitu-' + Date.now() + '.jpg';
  link.href = canvas.toDataURL('image/jpeg', 0.92);
  link.click();
  console.log('[下载] 已导出修图作品');
  ztt_toast('作品已开始下载');
}

// 函数功能：重置所有滤镜参数与预设状态
function ztt_reset() {
  document.getElementById('ztt_brightness').value = 100;
  document.getElementById('ztt_contrast').value = 100;
  document.getElementById('ztt_saturate').value = 100;
  document.querySelectorAll('.ztt_preset').forEach((b, i) => b.classList.toggle('active', i === 0));
  ztt_syncSliderText();
  ztt_drawImage();
  ztt_toast('已恢复原图效果');
}

// 函数功能：向 AI 对话区追加一条消息，返回消息元素
function ztt_addAiMessage(role, text) {
  const log = document.getElementById('ztt_aiChatLog');
  const msg = document.createElement('div');
  msg.className = 'ztt_ai-msg ztt_ai-msg--' + role;
  msg.textContent = text;
  log.appendChild(msg);
  log.scrollTop = log.scrollHeight;
  return msg;
}

// 函数功能：根据用户描述推断作品分类
function ztt_inferCategory(text) {
  if (/风景|天空|山|海|日落|晚霞/.test(text)) return '风景调色';
  if (/美食|蛋糕|咖啡|甜品|食物/.test(text)) return '美食滤镜';
  if (/猫|狗|宠物/.test(text)) return '萌宠日常';
  return '人像美容';
}

// 函数功能：根据用户描述推断修图风格
function ztt_inferStyle(text) {
  if (/胶片/.test(text)) return '日系胶片';
  if (/赛博|霓虹/.test(text)) return '赛博潮流';
  if (/电影/.test(text)) return '电影感';
  if (/奶油|甜/.test(text)) return '奶油甜妹';
  return '自然清透';
}

// 函数功能：发送一句话修图需求，调用大模型并显示建议
async function ztt_sendAiPrompt(prompt) {
  const text = (prompt || '').trim();
  if (!text) {
    ztt_toast('先说说你想怎么修', 'error');
    return;
  }
  ztt_addAiMessage('user', text);
  const reply = ztt_addAiMessage('bot', 'AI 正在分析，请稍候…');
  try {
    const res = await ztt_request('/ai/suggest', {
      method: 'POST',
      body: JSON.stringify({
        title: text,
        category: ztt_inferCategory(text),
        style: ztt_inferStyle(text)
      })
    });
    if (res.code === 0) {
      const prefix = res.data.source === 'llm' ? '【大模型生成】\n' : '【本地建议】\n';
      reply.textContent = prefix + res.data.content;
    } else {
      reply.textContent = '生成失败：' + (res.msg || '请稍后重试');
    }
  } catch (error) {
    reply.textContent = '网络异常，请确认后端服务已启动';
  }
  const log = document.getElementById('ztt_aiChatLog');
  log.scrollTop = log.scrollHeight;
}

// 函数功能：绑定 AI 对话输入框与快捷指令
function ztt_bindAiChat() {
  document.getElementById('ztt_aiForm').addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('ztt_aiPrompt');
    const value = input.value.trim();
    input.value = '';
    ztt_sendAiPrompt(value);
  });
  document.querySelectorAll('#ztt_aiChips button').forEach(btn => {
    btn.addEventListener('click', () => ztt_sendAiPrompt(btn.dataset.prompt));
  });
}

// 函数功能：从详情页或设计室带入作品封面、标题或提示词
async function ztt_loadFromWork() {
  const workId = ztt_getQuery('work');
  if (workId) {
    const res = await ztt_request('/works/detail?id=' + encodeURIComponent(workId));
    if (res.code === 0) {
      const detail = res.data.detail;
      ztt_showImage(detail.cover_img);
      ztt_addAiMessage('bot', '已载入「' + detail.title + '」，可以继续告诉我你想怎么修。');
    }
  }
  const prompt = ztt_getQuery('prompt');
  if (prompt) {
    document.getElementById('ztt_aiPrompt').value = prompt;
    ztt_sendAiPrompt(prompt);
  }
}

// 函数功能：AI 修图页初始化入口
function ztt_editorInit() {
  ztt_bindUpload();
  ztt_bindPresets();
  ztt_bindSliders();
  ztt_bindAiChat();
  document.getElementById('ztt_downloadBtn').addEventListener('click', ztt_download);
  document.getElementById('ztt_resetBtn').addEventListener('click', ztt_reset);
  ztt_syncSliderText();
  ztt_loadFromWork();
}

document.addEventListener('DOMContentLoaded', ztt_editorInit);
