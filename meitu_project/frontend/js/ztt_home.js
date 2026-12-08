/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：首页脚本（Canvas 粒子、轮播、作品加载）
 */

// 函数功能：渲染作品卡片 HTML 字符串（列表页复用同一视觉规范）
function ztt_homeCard(item) {
  const badge = Number(item.is_featured) === 1 ? '<span class="ztt_card-badge">精选</span>' : '';
  return `
    <a class="ztt_card" href="detail.html?id=${item.id}">
      <div class="ztt_card-cover">
        <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
        ${badge}
      </div>
      <div class="ztt_card-body">
        <h3 class="ztt_card-title">${ztt_escapeHtml(item.title)}</h3>
        <div class="ztt_card-meta">
          <span><i class="fa-solid fa-heart"></i>${ztt_fmtNum(item.likes)}</span>
          <span>${ztt_escapeHtml(item.category_name || '')}</span>
        </div>
      </div>
    </a>`;
}

// 函数功能：渲染横排作品 HTML 字符串
function ztt_homeRow(item) {
  return `
    <a class="ztt_row" href="detail.html?id=${item.id}">
      <div class="ztt_row-cover">
        <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
      </div>
      <div class="ztt_row-body">
        <h3 class="ztt_row-title">${ztt_escapeHtml(item.title)}</h3>
        <p class="ztt_row-desc">${ztt_escapeHtml(item.description)}</p>
        <div class="ztt_row-meta">
          <span><i class="fa-solid fa-heart"></i>${ztt_fmtNum(item.likes)}</span>
          <span><i class="fa-regular fa-eye"></i>${ztt_fmtNum(item.views)}</span>
          <span>${ztt_escapeHtml(item.category_name || '')}</span>
        </div>
      </div>
    </a>`;
}

// 函数功能：加载首页作品数据并渲染热门模板与最新作品
async function ztt_homeLoad() {
  const hotGrid = document.getElementById('ztt_hotGrid');
  const newList = document.getElementById('ztt_newList');
  const res = await ztt_request('/works?page=1&size=8');
  if (res.code !== 0) {
    hotGrid.innerHTML = '<div class="ztt_empty">数据加载失败，请确认后端已启动</div>';
    newList.innerHTML = '';
    ztt_toast(res.msg || '加载失败', 'error');
    return;
  }
  const list = res.data.list || [];
  hotGrid.innerHTML = list.slice(0, 4).map(ztt_homeCard).join('') ||
    '<div class="ztt_empty">暂无作品</div>';
  newList.innerHTML = list.slice(4, 8).map(ztt_homeRow).join('') ||
    '<div class="ztt_empty">暂无作品</div>';
  document.querySelectorAll('#ztt_hotGrid .ztt_card').forEach((el, i) => {
    el.style.animation = `ztt_fadeUp 0.5s ease ${i * 0.06}s both`;
  });
}

// 函数功能：初始化首页轮播图，自动播放并响应圆点点击
function ztt_initCarousel() {
  const track = document.getElementById('ztt_carouselTrack');
  const dotsBox = document.getElementById('ztt_carouselDots');
  const carousel = document.getElementById('ztt_carousel');
  if (!track || !dotsBox) return;
  const slides = track.children;
  let current = 0;
  let timer = null;

  // 函数功能：切换到指定索引的轮播图
  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsBox.querySelectorAll('.ztt_dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  // 函数功能：启动自动轮播计时器
  function start() {
    stop();
    timer = setInterval(() => goTo(current + 1), 4000);
  }

  // 函数功能：停止自动轮播计时器
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  for (let i = 0; i < slides.length; i += 1) {
    const dot = document.createElement('button');
    dot.className = 'ztt_dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
    dot.addEventListener('click', () => { goTo(i); start(); });
    dotsBox.appendChild(dot);
  }
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  start();
}

// 函数功能：初始化首屏 Canvas 粒子背景动画
function ztt_initHeroCanvas() {
  const canvas = document.getElementById('ztt_heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dots = [];
  let raf = 0;
  const dpr = window.devicePixelRatio || 1;

  // 函数功能：按容器尺寸重置画布与粒子
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = Array.from({ length: 26 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.8,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.5 + 0.2
    }));
  }

  // 函数功能：绘制一帧粒子并连接近距离粒子
  function draw() {
    ctx.clearRect(0, 0, width, height);
    dots.forEach((dot, i) => {
      dot.x += dot.vx;
      dot.y += dot.vy;
      if (dot.x < 0 || dot.x > width) dot.vx *= -1;
      if (dot.y < 0 || dot.y > height) dot.vy *= -1;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${dot.a})`;
      ctx.fill();
      for (let j = i + 1; j < dots.length; j += 1) {
        const dx = dot.x - dots[j].x;
        const dy = dot.y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(dot.x, dot.y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = `rgba(255,255,255,${0.14 * (1 - dist / 80)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    });
    raf = requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(draw);
    }
  });
}

// 函数功能：首页初始化入口
function ztt_homeInit() {
  ztt_initCarousel();
  ztt_initHeroCanvas();
  ztt_homeLoad();
}

document.addEventListener('DOMContentLoaded', ztt_homeInit);
