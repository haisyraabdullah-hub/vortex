#!/bin/bash
# PENJAGA VORTEX PC (20 Des 2026, permintaan pengguna: "simpan pengaturan Vortex PC agar pengembangan tablet tidak merusak PC").
# Wajib LOLOS SEMUA sebelum commit perubahan editor-kegiatan/index.html atau vortex-desktop/**.
# Pakai: dari folder uji (/tmp/ek berisi index.html, assets, test) dengan server 8765 menyala:
#   cd /tmp/ek && bash test/pc-cek.sh            (±12 menit)
# Lolos = keluar 0, tanpa "GAGAL"/"TIDAK OK"/galat halaman, dan bila mencetak daftar galat harus "errors []".
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
curl -s -o /dev/null http://127.0.0.1:8765/ || { setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 & sleep 2; }
UJI="desk pc916 pghome hsconfirm savefirst rsdialog thumbpick thumbfix pvfit expos uinew irail2 irailtx capclick ltclick noprop judulclick
 audpanel hdpanel sliders fldsize schelp shortcut redo tlstay tlspace tlboxitem translft txtpl srcpv binrm binstat mobadge capleft ltcards edtpl trnav bootvo"
gagal=0; n=0
for t in $UJI; do
  n=$((n+1)); out=$(timeout 300 node test/$t.js 2>&1 | grep -v agent-proxy); kode=${PIPESTATUS[0]}
  if [ "$kode" = 0 ] && ! grep -qE "GAGAL|TIDAK OK|pageerror|Error:" <<<"$out" && { ! grep -q "errors \[" <<<"$out" || grep -q "errors \[\]" <<<"$out"; }; then echo "LOLOS  $t"
  else echo "GAGAL  $t"; tail -4 <<<"$out" | sed 's/^/       /'; gagal=$((gagal+1)); fi
done
echo "----"; [ $gagal = 0 ] && echo "VORTEX PC AMAN: $n/$n uji lolos" || echo "VORTEX PC RUSAK: $gagal dari $n uji gagal — JANGAN commit"
exit $gagal
