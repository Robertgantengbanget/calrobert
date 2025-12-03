let n = 3;

// ===========================================
// 1. BUAT MATRIKS INPUT (tetap sama)
// ===========================================
function buatMatriks() {
  n = parseInt(document.getElementById("ukuran").value);
  const container = document.getElementById("input-container");
  let html = `<table class="input-matrix"><tbody>`;

  for (let i = 0; i < n; i++) {
    html += `<tr>`;
    for (let j = 0; j < n; j++) {
      const val = (i === j) ? 1 : 0;
      html += `<td><input type="number" value="${val}" id="a${i}${j}"></td>`;
    }
    html += `<td class="b"><input type="number" value="1" id="b${i}"></td></tr>`;
  }
  html += `</tbody></table>`;
  container.innerHTML = html;

  const metode = document.getElementById("metode");
  if (n !== 3) {
    metode.innerHTML = `<option value="gaussjordan">Metode Gauss-Jordan</option>`;
  } else {
    metode.innerHTML = `
      <option value="schur">Metode Schur Complement</option>
      <option value="gaussjordan">Metode Gauss-Jordan</option>`;
  }
}

// ===========================================
// 2. BACA MATRIKS
// ===========================================
function bacaMatriks() {
  const A = [], b = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      row.push(parseFloat(document.getElementById(`a${i}${j}`).value) || 0);
    }
    A.push(row);
    b.push(parseFloat(document.getElementById(`b${i}`).value) || 0);
  }
  return { A, b };
}

// ===========================================
// 3. HELPER: FORMAT ANGKA & CLEAN ZERO (DUPLIKAT DARI KODE ANDA)
// ===========================================
function f(x) { return parseFloat(x) || 0; }

function cleanZero(x) {
  return Math.abs(x) < 1e-12 ? 0 : x;
}

function formatNumber(x) {
  x = cleanZero(x);
  if (Math.abs(x - Math.round(x)) < 1e-10) return Math.round(x).toString();
  if (Math.abs(x) < 1e-12) return "0";
  let str = x.toFixed(8).replace(/\.?0+$/, "");
  return str;
}

// ===========================================
// 4. TAMPILKAN MATRIKS (tetap pakai yang lama untuk Gauss-Jordan)
// ===========================================
function matriksToHTML(M, isAugmented = false) {
  let h = `<table class="matrix"><tbody>`;
  for (let row of M) {
    h += `<tr>`;
    for (let j = 0; j < row.length; j++) {
      const val = row[j];
      if (isAugmented && j === n) {
        h += `<td style="border-left:3px solid #000;padding-left:15px;font-weight:bold;">${formatNumber(val)}</td>`;
      } else {
        h += `<td>${formatNumber(val)}</td>`;
      }
    }
    h += `</tr>`;
  }
  h += `</tbody></table>`;
  return h;
}

// ===========================================
// 5. GAUSS-JORDAN (tetap pakai versi bagus sebelumnya)
// ===========================================
function gaussJordan() {
  const { A, b } = bacaMatriks();
  let mat = A.map((row, i) => [...row, b[i]]);
  let html = `<div class="step"><b>Matriks Awal [A|b]</b><br>${matriksToHTML(mat, true)}</div>`;

  for (let p = 0; p < n; p++) {
    let maxRow = p;
    for (let i = p + 1; i < n; i++) {
      if (Math.abs(mat[i][p]) > Math.abs(mat[maxRow][p])) maxRow = i;
    }
    if (Math.abs(mat[maxRow][p]) < 1e-12) {
      html += `<div class="step" style="color:red"><b>Sistem singular!</b></div>`;
      document.getElementById("hasil").innerHTML = html;
      MathJax.typesetPromise();
      return;
    }
    if (maxRow !== p) {
      [mat[p], mat[maxRow]] = [mat[maxRow], mat[p]];
      html += `<div class="step"><b>Tukar baris ${p + 1} ↔ ${maxRow + 1}</b><br>${matriksToHTML(mat, true)}</div>`;
    }

    const pivot = mat[p][p];
    for (let j = 0; j <= n; j++) mat[p][j] /= pivot;
    html += `<div class="step"><b>Baris ${p + 1} ÷ ${formatNumber(pivot)}</b><br>${matriksToHTML(mat, true)}</div>`;

    for (let i = 0; i < n; i++) {
      if (i === p) continue;
      const factor = mat[i][p];
      for (let j = 0; j <= n; j++) mat[i][j] -= factor * mat[p][j];
      html += `<div class="step"><b>Baris ${i + 1} − ${formatNumber(factor)} × Baris ${p + 1}</b><br>${matriksToHTML(mat, true)}</div>`;
    }
  }

  let solusi = "";
  for (let i = 0; i < n; i++) {
    solusi += `<div class="box big">x<sub>${i + 1}</sub> = ${formatNumber(mat[i][n])}</div> `;
  }
  html += `<div class="final"><h2 style="color:#27ae60">HASIL GAUSS-JORDAN</h2><div style="text-align:center;margin:20px 0;">${solusi}</div></div>`;
  document.getElementById("hasil").innerHTML = html;
  MathJax.typesetPromise();
}

