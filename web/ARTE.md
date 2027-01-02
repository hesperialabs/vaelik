# Recursos de la web de Vaelik

El paisaje, el módulo de seguridad y la secuencia del salto se generaron con la herramienta integrada de generación de imágenes de Codex. Los originales se conservan en el directorio de generación de la sesión. El paisaje y el módulo se codificaron con cwebp, conservando la transparencia del módulo.

| Archivo de distribución | Uso |
| --- | --- |
| [public/aurora.webp](public/aurora.webp) | Paisaje de la portada y de las páginas interiores |
| [public/vault.webp](public/vault.webp) | Ilustración de las capas de protección de la bóveda |
| [public/brand/wolf.webp](public/brand/wolf.webp) | Mascota en el cierre. [Secuencia de movimiento](#salto-del-lobo) |
| [public/brand/wolf-leap.webp](public/brand/wolf-leap.webp) | Nueve poses de movimiento para el salto del lobo |
| [public/brand/vaelik.svg](public/brand/vaelik.svg) | Logotipo horizontal oficial sobre fondo oscuro |
| [public/brand/emblem.svg](public/brand/emblem.svg) | Símbolo de la aplicación y referencia del módulo de seguridad |
| [public/brand/mark.svg](public/brand/mark.svg) | Símbolo original de tamaño pequeño |

Las pantallas de la aplicación se construyen en React, CSS, SVG y Canvas 2D a partir de datos de muestra. Las fuentes Instrument Sans y JetBrains Mono se empaquetan localmente a través de Fontsource. Los iconos proceden de Lucide, de Simple Icons y de los recursos visuales del proyecto.

## Animaciones en Seguridad y Enterprise

Los [relieves de las huellas SSH](components/detail/fingerprintScene.ts) son ilustraciones deterministas creadas con Canvas 2D. Al avanzar, los vértices se elevan desde la base y el barrido compara las dos superficies. Las huellas de ejemplo están abreviadas. El [cambio de guardia](components/detail/handoverScene.ts) proyecta el emblema de Vaelik sobre la tapa de la bóveda y dibuja la entrega al equipo de guardia. El texto, los controles y el registro se renderizan en HTML y se pueden leer independientemente del lienzo.

## Animaciones en Descargas y Migración

El [teclado](components/detail/keyboardScene.ts) proyecta las teclas, los biseles y el interruptor sobre el lienzo. El símbolo de Vaelik se separa en los dos trazados del emblema oficial. La punta verde sale de la tecla y acaba en el espacio reservado para el prompt en [la terminal](components/detail/InstallScene.tsx). En iOS y Android el foco pasa al emparejamiento de un móvil.

El [prisma](components/detail/prismScene.ts) conecta cuatro filas de un host de ejemplo con la copia en Vaelik. Cada haz toma su altura de la fila que representa. [Las fichas y la terminal](components/detail/MigrationStory.tsx) son HTML, con las mismas muestras que la vista previa de varios hosts. Las dos escenas comparten [las primitivas de dibujo](components/detail/optics.ts) y [el ajuste al tamaño de la pantalla](components/detail/useIllustration.ts).

## Salto del lobo

La herramienta integrada ImageGen de Codex generó las nueve poses a partir del [retrato original](public/brand/wolf.webp). La [hoja de animación](public/brand/wolf-leap.webp) mide 1536 × 1024 píxeles y conserva la transparencia del PNG generado. La exportación a WebP usa Sharp con calidad 92 y calidad de alfa 96. El logotipo que abre la secuencia y la pose final siguen usando los archivos originales.

[Wolf.tsx](components/Wolf.tsx) carga la hoja al aproximarse a la sección y dispara el salto una vez al entrar. En [closing.css](app/closing.css), cada postura tiene un apoyo diferente. El desplazamiento horizontal, la altura, la sombra y la llegada se calculan de forma independiente. Para repetirlo, pulsa el lobo.

### Instrucción usada en ImageGen

```text
Use case: stylized-concept
Asset type: ONE production-quality transparent animation sprite atlas for the Vaelik website. A wide landscape image, 3 columns by 3 rows, exactly NINE separate isolated full wolf poses, equal rectangular cells, perfectly aligned invisible grid. No drawn borders.
Image 1 is the reference for the character and final seated pose. Depict this exact same adult arctic wolf at different stages of ONE natural short leap moving to the LEFT. Match the precise face, proportions, luminous turquoise eyes, charcoal and pearl-white layered sculpted fur with angular cut edges, elegant flowing silver tail, and soft premium studio lighting. Slight three-quarter side view with muzzle pointing LEFT in EVERY cell. Use a single consistent character design, eye size, apparent head size and camera throughout. Show complete paws, ears and tail in all nine poses, with transparent margins between every pose. Center each animal within its cell, shrink it enough so neighbors NEVER touch. This is a sprite atlas to be cut into independent frames.
Row 1 from left to right: 1 Rising onto all four feet from a seated position. 2 A deep low anticipation crouch, head forward with weight on bent hind legs. 3 Lifting both front paws as the head lifts and hind legs start to push.
Row 2 from left to right: 4 Takeoff, spine angled up to LEFT, forelegs forward and back toes just leaving the ground. 5 Midair at the apex, full graceful horizontal extension, front paws stretched out to LEFT and hind paws and tail trailing RIGHT. 6 Angling DOWN towards the LEFT, front legs pointing down and hind legs gathering under the body.
Row 3 from left to right: 7 Front paws touching down, hindquarters higher and back paws still in the air. 8 All four paws on the ground in a compressed landing crouch, elbows bent, tail swinging. 9 Recovering into the exact calm sitting pose of the reference with the head looking left and tail curled.
No text, numbers, arrows, checkers, decoration, shadows on ground, speed lines or environment. No logo. Clean genuine transparent alpha background, right up to the silhouette of each wolf. Anatomically believable unexaggerated wolf motion, distinct poses, no extra limbs.
```

## Instrucción final para el paisaje

```text
Use case: photorealistic-natural. An extraordinarily wide, atmospheric, cinematic night landscape photograph, panoramic 2.4:1, edge to edge. It will be the environmental background behind a premium security software brand's home page. Only a landscape. No text, no symbols, no computer or UI whatsoever.
Like an arresting arctic night in the Lofoten islands, remote, silent, majestic. Stony, charcoal black and midnight-blue rugged mountain ranges on BOTH distant far left and far right sides, with exquisite realistic blue-silver thin patches of wind-blown snow on their rocky surfaces, descend in overlapping layers towards a central low open misty valley. Dramatic peaks concentrated at 8% and 92% of the canvas width, at about 55% of the canvas height. Lower quarter silhouettes of dark near-black ridges fading into black. In the vast night sky a very beautiful vivid silk-thin curling aurora borealis sweeps up in elegant diagonal arcs from low in the valley towards each outer upper edge of the picture, shimmering in cool aquamarine, luminous turquoise, emerald cyan and glacial blue, with finely resolved long translucent curtains. Like two sweeping wings around the valley; natural atmospheric light, asymmetric with raw energy, smooth gradients. In the top middle a very large calm dark open area of deep ink blue, almost black negative space. A few tiny pin-prick stars in a clear dark sky. The aurora and snow highlights should be especially gorgeous in the lateral thirds of the panorama. Raking moonlight without a visible moon.
Luxe minimalist cinematic photographic art direction, breathtaking scale, deep wide angle, extremely crisp, very clean, dark rich contrast, delicate detail even in shadows, no film grain. Predominantly dark with concentrated highlights of arctic teal. No purple, no yellow, no warm lights. No person, wolf, animal, civilization, tree in foreground, lights in buildings, structures, artificial trails, road, typography or watermark. Landscape only, no mockup, no border, no letterboxing.
```

## Instrucción final para el módulo de seguridad

La referencia visual es el símbolo oficial de Vaelik, renderizado desde el vector de la marca.

```text
Use case: stylized-concept. An exquisite high-end 3D studio product shot for a cryptography software feature, isolated transparent PNG, square. Image 1 is supplied as a reference for the exact Vaelik V symbol to inlay on the top surface. Preserve precisely its geometry including the small seafoam > centered in the middle.
A tactile floating stack of three sleek exploded physical layers of a security module, as a visual metaphor for layered encryption. Viewed from above at 40 degrees in three-quarter isometric perspective, top surface fully visible. The top is a slim rounded-square solid plate of matte black brushed titanium, meticulously machined edge chamfers and a small silver version of the exact supplied symbol inset flush, centered on its satin surface. Beneath that a beautiful luminous arctic jade-cyan transparent optical glass wafer with extraordinarily fine laser etched hairline circuit paths in the glass, an illuminated thin thread of turquoise light emanating from within, grazing the dark plates. Bottom layer intricate very dark gunmetal circuit base with delicate precision milled sides and tiny pin contacts; separate the three layers slightly with equal gaps. Visually satisfying industrial design. Fine high-key ice blue rim light and warm silver accents on metallic edges, realistically refracted light, rich black and glacial turquoise material palette, extremely crisp, realistic, raytraced, premium.
Entire assembly fills 85 percent of the image with air on all sides, floating in complete isolation on TRANSPARENT background. No surrounding floor, no stand, no text, no numbers, no labels, no other symbols, no UI, no surrounding cables. No backdrop, no huge glows or cast shadow. Never add a keyhole or lock. Output a cutout with genuine alpha channel.
```
