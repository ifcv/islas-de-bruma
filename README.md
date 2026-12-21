# Islas de Bruma · Las cinco mareas

Un RPG de exploración y combate por turnos que se juega en Google Sheets. Viaja con Tilo por cinco islas, desafía a los líderes de las cuevas y reúne las cinco notas que devuelven la voz al faro.

[**Descargar la versión 2.0**](https://github.com/ifcv/islas-de-bruma/releases/tag/v2.0.0) · [Instalación](#empieza-en-una-hoja-vacía) · [Licencia MIT](LICENSE)

![La primera isla con la villa, el cofre, la ruta y el santuario](docs/start.png)

## Empieza en una hoja vacía

Usa Google Sheets en un navegador de escritorio y una cuenta que permita ejecutar Apps Script.

1. Descarga [Islas-de-Bruma-2.0.0.zip](https://raw.githubusercontent.com/ifcv/islas-de-bruma/main/descargas/Islas-de-Bruma-2.0.0.zip) y descomprímelo. También puedes usar **Code → Download ZIP** para obtener la rama principal.
2. Crea [una hoja de cálculo nueva](https://sheets.new). Abre **Extensiones → Apps Script**.
3. Copia los tres archivos de [src](src) al editor. Puedes abrir `Instalar.html` del ZIP en tu navegador para copiar su contenido con botones.
4. Guarda el proyecto, vuelve a la hoja y recarga la página.
5. En el menú **Islas de Bruma**, elige **Preparar libro vacío** una sola vez. Revisa los permisos que solicite Google. El instalador comprueba que haya una única pestaña vacía antes de preparar el libro.
6. Selecciona **Comprobar el libro** y luego **Jugar**. El modo lateral permite ver cómo se actualizan las celdas mientras juegas.

| Archivo | En el editor de Apps Script |
| --- | --- |
| [Codigo.gs](src/Codigo.gs) | Sustituye la función vacía de ejemplo del archivo inicial. |
| [Plantilla.gs](src/Plantilla.gs) | Crea una secuencia de comandos llamada `Plantilla`. |
| [Juego.html](src/Juego.html) | Crea un archivo HTML llamado `Juego`. Reemplaza la plantilla completa. |

El juego funciona en el proyecto vinculado al libro. No requiere desplegar una aplicación web, configurar claves ni instalar bibliotecas. El HTML necesita el servicio de Apps Script para leer y guardar.

## Primeros pasos

Usa las flechas o WASD para caminar. Pulsa Espacio o el botón amarillo al lado de un destino. Sigue el camino hasta el banderín rojo, gana el duelo y ve a la cueva al este. El líder guarda la medalla que da acceso al santuario.

| Tecla | Acción |
| --- | --- |
| 1 | Chispa. Deja al menos 1 PV a salvajes y guardianes. |
| 2 | Guardia. Bloquea, cura la quemadura y acumula carga. |
| 3 | Ráfaga. Consume una carga y puede derribar al rival. |
| 4 | Canto. Con los ajustes iniciales, la captura es segura al 30 % de vida o menos. |
| P | Poción para el líder. |

Viaja con hasta seis aliados y guarda los demás en reserva. En las villas puedes curarte, comprar objetos y practicar. La noche cambia el nivel de los encuentros salvajes.

![El puerto con la posada, la sala de duelos y una vecina](docs/town.png)

## Un libro, una partida

El mapa de **Inicio**, el equipo, el almacén, las misiones y el historial de los últimos ocho duelos leen **Jugador**. El guardado incluye el turno en curso. Espera a que aparezca **Guardado** antes de cerrar.

Los editores del libro comparten partida. Para jugar por separado, cada persona debe preparar su propio libro. Si otra ventana cambia los datos, el juego detiene el guardado. Copia el código desde **Partida** antes de volver a cargar. El código restaura el progreso y admite partidas de consola de la versión 1.0. Conserva una copia del libro si también has cambiado las reglas.

## Diseña una isla a tu gusto

Cierra el juego, edita las celdas amarillas y vuelve a abrirlo. Respeta las posiciones de las filas y los ID. El juego admite hasta 24 especies y 20 entrenadores. Por ejemplo, añade estas dos filas consecutivas en una plantilla nueva.

| Pestaña | Fila | Valores de A a G |
| --- | --- | --- |
| Especies | 16 | `11` · `Turba` · `Hoja` · `27` · `5` · `3` · `Le gustan los volcanes.` |
| NPC | 16 | `11` · `5` · `Villa` · `Fabi` · `11` · `4` · `¿Listo para un duelo?` |

Busca a Turba en la hierba de la quinta isla o reta a Fabi en su villa. El número de dibujo reutiliza uno de los 11 diseños disponibles. En **Tiendas** se editan los precios. **Movimientos** controla la potencia de los ataques y **Ajustes** permite regular los encuentros, el daño y los niveles de evolución.

## Cómo funciona

- **Juego.html** dibuja en Canvas, lee el teclado y resuelve el combate en el navegador.
- **Codigo.gs** carga las reglas y comprueba la revisión anterior bajo un bloqueo del documento antes de guardar en `Jugador!A5:H51`. Evita editar la hoja a mano con el juego abierto.
- **Plantilla.gs** crea las 15 pestañas con los datos iniciales, las fórmulas, los colores y las validaciones, sin depender de un libro externo.

## Pruebas

Con Node.js 20 o superior, ejecuta desde la raíz del proyecto.

```sh
node tests/libro.cjs
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/campana.cjs
```

La primera prueba simula Sheets con dos separadores regionales. La segunda juega las cinco islas en Chromium con los servicios de Google simulados, reanuda un combate, comprueba los conflictos de guardado y añade una especie y un entrenador.

Para comprobar una instalación real, empieza en el Bosque, da un paso a la derecha y espera al guardado. En una partida recién creada, `Jugador!C5` debe pasar de 3 a 4. Cierra y vuelve a abrir el juego para confirmar la posición.

## Verificar la descarga

Descarga [SHA256SUMS.txt](https://raw.githubusercontent.com/ifcv/islas-de-bruma/main/descargas/SHA256SUMS.txt) para comprobar el ZIP de instalación. Guarda ese archivo y `Islas-de-Bruma-2.0.0.zip` en la misma carpeta. La suma corresponde a ese ZIP concreto. Los archivos que GitHub genera automáticamente pueden tener otra suma.

- En Linux, ejecuta `sha256sum -c SHA256SUMS.txt`.
- En macOS, ejecuta `shasum -a 256 -c SHA256SUMS.txt`.
- En PowerShell, ejecuta `Get-FileHash .\Islas-de-Bruma-2.0.0.zip -Algorithm SHA256` y compara el resultado con el archivo de sumas.

## Cambios en el código

Después de modificar algún archivo de `src/`, ejecuta `python3 tests/instalador.py` para regenerar los botones de copia de `Instalar.html`.

## Licencia

[MIT](LICENSE) · © 2026 ifcv. Puedes usar, modificar y distribuir el proyecto conservando el aviso de autoría y el texto de la licencia.
