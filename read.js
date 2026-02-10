document.getElementById('unlockBtn').addEventListener('click', async () => {
  const password = document.getElementById('inputPassword').value;
  const resultDiv = document.getElementById('result');

  if (!password || password.length !== 4 || !/^\d+$/.test(password)) {
    resultDiv.innerHTML = '<p style="color:red">请输入4位数字密码</p>';
    return;
  }

  const hashedPassword = await hashPassword(password);
  
  // 查询信件
  const { data, error } = await client
    .from('letters')
    .select('*')
    .eq('password_hash', hashedPassword)
    .single();

  if (error || !data) {
    resultDiv.innerHTML = '<p style="color:red">密码错误或信件不存在</p>';
    return;
  }

  const today = new Date();
  const unlockDate = new Date(data.unlock_date);
  
  if (today >= unlockDate) {
    // 已到解封日
    resultDiv.innerHTML = `<pre>${data.content}</pre><p class="unlock-date">✉️ ${data.created_at.split('T')[0]} 封存</p>`;
  } else {
    // 显示倒计时
    const diff = unlockDate - today;
    startCountdown(diff, resultDiv, data.content);
  }
});

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function startCountdown(diffMs, element, content) {
  function update() {
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    element.innerHTML = `
      <div class="countdown">
        <h3>⏳ 信件尚未解封</h3>
        <p>还需等待：${days}天${hours}小时</p>
        <p>解封日期：${new Date(Date.now() + diffMs).toLocaleDateString()}</p>
      </div>
    `;
    
    diffMs -= 1000;
    if (diffMs > 0) {
      setTimeout(update, 1000);
    } else {
      element.innerHTML = `<pre>pre>`;
    }
  }
  update();
}