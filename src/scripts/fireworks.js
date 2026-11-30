// Click fireworks from the ParticleX theme (fireworks.min.js), de-minified.
// Change: the theme ran an endless redraw loop; this only animates while fireworks are on screen.
import anime from 'animejs';

const canvas = document.getElementById('fireworks');
const context = canvas.getContext('2d');
const colors = ['#FFC1CC', '#BFEFFF', '#D1FFBF', '#FFF9C1'];
const animations = [];
let running = false;

const getScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

function scaleCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * scale;
  canvas.height = window.innerHeight * scale;
  context.scale(scale, scale);
}

function removeAnimation(anim) {
  const i = animations.indexOf(anim);
  if (i > -1) animations.splice(i, 1);
}

function createParticles(x, y) {
  return Array.from({ length: 24 }, () => ({
    x,
    y,
    color: colors[anime.random(0, colors.length - 1)],
    radius: anime.random(getScale(), 2 * getScale()),
    draw() {
      context.beginPath();
      context.arc(this.x, this.y, this.radius, 0, 2 * Math.PI, true);
      context.fillStyle = this.color;
      context.fill();
    },
  }));
}

function createRing(x, y) {
  return {
    x,
    y,
    color: '#FFF',
    radius: 0,
    alpha: 1,
    lineWidth: 6,
    draw() {
      context.globalAlpha = this.alpha;
      context.beginPath();
      context.arc(this.x, this.y, this.radius, 0, 2 * Math.PI, true);
      context.lineWidth = this.lineWidth;
      context.strokeStyle = this.color;
      context.stroke();
      context.globalAlpha = 1;
    },
  };
}

function render() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  animations.forEach((a) => a.animatables.forEach((t) => t.target.draw()));
  if (animations.length) requestAnimationFrame(render);
  else running = false; // last frame drew nothing, so the canvas is clear
}

function createFirework(x, y) {
  scaleCanvas();
  const particles = createParticles(x, y);
  const ring = createRing(x, y);
  animations.push(
    anime({
      targets: particles,
      x: (p) => p.x + anime.random(-200, 200),
      y: (p) => p.y + anime.random(-200, 200),
      radius: 0,
      duration: () => anime.random(1200, 1800),
      easing: 'easeOutExpo',
      complete: removeAnimation,
    }),
    anime({
      targets: ring,
      radius: () => anime.random(8.75 * getScale(), 11.25 * getScale()),
      lineWidth: 0,
      alpha: { value: 0, easing: 'linear', duration: () => anime.random(400, 600) },
      duration: () => anime.random(1200, 1800),
      easing: 'easeOutExpo',
      complete: removeAnimation,
    }),
  );
  if (!running) {
    running = true;
    requestAnimationFrame(render);
  }
}

document.addEventListener('mousedown', (e) => createFirework(e.clientX, e.clientY));
window.addEventListener('resize', scaleCanvas);
