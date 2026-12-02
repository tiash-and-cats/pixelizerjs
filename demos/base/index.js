import makePixelizer from "./pixelizer.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const pixelizer = makePixelizer();

let t = 0;

async function render() {
  requestAnimationFrame(render);

  t += 0.01;

  ctx.fillStyle = "#000";
  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  const x =
    canvas.width / 2 +
    Math.cos(t) * 100;

  const y =
    canvas.height / 2 +
    Math.sin(t * 2) * 100;

  ctx.fillStyle =
    `hsl(${t * 100}, 100%, 50%)`;

  ctx.beginPath();
  ctx.arc(x, y, 80, 0, Math.PI * 2);
  ctx.fill();

  const bitmap =
    await createImageBitmap(canvas);

  const pixelized =
    pixelizer.pixelize(bitmap);

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.drawImage(
    pixelized,
    0,
    0
  );
}

render();