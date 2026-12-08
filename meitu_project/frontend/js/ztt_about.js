/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：关于页脚本（FAQ 手风琴交互）
 */

// 函数功能：绑定 FAQ 手风琴，点击标题展开当前项并收起其他项
function ztt_bindAccordion() {
  const items = document.querySelectorAll('.ztt_acc-item');
  items.forEach(item => {
    const head = item.querySelector('.ztt_acc-head');
    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(other => other.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

document.addEventListener('DOMContentLoaded', ztt_bindAccordion);
