# Publicar Almería · A tu aire

Puedes alojar el juego como una página estática. Funciona en la raíz de un dominio o dentro de una carpeta. El servidor solo tiene que servir archivos por HTTP o HTTPS. El juego se ejecuta en el navegador de cada visitante. Cada jugador tiene su propia partida y los encuentros se recuerdan en su navegador.

## Actualizar mediante Git en Linux

La dirección recomendada es `https://midominio/almeria/`. El código fuente está en `master`. La rama `web` contiene exclusivamente los archivos compilados y sus huellas SHA-256. El servidor descarga esa rama con Git. El juego es estático y en el alojamiento no hace falta Node, npm ni una base de datos.

### Primera vez y siguientes versiones

1. Copia [actualizar-almeria.sh](actualizar-almeria.sh) al directorio personal del usuario del servidor que administra la web, **fuera de la raíz pública**. Necesita Bash 4 o posterior, Git, tar, flock y las utilidades GNU habituales. Úsalo con el usuario propietario de la carpeta. El servidor debe disponer de acceso de lectura al repositorio privado.
2. Cambia la ruta del ejemplo por la carpeta que corresponda a tu dominio. Si el directorio público es `/var/www/midominio/public_html`, ejecuta estos comandos en el servidor.

```bash
chmod +x "$HOME/actualizar-almeria.sh"
"$HOME/actualizar-almeria.sh" /var/www/midominio/public_html/almeria
```

3. Abre `https://midominio/almeria/`. Para actualizar, repite el segundo comando. El script crea la carpeta si falta. Si encuentra un índice de otra instalación, se detiene para conservarlo. En esa situación, guarda la carpeta anterior fuera de la web y usa una carpeta libre. Mantén las reglas de acceso de tu sitio.
4. Si el dominio sirve una aplicación con reescritura de direcciones, reserva la ruta `/almeria/` y sus recursos estáticos. Comprueba que `/almeria` redirige a `/almeria/`, incluidas las consultas de amigos. Si tus páginas se sirven desde otro directorio, ajusta la ruta de disco, que puede diferir de la URL pública.

En la primera ejecución Git usa `https://git.msolm.es/manu/gta-almeria.git`. Para usar una clave de despliegue de solo lectura, fija `ALMERIA_REPO` con la URL SSH que te muestre el repositorio **antes del primer uso**. Las siguientes ejecuciones usan el origen de esa copia. Configura la autenticación con Git o el agente SSH. Mantén las credenciales fuera del script, las URL y la carpeta de la web.

Puedes guardar la ubicación en la variable `ALMERIA_DESTINO` del usuario. Estos ejemplos consultan la versión activa y recuperan la anterior sin necesitar la red.

```bash
export ALMERIA_DESTINO=/var/www/midominio/public_html/almeria
"$HOME/actualizar-almeria.sh" --estado
"$HOME/actualizar-almeria.sh" --anterior
```

Un uso normal posterior instala la última versión de `web`. El estado y el clon Git se conservan en `$HOME/.local/state/almeria/` o en `$XDG_STATE_HOME/almeria/`. Se puede elegir otra carpeta privada y persistente mediante `ALMERIA_ESTADO`. Usa siempre el mismo usuario, destino y ubicación del estado.

El script bloquea las ejecuciones simultáneas. En el primer clon pide únicamente las dos últimas revisiones de la rama web. En adelante ejecuta [git pull --ff-only](https://git-scm.com/docs/git-pull), comprueba los ficheros, actualiza los recursos modificados y sustituye `index.html` al final mediante un renombrado atómico. La web sigue funcionando si falla la descarga. La carpeta pública solo recibe `index.html` y `recursos/`. Cualquier control de acceso debe abarcar ambas rutas.

En cada actualización manual conserva los recursos de la versión activa y de la anterior, aunque hayan pasado meses. Para que las partidas abiertas sigan funcionando, deja los demás recursos antiguos al menos siete días desde su último uso por una de esas versiones. Después solo retira los archivos creados por esta instalación cuya huella siga coincidiendo. La limpieza se limita a la carpeta pública. El historial Git de la copia privada sigue disponible.

### Caché y compresión del servidor

El índice debe revalidarse en cada visita. Los archivos con huella admiten un año de caché en el navegador. Activa compresión para el HTML y JavaScript. Los WebP y los binarios ya están comprimidos. Hay ejemplos opcionales para [Nginx](docs/almeria.nginx.conf) y [Apache](docs/almeria.apache.conf). Usa el que corresponda a tu alojamiento. Comprueba que las reglas de acceso, los tipos MIME y las cabeceras existentes del dominio se conserven al integrarlo. Los ejemplos se basan en las directivas de [cabeceras](https://nginx.org/en/docs/http/ngx_http_headers_module.html) y [gzip de Nginx](https://nginx.org/en/docs/http/ngx_http_gzip_module.html) y en [mod_headers de Apache](https://httpd.apache.org/docs/2.4/mod/mod_headers.html).

### Publicar desde el equipo de desarrollo

Con Node 22.23 o posterior usa `npm ci` al clonar o cambiar las dependencias, `npm run web` para generar `dist/` localmente y `npm test` para probar. Una vez guardados los cambios en un commit de `master`, `npm run publicar` compila, prueba y envía a Git el código y la versión estática en una operación atómica. Si el contenido publicado no ha cambiado, reutiliza la versión anterior de `web`. Un simple push del código a `master` no sustituye la versión del servidor. La última acción en el servidor está siempre en tus manos.

## Subida manual sin Git

### Opción 1 · Subir un archivo

1. Crea una carpeta nueva llamada `almeria` en la zona pública de tu alojamiento. Según el proveedor puede llamarse `public_html`, `www` o `httpdocs`. Usa un nombre libre para conservar cualquier web anterior.
2. Sube [para-subir/index.html](para-subir/index.html) a esa carpeta. Incluye la ciudad, las texturas, los personajes y los avisos de voz. Ocupa unos 36 MiB.
3. Abre `https://tu-dominio/almeria/` desde una ventana privada. Si el servidor no abre el índice automáticamente, usa `https://tu-dominio/almeria/index.html`.

### Opción 2 · ZIP para una carga más ligera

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
- En **Pausa → Ajustes → Fotogramas**, **Automático** permite hasta 60 FPS al moverse y reduce el ritmo en reposo. **Ahorro** limita el juego a 30 FPS en movimiento y 15 en reposo. En **Gráficos** prueba **Fluido** si el móvil va lento. La versión web elige la resolución al cargar. Puedes forzar texturas pequeñas con `?ligero` o grandes con `?hd`, también en enlaces como `?amigo=lucas&ligero`.

## Volver a generar las dos versiones

En el equipo de desarrollo, con Node.js 22.23 o posterior y las dependencias de desarrollo instaladas, ejecuta `npm run servidor`. Se regeneran `Almeria.html`, `para-subir/index.html` y `Almeria-servidor.zip`. Este comando escribe archivos locales y deja la subida en tus manos.
