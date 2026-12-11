// CHANGE THIS to your real email address
const YOUR_EMAIL = "yourname@example.com";

const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

// Dark / light switch
$("theme").addEventListener("click", () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").textContent = light ? "Dark mode" : "Light mode";
});

// Live preview
function preview() {
  const name = $("biz").value.trim();
  $("pvName").textContent = name || "Your Business";
  $("pvType").textContent = $("type").value || "Fill in the form and watch this change.";
  $("pvUrl").textContent = (name.toLowerCase().replace(/[^a-z0-9]/g, "") || "yourbusiness") + ".com";
  document.querySelector(".browser").style.setProperty("--brand", $("colour").value);
}
["biz", "type", "colour"].forEach((id) => $(id).addEventListener("input", preview));

// Send the request through the visitor's email app
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const lines = [...new Set(data.keys())].map((key) => `${key}: ${data.getAll(key).join(", ")}`);
  const subject = encodeURIComponent("Website request from " + data.get("Business"));
  const body = encodeURIComponent(lines.join("\n"));
  window.location.href = `mailto:${YOUR_EMAIL}?subject=${subject}&body=${body}`;
  $("status").textContent = "Your email app should open. Press send there to finish your request.";
});

// ===== Effects =====
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const add = (tag, id) => {
  const el = document.createElement(tag);
  el.id = id;
  document.body.appendChild(el);
  return el;
};

// Scroll progress bar
const bar = add("div", "progress");
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
});

if (!calm) {
  // Moving particle network
  const canvas = add("canvas", "fx");
  const ctx = canvas.getContext("2d");
  let dots = [];
  const mouse = { x: -999, y: -999 };

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, innerWidth / 12) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: Math.random() - 0.5, vy: Math.random() - 0.5
    }));
  }
  const link = (a, b, range) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > range) return;
    ctx.strokeStyle = `rgba(124,120,255,${1 - d / range})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.fillStyle = "#22e4ff";
      ctx.fillRect(p.x, p.y, 2, 2);
      dots.slice(i + 1).forEach((q) => link(p, q, 110));
      link(p, mouse, 180);
    });
    requestAnimationFrame(draw);
  }
  addEventListener("resize", resize);
  resize();
  draw();

  // Cursor glow and 3D tilt on the preview
  const glow = add("div", "glow");
  const card = document.querySelector(".browser");
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));

  // Cards flip in on scroll
  const watcher = new IntersectionObserver((items) => items.forEach((item) => {
    if (item.isIntersecting) item.target.classList.add("show");
  }));
  document.querySelectorAll(".grid > *").forEach((el) => {
    el.classList.add("reveal");
    watcher.observe(el);
  });
}
