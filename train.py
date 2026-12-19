"""Tek komutla eğit, ölç, kapıdan geçir, paketle:   python train.py

- Sabit tohum (42): aynı veri + aynı kütüphane sürümleri → birebir aynı metrikler.
- Kabul eşiği spec.md §8'de EĞİTİMDEN ÖNCE yazıldı: ROC-AUC ≥ 0.75 ve eşik 0.5'te recall ≥ 0.60.
- Eşik geçilmezse betik çıkış kodu 1 ile durur ve model/ klasörüne HİÇBİR ŞEY yazmaz.
- Geçerse: model/model.onnx + model/config.json (sözleşme) + model/README.md (model kartı).
- ONNX olasılıkları sklearn'den 1e-4'ten fazla saparsa artefakt yazılmaz.
"""
import hashlib
import json
import platform
import shutil
import sys
import tempfile
from pathlib import Path

import numpy as np
import onnxruntime as ort
import pandas as pd
import sklearn
import skl2onnx
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, brier_score_loss, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

KOK = Path(__file__).parent
VERI = KOK / "data" / "oturumlar.csv"
MODEL_DIR = KOK / "model"
SEED = 42
FEATURES = ["seviye", "karar_no", "tereddut_sn", "gidip_gelme", "tutor_mesaj", "onceki_zayif"]
TARGET = "zayif_karar"
THRESHOLD = 0.5            # uygulamanın uyumu açtığı olasılık
GATE = {"roc_auc": 0.75, "recall": 0.60}   # spec.md §8 — değiştirmek için önce spec değişir
ONNX_TOL = 1e-4

FEATURE_DOC = {
    "seviye": ("0 yeni · 1 biraz deneyimli · 2 deneyimli", 1),
    "karar_no": ("1 mimari · 2 test · 3 KVKK", 3),
    "tereddut_sn": ("karar ekranında geçen saniye", 42.0),
    "gidip_gelme": ("A ile B arasında yer değiştirme sayısı", 5),
    "tutor_mesaj": ("bu ekranda tutora yazılan mesaj", 0),
    "onceki_zayif": ("önceki zayıf karar sayısı", 1),
}


def main(veri_yolu=VERI, gate=GATE):
    veri = pd.read_csv(veri_yolu)
    X, y = veri[FEATURES].astype(np.float32), veri[TARGET].astype(int)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=SEED)

    model = Pipeline([("scaler", StandardScaler()), ("lr", LogisticRegression(random_state=SEED))])
    model.fit(X_tr, y_tr)
    p_te = model.predict_proba(X_te)[:, 1]
    tahmin = (p_te >= THRESHOLD).astype(int)
    taban = max(y_te.mean(), 1 - y_te.mean())  # hep çoğunluk sınıfını söyleyen taban model
    metrics = {
        "roc_auc": round(float(roc_auc_score(y_te, p_te)), 4),
        "recall": round(float(recall_score(y_te, tahmin)), 4),
        "precision": round(float(precision_score(y_te, tahmin)), 4),
        "f1": round(float(f1_score(y_te, tahmin)), 4),
        "accuracy": round(float(accuracy_score(y_te, tahmin)), 4),
        "brier": round(float(brier_score_loss(y_te, p_te)), 4),
        "baseline_accuracy": round(float(taban), 4),
        "n_train": int(len(X_tr)), "n_test": int(len(X_te)),
    }
    print("test metrikleri:", json.dumps(metrics, ensure_ascii=False))

    # ---- Eval kapısı ----
    kalan = {k: (metrics[k], esik) for k, esik in gate.items() if metrics[k] < esik}
    if kalan:
        print("✗ EŞİK GEÇİLMEDİ, model yayınlanmaz:", ", ".join(f"{k} {v:.4f} < {e}" for k, (v, e) in kalan.items()))
        sys.exit(1)
    print("✓ eşik geçildi:", ", ".join(f"{k} ≥ {e}" for k, e in gate.items()))

    # ---- ONNX + eşdeğerlik (önce geçici klasöre, ancak her şey tamamsa model/'e) ----
    onx = to_onnx(model, initial_types=[("input", FloatTensorType([None, len(FEATURES)]))],
                  options={id(model): {"zipmap": False}}, target_opset=17)
    tmp = Path(tempfile.mkdtemp())
    (tmp / "model.onnx").write_bytes(onx.SerializeToString())
    oturum = ort.InferenceSession(str(tmp / "model.onnx"))
    p_onnx = oturum.run(["probabilities"], {"input": X_te.to_numpy(np.float32)})[0]
    fark = float(np.abs(p_onnx - model.predict_proba(X_te)).max())
    if fark > ONNX_TOL:
        print(f"✗ ONNX sklearn'den sapıyor (maks fark {fark:.2e} > {ONNX_TOL})")
        sys.exit(1)
    print(f"✓ model.onnx sklearn ile eşdeğer (maks fark {fark:.1e})")

    lr = model.named_steps["lr"]
    config = {
        "name": "primer-zorlanma",
        "version": "2.0.0",
        "title": "SE Primer · zorlanma (zayıf karar) olasılığı",
        "task": "binary-classification",
        "target": TARGET,
        "classes": [0, 1],
        "class_labels": {"0": "kararlı", "1": "zorlanıyor (zayıf karar riski)"},
        "threshold": THRESHOLD,
        "features": [{"name": f, "description": FEATURE_DOC[f][0], "example": FEATURE_DOC[f][1]} for f in FEATURES],
        "onnx": {"input": "input", "input_dtype": "float32", "input_shape": [None, len(FEATURES)],
                 "outputs": {"label": "label", "probabilities": "probabilities"}, "positive_class_index": 1, "opset": 17},
        "metrics": metrics,
        "acceptance_gate": gate,
        "onnx_max_abs_diff_vs_sklearn": float(f"{fark:.2e}"),
        "coefficients": dict(zip(FEATURES, [round(float(c), 4) for c in lr.coef_[0]])),
        "data": {"file": "data/oturumlar.csv", "rows": int(len(veri)), "sources": veri["kaynak"].value_counts().to_dict(),
                 "sha256": hashlib.sha256(Path(veri_yolu).read_bytes()).hexdigest()},
        "seed": SEED,
        "versions": {"python": platform.python_version(), "scikit-learn": sklearn.__version__,
                     "skl2onnx": skl2onnx.__version__, "onnxruntime": ort.__version__},
    }
    config["model_sha256"] = hashlib.sha256((tmp / "model.onnx").read_bytes()).hexdigest()

    if MODEL_DIR.exists():
        shutil.rmtree(MODEL_DIR)
    MODEL_DIR.mkdir()
    shutil.move(str(tmp / "model.onnx"), MODEL_DIR / "model.onnx")
    (MODEL_DIR / "config.json").write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (MODEL_DIR / "README.md").write_text(model_karti(config), encoding="utf-8")
    print(f"✓ artefakt yazıldı → {MODEL_DIR}")
    return config


