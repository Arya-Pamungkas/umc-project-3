// Kalkulator Visual Penjumlahan Berulang
const inputA = document.getElementById('num-a');
const inputB = document.getElementById('num-b');
const btnCalc = document.getElementById('btn-calc');
const resultBox = document.getElementById('sandbox-result');

function updateSandbox() {
  let a = Math.max(1, Math.min(20, parseInt(inputA.value, 10) || 1));
  let b = Math.max(1, Math.min(20, parseInt(inputB.value, 10) || 1));
  inputA.value = a;
  inputB.value = b;

  const product = a * b;
  const note = product > 100
    ? '<span style="color:#b91c1c;">(Catatan: Hasil melebihi 100 — di game Kelas 4 SD maksimal hasil adalah 100)</span>'
    : '<span style="color:#15803d;">(Sesuai materi Kelas 4 SD: Hasil ≤ 100)</span>';

  const additionChain = Array(a).fill(b).join(' + ');

  resultBox.innerHTML = `
    <div class="res-equation">${a} × ${b} = <strong>${product}</strong></div>
    <div class="res-breakdown">Penjumlahan berulang (${a} kelompok berisi ${b}):<br>${additionChain} = ${product}</div>
    <div style="margin-top:8px;font-size:14px;font-weight:600;">${note}</div>
  `;
}

btnCalc.addEventListener('click', updateSandbox);

// Fullscreen handler untuk iframe game
const btnFullscreen = document.getElementById('btn-fullscreen');
const gameIframe = document.getElementById('game-iframe');

btnFullscreen.addEventListener('click', () => {
  if (gameIframe.requestFullscreen) {
    gameIframe.requestFullscreen();
  } else if (gameIframe.webkitRequestFullscreen) {
    gameIframe.webkitRequestFullscreen();
  }
});
