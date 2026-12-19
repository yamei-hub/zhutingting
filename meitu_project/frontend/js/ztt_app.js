/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：App 风格公共交互脚本（实时状态栏时间、雪花 Canvas、涟漪、滚动进场、悬浮视差、倾斜卡片）
 * 标识：ztt-525
 */

// 函数功能：把 22:04 这样的时间写入所有 data-ztt-clock 状态栏节点，并每 20 秒刷新一次
function ztt_initClock() {
  const nodes = document.querySelectorAll('[data-ztt-clock]');
  if (!nodes.length) return;
  const ztt_paintClock = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    nodes.forEach(node => { node.textContent = hh + ':' + mm; });
  };
  ztt_paintClock();
  setInterval(ztt_paintClock, 20000);
}

// 函数功能：把浏览量格式化为原图样式（4.9万人 / 3481.2万人 / 2553人）
function ztt_formatUsage(num) {
  const n = Number(num) || 0;
  if (n >= 10000) {
    const wan = (n / 10000).toFixed(1).replace(/\.0$/, '');
    return wan + '万人';
  }
  return String(n) + '人';
}

// 函数功能：给带 ztt_ripple 的按钮绑定点击涟漪效果（事件委托，只绑定一次）
function ztt_initRipple() {
  if (window.ztt_rippleBound) return;
  window.ztt_rippleBound = true;
  document.addEventListener('pointerdown', event => {
    const target = event.target.closest('.ztt_ripple');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const wave = document.createElement('span');
    wave.className = 'ztt_ripple-wave';
    wave.style.width = size + 'px';
    wave.style.height = size + 'px';
    wave.style.left = (event.clientX - rect.left - size / 2) + 'px';
    wave.style.top = (event.clientY - rect.top - size / 2) + 'px';
    target.appendChild(wave);
    setTimeout(() => wave.remove(), 640);
  });
}

// 函数功能：使用 IntersectionObserver 让 ztt_reveal 元素滚动进入视口时渐显上浮
function ztt_initReveal(selector) {
  const list = document.querySelectorAll(selector || '.ztt_reveal');
  if (!list.length) return;
  if (!('IntersectionObserver' in window)) {
    list.forEach(el => el.classList.add('ztt_in'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('ztt_in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  list.forEach(el => observer.observe(el));
}

// 函数功能：观察新插入的 ztt_reveal 元素并触发进场（供接口渲染后调用）
function ztt_revealAgain(container) {
  if (!container) return;
  const list = container.querySelectorAll('.ztt_reveal:not(.ztt_in)');
  if (!list.length) return;
  requestAnimationFrame(() => {
    list.forEach((el, index) => {
      el.style.setProperty('--ztt-delay', Math.min(index * 55, 360) + 'ms');
      el.classList.add('ztt_in');
    });
  });
}

// 函数功能：初始化首页 / 设计室主视觉上的雪花 Canvas 粒子（飘落 + 摆动 + 闪烁）
function ztt_initSnow(canvasSelector) {
  const canvas = document.querySelector(canvasSelector || '#ztt_snow_canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width = 0;
  let height = 0;
  let flakes = [];
  let rafId = 0;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 函数功能：按容器尺寸与像素比重设画布大小并重新生成雪花
  const ztt_resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(18, Math.min(46, Math.round(width / 9)));
    flakes = Array.from({ length: count }, () => ztt_makeFlake(true));
  };

  // 函数功能：生成一片雪花的初始位置、速度、大小与透明度
  const ztt_makeFlake = (initial) => ({
    x: Math.random() * width,
    y: initial ? Math.random() * height : -10,
    r: 0.8 + Math.random() * 2.4,
    speed: 0.25 + Math.random() * 0.75,
    drift: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.55
  });

  // 函数功能：逐帧绘制并更新雪花位置
  const ztt_draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    flakes.forEach(fl => {
      fl.y += fl.speed;
      fl.x += Math.sin(time / 1400 + fl.phase) * 0.35 + fl.drift * 0.12;
      if (fl.y > height + 8) {
        fl.y = -8;
        fl.x = Math.random() * width;
      }
      if (fl.x > width + 8) fl.x = -8;
      if (fl.x < -8) fl.x = width + 8;
      const twinkle = 0.72 + Math.sin(time / 520 + fl.phase) * 0.28;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(225, 240, 255, ' + (fl.alpha * twinkle).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(190, 225, 255, 0.85)';
      ctx.shadowBlur = fl.r * 3;
      ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
    rafId = requestAnimationFrame(ztt_draw);
  };

  ztt_resize();
  window.addEventListener('resize', ztt_resize);
  if (reduceMotion) {
    ztt_draw(0);
    cancelAnimationFrame(rafId);
  } else {
    rafId = requestAnimationFrame(ztt_draw);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!reduceMotion) {
      rafId = requestAnimationFrame(ztt_draw);
    }
  });
}

// 函数功能：为主视觉元素绑定指针视差（鼠标移动或手指滑动时元素轻微反向浮动）
function ztt_initParallax(scopeSelector) {
  const scope = document.querySelector(scopeSelector || '.ztt_parallax-scope');
  if (!scope) return;
  const layers = scope.querySelectorAll('[data-ztt-depth]');
  if (!layers.length) return;
  const ztt_move = (clientX, clientY) => {
    const rect = scope.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width - 0.5;
    const py = (clientY - rect.top) / rect.height - 0.5;
    layers.forEach(layer => {
      const depth = Number(layer.dataset.zttDepth) || 1;
      layer.style.transform = 'translate3d(' + (-px * depth * 10).toFixed(2) + 'px,' + (-py * depth * 8).toFixed(2) + 'px,0)';
    });
  };
  scope.addEventListener('pointermove', event => ztt_move(event.clientX, event.clientY));
  scope.addEventListener('pointerleave', () => {
    layers.forEach(layer => {
      layer.style.transition = 'transform .5s cubic-bezier(.22,.8,.26,1)';
      layer.style.transform = 'translate3d(0,0,0)';
      setTimeout(() => { layer.style.transition = ''; }, 520);
    });
  });
}

// 函数功能：给带 ztt_tilt 的卡片添加 3D 倾斜悬浮效果（仅在鼠标设备上生效）
function ztt_initTilt(selector) {
  if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll(selector || '.ztt_tilt').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
      const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      card.style.transform = 'perspective(700px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// 函数功能：通用页面初始化（状态栏时间、涟漪、进场动画、回到顶部由公共脚本处理）
function ztt_initApp() {
  ztt_initClock();
  ztt_initRipple();
  ztt_initReveal();
}

window.ztt_formatUsage = ztt_formatUsage;
window.ztt_revealAgain = ztt_revealAgain;
window.ztt_initSnow = ztt_initSnow;
window.ztt_initTilt = ztt_initTilt;
document.addEventListener('DOMContentLoaded', ztt_initApp);