// ===========================================
// 6. METODE SCHUR COMPLEMENT — 100% DUPLIKAT DARI KODE ANDA!
// ===========================================
function schurComplement() {
  if (n !== 3) {
    alert("Schur Complement hanya untuk 3×3!");
    return;
  }

  const a11 = f(document.getElementById('a00')?.value || 0);
  const a12 = f(document.getElementById('a01')?.value || 0);
  const a13 = f(document.getElementById('a02')?.value || 0);
  const b1  = f(document.getElementById('b0')?.value || 0);
  const a21 = f(document.getElementById('a10')?.value || 0);
  const a22 = f(document.getElementById('a11')?.value || 0);
  const a23 = f(document.getElementById('a12')?.value || 0);
  const b2  = f(document.getElementById('b1')?.value || 0);
  const a31 = f(document.getElementById('a20')?.value || 0);
  const a32 = f(document.getElementById('a21')?.value || 0);
  const a33 = f(document.getElementById('a22')?.value || 0);
  const b3  = f(document.getElementById('b2')?.value || 0);

  const steps = [];
  steps.push(`<div class="step"><b>Metode Schur Complement (Eliminasi Bertahap)</b><br><br>Persamaan awal:<br><br>(1) ${formatNumber(a11)}x + ${formatNumber(a12)}y + ${formatNumber(a13)}z = ${formatNumber(b1)}<br>(2) ${formatNumber(a21)}x + ${formatNumber(a22)}y + ${formatNumber(a23)}z = ${formatNumber(b2)}<br>(3) ${formatNumber(a31)}x + ${formatNumber(a32)}y + ${formatNumber(a33)}z = ${formatNumber(b3)}</div>`);

  if (Math.abs(a11) < 1e-12) {
    steps.push(`<div class="step" style="color:red"><b>Pivot awal a11 mendekati nol</b><br>Tidak dapat mengeliminasi x. Ubah matriks atau tukar baris sehingga a11 ≠ 0.</div>`);
    renderSchurSteps(steps);
    return;
  }

  const f2 = a21 / a11;
  const np22 = a22 - f2 * a12;
  const np23 = a23 - f2 * a13;
  const npb2 = b2 - f2 * b1;

  const f3 = a31 / a11;
  const np32 = a32 - f3 * a12;
  const np33 = a33 - f3 * a13;
  const npb3 = b3 - f3 * b1;

  steps.push(`<div class="step"><b>Langkah 1 & 2: Eliminasi variabel x dari persamaan (2) dan (3)</b><br><br>Faktor untuk baris 2: ${formatNumber(a21)}/${formatNumber(a11)} = ${formatNumber(f2)}<br>Baris 2 baru: ${formatNumber(np22)}y + ${formatNumber(np23)}z = ${formatNumber(npb2)}<br><br>Faktor untuk baris 3: ${formatNumber(a31)}/${formatNumber(a11)} = ${formatNumber(f3)}<br>Baris 3 baru: ${formatNumber(np32)}y + ${formatNumber(np33)}z = ${formatNumber(npb3)}</div>`);

  if (Math.abs(np22) < 1e-12) {
    steps.push(`<div class="step" style="color:red"><b>Pivot y pada baris 2 mendekati nol</b><br>Tidak dapat mengeliminasi y secara stabil. Ubah matriks atau lakukan pertukaran baris.</div>`);
    renderSchurSteps(steps);
    return;
  }

  const fy = np32 / np22;
  const final_z_coef = np33 - fy * np23;
  const final_const = npb3 - fy * npb2;

  steps.push(`<div class="step"><b>Langkah 3: Eliminasi y dari baris 3 baru</b><br><br>Faktor: ${formatNumber(np32)}/${formatNumber(np22)} = ${formatNumber(fy)}<br>Koefisien z: ${formatNumber(np33)} − ${formatNumber(fy)} × ${formatNumber(np23)} = ${formatNumber(final_z_coef)}<br>Konstanta: ${formatNumber(npb3)} − ${formatNumber(fy)} × ${formatNumber(npb2)} = ${formatNumber(final_const)}<br>Persamaan akhir: ${formatNumber(final_z_coef)}z = ${formatNumber(final_const)}</div>`);

  if (Math.abs(final_z_coef) < 1e-12) {
    steps.push(`<div class="step" style="color:red"><b>Pivot z mendekati nol</b><br>Sistem tidak memiliki solusi unik.</div>`);
    renderSchurSteps(steps);
    return;
  }

  const z = final_const / final_z_coef;
  steps.push(`<div class="step"><b>Langkah 4: Cari nilai z</b><br>${formatNumber(final_z_coef)}z = ${formatNumber(final_const)}<br>z = ${formatNumber(final_const)} / ${formatNumber(final_z_coef)} = <div class="box">z = ${formatNumber(z)}</div></div>`);

  const y = (npb2 - np23 * z) / np22;
  steps.push(`<div class="step"><b>Langkah 5: Substitusi z ke baris 2 untuk cari y</b><br>${formatNumber(np22)}y = ${formatNumber(npb2)} − ${formatNumber(np23)} × ${formatNumber(z)}<br>y = (${formatNumber(npb2)} − ${formatNumber(np23 * z)}) / ${formatNumber(np22)} = <div class="box">y = ${formatNumber(y)}</div></div>`);

  const x = (b1 - a12 * y - a13 * z) / a11;
  steps.push(`<div class="step"><b>Langkah 6: Substitusi y dan z ke persamaan pertama untuk cari x</b><br>${formatNumber(a11)}x = ${formatNumber(b1)} − ${formatNumber(a12)}×${formatNumber(y)} − ${formatNumber(a13)}×${formatNumber(z)}<br>x = (${formatNumber(b1)} − ${formatNumber(a12*y)} − ${formatNumber(a13*z)}) / ${formatNumber(a11)} = <div class="box">x = ${formatNumber(x)}</div></div>`);

  steps.push(`<div class="final"><h2 style="text-align:center;color:#e74c3c;margin:40px 0;font-size:28px;">SOLUSI AKHIR SCHUR COMPLEMENT</h2><div style="text-align:center;margin:10px 0;"> <div class="box big">x = ${formatNumber(x)}</div> <div class="box big">y = ${formatNumber(y)}</div> <div class="box big">z = ${formatNumber(z)}</div></div></div>`);

  renderSchurSteps(steps);
}

