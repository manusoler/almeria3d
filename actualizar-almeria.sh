#!/usr/bin/env bash
# Instalar este script FUERA de la raíz pública. Ejecutarlo como el usuario
# propietario del alojamiento, con acceso de lectura al repositorio.
set -Eeuo pipefail
umask 077
export LC_ALL=C

usage() {
  cat <<'HELP'
Uso
  actualizar-almeria.sh /ruta/publica/almeria
  actualizar-almeria.sh --estado /ruta/publica/almeria
  actualizar-almeria.sh --anterior /ruta/publica/almeria

Conserva el repositorio en una carpeta privada y publica la rama web.
Para la primera instalación, indica el repositorio en ALMERIA_REPO.
Puedes fijar ALMERIA_DESTINO y ALMERIA_ESTADO.
HELP
}
fail() { printf 'Almería · %s\n' "$*" >&2; exit 1; }
log() { printf 'Almería · %s\n' "$*"; }
checksum() { local result; result=$(sha256sum < "$1"); printf '%s' "${result%% *}"; }

mode=update
case "${1:-}" in
  --anterior) mode=rollback; shift ;;
  --estado) mode=status; shift ;;
  -h|--help) usage; exit 0 ;;
  -*) usage; exit 2 ;;
esac
target=${1:-${ALMERIA_DESTINO:-}}
if [[ -z "$target" || $# -gt 1 ]]; then usage; exit 2; fi
for bin in git flock realpath sha256sum tar install mktemp date; do
  command -v "$bin" >/dev/null || fail "Se necesita $bin."
done
[[ ! -L "$target" ]] || fail 'El destino debe ser una carpeta propia, sin enlaces simbólicos.'
dest=$(realpath -m -- "$target")
[[ "$dest" != / && "$dest" != "$HOME" && "$dest" != *$'\n'* ]] || fail 'Elige una subcarpeta para el juego.'
key=$(printf '%s' "$dest" | sha256sum)
base=${ALMERIA_ESTADO:-${XDG_STATE_HOME:-$HOME/.local/state}/almeria}
state=$(realpath -m -- "$base/${key:0:20}")
[[ "$state/" != "$dest/"* && "$dest/" != "$state/"* ]] || fail 'Separa el estado privado de la carpeta pública.'
repo="$state/repo"
branch=web
[[ ! -e "$dest/.git" && ! -L "$dest/.git" ]] || fail 'El destino contiene un repositorio. Usa un directorio público separado.'
[[ ! -L "$dest/index.html" && ! -L "$dest/recursos" ]] || fail 'El índice y los recursos deben ser archivos y carpetas reales.'
[[ ! -e "$dest" || -d "$dest" ]] || fail 'La ruta de destino no es una carpeta.'
mkdir -p -- "$state"
exec 9>"$state/lock"
flock -n 9 || fail 'Ya hay una actualización en marcha.'

# One state file records both releases. A rollback works without the remote.
current=; previous=
if [[ -s "$state/version" ]]; then
  read -r current previous < "$state/version"
  [[ "$current" =~ ^[a-f0-9]{40,64}$ && ( -z "$previous" || "$previous" =~ ^[a-f0-9]{40,64}$ ) ]] || fail 'El historial de versiones es ilegible.'
fi
if [[ "$mode" == status ]]; then
  log "Directorio $dest"
  log "Versión activa ${current:-ninguna}"
  log "Versión anterior ${previous:-ninguna}"
  exit 0
fi
stage=$(mktemp -d "$state/tmp.XXXXXXXX")
temp=
cleanup() {
  if [[ -n "$temp" ]]; then rm -f -- "$temp"; fi
  rm -rf -- "$stage"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

if [[ "$mode" == rollback ]]; then
  [[ -n "$previous" ]] || fail 'Todavía no hay una versión anterior.'
  next=$previous
else
  if [[ ! -d "$repo/.git" ]]; then
    [[ ! -e "$repo" ]] || fail 'Revisa la carpeta privada del repositorio.'
    [[ -n "${ALMERIA_REPO:-}" ]] || fail 'Para la primera instalación, indica en ALMERIA_REPO la URL del repositorio con la rama web.'
    git clone --quiet --depth 2 --single-branch --no-tags --branch "$branch" -- "$ALMERIA_REPO" "$stage/clon"
    mv -- "$stage/clon" "$repo"
  else
    [[ $(git -C "$repo" branch --show-current) == "$branch" ]] || fail 'Se esperaba la rama web.'
    [[ -z $(git -C "$repo" status --porcelain) ]] || fail 'Hay cambios locales en la copia privada.'
    git -C "$repo" pull --quiet --ff-only --no-tags origin "$branch"
    [[ $(git -C "$repo" rev-parse HEAD) == "$(git -C "$repo" rev-parse FETCH_HEAD)" ]] || fail 'La copia privada está adelantada respecto al remoto.'
  fi
  next=$(git -C "$repo" rev-parse HEAD)
fi
git -C "$repo" archive "$next" -- SHA256SUMS index.html recursos | tar -xf - -C "$stage"
[[ -s "$stage/SHA256SUMS" && ! -L "$stage/SHA256SUMS" && ! -L "$stage/recursos" ]] || fail 'Falta el manifiesto de la versión.'
declare -A files=()
while IFS= read -r line; do
  [[ "$line" =~ ^([a-f0-9]{64})"  "(index\.html|recursos/[a-z0-9_-]+-([a-f0-9]{14})\.(webp|bin|js))$ ]] || fail 'Ruta o huella incorrecta en el manifiesto.'
  digest=${BASH_REMATCH[1]}; name=${BASH_REMATCH[2]}; short=${BASH_REMATCH[3]}
  [[ -z "${files[$name]:-}" && "$digest" == "$short"* ]] || fail "Nombre incorrecto o duplicado en $name."
  [[ -f "$stage/$name" && ! -L "$stage/$name" && ! -L "$dest/$name" ]] || fail "Archivo no válido en $name."
  files[$name]=$digest
done < "$stage/SHA256SUMS"
[[ -n "${files[index.html]:-}" && ${#files[@]} -ge 3 ]] || fail 'La publicación está incompleta.'
(cd "$stage" && sha256sum --strict --quiet -c SHA256SUMS) || fail 'Los archivos recibidos no coinciden con el manifiesto.'

# Refuse to replace another application or local changes. If an earlier
# process was interrupted between the two renames, the new index is valid.
if [[ -e "$dest/index.html" ]]; then
  [[ -f "$dest/index.html" ]] || fail 'Se esperaba un índice HTML normal.'
  found=$(checksum "$dest/index.html")
  if [[ "$found" != "${files[index.html]}" ]]; then
    [[ -n "$current" ]] || fail 'Ya existe otro index.html. Conserva una copia y elige un destino libre.'
    known=$(git -C "$repo" show "$current:index.html" | sha256sum)
    [[ "$found" == "${known%% *}" ]] || fail 'El índice público se ha modificado por otra vía.'
  fi
fi

# All temporary files live on the same filesystem as their targets. Old
# content-addressed resources remain available for tabs already open.
(umask 022; mkdir -p -- "$dest" "$dest/recursos")
# Track only files created by this installation. Never infer ownership
# by scanning the public directory or matching a filename alone.
declare -A owned=() seen=()
now=$(date +%s)
if [[ -f "$state/creados" ]]; then
  while read -r timestamp digest name; do
    [[ "$timestamp" =~ ^[1-9][0-9]{0,11}$ && "$digest" =~ ^[a-f0-9]{64}$ &&
       "$name" =~ ^recursos/[a-z0-9_-]+-([a-f0-9]{14})\.(webp|bin|js)$ ]] || fail 'Revisa el registro privado de recursos.'
    [[ "$digest" == "${BASH_REMATCH[1]}"* ]] || fail 'Huella incorrecta en el registro privado.'
    owned[$name]=$digest
    seen[$name]=$timestamp
  done < "$state/creados"
fi
copied=0
put() {
  local name=$1 path="$dest/$1" sum=${files[$1]}
  if [[ -f "$path" && "$(checksum "$path")" == "$sum" ]]; then return; fi
  if [[ "$name" != index.html && ! -e "$path" ]]; then owned[$name]=$sum; fi
  temp=$(mktemp "${path%/*}/.almeria.XXXXXXXX")
  install -m 644 -- "$stage/$name" "$temp"
  [[ "$(checksum "$temp")" == "$sum" ]] || fail "Error al copiar $name."
  mv -fT -- "$temp" "$path"
  temp=
  copied=$((copied+1))
}
# Copias para gzip_static y brotli_static. Se crean aquí y no viajan en la
# rama web: el script cambia en cada versión y Git no puede reducir sus
# copias. Solo recursos con huella que sean texto o capas ASTC. El índice
# cambia sin cambiar de nombre y avisos-*.bin se pide por tramos.
copies=0
pack() {
  local path=$1 ext=$2 size
  shift 2
  if [[ -e "$path$ext" || -L "$path$ext" ]] || ! command -v "$1" >/dev/null; then return 0; fi
  if ! temp=$(mktemp "${path%/*}/.almeria.XXXXXXXX"); then temp=; return 0; fi
  # Como en la compilación, se descarta la copia que no ahorra un 3 %.
  if "$@" < "$path" > "$temp" && size=$(wc -c < "$temp") &&
     (( size*100 <= $(wc -c < "$path")*97 )) && chmod 644 -- "$temp" && mv -fT -- "$temp" "$path$ext"; then
    copies=$((copies+1))
  else
    rm -f -- "$temp"
  fi
  temp=
}
# Una copia solo se retira si al descomprimirla da el recurso retirado.
unpack() {
  local path=$1 sum=$2 found
  shift 2
  if [[ ! -f "$path" || -L "$path" ]] || ! command -v "$1" >/dev/null; then return 0; fi
  found=$("$@" < "$path" 2>/dev/null | sha256sum) || return 0
  if [[ "${found%% *}" == "$sum" ]]; then rm -- "$path"; fi
}
for name in "${!files[@]}"; do
  if [[ "$name" != index.html ]]; then put "$name"; fi
done
if [[ "$next" != "$current" ]]; then previous="$current"; fi
# Protect the previous release even after a long gap between updates.
if [[ -n "$previous" ]]; then
  git -C "$repo" show "$previous:SHA256SUMS" > "$stage/anterior"
  while read -r digest name; do
    if [[ "$name" =~ ^recursos/[a-z0-9_-]+\.(webp|bin|js)$ && "${owned[$name]:-}" == "$digest" ]]; then
      seen[$name]=$now
    fi
  done < "$stage/anterior"
fi
printf '%s %s\n' "$next" "$previous" > "$stage/version"
put index.html
mv -fT -- "$stage/version" "$state/version"
log "Versión ${next:0:12} en $dest · $copied archivos actualizados"

# Expire old assets only on manual deployments. Keep one week of grace
# for running games. If a file changed locally, relinquish ownership.
removed=0
: > "$stage/creados"
for name in "${!owned[@]}"; do
  digest=${owned[$name]}
  if [[ -n "${files[$name]:-}" ]]; then seen[$name]=$now; fi
  timestamp=${seen[$name]}
  if (( now - timestamp >= 604800 )); then
    path="$dest/$name"
    if [[ -f "$path" && ! -L "$path" && "$(checksum "$path")" == "$digest" ]]; then
      rm -- "$path"
      removed=$((removed+1))
      unpack "$path.gz" "$digest" gzip -dc
      unpack "$path.br" "$digest" brotli -dc
    fi
    continue
  fi
  printf '%s %s %s\n' "$timestamp" "$digest" "$name" >> "$stage/creados"
done
mv -fT -- "$stage/creados" "$state/creados"
if ((removed)); then log "Recursos antiguos retirados · $removed"; fi
# Al final: un fallo al comprimir no deja a medias la versión ni su registro.
for name in "${!files[@]}"; do
  if [[ "$name" =~ ^recursos/([a-z0-9_-]+\.js|astc-[a-z0-9_-]+\.bin)$ ]]; then
    pack "$dest/$name" .gz gzip -9n
    pack "$dest/$name" .br brotli -q 11 -c
  fi
done
if ((copies)); then log "Copias comprimidas creadas · $copies"; fi