def model_karti(c):
    m = c["metrics"]
    katsayi = "\n".join(f"| `{k}` | {v:+.3f} |" for k, v in c["coefficients"].items())
    return f"""---
license: mit
library_name: onnx
tags: [onnx, scikit-learn, tabular-classification, education, synthetic-data]
---

# {c["title"]} (v{c["version"]})

**Amaç:** SE Primer oyununda (yazılım mühendisliği kriz hikâyesi) oyuncunun bir karar ekranında zorlanıp
zayıf seçeneğe gitmek üzere olduğunu davranışından sezmek. `p ≥ {c["threshold"]}` olduğunda oyun anlatımı
derinleştirir ve tutoru kendiliğinden açar. Model kararı **vermez**; oyuncuya yardım teklif edilip edilmeyeceğini seçer.

## Girdiler (sıra önemli: `config.json → features`)

| Özellik | Anlam |
|---|---|
""" + "\n".join(f"| `{f['name']}` | {f['description']} |" for f in c["features"]) + f"""

`model.onnx`: girdi `input` float32 `[n, {len(c["features"])}]`, çıktı `probabilities` `[n, 2]`; `p = probabilities[:, 1]`.

## Veri

`data/oturumlar.csv`: {c["data"]["rows"]} karar satırı, kaynak: {c["data"]["sources"]}. **Tamamı sentetiktir.**
Üretici kuralı ve tohumu `data/uret_veri.py` ve depo README'sinde. Gerçek oyuncu verisi yoktur; kişisel veri yoktur.

## Metrikler (tabakalı %25 test, n={m["n_test"]}, tohum {c["seed"]})

| ROC-AUC | Recall @ {c["threshold"]} | Precision | F1 | Doğruluk | Taban doğruluk | Brier |
|---|---|---|---|---|---|---|
| {m["roc_auc"]} | {m["recall"]} | {m["precision"]} | {m["f1"]} | {m["accuracy"]} | {m["baseline_accuracy"]} | {m["brier"]} |

**Kabul eşiği (eğitimden önce, spec.md §8):** ROC-AUC ≥ {c["acceptance_gate"]["roc_auc"]} ve recall ≥ {c["acceptance_gate"]["recall"]}. Geçti.
ONNX ile sklearn arasındaki en büyük olasılık farkı: {c["onnx_max_abs_diff_vs_sklearn"]}.

## Katsayılar (standartlaştırılmış girdiler üzerinde)

| Özellik | Katsayı |
|---|---|
{katsayi}

## Sınırlar

- **Sentetik veriyle eğitildi.** Metrikler üreticinin varsayımlarını ölçer, gerçek oyuncuları değil. Gerçek oturumlarla yeniden eğitilmeden genellenebilir sayılmamalı.
- `tereddut_sn` eğitimde karar anındaki süredir; uygulamada model ekran açıkken her saniye yeniden çalışır. Bu bir dağılım kaymasıdır (bkz. RELEASE.md, gölge dağıtım).
- Dokunmatik ekranda "gidip gelme" (hover) daha az gözlenir; mobilde olasılık düşük kalabilir.
- Lojistik regresyon doğrusal sınır çizer; etkileşimleri (ör. seviye × süre) yakalamaz.

## Kullanılmaması gereken durumlar

- Not verme, sınav, işe alım ya da bir kişinin yeteneği hakkında karar.
- Oyun dışı herhangi bir bağlam; başka bir arayüzün davranış verisi.

## Sürüm

v{c["version"]} · model sha256 `{c["model_sha256"][:16]}…` · Python {c["versions"]["python"]} · scikit-learn {c["versions"]["scikit-learn"]} · skl2onnx {c["versions"]["skl2onnx"]} · onnxruntime {c["versions"]["onnxruntime"]}
"""


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # Windows konsolu
    main()
