import type { Text } from '@/lib/activities/types'

// Step-by-step user guides for facilitators and the committee, shown at /teacher/guide and /admin/guide.
export type GuideStep = { title: Text; body: Text[]; href?: string }

export const TEACHER_GUIDE: GuideStep[] = [
  {
    title: { ms: 'Log masuk', en: 'Sign in' },
    body: [
      {
        ms: 'Guna emel dan kata laluan yang diberi oleh jawatankuasa. Tekan butang Bahasa untuk tukar BM / English.',
        en: 'Use the email and password the committee gave you. Tap the language button to switch BM / English.',
      },
    ],
  },
  {
    title: { ms: 'Buka kumpulan anda', en: 'Open your group' },
    href: '/teacher',
    body: [
      {
        ms: 'Tab Kumpulan menunjukkan kumpulan anda di atas. "Kumpulan lain" dan "Tiada kumpulan" ada di bawah jika perlu membantu.',
        en: 'The Groups tab shows your groups first. "Other groups" and "No group" are below if you need to help.',
      },
    ],
  },
  {
    title: { ms: 'Tanda kehadiran', en: 'Mark attendance' },
    body: [
      {
        ms: 'Dalam kumpulan, tanda setiap kanak-kanak yang hadir.',
        en: 'In the group, mark each child who is present.',
      },
      {
        ms: 'Kanak-kanak datang tanpa daftar? Daftar terus di halaman kumpulan itu.',
        en: 'A child came without registering? Register them right on the group page.',
      },
    ],
  },
  {
    title: { ms: 'Buka rekod kanak-kanak', en: "Open a child's record" },
    body: [
      {
        ms: 'Tekan nama kanak-kanak. Cip di atas menunjukkan langkah yang sudah siap; tekan cip untuk terus ke bahagian itu.',
        en: "Tap the child's name. The chips at the top show which steps are done; tap one to jump to that section.",
      },
    ],
  },
  {
    title: { ms: 'Penilaian awal (pra)', en: 'Pre-assessment' },
    body: [
      {
        ms: 'Sebelum aktiviti, beri markah untuk setiap kriteria dalam senarai semak, kemudian tekan Simpan.',
        en: 'Before the activities, score each checklist criterion, then tap Save.',
      },
    ],
  },
  {
    title: { ms: 'Aktiviti', en: 'Activities' },
    body: [
      {
        ms: 'Setiap aktiviti ada kotak bernombor sendiri. Tanda Selesai bila kanak-kanak habis aktiviti itu.',
        en: 'Each activity has its own numbered box. Tick Completed when the child finishes it.',
      },
      {
        ms: 'Tarik slider Tahap penguasaan dari 1 (baru bermula) hingga 10 (sangat mahir). Selagi tidak ditarik, ia kekal "Belum dinilai".',
        en: 'Drag the Mastery slider from 1 (just starting) to 10 (fully mastered). Until you drag it, it stays "Not rated".',
      },
      {
        ms: 'Tulis pemerhatian jika perlu (pilihan), kemudian tekan Simpan pada kotak itu. Setiap aktiviti disimpan berasingan.',
        en: 'Add an observation if needed (optional), then tap Save in that box. Each activity saves on its own.',
      },
    ],
  },
  {
    title: { ms: 'Penilaian akhir (pasca)', en: 'Post-assessment' },
    body: [
      {
        ms: 'Selepas semua aktiviti, beri markah sekali lagi dengan senarai semak yang sama, kemudian Simpan.',
        en: 'After all activities, score again with the same checklist, then Save.',
      },
    ],
  },
  {
    title: { ms: 'Keputusan semakan tahap', en: 'Level check decisions' },
    body: [
      {
        ms: 'Untuk setiap tahap, pilih Mahir, Perlu latihan lagi atau Perlu bimbingan individu. Keputusan ini tidak menghalang kanak-kanak meneruskan aktiviti.',
        en: 'For each level, choose Proficient, Further practice or Individual guidance. The decision never stops a child from carrying on.',
      },
    ],
  },
  {
    title: { ms: 'Maklum balas kanak-kanak', en: "Child's feedback" },
    body: [
      {
        ms: 'Buka borang maklum balas dan serahkan telefon kepada kanak-kanak untuk menjawab 3 soalan ringkas.',
        en: 'Open the feedback form and hand the phone to the child to answer 3 short questions.',
      },
    ],
  },
  {
    title: { ms: 'Buku log', en: 'Log book' },
    href: '/teacher/logbook',
    body: [
      {
        ms: 'Rekod apa yang diajar dalam setiap sesi pengajaran, dan oleh siapa.',
        en: 'Record what was taught in each teaching session, and by whom.',
      },
    ],
  },
  {
    title: { ms: 'Kandungan', en: 'Content' },
    href: '/teacher/content',
    body: [
      {
        ms: 'Tambah atau ubah topik, nota dan audio contoh. Perubahan terus muncul di laman awam.',
        en: 'Add or edit topics, notes and model audio. Changes show on the public site at once.',
      },
    ],
  },
  {
    title: { ms: 'Aktiviti di dalam bilik', en: 'Running activities in the room' },
    href: '/play',
    body: [
      {
        ms: 'Buka aktiviti di laman awam dan paparkan di skrin. Tunjuk satu kad, biar kanak-kanak teka, kemudian tekan Tunjuk jawapan.',
        en: 'Open an activity on the public site and show it on screen. Show one card, let the children guess, then tap Show answer.',
      },
      {
        ms: 'Pembentang (clicker) atau anak panah: kad seterusnya / sebelum. Space atau Enter: tunjuk jawapan.',
        en: 'Presenter clicker or arrow keys: next / previous card. Space or Enter: show the answer.',
      },
    ],
  },
]

