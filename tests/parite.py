"""Test kahini (oracle): aynı model.onnx'i Python'da (onnxruntime) çalıştırır ve tests/parite.json'u yazar.

    python tests/parite.py            → parite.json'u üretir
    python tests/parite.py --kontrol  → kayıtlı parite.json ile şimdiki modeli karşılaştırır (fark < 1e-4)

Uygulama (onnxruntime-web) aynı 5 girdiyi çalıştırır; Cypress parite testi iki sonucun farkının
TOLERANS'tan küçük olduğunu doğrular (diferansiyel test).
"""
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort

KOK = Path(__file__).resolve().parent.parent
TOLERANS = 1e-4
# 5 referans girdi: kararlı deneyimli, sınırda iki oyuncu, zorlanan yeni başlayan, aşırı uç (eğitim aralığı dışı süre)
GIRDILER = [
    {"ad": "kararli-deneyimli-K1", "seviye": 2, "karar_no": 1, "tereddut_sn": 6, "gidip_gelme": 0, "tutor_mesaj": 0, "onceki_zayif": 0},
    {"ad": "orta-K2-biraz-kararsiz", "seviye": 1, "karar_no": 2, "tereddut_sn": 18, "gidip_gelme": 2, "tutor_mesaj": 1, "onceki_zayif": 0},
    {"ad": "sinirda-K3", "seviye": 1, "karar_no": 3, "tereddut_sn": 25, "gidip_gelme": 2, "tutor_mesaj": 0, "onceki_zayif": 1},
    {"ad": "zorlanan-yeni-K3", "seviye": 0, "karar_no": 3, "tereddut_sn": 45, "gidip_gelme": 5, "tutor_mesaj": 2, "onceki_zayif": 2},
    {"ad": "uc-deger-cok-uzun", "seviye": 2, "karar_no": 2, "tereddut_sn": 300, "gidip_gelme": 12, "tutor_mesaj": 6, "onceki_zayif": 2},
]


def calistir():
    config = json.loads((KOK / "model" / "config.json").read_text(encoding="utf-8"))
    ozellikler = [f["name"] for f in config["features"]]
    oturum = ort.InferenceSession(str(KOK / "model" / "model.onnx"))
    x = np.array([[g[o] for o in ozellikler] for g in GIRDILER], dtype=np.float32)
    olasilik = oturum.run([config["onnx"]["outputs"]["probabilities"]], {config["onnx"]["input"]: x})[0]
    p = olasilik[:, config["onnx"]["positive_class_index"]]
    return config, ozellikler, [float(v) for v in p]


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    config, ozellikler, p = calistir()
    yol = Path(__file__).with_name("parite.json")
    if "--kontrol" in sys.argv:
        kayit = json.loads(yol.read_text(encoding="utf-8"))
        fark = max(abs(a - b["p"]) for a, b in zip(p, kayit["cases"]))
        print(f"{'✓' if fark < TOLERANS else '✗'} kayıtlı parite.json ile maks fark {fark:.2e} (tolerans {TOLERANS})")
        sys.exit(0 if fark < TOLERANS else 1)
    veri = {
        "model_sha256": config["model_sha256"],
        "oracle": f"Python onnxruntime {ort.__version__}",
        "tolerance": TOLERANS,
        "features": ozellikler,
        "threshold": config["threshold"],
        "cases": [{"name": g["ad"], "input": {o: g[o] for o in ozellikler}, "p": round(pi, 8),
                   "uyum": pi >= config["threshold"]} for g, pi in zip(GIRDILER, p)],
    }
    yol.write_text(json.dumps(veri, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for c in veri["cases"]:
        print(f"  {c['name']:<26} p = {c['p']:.6f}  uyum={'açık' if c['uyum'] else 'kapalı'}")
    print(f"✓ {yol.name} yazıldı")
