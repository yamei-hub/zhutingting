/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 建立时间：2026-12-09
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件用途：设计室页面交互（提示词跳转、分类胶囊切换、工具九宫格填充、模板标签切换）
 */
(function () {
  'use strict';

  var ztt_designToastTimer = null;

  // 函数功能：显示页面轻提示，2 秒后自动隐藏
  function ztt_designToast(message) {
    var box = document.querySelector('.ztt_design-toast');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ztt_design-toast';
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(ztt_designToastTimer);
    ztt_designToastTimer = setTimeout(function () {
      box.classList.remove('show');
    }, 2000);
  }

  // 函数功能：携带提示词跳转到编辑器页面
  function ztt_designGoEditor(prompt) {
    location.href = 'editor.html?prompt=' + encodeURIComponent(prompt);
  }

  // 函数功能：读取输入框内容，校验非空后跳转编辑器
  function ztt_designSubmitPrompt() {
    var input = document.getElementById('ztt_designInput');
    if (!input) return;
    var text = input.value.trim();
    if (!text) {
      ztt_designToast('先说说你想做什么吧');
      input.focus();
      return;
    }
    console.log('[设计室] 提交提示词：', text);
    ztt_designGoEditor(text);
  }

  // 函数功能：点击“一键生成”时填入默认卖点提示词并跳转
  function ztt_designHeroGenerate() {
    var input = document.getElementById('ztt_designInput');
    var text = '为我的商品生成一套电商详情页视觉，突出材质细节与核心卖点';
    if (input) input.value = text;
    ztt_designGoEditor(text);
  }

  // 函数功能：点击 Agent 按钮时填入示例提示词并聚焦输入框
  function ztt_designFillAgent() {
    var input = document.getElementById('ztt_designInput');
    if (!input) return;
    input.value = '帮我设计一张电商详情页，突出产品卖点和使用场景';
    input.focus();
    ztt_designToast('Agent 已为你写好提示词');
  }

  // 函数功能：初始化分类胶囊，点击切换 active 状态
  function ztt_designInitPills() {
    var pills = document.getElementById('ztt_designPills');
    if (!pills) return;
    pills.addEventListener('click', function (event) {
      var btn = event.target.closest('.ztt_design-pill');
      if (!btn) return;
      pills.querySelectorAll('.ztt_design-pill').forEach(function (item) {
        item.classList.remove('active');
      });
      btn.classList.add('active');
      ztt_designToast('已切换到「' + btn.dataset.zttCate + '」');
    });
  }

  // 函数功能：初始化工具九宫格，点击把工具名填入提示词输入框并提示
  function ztt_designInitTools() {
    var tools = document.getElementById('ztt_designTools');
    if (!tools) return;
    tools.addEventListener('click', function (event) {
      var btn = event.target.closest('.ztt_design-tool');
      if (!btn) return;
      var name = btn.dataset.zttTool;
      var input = document.getElementById('ztt_designInput');
      if (input) {
        input.value = name;
        input.focus();
      }
      ztt_designToast('已选择「' + name + '」，点击发送开始生成');
    });
  }

  // 函数功能：初始化模板标签，点击切换 active 状态
  function ztt_designInitTabs() {
    var tabs = document.getElementById('ztt_designTplTabs');
    if (!tabs) return;
    tabs.addEventListener('click', function (event) {
      var btn = event.target.closest('.ztt_design-tab');
      if (!btn) return;
      tabs.querySelectorAll('.ztt_design-tab').forEach(function (item) {
        item.classList.remove('active');
      });
      btn.classList.add('active');
    });
  }

  // 函数功能：绑定提示词表单提交、回车发送与按钮点击事件
  function ztt_designInitPrompt() {
    var form = document.getElementById('ztt_designPromptForm');
    var input = document.getElementById('ztt_designInput');
    var heroBtn = document.getElementById('ztt_designHeroBtn');
    var agentBtn = document.getElementById('ztt_designAgent');

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        ztt_designSubmitPrompt();
      });
    }

    if (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          ztt_designSubmitPrompt();
        }
      });
    }

    if (heroBtn) heroBtn.addEventListener('click', ztt_designHeroGenerate);
    if (agentBtn) agentBtn.addEventListener('click', ztt_designFillAgent);
  }

  // 函数功能：页面初始化，依次绑定各区块交互
  function ztt_designInit() {
    ztt_designInitPrompt();
    ztt_designInitPills();
    ztt_designInitTools();
    ztt_designInitTabs();
  }

  document.addEventListener('DOMContentLoaded', ztt_designInit);
})();
