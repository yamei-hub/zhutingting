/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：首页交互脚本（雪花 Canvas、主视觉视差、工具两页滑动指示、工具跳转、卡片进场）
 * 标识：ztt-525
 */

// 函数功能：初始化首页雪花 Canvas 与主视觉指针视差
function ztt_homeInitHero() {
  ztt_initSnow('#ztt_snow_canvas');
  ztt_initParallax('#ztt_home_hero');
}

// 函数功能：监听工具区横向滚动，同步更新底部两个指示条的选中状态
function ztt_homeInitTools() {
  const scroller = document.getElementById('ztt_tools_scroller');
  const dots = document.querySelectorAll('#ztt_tools_dots .ztt_home-dot');
  if (!scroller || !dots.length) return;

  // 函数功能：根据 scrollLeft 计算当前页并切换指示条
  const ztt_syncDots = () => {
    const page = Math.round(scroller.scrollLeft / Math.max(1, scroller.clientWidth));
    dots.forEach((dot, index) => {
      dot.classList.toggle('ztt_home-dot--active', index === page);
    });
  };
  scroller.addEventListener('scroll', ztt_syncDots, { passive: true });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = Number(dot.dataset.zttDot) || 0;
      scroller.scrollTo({ left: index * scroller.clientWidth, behavior: 'smooth' });
    });
  });

  // 函数功能：点击工具图标时按工具类型跳转编辑器或设计室，并给出轻提示
  document.querySelectorAll('.ztt_home-tool').forEach(btn => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.zttTool || '';
      const label = btn.querySelector('span') ? btn.querySelector('span').textContent : '工具';
      const toDesign = ['fix', 'poster', 'ai-portrait'].includes(tool);
      if (toDesign) {
        location.href = 'design.html?prompt=' + encodeURIComponent(label);
        return;
      }
      ztt_toast('正在打开「' + label + '」…');
      setTimeout(() => {
        location.href = 'editor.html?tool=' + encodeURIComponent(tool);
      }, 320);
    });
  });
}

// 函数功能：给冬日氛围卡片添加鼠标倾斜悬浮效果（移动端自动跳过）
function ztt_homeInitCards() {
  ztt_initTilt('.ztt_home-card');
}

// 函数功能：首页脚本入口
function ztt_homeBoot() {
  ztt_homeInitHero();
  ztt_homeInitTools();
  ztt_homeInitCards();
}

document.addEventListener('DOMContentLoaded', ztt_homeBoot);
