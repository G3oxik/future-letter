document.getElementById('submitBtn').addEventListener('click', async () => {
  const content = document.getElementById('letterContent').value;
  const password = document.getElementById('password').value;

  if (!content || !password || password.length !== 4 || !/^\d+$/.test(password)) {
    alert('请填写信件内容并设置4位数字密码');
    return;
  }

  // 计算解锁日期（次日凌晨）
  const today = new Date();
  const unlockDate = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate() + 1);
  
  // 密码加密
  const hashedPassword = await hashPassword(password);

  // 存储到Supabase
  const { error } = await client
    .from('letters')
    .insert([{ 
      content, 
      password_hash: hashedPassword, 
      unlock_date: unlockDate.toISOString().split('T')[0] 
    }]);

  if (error) {
    alert('保存失败，请重试');
  } else {
    alert('信件已密封！一年后见~');
    document.getElementById('letterContent').value = '';
    document.getElementById('password').value = '';
  }
});

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}