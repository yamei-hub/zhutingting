/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：设计室脚本（浅色/深色双主题切换、提示词输入与发送、分类胶囊、热门工具/技能切换、模板栏目切换）
 * 标识：ztt-525
 */

// 设计室主题键名与当前主题（默认还原深色「AI详情页」原图）
const ZTT_DESIGN_THEME_KEY = 'ztt_design_theme';
let ztt_designTheme = 'dark';

// 函数功能：应用浅色或深色主题到页面容器、body、底部导航、图标与分类文案
function ztt_applyDesignTheme(theme) {
  const app = document.getElementById('ztt_design_app');
  if (!app) return;
  const dark = theme !== 'light';
  ztt_designTheme = dark ? 'dark' : 'light';
  app.classList.toggle('ztt_app--dark', dark);
  app.classList.toggle('ztt_app--light', !dark);
  document.body.classList.toggle('ztt_body--dark', dark);
  document.body.classList.toggle('ztt_body--light', !dark);
  const tabbar = document.getElementById('ztt_design_tabbar');
  if (tabbar) tabbar.classList.toggle('ztt_tabbar--light', !dark);
  const icon = document.getElementById('ztt_theme_icon');
  if (icon) icon.className = dark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  document.querySelectorAll('.ztt_design-cat-label').forEach(label => {
    label.textContent = dark ? (label.dataset.zttLabelDark || label.textContent) : (label.dataset.zttLabelLight || label.textContent);
  });
  const battery = document.getElementById('ztt_sb_battery');
  if (battery) battery.textContent = dark ? '81' : '98';
  try {
    localStorage.setItem(ZTT_DESIGN_THEME_KEY, ztt_designTheme);
  } catch (err) {
    console.warn('[设计室] 主题偏好写入失败', err);
  }
}

// 函数功能：初始化主题（读取本地偏好，默认深色），并绑定日月切换浮动按钮
function ztt_designInitTheme() {
  let saved = 'dark';
  try {
    saved = localStorage.getItem(ZTT_DESIGN_THEME_KEY) || 'dark';
  } catch (err) {
    console.warn('[设计室] 读取主题偏好失败', err);
  }
  const queryTheme = ztt_getQuery('theme');
  if (queryTheme === 'light' || queryTheme === 'dark') saved = queryTheme;
  ztt_applyDesignTheme(saved);
  const toggle = document.getElementById('ztt_theme_toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = ztt_designTheme === 'dark' ? 'light' : 'dark';
      ztt_applyDesignTheme(next);
      ztt_toast(next === 'dark' ? '已切换到深色「AI详情页」主题' : '已切换到浅色「AI变清晰」主题');
    });
  }
}

// 函数功能：根据输入框内容自适应高度，并在有文字时点亮发送按钮
function ztt_designSyncPrompt() {
  const input = document.getElementById('ztt_design_prompt');
  const send = document.getElementById('ztt_design_send');
  const tip = document.getElementById('ztt_design_tip');
  if (!input) return;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  const hasText = input.value.trim().length > 0;
  if (send) send.classList.toggle('ztt_design-send--ready', hasText);
  if (hasText && tip) tip.classList.add('ztt_design-tip--hide');
}

// 函数功能：发送提示词，携带内容跳转到编辑器页面进行 AI 生成
function ztt_designSend() {
  const input = document.getElementById('ztt_design_prompt');
  if (!input) return;
  const text = input.value.trim();
  if (!text) {
    ztt_toast('先说说你想做什么吧～');
    input.focus();
    return;
  }
  ztt_toast('想法已收到，正在为你打开 AI 编辑器…');
  setTimeout(() => {
    location.href = 'editor.html?prompt=' + encodeURIComponent(text);
  }, 420);
}

// 函数功能：绑定提示词输入、发送按钮、快捷按钮与两套主题下的主视觉 CTA
function ztt_designInitPrompt() {
  const input = document.getElementById('ztt_design_prompt');
  const send = document.getElementById('ztt_design_send');
  const tip = document.getElementById('ztt_design_tip');
  if (input) {
    input.addEventListener('input', ztt_designSyncPrompt);
    input.addEventListener('focus', () => { if (tip) tip.classList.add('ztt_design-tip--hide'); });
  }
  if (send) send.addEventListener('click', ztt_designSend);

  const fromUrl = ztt_getQuery('prompt');
  if (input && fromUrl) {
    input.value = fromUrl;
    ztt_designSyncPrompt();
    if (tip) tip.classList.add('ztt_design-tip--hide');
  } else {
    ztt_designSyncPrompt();
  }

  const ctaLight = document.getElementById('ztt_design_cta_light');
  if (ctaLight) {
    ctaLight.addEventListener('click', () => {
      ztt_toast('正在打开「AI 变清晰」…');
      setTimeout(() => { location.href = 'editor.html?tool=hd'; }, 360);
    });
  }
  const ctaDark = document.getElementById('ztt_design_cta_dark');
  if (ctaDark) {
    ctaDark.addEventListener('click', () => {
      if (!input) return;
      input.value = '帮我生成一张商品详情页，突出保湿补水卖点，蓝调高级感';
      ztt_designSyncPrompt();
      input.focus();
      ztt_toast('已填入示例提示词，点击发送即可生成');
    });
  }

  document.querySelectorAll('[data-ztt-prompt-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.zttPromptAct;
      if (act === 'asset') {
        btn.classList.add('ztt_design-round-btn--active');
        if (tip) tip.classList.toggle('ztt_design-tip--hide');
        ztt_toast('资产库：已保存你的参考内容');
      } else if (act === 'plus') {
        ztt_toast('支持添加参考图（可在编辑器内上传本地图片）');
      } else if (act === 'agent') {
        ztt_toast('Agent 模式：自动拆解需求并生成设计方案');
      } else {
        ztt_toast('相机：请在编辑器内选择图片或拍摄');
      }
    });
  });
}

