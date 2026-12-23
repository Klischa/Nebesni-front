#!/data/data/com.termux/files/usr/bin/bash
# Подпись APK SkyFront и публикация релиза на GitHub.
# Использование: ./sign-release.sh <версия> <путь к неподписанному APK>
set -euo pipefail

VERSION="${1:?укажи версию, напр. 3.9}"
IN_APK="${2:?укажи путь к неподписанному APK (raw/aligned)}"

BUILD_ROOT="$HOME/skyfront34-offline"
BACKUPS="$HOME/.skyfront-signing-backups"
KS="$BACKUPS/offline/offline.p12"
KS_PASS_FILE="$BACKUPS/offline/signing-password"
ALIAS="skyfront-offline"
EXPECTED_CN="CN=SkyFront Offline"
EXPECTED_SHA256="70:D8:BB:20:59:B3:42:B1:60:45:43:C2:79:54:1D:F0:AC:79:BF:EB:F5:5D:33:FD:CF:65:CB:02:D3:8A:29:4E"

for f in "$KS" "$KS_PASS_FILE" "$IN_APK"; do
  [ -f "$f" ] || { echo "ОШИБКА: не найден $f" >&2; exit 1; }
done

STAMP="$(date +%Y%m%d-%H%M%S)"
WORK="$BUILD_ROOT/apk${VERSION}-sign.$STAMP"
mkdir -p "$WORK"
ALIGNED="$WORK/aligned.apk"
SIGNED="$WORK/SkyFront-${VERSION}-release.apk"

echo "==> 1/4 zipalign"
zipalign -p -f 4 "$IN_APK" "$ALIGNED"

echo "==> 2/4 apksigner sign (v2+v3, ключ offline.p12)"
apksigner sign \
  --ks "$KS" \
  --ks-type PKCS12 \
  --ks-key-alias "$ALIAS" \
  --ks-pass "file:$KS_PASS_FILE" \
  --v1-signing-enabled false \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$SIGNED" \
  "$ALIGNED"

echo "==> 3/4 проверка подписи"
VERIFY="$(apksigner verify --verbose --print-certs "$SIGNED" 2>&1)"
echo "$VERIFY" | head -12

# apksigner печатает digest без двоеточий, строчными — нормализуем обе стороны
norm_sha() { echo "$1" | tr -d ':[:space:]' | tr 'A-F' 'a-f'; }
GOT_SHA="$(echo "$VERIFY" | sed -n 's/.*certificate SHA-256 digest:[[:space:]]*//p' | head -n1)"
GOT_NORM="$(norm_sha "$GOT_SHA")"
EXPECTED_NORM="$(norm_sha "$EXPECTED_SHA256")"

if ! echo "$VERIFY" | grep -qx 'Verifies'; then
  echo "ОШИБКА: apksigner verify не подтвердил целостность подписи" >&2
  exit 2
fi
if ! echo "$VERIFY" | grep -qF "$EXPECTED_CN"; then
  echo "ОШИБКА: CN сертификата не совпадает с ожидаемым: $EXPECTED_CN" >&2
  exit 2
fi
if [ -n "$GOT_NORM" ] && [ "$GOT_NORM" = "$EXPECTED_NORM" ]; then
  echo "OK: сертификат совпадает с эталонным (SHA-256 $GOT_NORM)"
else
  echo "ОШИБКА: сертификат НЕ совпадает с эталоном! ожидалось=$EXPECTED_NORM получено=${GOT_NORM:-не найден}" >&2
  exit 2
fi

echo "==> 4/4 контрольная сумма"
( cd "$WORK" && sha256sum "$(basename "$SIGNED")" | tee "$(basename "$SIGNED").sha256" )

cat <<MSG

Готово: $SIGNED
Пароль keystore: файл $KS_PASS_FILE (в репозиторий НЕ кладём)

Публикация релиза на GitHub (сначала один раз войти):
  gh auth login -h github.com --web
  gh release create v${VERSION} "$SIGNED" "$SIGNED.sha256" \\
     --repo Klischa/Nebesni-front \\
     --title "SkyFront ${VERSION}" \\
     --notes "Релиз ${VERSION}" --prerelease
MSG
