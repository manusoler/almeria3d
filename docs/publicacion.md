# Publicar Almería 3D en tu VPS

[Inicio](../README.md) · [Instalación y actualizaciones](../SUBIR.md) · [Configuración de Nginx](almeria-tunnel.nginx.conf)

El juego sigue en tu servidor. GitHub sirve para compartir el código. Cloudflare recibe las visitas y las envía a Nginx por un túnel que abre el propio VPS.

```text
https://almeria3d.es
        ↓ HTTPS
    Cloudflare
        ↓ túnel cifrado
    cloudflared en el VPS
        ↓ HTTP local
    Nginx · 127.0.0.1:18081
        ↓
    index.html + recursos/
```

## Coste y nombre

- **Dominio.** Usa `almeria3d.es` como dirección principal y redirige `www` al mismo sitio. Comprueba disponibilidad, alta y renovación antes de comprarlo. Como referencia, consulta las [tarifas del .es en OVHcloud](https://www.ovhcloud.com/es-es/domains/tld/es/). Puedes mantener el registrador que prefieras.
- **Protección.** Empezaría con [Cloudflare Free](https://www.cloudflare.com/plans/). Incluye DNS, HTTPS, protección DDoS y reglas básicas. [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) está disponible en todos los planes. El VPS y el dominio se siguen pagando por separado.
- **Código.** [GitHub Free](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) permite un repositorio público. El nombre elegido es [manusoler/almeria3d](https://github.com/manusoler/almeria3d). Confirma que controlas ambos nombres antes de anunciar el lanzamiento.

## 1. Preparar Nginx sin interrumpir la web actual

Haz una copia de la configuración de Nginx y de la versión en uso. Comprueba qué directorio contiene el juego. Si ya tiene `index.html` y `recursos/` de la rama `web`, puedes reutilizarlo. Si solo tienes un HTML portátil, instala la versión web en otra carpeta siguiendo [SUBIR.md](../SUBIR.md). Deja el repositorio, el ZIP, el instalador y las claves fuera del directorio público.

1. Comprueba con `sudo ss -ltnp` que el puerto 18081 está libre. Si eliges otro, cámbialo también en el túnel y en las comprobaciones.
2. En [almeria-tunnel.nginx.conf](almeria-tunnel.nginx.conf), ajusta `root /srv/almeria/public;` al directorio real de la web. El ejemplo supone que Nginx y `cloudflared` comparten la misma máquina y red local. En contenedores distintos, usa una red privada común.
3. Instala el archivo como un sitio adicional dentro de `http`. En Debian o Ubuntu puedes usar `/etc/nginx/conf.d/almeria3d.conf` si Nginx incluye `conf.d/*.conf` y ese nombre está libre. Mantén de momento la entrada anterior.
4. Valida, recarga y prueba desde el VPS.

```bash
sudo nginx -t && sudo systemctl reload nginx
curl -I -H 'Host: almeria3d.es' http://127.0.0.1:18081/
curl -I -H 'Host: www.almeria3d.es' 'http://127.0.0.1:18081/?real&lugar=42'
curl -I http://127.0.0.1:18081/
```

Espera un **200** para el índice, un **302** a `https://almeria3d.es/?real&lugar=42` para `www` y un **404** para el host desconocido. El puerto solo escucha en `127.0.0.1`. No lo abras en el cortafuegos.

## 2. Delegar el DNS

1. Activa el segundo factor en el registrador, Cloudflare y GitHub. Guarda los códigos de recuperación fuera del repositorio.
2. En Cloudflare añade **almeria3d.es** y elige **Free**. Si ya hay servicios, exporta la zona anterior y revisa todos los registros, en especial MX, SPF, DKIM, DMARC y subdominios. Mantén el correo en modo **Solo DNS**.
3. Si el dominio ya usaba DNSSEC, sigue la [guía de cambio de servidores DNS](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) para retirar el DS anterior antes de delegar. En el registrador cambia los servidores de nombres por los dos que te asigne Cloudflare. Espera al estado **Active** y vuelve a activar DNSSEC con el nuevo DS si corresponde.

## 3. Conectar el túnel

Sigue la [instalación oficial](https://developers.cloudflare.com/tunnel/get-started/) para tu sistema. En **Networking → Tunnels → Create Tunnel**, elige un nombre como `almeria3d`. Ejecuta en el VPS las instrucciones del panel para instalar `cloudflared` como servicio. El token es secreto. Evita guardarlo en el historial del terminal, en Git o en capturas. Espera a que aparezca **Healthy**. Si filtras las salidas, revisa los [destinos y el puerto 7844 de Cloudflare](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/tunnel-with-firewall/).

En **Routes → Add route → Published application**, crea estas dos rutas. Deja en blanco el campo de ruta y conserva el encabezado Host original.

| Subdominio | Dominio | Tipo | Servicio |
| --- | --- | --- | --- |
| Vacío | `almeria3d.es` | HTTP | `127.0.0.1:18081` |
| `www` | `almeria3d.es` | HTTP | `127.0.0.1:18081` |

El panel crea el registro DNS asociado al túnel. Si hay un registro A, AAAA o CNAME en conflicto, guarda el valor y comprueba su uso antes de sustituirlo. Evita publicar la IP del VPS para estos nombres. Una [aplicación publicada](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/) queda abierta al público. Si quieres una prueba privada previa, configura Cloudflare Access antes de exponerla.

Espera a que el certificado de Cloudflare esté activo. En una zona dedicada al juego activa [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/). Si tienes otros sitios en la zona, limita la redirección a estos dos nombres. El HTTP de la tabla solo recorre la interfaz local del VPS. Redirigirlo de nuevo a HTTPS en Nginx puede producir un bucle.

## 4. Comprobar y cerrar el acceso anterior

Desde otra red, prueba la web, la carga de las texturas y el sonido. Comprueba también el acceso directo al instituto y la redirección con parámetros.

```bash
curl -I https://almeria3d.es/
curl -IL 'https://www.almeria3d.es/?real&lugar=42'
curl -I 'http://almeria3d.es/?real&lugar=42'
```

- El índice debe devolver **200**, un certificado válido y un encabezado `cf-ray`. Elige un archivo real bajo `/recursos/` en la pestaña Red del navegador. Comprueba su tipo, la respuesta **200** y su caché. Un error **502** suele indicar que el conector no llega a Nginx. Comprueba el servicio y repite las pruebas locales.
- Cuando funcione el nuevo dominio, retira la ruta pública antigua del juego, también en IPv6 y en el sitio predeterminado de Nginx. Prueba que ni el índice ni sus recursos se sirven directamente desde la ubicación anterior. Si el VPS comparte IP con otras webs o servicios, conserva esos accesos y el SSH. El [túnel protege el origen web](https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/) y una IP ya divulgada puede seguir siendo conocida.
- **Partidas.** El navegador guarda los datos [por origen](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage). Al cambiar de dominio o de HTTP a HTTPS se empieza con un almacenamiento distinto. Antes de retirar la URL anterior, avisa a los jugadores y consulta [cómo pasar una partida](#pasar-una-partida-al-nuevo-dominio). «Guardar mapa» exporta cartografía. La partida se guarda aparte.
- **Caché.** El índice se revalida y los recursos con huella admiten caché pública durante un año. Conserva el [comportamiento normal de la caché](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/). Evita almacenar indiscriminadamente el HTML y los recursos protegidos. Para distribuir el HTML portátil y el ZIP usa [GitHub Releases](https://docs.github.com/es/repositories/releasing-projects-on-github/about-releases). Ten en cuenta las [condiciones de la CDN para vídeo, audio y archivos grandes](https://www.cloudflare.com/service-specific-terms-application-services/).
- **Actualizaciones.** `npm run publicar` envía `master` y `web` al remoto `origin`. La instalación en el VPS va aparte. Sigue [la actualización y vuelta atrás](../SUBIR.md#primera-vez-y-siguientes-versiones) y comprueba la versión con `--estado`. Si falla la configuración nueva, restaura la anterior, valida y recarga Nginx. Conserva la dirección anterior hasta completar las pruebas.
- **Buscadores.** El juego se puede indexar. [index.html](../index.html) lleva una descripción y declara `https://almeria3d.es/` como dirección canónica, de modo que los enlaces con parámetros cuentan como la misma página. Para ocultarlo de nuevo, añade una etiqueta `robots` con `noindex` y adapta la [prueba del paquete](../tests/servidor.test.mjs). Esa etiqueta no restringe el acceso.

Si prefieres prescindir del túnel, la alternativa es un registro A y, si usas IPv6, AAAA con el proxy naranja, certificado válido en Nginx, [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/) y acceso al origen web limitado a Cloudflare. Revisa antes qué otros servicios comparten los puertos 80 y 443.

## 5. Abrir el código en GitHub

Si partes de un repositorio privado, publicar toda su historia también puede exponer autores, correos, direcciones internas y archivos borrados. Para una primera publicación limpia, crea en tu cuenta un [repositorio vacío](https://docs.github.com/es/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) llamado `almeria3d`, inicialmente privado, sin generar otro README ni licencia.

Desde la raíz del proyecto, exporta el último commit de `master` a una carpeta nueva. Se excluye el parte interno de desarrollo. Tu copia de trabajo conserva su remoto y su historial.

```bash
publico=$(mktemp -d)
git archive master -- . ':(exclude)ESTADO.md' | tar -xf - -C "$publico"
cd "$publico"
git init -b master
git config user.name manusoler
```

Si ya tienes un ZIP del código fuente sin historial, puedes descomprimirlo, entrar en la carpeta que contiene `package.json` y empezar por `git init -b master`. El paquete `Almeria-servidor.zip` se reserva para el alojamiento.

Configura en esta copia el correo con `git config user.email 'TU_CORREO_NOREPLY'`. Sustituye el valor por [la dirección privada noreply que muestra tu cuenta](https://docs.github.com/es/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address). Revisa las fotos, retratos, permisos de publicación, textos internos y datos de terceros. Conserva [LICENSE](../LICENSE), [NOTICE](../NOTICE) y [las atribuciones](referencias.md). Tras revisar los archivos y preparar el acceso SSH de GitHub, puedes probar y enviar la copia.

```bash
npm ci
npm run servidor
npm test
git add -- .
git status --short
git diff --cached --check
git commit -m "Publica Almería 3D · A tu aire"
git remote add origin git@github.com:manusoler/almeria3d.git
git push -u origin master
```

Comprueba la portada, la instalación desde un clon nuevo y el enlace del juego antes de cambiar la visibilidad a pública. Configura `https://almeria3d.es/` en **About → Website**. Conserva una copia de trabajo pública para las siguientes versiones. Si publicas también la rama compilada desde ella, `npm run publicar` usará su propio `origin`.

## Pasar una partida al nuevo dominio

Para una partida individual en Chrome de escritorio puedes copiar los [valores de almacenamiento local](https://developer.chrome.com/docs/devtools/storage/localstorage) entre las dos direcciones. Hazlo antes de retirar la web anterior. Usa únicamente tus propios datos y el mismo mapa en ambas webs.

1. Deja a la protagonista a pie en la calle. Cambia de pestaña para que se guarde la posición. En la web antigua abre **Herramientas para desarrolladores → Aplicación → Almacenamiento local** y selecciona su dirección.
2. Guarda en un fichero de texto privado los nombres y los valores completos de `almeria.ajustes.v2`, las claves que empiezan por `almeria.partida.v1` y las que empiezan por `almeria.vias.`. Pueden incluir tu destino del GPS. Si tenías datos en la web nueva, haz una copia de ellos antes de reemplazarlos.
3. Cierra las demás pestañas del juego. En el dominio nuevo abre `/?real&lugar=42` para entrar en una visita que deja intacta la posición guardada. En el almacenamiento local de ese dominio añade o sustituye únicamente los valores que guardaste. Deja los demás datos del navegador como están.
4. Cierra la visita y abre `https://almeria3d.es/?real`. Si jugabas en el plano aproximado utiliza `?local`. Comprueba la posición, el recorrido y el GPS antes de retirar la copia. Para una cartografía importada, guarda también el mapa en la web de origen y vuelve a importarlo en el destino.
