document.addEventListener('DOMContentLoaded', function() {
function setupToggle(id) {
  const input = document.getElementById(id);
  const toggle = document.getElementById(`toggle${id.charAt(0).toUpperCase() + id.slice(1)}`);
  toggle.addEventListener('click', () => {
    if(input.type === 'password') {
      input.type = 'text';
      toggle.innerHTML = '&#128064;';
    } else {
      input.type = 'password';
      toggle.innerHTML = '&#128065;';
    }
  });
  toggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') toggle.click();
  });
}

setupToggle('password');
setupToggle('confirmPassword');
});
function showMessage(text, color) {
  const msg = document.getElementById('messageBox');
  msg.textContent = text;
  msg.style.color = color;
  msg.classList.add('visible');
  if (color === '#28cc6b') setTimeout(() => msg.classList.remove('visible'), 3000);
}

document.getElementById('registerForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  console.log(password);

  if (!username || !password || !confirmPassword) {
    showMessage('Please fill in all fields.', '#e02349');
    return;
  }

  if (password.length < 4) {
    showMessage('Password too short.', '#e94a23');
    return;
  }

  if (password !== confirmPassword) {
    showMessage('Passwords do not match.', '#e02349');
    return;
  }

  showMessage('Registering...', '#357d3c');

  try {
    const response = await fetch('http://localhost:3001/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const result = await response.json();

    if (response.ok) {
      showMessage(result.message, '#28cc6b');
      this.reset();
    } else {
      showMessage(result.error, '#e02349');
    }
  } catch (err) {
    showMessage('Could not connect to server.', '#e02349');
  }
});
