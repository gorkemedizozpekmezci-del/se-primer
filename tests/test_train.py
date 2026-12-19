"""Eval kapısı ve tekrarlanabilirlik testleri:  python -m unittest tests/test_train.py"""
import contextlib
import hashlib
import io
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import train  # noqa: E402


def ozet(yol):
    return hashlib.sha256(Path(yol).read_bytes()).hexdigest()


class EgitimKapisi(unittest.TestCase):
    def test_esik_alti_model_yayinlanmaz(self):
        """Eşik geçilmezse çıkış kodu 1 ve model/ klasörüne dokunulmaz (spec K9)."""
        once = ozet(train.MODEL_DIR / "model.onnx")
        with contextlib.redirect_stdout(io.StringIO()), self.assertRaises(SystemExit) as cm:
            train.main(gate={"roc_auc": 0.99, "recall": 0.60})
        self.assertEqual(cm.exception.code, 1)
        self.assertEqual(ozet(train.MODEL_DIR / "model.onnx"), once)

    def test_tekrarlanabilir(self):
        """Aynı veri + tohum → birebir aynı metrikler ve birebir aynı model.onnx."""
        kayitli = json.loads((train.MODEL_DIR / "config.json").read_text(encoding="utf-8"))
        with contextlib.redirect_stdout(io.StringIO()):
            yeni = train.main()
        self.assertEqual(yeni["metrics"], kayitli["metrics"])
        self.assertEqual(yeni["model_sha256"], kayitli["model_sha256"])

    def test_veri_sozlesmesi(self):
        """CSV, sözlükteki sütunları ve zorunlu kaynak sütununu içerir; kişisel veri sütunu yok."""
        import pandas as pd
        veri = pd.read_csv(train.VERI)
        for s in train.FEATURES + [train.TARGET, "kaynak", "oturum_id"]:
            self.assertIn(s, veri.columns)
        self.assertTrue(set(veri["kaynak"]) <= {"gercek", "sentetik"})
        self.assertFalse({"ad", "email", "e_posta", "cihaz_id", "konum"} & set(veri.columns))


if __name__ == "__main__":
    unittest.main()
