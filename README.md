# Liftlab · Clark

Simulador web de maniobras de autoelevador. Abrir con un servidor estático HTTP en un navegador con WebGL 2. Español por defecto, inglés con `?lang=en`. Sin backend ni telemetría externa.

```sh
python3 -m http.server 4762 --bind 127.0.0.1
node test.mjs
```

## Circuito

Introducir las horquillas a 8 cm en el pallet A. Detenerse, elevar a 20 cm y retroceder para hacer espacio. Girar y alinear la carga sobre B de frente al depósito. Bajar, retirar recto y detenerse. Estas alturas y tolerancias son parámetros del ejercicio virtual.

W/S o flechas para avanzar y retroceder, A/D para dirigir, espacio para frenar, E/Q para elevar y bajar. C alterna exterior, cabina, horquillas y aérea. Arrastrar para mirar alrededor, R para mirar hacia atrás, Shift para inclinarse en cabina. Esc abre la pausa.

## Informe

En capacitación hay guía y reloj ascendente. En evaluación se eligen de 1 a 60 minutos. El tiempo sigue corriendo en pausa. Un intento vencido vale cero. Al completar se parte de 100 y se descuentan 20 por choque, 15 por impacto al insertar, 10 por entrada incorrecta o circulación con horquillas altas, 5 por exceso de velocidad, giro brusco, maniobra hidráulica en movimiento o intento de descarga fuera de zona. Los eventos continuos cuentan una vez, con 1,5 s de tolerancia entre repeticiones. El JSON se descarga localmente y se puede modificar. No usar como registro verificado.

Prototipo con cinemática simplificada, límites de recorrido y colisiones aproximadas. Sin cálculo de estabilidad, inclinación de mástil, evaluación de peatones o inspección previa. Modelo visual genérico, sin afiliación al fabricante. No certifica idoneidad ni sustituye una evaluación práctica. Validar con un especialista antes de cualquier uso laboral. Referencias para revisión [SRT 960/2015](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-960-2015-246619/texto) y [OSHA Load Handling](https://www.osha.gov/etools/powered-industrial-trucks/operating-forklift/load-handling).

## Recursos

- Three.js r186 y complementos, MIT en vendor/LICENSE
- Barlow Condensed, OFL en font-license.txt
- [Factory Yard](https://polyhaven.com/a/factory_yard) y [Asphalt 02](https://polyhaven.com/a/asphalt_02) de Poly Haven, CC0

## Ejercicios

Cada modo permite elegir un ejercicio por intento. El selector incluye traslado básico, pasillo con parada, eslalon hacia adelante, reversa con pallet doble, rampa de ida y vuelta, muelle y estantería. Los controles se muestran antes del inicio. Los portales se validan en orden, según el sentido de marcha y el cruce del centro del vehículo. La entrega requiere pasar todos los controles. El informe identifica el ejercicio y cuántos controles se completaron.

La rampa aproxima el cabeceo mediante la altura de los ejes. No calcula tracción ni transferencia de masas. El muelle y el rack usan un nivel de descarga cada uno. El reloj y el registro pertenecen al navegador. Cada reinicio crea un intento independiente.

Las pruebas cubren el circuito básico completo con entradas de teclado simuladas, faltas, vencimiento y las fases de los demás módulos por separado, con reposicionamiento entre fases.

Los conos se desplazan y pueden volcar al recibir un impacto. Se descuentan 10 puntos por cono golpeado, una vez por intento. El balanceo y el cabeceo son respuestas amortiguadas de la carrocería. No simulan el vuelco del vehículo. Los valores son ilustrativos y no están calibrados para un equipo real.
