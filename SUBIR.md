# Publicar Almería · A tu aire

Puedes alojar el juego como una página estática. Funciona en la raíz de un dominio o dentro de una carpeta. El servidor solo tiene que servir archivos por HTTP o HTTPS. El juego se ejecuta en el navegador de cada visitante. Cada jugador tiene su propia partida y los encuentros se recuerdan en su navegador.

## Opción 1 · Subir un archivo

1. Crea una carpeta nueva llamada `almeria` en la zona pública de tu alojamiento. Según el proveedor puede llamarse `public_html`, `www` o `httpdocs`. Usa un nombre libre para conservar cualquier web anterior.
2. Sube [para-subir/index.html](para-subir/index.html) a esa carpeta. Incluye la ciudad, las texturas, los personajes y los avisos de voz. Ocupa unos 36 MiB.
3. Abre `https://tu-dominio/almeria/` desde una ventana privada. Si el servidor no abre el índice automáticamente, usa `https://tu-dominio/almeria/index.html`.

## Opción 2 · ZIP para una carga más ligera

Usa [Almeria-servidor.zip](Almeria-servidor.zip) si el alojamiento admite descomprimir ZIP o si vas a copiar el juego por SFTP. Separa los archivos para que el navegador pueda reutilizar las texturas entre versiones.

1. Sube el ZIP en una carpeta nueva y extráelo. Si el alojamiento limita el tamaño de las subidas, descomprime el ZIP en tu equipo y transfiere el contenido. El archivo más grande una vez extraído pesa menos de 7 MiB.
2. Comprueba que `almeria/index.html` y `almeria/recursos/` están al mismo nivel. Mantén los nombres y las extensiones. Elimina la copia del ZIP que haya quedado en la web.
3. Visita `https://tu-dominio/almeria/`. Si tu alojamiento distingue tipos de archivo, permite `.js`, `.webp` y `.bin` en la carpeta `recursos`. Elige esta opción si la web solo permite scripts del propio sitio y bloquea los scripts en línea.
4. Para actualizar, copia primero `recursos` y al final el nuevo `index.html`. Si tu alojamiento tiene caché de páginas, actualiza la del índice. Las direcciones de los archivos que han cambiado incluyen una huella nueva.

Elige una sola opción por carpeta. El `index.html` de la raíz del proyecto es para desarrollo y necesita otros archivos. No subas el proyecto entero, las carpetas de trabajo, las fotos originales ni las herramientas de compilación. No necesitas instalar Node.js en el alojamiento.

## Acceso de los amigos

El juego contiene los nombres, puntos de encuentro, frases y modelos de rostro. Las imágenes del juego se pueden guardar desde el navegador. Si solo quieres que acceda el grupo, activa la protección con contraseña de **toda la carpeta** desde el panel de tu alojamiento, incluyendo sus recursos, y usa HTTPS. La página pide a los buscadores que no la indexen. Cualquier visitante que tenga acceso puede descargar el juego.

- En el enlace normal se empieza a pie en Carrefour. **WASD** para andar, **Mayús** para correr, **Espacio** para saltar y **F** para subir al coche o bajar. En móvil se usan la palanca y los botones de la pantalla.
- Para buscar al grupo, pulsa **M** o toca el radar y elige **Todos los lugares → Amigos**. Elige un nombre, pulsa **Ir a pie** y avanza unos dos segundos. Se puede repetir la frase pulsando **B** o tocándola.
- Para empezar cerca de un personaje añade al enlace `?amigo=paco`, `?amigo=antonio`, `?amigo=pedro` o `?amigo=lucas`. Por ejemplo, `https://tu-dominio/almeria/?amigo=antonio` te deja en la plaza Villa Pepita.
- En el menú **Pausa → Ajustes** se puede bajar la calidad gráfica si el móvil va lento.

## Volver a generar las dos versiones

En el equipo de desarrollo, con Node.js 22.2 o posterior y las dependencias de desarrollo instaladas, ejecuta `npm run servidor`. Se regeneran `Almeria.html`, `para-subir/index.html` y `Almeria-servidor.zip`. Este comando escribe archivos locales y deja la subida en tus manos.
