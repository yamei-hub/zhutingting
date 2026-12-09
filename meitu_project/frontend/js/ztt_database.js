/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 文件：数据库连接测试页脚本（database.html）
 */

// 函数功能：页面初始化，预填默认数据库配置并绑定测试按钮
document.addEventListener('DOMContentLoaded', function () {
  const ztt_form = document.getElementById('ztt_dbForm');
  const ztt_btn = document.getElementById('ztt_dbTestBtn');
  const ztt_result = document.getElementById('ztt_dbResult');

  // 预填默认配置（与 backend/.env 保持一致，密码需手动输入）
  document.getElementById('ztt_dbHost').value = 'localhost';
  document.getElementById('ztt_dbPort').value = '3306';
  document.getElementById('ztt_dbName').value = 'ztt_meitu';
  document.getElementById('ztt_dbUser').value = 'root';

  // 函数功能：渲染连接测试结果（成功显示版本，失败显示错误），并打印到控制台
  function ztt_renderResult(ztt_ok, ztt_msg, ztt_data) {
    ztt_result.className = 'ztt_db-result show ' + (ztt_ok ? 'ztt_db-result--ok' : 'ztt_db-result--fail');
    if (ztt_ok) {
      ztt_result.innerHTML =
        '<strong>✅ 连接成功</strong><br>' +
        'MySQL 版本：' + ztt_escapeHtml((ztt_data && ztt_data.version) ? ztt_data.version : '-') + '<br>' +
        '提示：' + ztt_escapeHtml(ztt_msg);
    } else {
      ztt_result.innerHTML =
        '<strong>❌ 连接失败</strong><br>' +
        '提示：' + ztt_escapeHtml(ztt_msg) + '<br>' +
        '请检查 host / 端口 / 用户名 / 密码是否正确，以及 MySQL 服务是否已启动。';
    }
    console.log('[数据库测试]', { ok: ztt_ok, msg: ztt_msg, data: ztt_data });
  }

  // 函数功能：收集表单数据并请求后端测试连接
  async function ztt_handleTest(e) {
    e.preventDefault();
    const ztt_payload = {
      host: document.getElementById('ztt_dbHost').value.trim(),
      port: document.getElementById('ztt_dbPort').value.trim(),
      database: document.getElementById('ztt_dbName').value.trim(),
      user: document.getElementById('ztt_dbUser').value.trim(),
      password: document.getElementById('ztt_dbPwd').value
    };
    ztt_btn.disabled = true;
    ztt_btn.innerHTML = '<span class="ztt_db-loading"></span>正在测试连接...';
    try {
      const ztt_res = await ztt_request('/db/test-connection', {
        method: 'POST',
        body: JSON.stringify(ztt_payload)
      });
      ztt_renderResult(ztt_res.code === 0, ztt_res.msg, ztt_res.data);
    } catch (err) {
      ztt_renderResult(false, '请求异常：' + (err && err.message ? err.message : err), null);
    } finally {
      ztt_btn.disabled = false;
      ztt_btn.innerHTML = '<i class="fa-solid fa-plug-circle-check"></i> 测试连接';
    }
  }

  ztt_form.addEventListener('submit', ztt_handleTest);
});
