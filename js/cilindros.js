// Cilindros y líquidos de la práctica «Principio de Arquímedes».
// Todos los cilindros tienen Ø 36 mm (área de la base 10,18 cm²) y rayas grabadas cada 10 mm.
// Guiada: cilindros de práctica con letra (A, B, C, D). Libre: los 30 numerados, uno por alumno.
// Campos: mat (material), h (altura en mm) y, en Libre, rp (densidad del líquido problema que
// recibe ese alumno, en g/cm³). La clave de los numerados va en la guía docente.
window.MATERIALES = {
  al:    { nombre: 'aluminio', rho: 2.70 },
  pvc:   { nombre: 'PVC', rho: 1.39 },
  pom:   { nombre: 'poliacetal (POM)', rho: 1.41 },
  ptfe:  { nombre: 'teflón (PTFE)', rho: 2.20 },
  laton: { nombre: 'latón', rho: 8.50 },
  acero: { nombre: 'acero', rho: 7.85 },
  haya:  { nombre: 'madera de haya', rho: 0.72 }
};
window.LIQUIDOS = {
  agua:      { nombre: 'Agua destilada', corto: 'agua', rho: 1.00, visc: 1 },
  alcohol:   { nombre: 'Alcohol de 96°', corto: 'alcohol', rho: 0.81, visc: 1.3 },
  aceite:    { nombre: 'Aceite de girasol', corto: 'aceite', rho: 0.92, visc: 3.5 },
  salada:    { nombre: 'Agua salada saturada', sel: 'Agua salada sat.', corto: 'agua salada', rho: 1.20, visc: 1.4 },
  glicerina: { nombre: 'Glicerina', corto: 'glicerina', rho: 1.26, visc: 6 },
  problema:  { nombre: 'Líquido problema', corto: 'líquido problema', rho: null, visc: 1.2, libre: true }
};
window.CILINDROS = {
  guiada: {
    A: { mat: 'al', h: 40 },
    B: { mat: 'pvc', h: 40 },
    C: { mat: 'al', h: 20 },
    D: { mat: 'haya', h: 40 }
  },
  libre: [
    ['al', 30, 1.10], ['pvc', 40, 1.06], ['ptfe', 35, 1.14], ['al', 25, 1.08], ['pom', 45, 1.16],
    ['laton', 14, 1.12], ['al', 40, 1.05], ['pvc', 35, 1.18], ['ptfe', 25, 1.09], ['al', 35, 1.13],
    ['pom', 40, 1.07], ['acero', 15, 1.15], ['pvc', 45, 1.11], ['al', 20, 1.17], ['ptfe', 45, 1.04],
    ['pom', 30, 1.12], ['al', 44, 1.06], ['pvc', 25, 1.14], ['ptfe', 40, 1.08], ['al', 32, 1.16],
    ['pom', 35, 1.10], ['laton', 12, 1.05], ['pvc', 30, 1.13], ['al', 38, 1.09], ['ptfe', 30, 1.18],
    ['pom', 25, 1.07], ['al', 28, 1.15], ['pvc', 42, 1.04], ['acero', 14, 1.11], ['ptfe', 42, 1.12]
  ].reduce(function (o, c, i) { o[i + 1] = { mat: c[0], h: c[1], rp: c[2] }; return o; }, {})
};
