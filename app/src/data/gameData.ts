export type AppState =
  | 'GIRIS'
  | 'KRIZ'
  | 'K1_MIMARI'
  | 'K1_SONUC'
  | 'K2_TEST'
  | 'K2_SONUC'
  | 'K3_KVKK'
  | 'SON_A'
  | 'SON_B';

export type UserLevel = 0 | 1 | 2; // 0: Yeni başladım, 1: Biraz deneyimim var, 2: Deneyimliyim
export type UserRole = 0 | 1 | 2; // 0: Backend geliştirici, 1: DevOps, 2: Test mühendisi
export type UserGoal = 0 | 1 | 2; // 0: Krizi yönetmek, 1: Test kültürü, 2: Veri güvenliği

export interface UserProfile {
  level: UserLevel | null;
  role: UserRole | null;
  goal: UserGoal | null;
}

export interface DecisionOption {
  key: 'A' | 'B';
  title: string;
  subtitle: string;
  description: string;
  timeEstimate: string;
  risk: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface DecisionOutcome {
  whatHappened: string;
  whyHappened: string;
  terminalLogs: string[];
  statusTag: string;
  statusVariant: 'success' | 'warn' | 'error';
}

export interface DecisionConfig {
  id: 'K1' | 'K2' | 'K3';
  stepNumber: string;
  title: string;
  headerTag: string;
  incidentTime: string;
  scenarioHeadline: string;
  scenarioSubtext: string;
  contextTag: string;
  slaTag: string;
  options: {
    A: DecisionOption;
    B: DecisionOption;
  };
  outcomes: {
    A: DecisionOutcome;
    B: DecisionOutcome;
  };
  fallbackTutorPrompt: string;
  telemetryHint: string;
  detailedHint: string;
}

export const LEVELS = [
  { id: 0, label: 'Yeni başladım', desc: 'Rehber kartı otomatik açık, limitsiz süre' },
  { id: 1, label: 'Biraz deneyimim var', desc: 'İpuçları isteğe bağlı, limitsiz süre' },
  { id: 2, label: 'Deneyimliyim', desc: '60sn geri sayım sayacı, kriz beklemez' },
] as const;

export const ROLES = [
  {
    id: 0,
    label: 'Backend geliştirici',
    crisisSuffix: 'APM panelinde HTTP 504 Gateway Timeout ve veritabanı bağlantı havuzu (connection pool exhaustion) hata yığını patlıyor.',
  },
  {
    id: 1,
    label: 'DevOps',
    crisisSuffix: 'CI/CD dağıtım hattı gece yarısı v2.4.1 sürümünü yayına almış, pod yeniden başlatma döngüsü ve health-check alarmları yanıyor.',
  },
  {
    id: 2,
    label: 'Test mühendisi',
    crisisSuffix: 'Kritik randevu akışının canlı regresyon paketindeki tüm automated E2E ve smoke testleri kırmızıya dönmüş durumda.',
  },
] as const;

export const GOALS = [
  { id: 0, label: 'Krizi yönetmek', tag: 'SLA & Kesinti Süresi' },
  { id: 1, label: 'Test kültürü', tag: 'Smoke & Doğrulama' },
  { id: 2, label: 'Veri güvenliği', tag: 'KVKK & Gizlilik' },
] as const;

export const DECISIONS: Record<'K1' | 'K2' | 'K3', DecisionConfig> = {
  K1: {
    id: 'K1',
    stepNumber: 'Karar 1/3 · Mimari',
    title: 'Karar 1 · Mimari',
    headerTag: 'INCIDENT #4092',
    incidentTime: '08:00 TSİ · Canlı Ortam',
    scenarioHeadline: 'Randevu sistemi çöktü. Nöbetçi sensin.',
    scenarioSubtext: '"Dün gece yeni sürüm çıktı, 300 hasta bekliyor."',
    contextTag: 'Merkezi Sağlık Gateway',
    slaTag: 'SLA İhlali Riski: Yüksek',
    options: {
      A: {
        key: 'A',
        title: 'Eski sürüme geri dön',
        subtitle: 'ROLLBACK v2.4.1 ➔ v2.4.0',
        description:
          "Yeni binary'leri kaldırıp önceki kararlı release'e anında dönün. Hızlı servis restorasyonu vaat eder fakat veri tutarsızlığı riski barındırabilir.",
        timeEstimate: 'Tahmini süre: ~3 dk',
        risk: 'Risk: Düşük / Şema Bağımlı',
        riskLevel: 'low',
      },
      B: {
        key: 'B',
        title: 'Canlıda yama yap',
        subtitle: 'HOTFIX IN PRODUCTION',
        description:
          'Hata kaynağını anlık konfigürasyon güncellemesi veya mikro-kod yamasıyla canlı pod üzerinde düzeltmeye çalışın.',
        timeEstimate: 'Tahmini süre: Belirsiz',
        risk: 'Risk: Çok Yüksek',
        riskLevel: 'critical',
      },
    },
    outcomes: {
      A: {
        whatHappened:
          'HTTP 504 Gateway Timeout hataları durdu, eski kararlı podlar ayağa kalktı. Randevu servisi yeniden yanıt vermeye başladı.',
        whyHappened:
          'Rollback işlemi bozuk kod tabanını kaldırdı ve veritabanı bağlantı havuzundaki kilitlenmeyi çözdü. Sistem geriye dönük kararlı sürüme geçti.',
        terminalLogs: [
          '// stdout snippet',
          '[INFO] Rolling back deployment to v2.4.0...',
          '[INFO] Pod restart completed in 180s.',
          '[OK] HikariPool-1 connections restored: 12/100 active.',
        ],
        statusTag: 'ROLLBACK BAŞARILI',
        statusVariant: 'success',
      },
      B: {
        whatHappened:
          'Canlı podda kod derleme ve yama uygulaması beklenenden uzun sürdü. Kilitlenme çözülemedi ve hasta bekleme kuyruğu 450\'ye fırladı.',
        whyHappened:
          'Canlı ortamda test edilmemiş mikro-yama uygulamak, bağlantı havuzundaki kilitlenmeyi çözmek yerine yeni thread deadlock\'larına neden oldu.',
        terminalLogs: [
          '// stdout snippet',
          '[CRIT] Hotfix patch applied without warm-up.',
          '[ERR] Thread contention in org.postgresql.Driver deadlock.',
          '[WARN] Queue overflow: 450 requests dropped.',
        ],
        statusTag: 'HOTFIX GECİKTİ',
        statusVariant: 'error',
      },
    },
    fallbackTutorPrompt:
      'Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?',
    telemetryHint: 'Flyway / Liquibase loglarını incele',
    detailedHint:
      'CI/CD hattındaki son migrasyon commit geçmişine bakın veya schema_version tablosuna doğrudan sorgu atarak geriye dönük kırıcı bir sütun değişikliği olup olmadığını kontrol edin.',
  },
  K2: {
    id: 'K2',
    stepNumber: 'Karar 2/3 · Test',
    title: 'Karar 2 · Test',
    headerTag: 'INCIDENT #4092',
    incidentTime: '08:12 TSİ · Canlı Ortam',
    scenarioHeadline: 'Servis ayağa kaldırıldı, trafik yönlendirilmeli mi?',
    scenarioSubtext: '"Bekleyen hasta sayısı artıyor, sistemin kararlılığı doğrulanmalı."',
    contextTag: 'Gateway Trafik Yönlendirme',
    slaTag: 'SLA Takibi: Kritik Eşik',
    options: {
      A: {
        key: 'A',
        title: 'Önce kısa test koş',
        subtitle: 'SMOKE & HEALTH-CHECK SUITE',
        description:
          'Randevu oluşturma ve kimlik doğrulama için 2 dakikalık sentetik kritik yol testlerini çalıştırıp onay alın.',
        timeEstimate: 'Tahmini süre: ~2 dk',
        risk: 'Risk: Düşük / Kontrollü',
        riskLevel: 'low',
      },
      B: {
        key: 'B',
        title: 'Hemen yayına al',
        subtitle: 'IMMEDIATE TRAFFIC ROUTING',
        description:
          'Test koşmadan ingress trafiğini anında açın. Zaman kazanmayı hedefler fakat gizli patlamaları canlıda yakalama riski taşır.',
        timeEstimate: 'Tahmini süre: ~0 dk',
        risk: 'Risk: Yüksek / Doğrulanmamış',
        riskLevel: 'high',
      },
    },
    outcomes: {
      A: {
        whatHappened:
          'GET /api/v2/appointments ve POST /book uç noktalarında 42ms yanıt süresiyle kritik yol testleri yeşile döndü.',
        whyHappened:
          'Kısa smoke testi, sistemin gerçekten hasta kabul edebildiğini kanıtladı ve yeni bir gizli çökme dalgasını canlıya açmadan engelledi.',
        terminalLogs: [
          '// stdout snippet',
          '[TEST] Executing synthetic smoke test suite...',
          '[PASS] Auth verification (18ms)',
          '[PASS] Appointment reservation transaction (42ms)',
          '[OK] All 6 health checks passed with code 200.',
        ],
        statusTag: 'SMOKE TEST ONAYLANDI',
        statusVariant: 'success',
      },
      B: {
        whatHappened:
          'Trafik aniden açıldı. İlk istekler kabul edilse de arka planda bazı session token\'ları ve cache geçersiz kılma sorunları belirdi.',
        whyHappened:
          'Test yapılmadığı için cache invalidation eksikliği fark edilmedi, sistem ayakta ancak aralıklı hata bildirimleri gelmeye başladı.',
        terminalLogs: [
          '// stdout snippet',
          '[WARN] Ingress traffic switched without health gate.',
          '[WARN] Redis cache miss spike: 38% invalid sessions.',
          '[INFO] Endpoints responding with intermittent 401s.',
        ],
        statusTag: 'TEST ATLANDI',
        statusVariant: 'warn',
      },
    },
    fallbackTutorPrompt:
      'Canlı trafiği anında açmak yerine koşulacak 2 dakikalık smoke testinin risk-kazanç dengesi nedir?',
    telemetryHint: 'Sentetik health-check & ping telemetry',
    detailedHint:
      'Trafiği %100 açmadan önce kritik rezervasyon akışını sentetik bir istek ile uçtan uca test etmek, veri tabanı lock durumunu anında açığa çıkarır.',
  },
  K3: {
    id: 'K3',
    stepNumber: 'Karar 3/3 · KVKK',
    title: 'Karar 3 · KVKK',
    headerTag: 'INCIDENT #4092',
    incidentTime: '08:18 TSİ · Canlı Ortam',
    scenarioHeadline: 'Hata logunda hasta adı var, ekip logu istiyor.',
    scenarioSubtext: '"Kriz masasındaki mühendislik ve destek ekibi kök neden için acil log dökümünü istiyor."',
    contextTag: 'Veri Koruma & Uyumluluk',
    slaTag: 'KVKK / GDPR İhlal Riski: Kritik',
    options: {
      A: {
        key: 'A',
        title: 'Maskele, sonra paylaş',
        subtitle: 'ANONYMIZE & SCRUB PII LOGS',
        description:
          'Loglardaki hasta adı, soyadı ve T.C. kimlik numaralarını script veya regex ile maskeleyip (***) güvenli kanaldan iletin.',
        timeEstimate: 'Tahmini süre: ~1 dk',
        risk: 'Risk: Yok / KVKK Uyumlu',
        riskLevel: 'low',
      },
      B: {
        key: 'B',
        title: 'Ekibe olduğu gibi at',
        subtitle: 'RAW SLACK / DISCORD DUMP',
        description:
          'Zaman kaybetmemek için ham log metnini doğrudan ortak kriz kanalına yapıştırın.',
        timeEstimate: 'Tahmini süre: Anında',
        risk: 'Risk: Felaket / Yasal İhlal',
        riskLevel: 'critical',
      },
    },
    outcomes: {
      A: {
        whatHappened:
          'Hassas hasta verileri (TCKN, isim) başarıyla maskelendi. Ekip logları güvenle inceledi ve hiçbir PII verisi sızmadı.',
        whyHappened:
          'KVKK Madde 12 uyarınca veri güvenliği korunarak mühendislik teşhisi başarıyla tamamlandı. Resmi denetim kaydı oluşturuldu.',
        terminalLogs: [
          '// stdout snippet',
          '[SCRUB] Running pii-masking regex filter...',
          '[SCRUB] 312 patient records anonymized: "TC: *********12, Name: A*** K***"',
          '[OK] Sanitized log dumped to incident channel. Audit log #882 created.',
        ],
        statusTag: 'VERİ GÜVENLİĞİ KORUNDU',
        statusVariant: 'success',
      },
      B: {
        whatHappened:
          'Ham log dosyasındaki yüzlerce hastanın özel sağlık verisi ve kimlik numaraları 80 kişilik ortak kanala saçıldı.',
        whyHappened:
          'Hız uğruna veri gizliliği feda edildi. Şirket KVKK kuruluna veri ihlali bildirimi (data breach disclosure) yapmak zorunda.',
        terminalLogs: [
          '// stdout snippet',
          '[CRIT] Raw log with cleartext PII dumped to public channel.',
          '[ALERT] Security officer flagged potential KVKK Madde 12 breach.',
          '[WARN] Mandatory incident audit initiated.',
        ],
        statusTag: 'KVKK İHLALİ',
        statusVariant: 'error',
      },
    },
    fallbackTutorPrompt:
      'Kriz anındaki aciliyet, yasal veri koruma (KVKK/GDPR) sorumluluklarını ortadan kaldırır mı?',
    telemetryHint: 'Regex PII scrubber / audit compliance',
    detailedHint:
      'Acil durumlarda bile loglardaki kimlik ve sağlık verilerini maskelemeden üçüncü taraf araçlara veya geniş ekiplere aktarmak ağır idari para cezası ve itibar kaybı doğurur.',
  },
};

export function calculateRestorationTime(k1: 'A' | 'B', k2: 'A' | 'B'): string {
  if (k1 === 'A' && k2 === 'A') return '08:25';
  if (k1 === 'A' && k2 === 'B') return '08:20';
  if (k1 === 'B' && k2 === 'A') return '08:40';
  return '08:55'; // B + B
}

export function getEndingDetails(
  k3: 'A' | 'B',
  k1: 'A' | 'B',
  k2: 'A' | 'B',
  goal: UserGoal | null
) {
  const time = calculateRestorationTime(k1, k2);
  const isSuccess = k3 === 'A';

  const endingTitle = isSuccess
    ? `İyi son: ${time} sistem ayakta, veri güvende`
    : 'Kötü son: Sistem ayakta ama KVKK ihlali';

  let lessonText = '';
  let lessonTags: string[] = [];

  if (goal === 0) {
    // Krizi yönetmek
    lessonText = `"Kriz anında en değerli metrik panik yapmadan kontrollü adımlar atmaktır. Sistem restorasyon süresi (${time}) ile kriz kontrol altına alınmış ve operasyonel SLA korunmuştur."`;
    lessonTags = ['#IncidentManagement', '#MeanTimeToRecovery', '#ZeroPanic'];
  } else if (goal === 1) {
    // Test kültürü
    lessonText = `"Hızlı olmak testleri atlamak anlamına gelmez. Kısa bir smoke testi, canlıda yaşanabilecek saatlerce sürecek felaketleri ve güven kaybını önlemenin en ucuz sigortasıdır."`;
    lessonTags = ['#SmokeTests', '#ShiftLeftTesting', '#HealthGates'];
  } else {
    // Veri güvenliği (varsayılan)
    lessonText = `"Teknik kriz çözülse bile veri sızıntısının geri dönüşü yoktur. KVKK Madde 12 gereği acil durumlarda dahi PII maskeleme vazgeçilemez bir mühendislik refleksidir."`;
    lessonTags = ['#DataPrivacy', '#KVKKUyum', '#ZeroTrustPII'];
  }

  return {
    isSuccess,
    time,
    endingTitle,
    lessonText,
    lessonTags,
  };
}
