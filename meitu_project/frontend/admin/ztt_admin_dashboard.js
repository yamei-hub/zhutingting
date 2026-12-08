/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台仪表盘脚本（统计接口 + ECharts）
 */

// 函数功能：渲染柱状图，展示各分类作品浏览量
function ztt_renderBar(categoryStat) {
  const chart = echarts.init(document.getElementById('ztt_barChart'));
  chart.setOption({
    color: ['#ff7ba4'],
    tooltip: { trigger: 'axis' },
    grid: { left: 42, right: 18, top: 24, bottom: 34 },
    xAxis: {
      type: 'category',
      data: categoryStat.map(item => item.name),
      axisLabel: { fontSize: 10, color: '#8d849c', interval: 0, rotate: 16 },
      axisLine: { lineStyle: { color: '#efeaf4' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { fontSize: 10, color: '#8d849c' },
      splitLine: { lineStyle: { color: '#f4f0f9' } }
    },
    series: [{
      type: 'bar',
      barWidth: 18,
      data: categoryStat.map(item => Number(item.views)),
      itemStyle: {
        borderRadius: [8, 8, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ff8fb3' },
          { offset: 1, color: '#a06bff' }
        ])
      }
    }]
  });
  window.addEventListener('resize', () => chart.resize());
}

// 函数功能：渲染饼图，展示各分类作品数量占比
function ztt_renderPie(categoryStat) {
  const chart = echarts.init(document.getElementById('ztt_pieChart'));
  chart.setOption({
    color: ['#ff5c8a', '#a06bff', '#ffb35c', '#5cc9d6', '#7dd39a', '#c78bff'],
    tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
    legend: {
      bottom: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { fontSize: 10, color: '#8d849c' }
    },
    series: [{
      type: 'pie',
      radius: ['42%', '66%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 6 },
      label: { show: false },
      data: categoryStat.map(item => ({ name: item.name, value: Number(item.works) }))
    }]
  });
  window.addEventListener('resize', () => chart.resize());
}

// 函数功能：加载仪表盘统计并渲染图表与卡片
async function ztt_loadDashboard() {
  const res = await ztt_request('/admin/stat/overview');
  if (res.code !== 0) {
    ztt_toast(res.msg || '统计数据加载失败', 'error');
    if (res.code === 401 || res.code === 403) {
      setTimeout(() => { location.href = '../login.html?redirect=' + encodeURIComponent('admin/index.html'); }, 800);
    }
    return;
  }
  const { overview, categoryStat } = res.data;
  document.getElementById('ztt_statWorks').textContent = overview.works;
  document.getElementById('ztt_statViews').textContent = ztt_fmtNum(overview.views);
  document.getElementById('ztt_statLikes').textContent = ztt_fmtNum(overview.likes);
  document.getElementById('ztt_statUsers').textContent = overview.users;
  document.getElementById('ztt_statCategories').textContent = overview.categories + ' 个分类';
  ztt_renderBar(categoryStat);
  ztt_renderPie(categoryStat);
  console.log('[仪表盘] 统计加载成功', overview);
}

// 函数功能：仪表盘初始化入口
function ztt_dashboardInit() {
  if (!ztt_adminInit()) return;
  ztt_loadDashboard();
}

document.addEventListener('DOMContentLoaded', ztt_dashboardInit);