// ===========================================
// 7. JALANKAN
// ===========================================
function jalankan() {
  const hasilDiv = document.getElementById("hasil");
  hasilDiv.innerHTML = "<div class='step'>Menghitung...</div>";
  hasilDiv.classList.remove("fade-in");
  void hasilDiv.offsetWidth;

  const metode = document.getElementById("metode").value;
  if (metode === "schur") {
    schurComplement();
  } else {
    gaussJordan();
  }
  hasilDiv.classList.add("fade-in");
}

// ===========================================
// 8. INIT
// ===========================================
document.addEventListener("DOMContentLoaded", () => {
  buatMatriks();
});

function renderSchurSteps(steps) {
  const hasilDiv = document.getElementById("hasil");
  let controls = `<div class="controls" id="schur-controls"><button id="next-step">Langkah berikutnya</button> <button id="show-all">Tampilkan semua</button> <button id="reset-steps">Reset</button></div>`;
  hasilDiv.innerHTML = controls + `<div id="schur-steps"></div>`;
  let idx = 0;
  const stepsDiv = document.getElementById("schur-steps");
  const nextBtn = document.getElementById("next-step");
  const showAllBtn = document.getElementById("show-all");
  const resetBtn = document.getElementById("reset-steps");
  const showStep = i => { stepsDiv.innerHTML += steps[i]; if (window.MathJax) MathJax.typesetPromise(); };
  nextBtn.onclick = () => { if (idx < steps.length) { showStep(idx); idx++; } };
  showAllBtn.onclick = () => { for (; idx < steps.length; idx++) showStep(idx); };
  resetBtn.onclick = () => { idx = 0; stepsDiv.innerHTML = ""; };
  if (steps.length) { showStep(0); idx = 1; }
}
