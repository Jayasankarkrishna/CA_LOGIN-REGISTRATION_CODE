const pwdInput = document.getElementById('password');
const togglePwd = document.getElementById('togglePwd');

togglePwd.addEventListener('click', () => {
  if(pwdInput.type === 'password') {
    pwdInput.type = 'text';
    togglePwd.innerHTML = '&#128064;';
  } else {
    pwdInput.type = 'password';
    togglePwd.innerHTML = '&#128065;';
  }
});
togglePwd.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') togglePwd.click();
});

function showMessage(text, color) {
  const msg = document.getElementById('messageBox');
  msg.textContent = text;
  msg.style.color = color;
  msg.classList.add('visible');
  if (color === '#28cc6b') setTimeout(() => msg.classList.remove('visible'), 2500);
}

document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = pwdInput.value;

  if (!username || !password) {
    showMessage('Username & password required.', '#e02349');
    return;
  }
  if (password.length < 4) {
    showMessage('Password too short.', '#e94a23');
    return;
  }

  showMessage('Logging in...', '#357d3c');

  try {
    const response = await fetch('http://localhost:3001/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const result = await response.json();

    if (response.ok) {
      showMessage(result.message, '#28cc6b');
      // Redirect a logged-in user page or dashboard here
      // window.location.href = '/user-dashboard.html'; // example redirect
    } else {
      showMessage(result.error, '#e02349');
    }
  } catch (err) {
    showMessage('Could not connect to server.', '#e02349');
  }
});