export const ADMIN_GUIDE: GuideStep[] = [
  {
    title: { ms: 'Sebelum hari program: kakitangan', en: 'Before the day: staff' },
    href: '/admin/staff',
    body: [
      {
        ms: 'Tambah akaun untuk setiap guru dan ahli jawatankuasa. Di sini juga boleh tukar kata laluan atau buang akaun.',
        en: 'Add an account for each facilitator and committee member. You can also change passwords or remove accounts here.',
      },
    ],
  },
  {
    title: { ms: 'Kumpulan', en: 'Groups' },
    href: '/admin/groups',
    body: [
      {
        ms: 'Cipta dan namakan kumpulan, dan tetapkan guru yang memimpin setiap kumpulan.',
        en: 'Create and name groups, and set the facilitators who lead each one.',
      },
    ],
  },
  {
    title: { ms: 'Kanak-kanak', en: 'Children' },
    href: '/admin/children',
    body: [
      {
        ms: 'Daftar setiap kanak-kanak dengan nama, penjaga, tarikh persetujuan dan kumpulan (sasaran: 34 kanak-kanak).',
        en: 'Register each child with name, guardian, consent date and group (target: 34 children).',
      },
      {
        ms: 'Pindah kanak-kanak ke kumpulan lain bila perlu. "Pautan pasport baharu" menghentikan kod QR lama, jadi cetak semula pasport selepas itu.',
        en: 'Move a child to another group when needed. "New passport link" stops the old QR code, so reprint the passport afterwards.',
      },
      {
        ms: 'Penjaga minta padam data? Guna "Padam rekod kanak-kanak". Ini tidak boleh dibatalkan.',
        en: 'A guardian asks for deletion? Use "Delete child record". This cannot be undone.',
      },
    ],
  },
  {
    title: { ms: 'Senarai semak penilaian', en: 'Assessment checklist' },
    href: '/admin/checklist',
    body: [
      {
        ms: 'Tetapkan kriteria penilaian pra dan pasca: nama BM dan English, markah maksimum, susunan dan sama ada aktif.',
        en: 'Set the pre and post assessment criteria: Malay and English names, maximum score, order and whether it is active.',
      },
      {
        ms: 'Perubahan tidak mengubah penilaian yang sudah disimpan.',
        en: 'Changes do not alter assessments already saved.',
      },
    ],
  },
  {
    title: { ms: 'Cetak pasport', en: 'Print passports' },
    href: '/admin/passports',
    body: [
      {
        ms: 'Cetak semua pasport, satu kumpulan, atau seorang kanak-kanak. Satu pasport bagi setiap muka A5, dengan kod QR untuk dilihat dalam talian.',
        en: 'Print every passport, one group, or one child. One passport per A5 page, with a QR code to view it online.',
      },
    ],
  },
  {
    title: { ms: 'Pada hari program', en: 'On the day' },
    href: '/teacher/guide',
    body: [
      {
        ms: 'Admin juga boleh guna tab Kumpulan, Buku log dan Kandungan seperti guru. Ikut Panduan guru untuk merekod kehadiran, penilaian dan aktiviti.',
        en: 'Admins can also use the Groups, Log book and Content tabs like facilitators. Follow the Facilitator guide to record attendance, assessments and activities.',
      },
    ],
  },
  {
    title: { ms: 'Selepas program: laporan', en: 'After the day: reports' },
    href: '/admin/reports',
    body: [
      {
        ms: 'Lihat semua angka kriteria kejayaan (kehadiran, tamat aktiviti, tahap mahir). Boleh dicetak, dan ada fail CSV untuk setiap kanak-kanak.',
        en: 'See every success-criteria number (attendance, activity completion, proficiency). It can be printed, with a per-child CSV file.',
      },
    ],
  },
  {
    title: { ms: 'Privasi dan padam data', en: 'Privacy and data deletion' },
    href: '/admin/privacy',
    body: [
      {
        ms: 'Tetapkan tarikh padam data. Pada atau selepas tarikh itu, padam semua data peribadi kanak-kanak; nombor laporan tanpa nama tetap disimpan.',
        en: "Set the data deletion date. On or after it, delete all children's personal data; anonymous report numbers are kept.",
      },
      {
        ms: 'Muat turun laporan dahulu. Pemadaman tidak boleh dibatalkan.',
        en: 'Download the reports first. Deletion cannot be undone.',
      },
    ],
  },
]
