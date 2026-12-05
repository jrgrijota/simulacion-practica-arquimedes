# Principio de Arquímedes — Práctica de laboratorio

Práctica de laboratorio simulada para **Física y Química de ESO y 1.º de Bachillerato**: se cuelga
un cilindro de un dinamómetro de tubo, se sumerge en un **vaso de rebose** lleno hasta el pico y se
compara el **empuje** E = P − P′ con el **peso del líquido desalojado** m · g, recogido en un vasito
sobre una balanza. Forma parte de la gama **Prácticas de laboratorio** de
[simulaciencia.es](https://simulaciencia.es).

## Niveles y curso

- **Guiada:** ocho pasos con su porqué y un cuaderno que revisa cada lectura y cada cálculo (valor,
  cifras y unidad). Usa los cilindros de práctica **A** (aluminio), **B** (PVC, mismo volumen),
  **C** (aluminio, mitad de volumen) y **D** (haya, flota).
- **Libre:** solo los instrumentos, sin cuaderno ni corrección, para trabajar con el guion en papel.
  Usa los **30 cilindros numerados** (uno por alumno) y añade el **líquido problema** (una densidad
  distinta para cada número) y una **probeta de 50 mL** opcional. La clave va en la guía docente
  (`js/cilindros.js`).
- **ESO:** P, P′ y m, con E = P − P′ y m · g; predicción previa y «¿cambia el empuje si lo hundo más?».
- **Bachillerato:** tabla por tramos de 10 mm (rayas grabadas en el cilindro), gráfica E–h con barras
  de incertidumbre frente a m · g, «¿cuánto te fías?» y densidad del cilindro ρ = ρ(líquido) · P / (m · g).

Enlace directo: `?nivel=guiada|libre&curso=eso|bach&cilindro=A|B|C|D|1…30&liquido=agua|alcohol|aceite|salada|glicerina|problema`.

## Cómo se maneja

Todo con gestos, sin botones (salvo las teclas ON y TARA de la balanza):

- El **vaso de precipitados** se arrastra sobre el de rebose y se inclina solo para verter.
- El **cilindro** se lleva al gancho; colgado, se descuelga arrastrándolo a un lado (fuera del vaso).
- El **dinamómetro** (o el cilindro) se arrastra hacia abajo para sumergirlo. Si se baja de golpe,
  el líquido se sale por el borde y la balanza no lo recoge.
- El **ojo** se arrastra por su carril: la vista ampliada ×5 enseña lo que se ve desde esa altura
  (el índice está 3 mm por dentro de la banda impresa: fuera de su altura hay paralaje).
- El **vasito** se arrastra a la probeta (Libre) para medir el volumen, al vaso de rebose para
  devolver el líquido o fuera para vaciarlo. Tocar la probeta la muestra en la lupa.
- Teclado: el dinamómetro y el ojo son deslizadores (flechas; Mayús para pasos largos); los botones
  del banco aparecen al recibir el foco.

## Modelo físico

- Escala única de 2 px/mm, vista frontal. Muelle de k = 25,0 N/m (1 N = 40 mm), división 0,05 N.
  Cilindros de Ø 36 mm; vaso de rebose de Ø 60 mm; g = 9,80 m/s².
- El cilindro es un oscilador amortiguado (más en el líquido, y más cuanto más viscoso). Si flota,
  la armella se separa del gancho y el dinamómetro marca 0; empujado con el gancho, marca negativo.
- El nivel del vaso se calcula con el volumen sumergido; por el pico sale más cuanto más alto está
  el líquido y, por debajo de 0,05 mm, la tensión superficial lo retiene (deja de gotear). Las gotas
  se ven caer y la balanza sube de 0,05 g en 0,05 g.
- Sin ruido oculto: cada desviación tiene una causa visible (paralaje, leer mientras oscila o gotea,
  tocar el fondo, sumergir de golpe, tarar sin el vaso lleno o mientras gotea, subir el cilindro y
  dejar el vaso por debajo del pico).

## Licencia

Código: [MIT](LICENSE). Contenido: ver [LICENSE-CONTENT.md](LICENSE-CONTENT.md). Autor: Juan Ramón Grijota.