// 函数功能：绑定设计分类胶囊，点击后把分类名称写入提示词输入框
function ztt_designInitCats() {
  document.querySelectorAll('.ztt_design-cat').forEach(cat => {
    cat.addEventListener('click', () => {
      const name = cat.dataset.zttCat || cat.textContent.trim();
      const input = document.getElementById('ztt_design_prompt');
      if (input) {
        input.value = '帮我做一张「' + name + '」设计，风格简约高级';
        ztt_designSyncPrompt();
        input.focus();
      }
      ztt_toast('已选择分类：' + name);
    });
  });
}

// 函数功能：绑定“热门工具 / 技能Skills”分段切换与工具图标点击跳转
function ztt_designInitTools() {
  const segs = document.querySelectorAll('.ztt_design-seg-btn');
  const toolsGrid = document.getElementById('ztt_design_tools_grid');
  const skillsGrid = document.getElementById('ztt_design_skills_grid');
  segs.forEach(seg => {
    seg.addEventListener('click', () => {
      const key = seg.dataset.zttSeg;
      segs.forEach(item => {
        const on = item === seg;
        item.classList.toggle('ztt_design-seg-btn--active', on);
        item.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (toolsGrid) toolsGrid.style.display = key === 'tools' ? '' : 'none';
      if (skillsGrid) skillsGrid.style.display = key === 'skills' ? '' : 'none';
      ztt_toast(key === 'tools' ? '已切换到热门工具' : '已切换到技能 Skills');
    });
  });

  const ztt_map = {
    canvas: 'editor.html',
    cutout: 'editor.html?tool=cutout',
    erase: 'editor.html?tool=erase',
    hd: 'editor.html?tool=hd',
    ecom: 'editor.html?tool=template&tpl=ecom',
    video: 'editor.html?tool=video',
    clone: 'editor.html?tool=clone',
    goods: 'editor.html?tool=goods',
    'skill-copy': 'editor.html?tab=ai',
    'skill-goods': 'editor.html?tool=ecom',
    'skill-poster': 'editor.html?tool=template',
    'skill-video': 'editor.html?tool=video'
  };
  document.querySelectorAll('[data-ztt-design-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nameNode = btn.querySelector('.ztt_design-tool-name');
      const label = nameNode ? nameNode.textContent : '工具';
      ztt_toast('正在打开「' + label + '」…');
      const target = ztt_map[btn.dataset.zttDesignTool] || 'editor.html';
      setTimeout(() => { location.href = target; }, 320);
    });
  });
}

// 函数功能：绑定模板栏目 tabs 的选中态切换与提示
function ztt_designInitTabs() {
  const tabs = document.querySelectorAll('.ztt_design-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(item => {
        const on = item === tab;
        item.classList.toggle('ztt_design-tab--active', on);
        item.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      ztt_designSyncPrompt();
      const label = tab.childNodes[0] ? tab.childNodes[0].textContent.trim() : tab.textContent.trim();
      ztt_toast('模板栏目：' + label);
    });
  });
  const svip = document.querySelector('[data-ztt-svip]');
  if (svip) {
    svip.addEventListener('click', () => ztt_toast('粉钻 SVIP：会员低至 ¥0.3/天，开年卡立减 ¥20'));
  }
}

// 函数功能：设计室脚本入口（主题、视差、提示词、分类、工具、模板栏目、卡片倾斜）
function ztt_designBoot() {
  ztt_designInitTheme();
  ztt_designInitPrompt();
  ztt_designInitCats();
  ztt_designInitTools();
  ztt_designInitTabs();
  ztt_initParallax('#ztt_design_hero');
  ztt_initTilt('.ztt_design-tpl');
}

document.addEventListener('DOMContentLoaded', ztt_designBoot);
