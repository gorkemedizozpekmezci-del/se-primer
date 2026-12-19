"""Sentetik oturum üreticisi → data/oturumlar.csv

Kullanım:  python data/uret_veri.py            (tohum 42, 300 oturum = 900 karar satırı)

ÜRETİCİ KURALI (README'de de yazılı):
  Her oturumda bir oyuncu var: seviye ∈ {0 yeni, 1 biraz, 2 deneyimli} (olasılık 0.40 / 0.35 / 0.25),
  gizli beceri z ~ N(μ_seviye, 1), μ = (-0.6, 0, +0.6). Oyuncu 3 karar verir (K1 mimari, K2 test, K3 KVKK).
  Her kararda gizli "zorlanma" u = -z + zorluk_k + 0.6·önceki_zayıf + ε,  ε ~ N(0, 0.8), zorluk = (0, -0.2, +0.5).
  Gözlenen davranış u'dan GÜRÜLTÜLÜ olarak türetilir:
    tereddut_sn  ~ LogNormal(2.6 + 0.35·u, 0.45), [3, 120] aralığına kırpılır
    gidip_gelme  ~ Poisson(max(0.2, 1.2 + 0.9·u))
    tutor_mesaj  ~ Poisson(max(0.1, 0.5 + 0.4·u + 0.3·[seviye = 0]))
  Etiket: zayif_karar ~ Bernoulli(sigmoid(1.3·u − 0.4)); deneyimli oyuncuda tereddüt ≥ 60 sn ise süre doldu → zayif_karar = 1.
  Model u'yu görmez; yalnızca gözlenen davranışı görür. Bu yüzden mükemmel ayrım mümkün değildir.

KVKK: ad, e-posta, cihaz kimliği, konum yok. oturum_id rastgele üretilir ve kimseye bağlanamaz.
"""
import sys
import csv
import math
import uuid
from pathlib import Path

import numpy as np

TOHUM = 42
OTURUM = 300
CIKTI = Path(__file__).with_name("oturumlar.csv")
ALANLAR = ["oturum_id", "kaynak", "seviye", "karar_no", "tereddut_sn", "gidip_gelme", "tutor_mesaj", "onceki_zayif", "secim", "zayif_karar"]


def uret(oturum=OTURUM, tohum=TOHUM):
    rng = np.random.default_rng(tohum)
    satirlar = []
    for _ in range(oturum):
        oturum_id = uuid.UUID(bytes=rng.bytes(16), version=4).hex[:12]
        seviye = int(rng.choice(3, p=[0.40, 0.35, 0.25]))
        z = rng.normal((-0.6, 0.0, 0.6)[seviye], 1.0)
        onceki_zayif = 0
        for karar_no, zorluk in zip((1, 2, 3), (0.0, -0.2, 0.5)):
            u = -z + zorluk + 0.6 * onceki_zayif + rng.normal(0, 0.8)
            tereddut = float(np.clip(rng.lognormal(2.6 + 0.35 * u, 0.45), 3, 120))
            gidip = int(rng.poisson(max(0.2, 1.2 + 0.9 * u)))
            tutor = int(rng.poisson(max(0.1, 0.5 + 0.4 * u + 0.3 * (seviye == 0))))
            zayif = int(rng.random() < 1 / (1 + math.exp(-(1.3 * u - 0.4))))
            secim = "B" if zayif else "A"
            if seviye == 2 and tereddut >= 60:
                tereddut, zayif, secim = 60.0, 1, "sure_doldu"
            satirlar.append({
                "oturum_id": oturum_id, "kaynak": "sentetik", "seviye": seviye, "karar_no": karar_no,
                "tereddut_sn": round(tereddut, 1), "gidip_gelme": gidip, "tutor_mesaj": tutor,
                "onceki_zayif": onceki_zayif, "secim": secim, "zayif_karar": zayif,
            })
            onceki_zayif += zayif
    return satirlar


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # Windows konsolu
    satirlar = uret()
    with CIKTI.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=ALANLAR)
        w.writeheader()
        w.writerows(satirlar)
    oran = sum(s["zayif_karar"] for s in satirlar) / len(satirlar)
    print(f"✓ {CIKTI.name}: {len(satirlar)} satır ({OTURUM} oturum, tohum {TOHUM}), zayıf karar oranı {oran:.2f}")
