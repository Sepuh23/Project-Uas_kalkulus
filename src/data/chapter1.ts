import { ChapterMeta } from '../types/curriculum';

export const chapter1: ChapterMeta = {
  id: 1,
  number: 1,
  titleEn: 'Limits',
  titleId: 'Limit',
  startPage: 55,
  summary:
    'Membangun konsep dasar limit dari pendekatan intuitif dan definisi formal ε–δ hingga teorema aljabar, limit trigonometri, asimtot, dan kekontinuan fungsi.',
  sections: [
    {
      id: '1.1',
      chapterId: 1,
      code: '1.1',
      titleEn: 'Introduction to Limits',
      titleId: 'Pengenalan Limit',
      page: 55,
      estimatedMinutes: 15,
      kind: 'lesson',
      subtitle: 'Memahami perilaku fungsi di dekat suatu titik, bahkan ketika fungsi tersebut tidak terdefinisi tepat di titik itu.',
      intuition: [
        'Kalkulus dimulai dari pertanyaan sederhana: nilai apa yang didekati oleh $f(x)$ saat $x$ bergerak sangat dekat ke suatu bilangan $c$, tanpa mengharuskan $x$ sama dengan $c$?',
        'Sebuah limit dua arah ada di $c$ jika dan hanya jika pendekatan dari kiri ($x \\to c^-$) dan dari kanan ($x \\to c^+$) keduanya menuju satu ketinggian hingga $L$ yang persis sama.'
      ],
      formulas: [
        {
          label: 'Notasi Limit Intuitif',
          latex: '\\lim_{x \\to c} f(x) = L',
          note: 'Saat $x$ makin mendekati $c$ (dengan $x \\neq c$), nilai $f(x)$ makin mendekati $L$.',
          proof: 'Nilai $f(c)$ sendiri boleh tidak terdefinisi (berupa lubang terbuka) atau berbeda dari $L$, karena limit hanya mengamati lingkungan di sekitar $c$.'
        },
        {
          label: 'Syarat Keberadaan Limit Dua Arah',
          latex: '\\lim_{x \\to c} f(x) = L \\iff \\lim_{x \\to c^-} f(x) = L \\text{ dan } \\lim_{x \\to c^+} f(x) = L',
          note: 'Jika limit kiri dan limit kanan menghasilkan nilai berbeda, maka limit dua arah tidak ada.',
          graphTest: { expr: 'abs(x)/x', c: 0, delta: 0.4, chapterTool: 1, xDomain: [-4, 4], yDomain: [-2.5, 2.5] }
        }
      ],
      examples: [
        {
          title: 'Menghitung Limit dengan Lubang yang Dapat Dihilangkan',
          problem: 'Tentukan nilai $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.',
          steps: [
            {
              title: 'Uji substitusi langsung',
              latex: '\\frac{2^2 - 4}{2 - 2} = \\frac{0}{0}',
              explanation: 'Substitusi langsung menghasilkan bentuk tak tentu $0/0$. Artinya $f(2)$ tidak terdefinisi, namun limitnya masih mungkin ada.'
            },
            {
              title: 'Faktorkan pembilang',
              latex: '\\frac{x^2 - 4}{x - 2} = \\frac{(x - 2)(x + 2)}{x - 2} = x + 2 \\quad (x \\neq 2)',
              explanation: 'Karena $x \\to 2$ mensyaratkan $x \\neq 2$, faktor $(x - 2)$ dapat dicoret secara sah.'
            },
            {
              title: 'Evaluasi ekspresi hasil penyederhanaan',
              latex: '\\lim_{x \\to 2} (x + 2) = 2 + 2 = 4',
              explanation: 'Dari sisi kiri maupun kanan, grafik mendekati titik lubang terbuka $(2, 4)$.'
            }
          ],
          answerLatex: '4',
          graphTest: { expr: '(x^2 - 4)/(x - 2)', c: 2, delta: 0.5, chapterTool: 1, xDomain: [-2, 6], yDomain: [-1, 7] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengira limit tidak ada hanya karena $f(c)$ tak terdefinisi.',
          correction: 'Limit tidak pernah bergantung pada $f(c)$; fokuslah pada perilaku di sekitar $x = c$.'
        },
        {
          misconception: 'Hanya memeriksa pendekatan dari kanan ($x > c$) lalu menyimpulkan limit ada.',
          correction: 'Selalu periksa kedua arah $c^-$ dan $c^+$, terutama pada fungsi nilai mutlak atau fungsi sepotong-sepotong.'
        }
      ],
      defaultGraph: { expr: '(x^2 - 4)/(x - 2)', c: 2, delta: 0.5, chapterTool: 1, xDomain: [-2, 6], yDomain: [-1, 7] },
      questions: [
        {
          id: '1.1-q1',
          type: 'numeric',
          prompt: 'Hitung nilai $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.',
          correctNumeric: 6,
          placeholder: 'Masukkan angka',
          hint: 'Faktorkan $x^2 - 9 = (x - 3)(x + 3)$ lalu coret $(x - 3)$.',
          solutionSteps: [
            'Faktorkan pembilang: $\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$ untuk $x \\neq 3$.',
            'Substitusi $x = 3$: $3 + 3 = 6$.'
          ]
        },
        {
          id: '1.1-q2',
          type: 'mcq',
          prompt: 'Berapakah nilai $\\lim_{x \\to 0} \\frac{|x|}{x}$?',
          options: ['$1$', '$-1$', '$0$', 'Tidak ada'],
          correctOptionIndex: 3,
          hint: 'Bandingkan nilai fungsi untuk $x < 0$ dan $x > 0$.',
          solutionSteps: [
            'Untuk $x > 0$, $|x|/x = 1$, sehingga limit kanannya $1$.',
            'Untuk $x < 0$, $|x|/x = -1$, sehingga limit kirinya $-1$.',
            'Karena limit kiri $\\neq$ limit kanan, limit dua arah tidak ada.'
          ]
        }
      ]
    },
    {
      id: '1.2',
      chapterId: 1,
      code: '1.2',
      titleEn: 'Rigorous Study of Limits',
      titleId: 'Kajian Ketat tentang Limit',
      page: 61,
      estimatedMinutes: 20,
      kind: 'lesson',
      subtitle: 'Mengubah gagasan "cukup dekat" menjadi definisi formal epsilon–delta ($\\varepsilon$–$\\delta$).',
      intuition: [
        'Bayangkan tantangan presisi: seseorang memilih toleransi vertikal $\\varepsilon > 0$ sekecil apa pun di sekitar $L$. Tugas Anda adalah menemukan lebar toleransi horizontal $\\delta > 0$ di sekitar $c$ agar seluruh $x$ di dalam interval berlubang tersebut menghasilkan $f(x)$ di dalam pita $\\varepsilon$.',
        'Jika untuk setiap $\\varepsilon > 0$ selalu dapat ditemukan $\\delta > 0$ yang memenuhi, maka $\\lim_{x \\to c} f(x) = L$ terbukti secara ketat.'
      ],
      formulas: [
        {
          label: 'Definisi Formal Limit (ε–δ)',
          latex: '\\lim_{x \\to c} f(x) = L \\iff \\forall \\varepsilon > 0,\\ \\exists \\delta > 0:\\ 0 < |x - c| < \\delta \\implies |f(x) - L| < \\varepsilon',
          note: 'Pertidaksamaan $0 < |x - c|$ sengaja mengecualikan $x = c$.',
          proof: 'Langkah pembuktian standar: (1) Analisis pendahuluan dengan memanipulasi $|f(x) - L| < \\varepsilon$ hingga muncul $|x - c|$, (2) Tetapkan rumus $\\delta$ dalam $\\varepsilon$, (3) Tulis bukti maju dari $0 < |x - c| < \\delta$.',
          graphTest: { expr: '2*x - 1', c: 3, delta: 0.4, chapterTool: 1, xDomain: [0, 6], yDomain: [-1, 10] }
        }
      ],
      examples: [
        {
          title: 'Pembuktian ε–δ untuk Fungsi Linear',
          problem: 'Buktikan secara formal bahwa $\\lim_{x \\to 3} (2x - 1) = 5$.',
          steps: [
            {
              title: 'Analisis pendahuluan',
              latex: '|(2x - 1) - 5| = |2x - 6| = 2|x - 3| < \\varepsilon \\iff |x - 3| < \\frac{\\varepsilon}{2}',
              explanation: 'Kita mencari hubungan langsung antara $|f(x) - 5|$ dan $|x - 3|$.'
            },
            {
              title: 'Pemilihan δ',
              latex: '\\text{Pilih } \\delta = \\frac{\\varepsilon}{2} > 0',
              explanation: 'Setiap $\\varepsilon > 0$ menghasilkan $\\delta > 0$ yang tunggal.'
            },
            {
              title: 'Bukti formal',
              latex: '0 < |x - 3| < \\delta \\implies |(2x - 1) - 5| = 2|x - 3| < 2\\left(\\frac{\\varepsilon}{2}\\right) = \\varepsilon',
              explanation: 'Terbukti secara ketat bahwa limitnya sama dengan $5$.'
            }
          ],
          answerLatex: '\\delta = \\frac{\\varepsilon}{2}',
          graphTest: { expr: '2*x - 1', c: 3, delta: 0.25, chapterTool: 1, xDomain: [0, 6], yDomain: [0, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Membuat nilai $\\delta$ bergantung pada variabel $x$.',
          correction: 'Nilai $\\delta$ harus berupa konstanta positif yang hanya bergantung pada $\\varepsilon$ (dan titik tetap $c$).'
        }
      ],
      defaultGraph: { expr: '2*x - 1', c: 3, delta: 0.3, chapterTool: 1, xDomain: [0, 6], yDomain: [0, 10] },
      questions: [
        {
          id: '1.2-q1',
          type: 'numeric',
          prompt: 'Untuk $\\lim_{x \\to 2} (4x - 3) = 5$, jika diberikan $\\varepsilon = 0.2$, berapakah nilai terbesar $\\delta$ yang valid?',
          correctNumeric: 0.05,
          tolerance: 0.002,
          placeholder: 'Contoh: 0.05',
          hint: 'Selesaikan $|(4x - 3) - 5| = 4|x - 2| < 0.2$.',
          solutionSteps: [
            '$4|x - 2| < 0.2 \\implies |x - 2| < 0.05$.',
            'Jadi nilai $\\delta$ terbesar yang valid adalah $0.05$.'
          ]
        },
        {
          id: '1.2-q2',
          type: 'mcq',
          prompt: 'Mengapa definisi formal menulis $0 < |x - c| < \\delta$, bukan $|x - c| < \\delta$?',
          options: [
            'Agar $x$ selalu bernilai positif',
            'Untuk mengecualikan $x = c$ karena limit tidak bergantung pada $f(c)$',
            'Agar nilai $\\delta$ lebih besar daripada $\\varepsilon$',
            'Karena fungsi wajib kontinu di $c$'
          ],
          correctOptionIndex: 1,
          hint: 'Perhatikan apa yang terjadi pada $|x - c|$ saat $x = c$.',
          solutionSteps: [
            'Saat $x = c$, $|x - c| = 0$. Syarat $0 < |x - c|$ mengecualikan titik $c$ sehingga fungsi tetap boleh memiliki limit walau $f(c)$ tak terdefinisi.'
          ]
        }
      ]
    },
    {
      id: '1.3',
      chapterId: 1,
      code: '1.3',
      titleEn: 'Limit Theorems',
      titleId: 'Teorema-Teorema Limit',
      page: 68,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Hukum aljabar limit, teorema substitusi untuk polinomial dan fungsi rasional, serta Teorema Apit.',
      intuition: [
        'Daripada mengulang pembuktian $\\varepsilon$–$\\delta$ untuk setiap fungsi, Teorema Limit Utama memungkinkan kita memecah penjumlahan, perkalian, pembagian, pangkat, dan akar menjadi bagian-bagian sederhana.',
        'Ketika sebuah fungsi berosilasi diapit oleh dua fungsi lain yang menuju limit $L$ yang sama, Teorema Apit (Squeeze Theorem) memaksa fungsi di tengah ikut menuju $L$.'
      ],
      formulas: [
        {
          label: 'Teorema Limit Utama',
          latex: '\\lim_{x \\to c}[f(x) \\pm g(x)] = L \\pm M, \\quad \\lim_{x \\to c}[f(x)g(x)] = LM, \\quad \\lim_{x \\to c}\\frac{f(x)}{g(x)} = \\frac{L}{M}\\ (M \\neq 0)',
          note: 'Berlaku dengan syarat limit masing-masing komponen ada dan bernilai hingga.',
          proof: 'Dibuktikan satu per satu dari definisi $\\varepsilon$–$\\delta$ menggunakan ketaksamaan segitiga $|a + b| \\le |a| + |b|$.'
        },
        {
          label: 'Teorema Apit (Squeeze Theorem)',
          latex: 'f(x) \\le g(x) \\le h(x) \\text{ dekat } c \\text{ dan } \\lim_{x \\to c} f(x) = \\lim_{x \\to c} h(x) = L \\implies \\lim_{x \\to c} g(x) = L',
          note: 'Sangat efektif untuk fungsi seperti $x^2 \\sin(1/x)$ di sekitar $x = 0$.',
          graphTest: { expr: 'x^2 * sin(1/x)', c: 0, delta: 0.25, chapterTool: 1, xDomain: [-1.2, 1.2], yDomain: [-0.6, 0.6] }
        }
      ],
      examples: [
        {
          title: 'Faktorisasi Pecahan Kubik dengan Hukum Limit',
          problem: 'Hitunglah $\\lim_{x \\to 1} \\frac{x^3 - 1}{x - 1}$.',
          steps: [
            {
              title: 'Faktorkan selisih pangkat tiga',
              latex: 'x^3 - 1 = (x - 1)(x^2 + x + 1)',
              explanation: 'Menghilangkan faktor nol pada penyebut.'
            },
            {
              title: 'Coret (x − 1) dan gunakan substitusi polinomial',
              latex: '\\lim_{x \\to 1} (x^2 + x + 1) = 1^2 + 1 + 1 = 3',
              explanation: 'Polinomial dapat langsung dievaluasi dengan substitusi.'
            }
          ],
          answerLatex: '3',
          graphTest: { expr: '(x^3 - 1)/(x - 1)', c: 1, delta: 0.4, chapterTool: 1, xDomain: [-2, 3.5], yDomain: [-1, 8] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Memecah limit jumlah atau hasil bagi padahal salah satu limit bagiannya tak hingga atau tidak ada.',
          correction: 'Pastikan setiap komponen memiliki limit hingga sebelum menerapkan hukum penjumlahan/perkalian.'
        }
      ],
      defaultGraph: { expr: '(x^3 - 1)/(x - 1)', c: 1, delta: 0.4, chapterTool: 1, xDomain: [-2, 3.5], yDomain: [-1, 8] },
      questions: [
        {
          id: '1.3-q1',
          type: 'numeric',
          prompt: 'Diketahui $\\lim_{x \\to 2} f(x) = 5$ dan $\\lim_{x \\to 2} g(x) = -3$. Hitung $\\lim_{x \\to 2} \\frac{2f(x) + g(x)}{f(x) + 2}$.',
          correctNumeric: 1,
          placeholder: 'Masukkan angka',
          hint: 'Gunakan hukum jumlah, kelipatan konstanta, dan hasil bagi.',
          solutionSteps: [
            'Pembilang: $2(5) + (-3) = 7$. Penyebut: $5 + 2 = 7$.',
            'Hasil bagi: $7/7 = 1$.'
          ]
        },
        {
          id: '1.3-q2',
          type: 'numeric',
          prompt: 'Dengan Teorema Apit, tentukan $\\lim_{x \\to 0} x^2 \\cos(1/x)$.',
          correctNumeric: 0,
          placeholder: 'Masukkan angka',
          hint: 'Gunakan batas $-1 \\le \\cos(1/x) \\le 1$ lalu kalikan dengan $x^2 \\ge 0$.',
          solutionSteps: [
            '$-x^2 \\le x^2 \\cos(1/x) \\le x^2$.',
            'Kedua batas menuju $0$ saat $x \\to 0$, sehingga limitnya adalah $0$.'
          ]
        }
      ]
    },
    {
      id: '1.4',
      chapterId: 1,
      code: '1.4',
      titleEn: 'Limits Involving Trigonometric Functions',
      titleId: 'Limit Fungsi Trigonometri',
      page: 73,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Dua limit fundamental sudut kecil yang menjadi pondasi seluruh turunan trigonometri.',
      intuition: [
        'Untuk sudut $t$ yang sangat kecil dalam radian, panjang busur lingkaran satuan $t$ hampir identik dengan tinggi vertikal $\\sin t$, sehingga rasio $\\frac{\\sin t}{t}$ mendekati $1$.',
        'Dengan Teorema Apit pada luas juring lingkaran satuan, dua limit trigonometri khusus ini terbukti dan langsung dipakai pada berbagai rasio trigonometri lain.'
      ],
      formulas: [
        {
          label: 'Limit Fundamental Sinus (dalam Radian)',
          latex: '\\lim_{t \\to 0} \\frac{\\sin t}{t} = 1',
          note: 'Wajib menggunakan satuan radian; secara geometris $\\sin t \\approx t$ di sekitar $0$.',
          proof: 'Dari perbandingan luas segitiga dan juring lingkaran satuan untuk $0 < t < \\pi/2$: $\\cos t \\le \\frac{\\sin t}{t} \\le 1$. Dengan Teorema Apit saat $t \\to 0$, hasilnya $1$.',
          graphTest: { expr: 'sin(x)/x', c: 0, delta: 0.5, chapterTool: 1, xDomain: [-7, 7], yDomain: [-0.6, 1.5] }
        },
        {
          label: 'Limit Fundamental Kosinus',
          latex: '\\lim_{t \\to 0} \\frac{1 - \\cos t}{t} = 0',
          note: 'Diperoleh dengan mengalikan pembilang dan penyebut dengan sekawan $(1 + \\cos t)$.',
          graphTest: { expr: '(1 - cos(x))/x', c: 0, delta: 0.5, chapterTool: 1, xDomain: [-6, 6], yDomain: [-1.2, 1.2] }
        }
      ],
      examples: [
        {
          title: 'Menyesuaikan Sudut di Dalam Sinus',
          problem: 'Hitunglah $\\lim_{x \\to 0} \\frac{\\sin(5x)}{3x}$.',
          steps: [
            {
              title: 'Samakan penyebut dengan argumen 5x',
              latex: '\\frac{\\sin(5x)}{3x} = \\frac{5}{3} \\cdot \\frac{\\sin(5x)}{5x}',
              explanation: 'Kalikan dan bagi dengan $5$ agar muncul bentuk baku $\\frac{\\sin u}{u}$.'
            },
            {
              title: 'Evaluasi limit saat u = 5x → 0',
              latex: '\\frac{5}{3} \\cdot 1 = \\frac{5}{3}',
              explanation: 'Karena $5x \\to 0$ ketika $x \\to 0$, rasio $\\frac{\\sin(5x)}{5x} \\to 1$.'
            }
          ],
          answerLatex: '\\frac{5}{3}',
          graphTest: { expr: 'sin(5*x)/(3*x)', c: 0, delta: 0.25, chapterTool: 1, xDomain: [-3, 3], yDomain: [-1, 2.2] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengeluarkan konstanta dari dalam sinus, misalnya menulis $\\sin(5x) = 5\\sin(x)$.',
          correction: 'Konstanta di dalam fungsi trigonometri tidak boleh ditarik keluar; sesuaikan penyebutnya menjadi $5x$.'
        }
      ],
      defaultGraph: { expr: 'sin(x)/x', c: 0, delta: 0.5, chapterTool: 1, xDomain: [-7, 7], yDomain: [-0.6, 1.5] },
      questions: [
        {
          id: '1.4-q1',
          type: 'numeric',
          prompt: 'Hitung nilai $\\lim_{x \\to 0} \\frac{\\sin(4x)}{2x}$.',
          correctNumeric: 2,
          placeholder: 'Masukkan angka',
          hint: 'Tulis ulang sebagai $2 \\cdot \\frac{\\sin(4x)}{4x}$.',
          solutionSteps: [
            '$\\frac{\\sin(4x)}{2x} = 2 \\cdot \\frac{\\sin(4x)}{4x} \\to 2(1) = 2$.'
          ]
        },
        {
          id: '1.4-q2',
          type: 'mcq',
          prompt: 'Berapakah $\\lim_{x \\to 0} \\frac{\\tan x}{x}$?',
          options: ['$0$', '$1$', '$\\pi$', 'Tidak ada'],
          correctOptionIndex: 1,
          hint: 'Ubah $\\tan x = \\frac{\\sin x}{\\cos x}$.',
          solutionSteps: [
            '$\\frac{\\tan x}{x} = \\frac{\\sin x}{x} \\cdot \\frac{1}{\\cos x} \\to 1 \\cdot \\frac{1}{1} = 1$.'
          ]
        }
      ]
    },
    {
      id: '1.5',
      chapterId: 1,
      code: '1.5',
      titleEn: 'Limits at Infinity; Infinite Limits',
      titleId: 'Limit di Tak Hingga & Limit Tak Hingga',
      page: 77,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Menganalisis perilaku ujung kurva (asimtot datar) saat $x \\to \\pm\\infty$ dan ledakan vertikal (asimtot tegak).',
      intuition: [
        'Limit di tak hingga ($x \\to \\pm\\infty$) menjelaskan apakah grafik mendatar mendekati garis horizontal $y = L$ (asimtot datar) ketika $x$ membesar tanpa batas.',
        'Sebaliknya, limit tak hingga ($\\lim_{x \\to c^\\pm} f(x) = \\pm\\infty$) terjadi ketika grafik melonjak vertikal menuju $\\pm\\infty$ di sekitar asimtot tegak $x = c$.'
      ],
      formulas: [
        {
          label: 'Asimtot Datar & Asimtot Tegak',
          latex: '\\lim_{x \\to \\pm\\infty} f(x) = L \\text{ (asimtot datar } y=L\\text{)}, \\qquad \\lim_{x \\to c^\\pm} f(x) = \\pm\\infty \\text{ (asimtot tegak } x=c\\text{)}',
          note: 'Untuk fungsi rasional saat $x \\to \\pm\\infty$, bagi pembilang dan penyebut dengan pangkat tertinggi dari $x$ di penyebut.',
          graphTest: { expr: '(2*x^2 - 1)/(x^2 - 4)', c: 2, delta: 0.3, chapterTool: 1, xDomain: [-7, 7], yDomain: [-6, 8] }
        }
      ],
      examples: [
        {
          title: 'Menentukan Asimtot Datar dan Tegak Fungsi Rasional',
          problem: 'Tentukan asimtot datar dan asimtot tegak dari $f(x) = \\frac{2x^2 - 1}{x^2 - 4}$.',
          steps: [
            {
              title: 'Bagi dengan pangkat tertinggi x²',
              latex: '\\lim_{x \\to \\pm\\infty} \\frac{2 - 1/x^2}{1 - 4/x^2} = \\frac{2 - 0}{1 - 0} = 2',
              explanation: 'Garis $y = 2$ adalah asimtot datar.'
            },
            {
              title: 'Cari pembuat nol penyebut',
              latex: 'x^2 - 4 = 0 \\implies x = -2,\\ x = 2',
              explanation: 'Di $x = \\pm 2$, pembilang bernilai $7 \\neq 0$, sehingga $x = -2$ dan $x = 2$ adalah asimtot tegak.'
            }
          ],
          answerLatex: '\\text{Asimtot datar } y = 2;\\quad \\text{Asimtot tegak } x = \\pm 2',
          graphTest: { expr: '(2*x^2 - 1)/(x^2 - 4)', c: 2, delta: 0.25, chapterTool: 1, xDomain: [-7, 7], yDomain: [-6, 8] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengira grafik tidak pernah boleh memotong asimtot datarnya.',
          correction: 'Asimtot datar hanya mendeskripsikan perilaku di ujung ($x \\to \\pm\\infty$); di bagian tengah grafik bebas memotong garis tersebut.'
        }
      ],
      defaultGraph: { expr: '(2*x^2 - 1)/(x^2 - 4)', c: 2, delta: 0.3, chapterTool: 1, xDomain: [-7, 7], yDomain: [-6, 8] },
      questions: [
        {
          id: '1.5-q1',
          type: 'numeric',
          prompt: 'Hitunglah $\\lim_{x \\to \\infty} \\frac{6x^2 + 5x - 1}{2x^2 - 7}$.',
          correctNumeric: 3,
          placeholder: 'Masukkan angka',
          hint: 'Bagi pembilang dan penyebut dengan $x^2$.',
          solutionSteps: [
            '$\\frac{6 + 5/x - 1/x^2}{2 - 7/x^2} \\to \\frac{6}{2} = 3$.'
          ]
        },
        {
          id: '1.5-q2',
          type: 'mcq',
          prompt: 'Tentukan $\\lim_{x \\to 3^-} \\frac{x + 1}{x - 3}$.',
          options: ['$+\\infty$', '$-\\infty$', '$0$', '$1$'],
          correctOptionIndex: 1,
          hint: 'Uji tanda saat $x = 2.99$.',
          solutionSteps: [
            'Pembilang $\\to 4 > 0$, penyebut $\\to 0^-$ (negatif sangat kecil), sehingga rasio menuju $-\\infty$.'
          ]
        }
      ]
    },
    {
      id: '1.6',
      chapterId: 1,
      code: '1.6',
      titleEn: 'Continuity of Functions',
      titleId: 'Kekontinuan Fungsi',
      page: 82,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Syarat kurva tak terputus, jenis diskontinuitas, dan Teorema Nilai Antara (IVT).',
      intuition: [
        'Secara intuitif, fungsi kontinu di $c$ berarti grafiknya melewati titik $(c, f(c))$ tanpa lubang, lompatan, ataupun lonjakan tak hingga.',
        'Karena kurva kontinu di $[a, b]$ tidak dapat melompati nilai ketinggian, Teorema Nilai Antara menjamin keberadaan minimal satu akar jika $f(a)$ dan $f(b)$ berlawanan tanda.'
      ],
      formulas: [
        {
          label: 'Tiga Syarat Kekontinuan di x = c',
          latex: '\\text{(1) } f(c) \\text{ ada,} \\quad \\text{(2) } \\lim_{x \\to c} f(x) \\text{ ada,} \\quad \\text{(3) } \\lim_{x \\to c} f(x) = f(c)',
          note: 'Jika salah satu syarat gagal, fungsi diskontinu di $c$ (dapat dihilangkan, loncat, atau tak hingga).'
        },
        {
          label: 'Teorema Nilai Antara (IVT)',
          latex: 'f \\text{ kontinu pada } [a, b],\\ W \\text{ di antara } f(a) \\text{ dan } f(b) \\implies \\exists c \\in (a, b): f(c) = W',
          note: 'Sering digunakan untuk membuktikan suatu persamaan memiliki akar di dalam selang $(a, b)$.',
          graphTest: { expr: 'x^3 + x - 3', c: 1.21, delta: 0.4, chapterTool: 1, xDomain: [-2, 3], yDomain: [-4, 6] }
        }
      ],
      examples: [
        {
          title: 'Menentukan Parameter agar Fungsi Sepotong-sepotong Kontinu',
          problem: 'Tentukan konstanta $k$ agar $f(x) = \\begin{cases} x^2 + 1, & x \\le 2 \\\\ kx - 3, & x > 2 \\end{cases}$ kontinu di $x = 2$.',
          steps: [
            {
              title: 'Hitung limit kiri dan nilai f(2)',
              latex: '\\lim_{x \\to 2^-} (x^2 + 1) = 2^2 + 1 = 5 = f(2)',
              explanation: 'Cabang kiri berhenti di tinggi $5$.'
            },
            {
              title: 'Samakan dengan limit kanan',
              latex: '\\lim_{x \\to 2^+} (kx - 3) = 2k - 3 = 5 \\implies k = 4',
              explanation: 'Dengan $k = 4$, kedua cabang tersambung mulus tanpa lompatan.'
            }
          ],
          answerLatex: 'k = 4',
          graphTest: { expr: 'x < 2 ? x^2 + 1 : 4*x - 3', c: 2, delta: 0.4, chapterTool: 1, xDomain: [-1, 5], yDomain: [-1, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menerapkan Teorema Nilai Antara pada fungsi yang memiliki asimtot tegak di dalam $[a, b]$.',
          correction: 'Pastikan $f$ benar-benar kontinu di seluruh selang tertutup $[a, b]$ terlebih dahulu.'
        }
      ],
      defaultGraph: { expr: 'x < 1 ? x + 1 : x^2 + 2', c: 1, delta: 0.4, chapterTool: 1, xDomain: [-2, 4], yDomain: [-1, 8] },
      questions: [
        {
          id: '1.6-q1',
          type: 'numeric',
          prompt: 'Tentukan nilai $a$ agar $f(x) = \\begin{cases} 3x - 2, & x < 1 \\\\ ax^2 + 2, & x \\ge 1 \\end{cases}$ kontinu di $x = 1$.',
          correctNumeric: -1,
          placeholder: 'Masukkan nilai a',
          hint: 'Samakan limit kiri $3(1) - 2$ dengan nilai kanan $a(1)^2 + 2$.',
          solutionSteps: [
            'Limit kiri $= 1$, nilai kanan $= a + 2$.',
            '$a + 2 = 1 \\implies a = -1$.'
          ]
        },
        {
          id: '1.6-q2',
          type: 'mcq',
          prompt: 'Jenis diskontinuitas apa yang dimiliki $f(x) = \\frac{x^2 - 1}{x - 1}$ di $x = 1$?',
          options: [
            'Diskontinuitas yang dapat dihilangkan (removable)',
            'Diskontinuitas loncat (jump)',
            'Diskontinuitas tak hingga',
            'Kontinu di $x = 1$'
          ],
          correctOptionIndex: 0,
          hint: 'Periksa apakah $\\lim_{x \\to 1} f(x)$ bernilai hingga.',
          solutionSteps: [
            '$\\lim_{x \\to 1} (x + 1) = 2$ ada dan hingga, namun $f(1)$ tidak terdefinisi, sehingga lubang dapat ditutup dengan mendefinisikan $f(1) = 2$.'
          ]
        }
      ]
    },
    {
      id: '1.7',
      chapterId: 1,
      code: '1.7',
      titleEn: 'Chapter Review',
      titleId: 'Tinjauan Bab',
      page: 90,
      estimatedMinutes: 25,
      kind: 'chapter-review',
      subtitle: 'Evaluasi menyeluruh atas limit aljabar, bukti ε–δ, limit trigonometri, asimtot, dan kekontinuan.',
      intuition: [
        'Gunakan Tinjauan Bab 1 ini untuk menguji seluruh strategi evaluasi limit sebelum melangkah ke definisi turunan di Bab 2.',
        'Buka tab Mode Latihan & Coret-Coretan di panel kanan untuk mengerjakan seluruh soal tinjauan dan melihat ringkasan skor Anda.'
      ],
      formulas: [
        {
          label: 'Ringkasan Senjata Limit Bab 1',
          latex: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1, \\quad \\lim_{x \\to 0} \\frac{1 - \\cos x}{x} = 0, \\quad \\lim_{x \\to c} f(x) = f(c)',
          note: 'Cek substitusi langsung dahulu: hasil hingga selesai; $k/0$ tanda asimtot tegak; $0/0$ atau $\\infty/\\infty$ perlu manipulasi aljabar/trigonometri.'
        }
      ],
      examples: [
        {
          title: 'Rasionalisasi Akar dengan Sekawan',
          problem: 'Hitunglah $\\lim_{x \\to 0} \\frac{\\sqrt{x + 9} - 3}{x}$.',
          steps: [
            {
              title: 'Kalikan dengan sekawan pembilang',
              latex: '\\frac{(\\sqrt{x + 9} - 3)(\\sqrt{x + 9} + 3)}{x(\\sqrt{x + 9} + 3)} = \\frac{x}{x(\\sqrt{x + 9} + 3)}',
              explanation: 'Menghilangkan pengurangan akar kuadrat.'
            },
            {
              title: 'Coret x dan substitusi x = 0',
              latex: '\\lim_{x \\to 0} \\frac{1}{\\sqrt{x + 9} + 3} = \\frac{1}{3 + 3} = \\frac{1}{6}',
              explanation: 'Penyebut kini tak nol sehingga substitusi langsung berhasil.'
            }
          ],
          answerLatex: '\\frac{1}{6}',
          graphTest: { expr: '(sqrt(x + 9) - 3)/x', c: 0, delta: 0.5, chapterTool: 1, xDomain: [-5, 5], yDomain: [0, 0.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Langsung membagi atau merasionalisasi tanpa mengecek bentuk substitusi awalnya terlebih dahulu.',
          correction: 'Selalu identifikasi bentuk limitnya dulu agar tidak membuang langkah pada soal yang sebenarnya kontinu.'
        }
      ],
      defaultGraph: { expr: '(sqrt(x + 9) - 3)/x', c: 0, delta: 0.5, chapterTool: 1, xDomain: [-5, 5], yDomain: [0, 0.5] },
      questions: [
        {
          id: '1.7-q1',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{x \\to -2} \\frac{x^2 + x - 2}{x + 2}$.',
          correctNumeric: -3,
          placeholder: 'Masukkan angka',
          hint: 'Faktorkan pembilang menjadi $(x + 2)(x - 1)$.',
          solutionSteps: ['Coret $(x + 2)$, lalu substitusi $x = -2$: $-2 - 1 = -3$.']
        },
        {
          id: '1.7-q2',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{x \\to 0} \\frac{\\sin(6x)}{\\sin(2x)}$.',
          correctNumeric: 3,
          placeholder: 'Masukkan angka',
          hint: 'Bagi pembilang dan penyebut dengan $x$.',
          solutionSteps: ['$\\frac{6 \\cdot \\frac{\\sin(6x)}{6x}}{2 \\cdot \\frac{\\sin(2x)}{2x}} \\to \\frac{6}{2} = 3$.']
        },
        {
          id: '1.7-q3',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{x \\to \\infty} \\frac{4x^3 - 2x}{8x^3 + 5x^2 + 1}$.',
          correctNumeric: 0.5,
          placeholder: 'Contoh: 1/2 atau 0.5',
          hint: 'Bandingkan koefisien pangkat tertinggi $x^3$.',
          solutionSteps: ['Bagi dengan $x^3$, hasilnya $4/8 = 1/2 = 0.5$.']
        },
        {
          id: '1.7-q4',
          type: 'mcq',
          prompt: 'Untuk $f(x) = x^3 + x - 3$, selang mana yang dijamin memiliki akar oleh Teorema Nilai Antara?',
          options: ['$[-1, 0]$', '$[0, 1]$', '$[1, 2]$', '$[2, 3]$'],
          correctOptionIndex: 2,
          hint: 'Cari perubahan tanda antara $f(a)$ dan $f(b)$.',
          solutionSteps: ['$f(1) = -1 < 0$ dan $f(2) = 7 > 0$, sehingga ada akar di $(1, 2)$.']
        },
        {
          id: '1.7-q5',
          type: 'numeric',
          prompt: 'Dalam bukti $\\varepsilon$–$\\delta$ untuk $\\lim_{x \\to 4} (5x + 1) = 21$, nilai $\\delta$ terbesar untuk $\\varepsilon = 0.5$ adalah...',
          correctNumeric: 0.1,
          tolerance: 0.005,
          placeholder: 'Contoh: 0.1',
          hint: 'Gunakan $\\delta = \\varepsilon / 5$.',
          solutionSteps: ['$5|x - 4| < 0.5 \\implies |x - 4| < 0.1$.']
        }
      ]
    },
    {
      id: '1-rp',
      chapterId: 1,
      code: 'R&P',
      titleEn: 'Review and Preview Problems',
      titleId: 'Soal Tinjauan & Pratinjau',
      page: 92,
      estimatedMinutes: 20,
      kind: 'review-preview',
      subtitle: 'Menjembatani teknik limit Bab 1 dengan hasil bagi selisih (difference quotient) sebagai pembuka Bab 2.',
      intuition: [
        'Soal Tinjauan & Pratinjau memperkuat kemampuan aljabar limit sambil memperkenalkan struktur $\\lim_{h \\to 0} \\frac{f(c+h) - f(c)}{h}$ yang akan menjadi definisi turunan pada Bab 2.'
      ],
      formulas: [
        {
          label: 'Pratinjau Limit Hasil Bagi Selisih',
          latex: '\\lim_{h \\to 0} \\frac{f(c + h) - f(c)}{h}',
          note: 'Limit bentuk $0/0$ ini menghitung kemiringan garis singgung kurva di $x = c$.',
          graphTest: { expr: '((3 + x)^2 - 9)/x', c: 0, delta: 0.4, chapterTool: 1, xDomain: [-3, 3], yDomain: [0, 10] }
        }
      ],
      examples: [
        {
          title: 'Pratinjau Kemiringan Sesaat',
          problem: 'Hitunglah $\\lim_{h \\to 0} \\frac{(3 + h)^2 - 3^2}{h}$.',
          steps: [
            {
              title: 'Uraikan kuadrat binomial',
              latex: '(3 + h)^2 - 9 = 9 + 6h + h^2 - 9 = 6h + h^2',
              explanation: 'Suku konstan $9$ saling meniadakan.'
            },
            {
              title: 'Bagi dengan h lalu ambil limit h → 0',
              latex: '\\lim_{h \\to 0} (6 + h) = 6',
              explanation: 'Nilai $6$ adalah gradien garis singgung $y = x^2$ tepat di $x = 3$.'
            }
          ],
          answerLatex: '6',
          graphTest: { expr: '((3 + x)^2 - 9)/x', c: 0, delta: 0.4, chapterTool: 1, xDomain: [-3, 3], yDomain: [0, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menguraikan $(3 + h)^2$ menjadi $9 + h^2$ tanpa suku tengah $6h$.',
          correction: 'Suku tengah $2ah$ justru merupakan bagian yang menyisakan nilai turunan setelah dibagi $h$!'
        }
      ],
      defaultGraph: { expr: '((3 + x)^2 - 9)/x', c: 0, delta: 0.4, chapterTool: 1, xDomain: [-3, 3], yDomain: [0, 10] },
      questions: [
        {
          id: '1-rp-q1',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{h \\to 0} \\frac{(2 + h)^2 - 4}{h}$.',
          correctNumeric: 4,
          placeholder: 'Masukkan angka',
          hint: 'Uraikan $(2 + h)^2 = 4 + 4h + h^2$.',
          solutionSteps: ['$\\frac{4h + h^2}{h} = 4 + h \\to 4$.']
        },
        {
          id: '1-rp-q2',
          type: 'numeric',
          prompt: 'Tentukan kemiringan garis sekan yang menghubungkan $(1, 1)$ dan $(3, 9)$ pada $y = x^2$.',
          correctNumeric: 4,
          placeholder: 'Masukkan gradien',
          hint: '$m = \\frac{y_2 - y_1}{x_2 - x_1}$.',
          solutionSteps: ['$m = \\frac{9 - 1}{3 - 1} = 4$.']
        },
        {
          id: '1-rp-q3',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{x \\to 4} \\frac{\\sqrt{x} - 2}{x - 4}$.',
          correctNumeric: 0.25,
          tolerance: 0.005,
          placeholder: 'Contoh: 1/4 atau 0.25',
          hint: 'Faktorkan $x - 4 = (\\sqrt{x} - 2)(\\sqrt{x} + 2)$.',
          solutionSteps: ['$\\frac{1}{\\sqrt{x} + 2} \\to \\frac{1}{4} = 0.25$.']
        },
        {
          id: '1-rp-q4',
          type: 'mcq',
          prompt: 'Posisi benda diberikan oleh $s(t) = 16t^2$ kaki. Berapa kecepatan rata-ratanya pada selang $[1, 2]$?',
          options: ['$16\\text{ kaki/dtk}$', '$32\\text{ kaki/dtk}$', '$48\\text{ kaki/dtk}$', '$64\\text{ kaki/dtk}$'],
          correctOptionIndex: 2,
          hint: '$v_{\\text{rata}} = \\frac{s(2) - s(1)}{2 - 1}$.',
          solutionSteps: ['$\\frac{64 - 16}{1} = 48\\text{ kaki/dtk}$.']
        },
        {
          id: '1-rp-q5',
          type: 'mcq',
          prompt: 'Persamaan garis melalui $(2, 5)$ dengan kemiringan $m = -3$ adalah...',
          options: ['$y = -3x + 11$', '$y = -3x - 1$', '$y = 3x - 1$', '$y = -3x + 5$'],
          correctOptionIndex: 0,
          hint: 'Gunakan $y - y_0 = m(x - x_0)$.',
          solutionSteps: ['$y - 5 = -3(x - 2) \\implies y = -3x + 11$.']
        }
      ]
    }
  ]
};
