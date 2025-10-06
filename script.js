const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const PARTICLES = [];
const SHOOTING_INTERVAL_MS = 2800;
const PETAL_INTERVAL_MS = 600;
function hsvToRgb(h, s, v) {
  let f = (n, k = (n + h / 60) % 6) => v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  return [f(5), f(3), f(1)];
}

function spawnFirework() {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height * 0.6 + canvas.height * 0.1;
  const hue = Math.floor(Math.random() * 360);
  const count = 60 + Math.random() * 40;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = 1.5 + Math.random() * 2.2;
    const life = 50 + Math.random() * 30;
    const [r, g, b] = hsvToRgb(hue, 0.9, 1);
    PARTICLES.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      color: `rgba(${(r*255)|0}, ${(g*255)|0}, ${(b*255)|0},`,
      life,
      age: 0
    });
  }
}

let spawnTimer = 0;
function tick() {
  requestAnimationFrame(tick);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  spawnTimer--;
  if (spawnTimer <= 0) {
    spawnFirework();
    spawnTimer = 40 + Math.random() * 50;
  }

  // draw particles
  for (let i = PARTICLES.length - 1; i >= 0; i--) {
    const p = PARTICLES[i];
    p.age++;
    const progress = p.age / p.life;
    p.x += p.vx;
    p.y += p.vy + progress * 0.2; // slight gravity
    p.alpha = Math.max(0, 1 - progress);
    if (progress >= 1) {
      PARTICLES.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.fillStyle = `${p.color} ${p.alpha})`;
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
tick();

// Preset card content (no input form)
const recipientEl = document.getElementById('recipient');
const wishEl = document.getElementById('wish');
const signedEl = document.getElementById('signed');
setTimeout(spawnFirework, 600);

// Shooting stars
setInterval(() => {
  const el = document.createElement('div');
  el.className = 'shooting-star';
  el.style.left = `${Math.random() * -20}vw`;
  el.style.top = `${Math.random() * 20}vh`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}, SHOOTING_INTERVAL_MS);

// Falling petals
setInterval(() => {
  const el = document.createElement('div');
  el.className = 'petal';
  el.style.left = `${Math.random() * 100}vw`;
  el.style.top = `-5vh`;
  el.style.animationDuration = `${6 + Math.random() * 5}s`;
  el.style.opacity = `${0.7 + Math.random() * 0.3}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 12000);
}, PETAL_INTERVAL_MS);

// Parallax tilt on card
const card = document.querySelector('.card');
card.classList.add('tilt');
card.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width; // 0..1
  const y = (e.clientY - rect.top) / rect.height; // 0..1
  const ry = (x - 0.5) * 10; // deg
  const rx = -(y - 0.5) * 8; // deg
  card.style.setProperty('--rx', `${rx}deg`);
  card.style.setProperty('--ry', `${ry}deg`);
});
card.addEventListener('mouseleave', () => {
  card.style.setProperty('--rx', `0deg`);
  card.style.setProperty('--ry', `0deg`);
});

// Click confetti on card
card.addEventListener('click', (e) => {
  for (let i = 0; i < 4; i++) spawnFirework();
});

document.getElementById('download').addEventListener('click', async () => {
  try {
    if (typeof html2canvas !== 'function') {
      alert('Không tải được thư viện chụp ảnh. Hãy thử tải lại trang.');
      return;
    }
    const card = document.querySelector('.card');
    if (!card) {
      alert('Không tìm thấy khu vực thiệp để chụp.');
      return;
    }
    const scale = 2;
    const canvasShot = await html2canvas(card, { backgroundColor: null, scale });
    const dataUrl = canvasShot.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'thiep-trung-thu.png';
    link.href = dataUrl;
    // Fallback for some browsers that block programmatic click
    if (typeof link.click === 'function') {
      link.click();
    } else {
      const evt = new MouseEvent('click');
      link.dispatchEvent(evt);
    }
  } catch (err) {
    console.error(err);
    alert('Có lỗi khi tạo ảnh. Bạn có thể thử nút Chia sẻ.');
  }
});

document.getElementById('share').addEventListener('click', async () => {
  try {
    const card = document.querySelector('.card');
    const canvasShot = await html2canvas(card, { backgroundColor: null, scale: 2 });
    const blob = await new Promise((res) => canvasShot.toBlob(res, 'image/png'));
    const file = new File([blob], 'thiep-trung-thu.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Thiệp Trung Thu', text: 'Tặng bạn chiếc thiệp Trung Thu ✨' });
    } else {
      const url = canvasShot.toDataURL('image/png');
      const w = window.open();
      if (w) { w.document.write(`<img src="${url}" alt="Thiệp Trung Thu" />`); }
    }
  } catch (e) {
    alert('Thiết bị không hỗ trợ chia sẻ trực tiếp. Hãy dùng nút Tải ảnh.');
  }
});


