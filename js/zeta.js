// Riemann zeta on the critical line via Borwein's accelerated alternating (eta) series.
// zeta(s) = eta(s) / (1 - 2^(1-s)), accurate to ~1e-10 for |t| <= 40 with n = 70.
export function zetaCritical(t, n = 70) {
  // Borwein d_k coefficients (computed in log-safe doubles; d_n ~ 5.8^n fits easily)
  if (!zetaCritical._d || zetaCritical._n !== n) {
    const d = new Float64Array(n + 1);
    let sum = 0;
    let term = 1 / n; // i = 0 term: (n-1)! * 4^0 / (n! * 0!) = 1/n
    for (let i = 0; i <= n; i++) {
      if (i > 0) {
        // ratio term_i / term_{i-1} = 4 (n+i-1)(n-i+1) / ((2i)(2i-1))
        term *= ((n + i - 1) * 4 * (n - i + 1)) / ((2 * i) * (2 * i - 1));
      }
      sum += term;
      d[i] = n * sum;
    }
    zetaCritical._d = d;
    zetaCritical._n = n;
  }
  const d = zetaCritical._d;
  const sigma = 0.5;
  let re = 0, im = 0;
  for (let k = 0; k < n; k++) {
    // (k+1)^(-s) = (k+1)^(-sigma) * e^(-i t ln(k+1))
    const lnk = Math.log(k + 1);
    const mag = Math.exp(-sigma * lnk);
    const w = ((k % 2 === 0 ? 1 : -1) * (d[k] - d[n])) * mag;
    re += w * Math.cos(t * lnk);
    im -= w * Math.sin(t * lnk);
  }
  re /= -d[n];
  im /= -d[n];
  // divide by (1 - 2^(1-s)) = 1 - sqrt(2) * e^(-i t ln2)
  const a = 1 - Math.SQRT2 * Math.cos(t * Math.LN2);
  const b = Math.SQRT2 * Math.sin(t * Math.LN2);
  const den = a * a + b * b;
  return [(re * a + im * b) / den, (im * a - re * b) / den];
}
