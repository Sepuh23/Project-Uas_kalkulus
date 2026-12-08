import { ChapterMeta } from '../types/curriculum';

export const chapter2: ChapterMeta = {
  id: 2,
  number: 2,
  titleEn: 'The Derivative',
  titleId: 'Turunan',
  startPage: 93,
  summary:
    'Menyatukan masalah garis singgung dan kecepatan sesaat menjadi turunan, membangun aturan diferensiasi, aturan rantai, diferensiasi implisit, laju terkait, dan diferensial.',
  sections: [
    {
      id: '2.1',
      chapterId: 2,
      code: '2.1',
      titleEn: 'Two Problems with One Theme',
      titleId: 'Dua Masalah Satu Tema',
      page: 93,
      estimatedMinutes: 15,
      kind: 'lesson',
      subtitle: 'Bagaimana masalah geometri garis singgung dan masalah fisika kecepatan sesaat bermuara pada limit yang persis sama.',
      intuition: [
        'Geometri bertanya: berapakah kemiringan garis singgung kurva $y = f(x)$ tepat di titik $P(c, f(c))$? Fisika bertanya: berapakah kecepatan sesaat benda tepat pada detik $t = c$?',
        'Keduanya dimulai dari laju rata-rata pada selang selebar $h$, lalu mengambil limit saat $h \\to 0$ hingga garis sekan berubah menjadi garis singgung.'
      ],
      formulas: [
        {
          label: 'Kemiringan Garis Singgung & Kecepatan Sesaat',
          latex: 'm_{\\tan} = \\lim_{h \\to 0} \\frac{f(c + h) - f(c)}{h}, \\qquad v(c) = \\lim_{h \\to 0} \\frac{s(c + h) - s(c)}{h}',
          note: 'Persamaan garis singgung di $(c, f(c))$ adalah $y = m_{\\tan}(x - c) + f(c)$.',
          graphTest: { expr: 'x^2', x0: 2, chapterTool: 2, xDomain: [-3, 5], yDomain: [-2, 10] }
        }
      ],
      examples: [
        {
          title: 'Persamaan Garis Singgung Parabola',
          problem: 'Tentukan persamaan garis singgung kurva $y = x^2$ di titik $(2, 4)$.',
          steps: [
            {
              title: 'Hitung limit gradien sekan',
              latex: 'm_{\\tan} = \\lim_{h \\to 0} \\frac{(2 + h)^2 - 4}{h} = \\lim_{h \\to 0} (4 + h) = 4',
              explanation: 'Gradien garis singgung tepat di $x = 2$ adalah $4$.'
            },
            {
              title: 'Susun persamaan garis singgung',
              latex: 'y - 4 = 4(x - 2) \\implies y = 4x - 4',
              explanation: 'Gunakan bentuk titik-gradien $y - y_0 = m(x - x_0)$.'
            }
          ],
          answerLatex: 'y = 4x - 4',
          graphTest: { expr: 'x^2', x0: 2, chapterTool: 2, xDomain: [-3, 5], yDomain: [-2, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menyamakan kecepatan rata-rata pada $[a, b]$ dengan kecepatan sesaat di $t = a$.',
          correction: 'Kecepatan rata-rata menggunakan selisih berhingga $\\Delta t$, sedangkan kecepatan sesaat selalu memerlukan limit $h \\to 0$.'
        }
      ],
      defaultGraph: { expr: 'x^2', x0: 1.5, chapterTool: 2, xDomain: [-4, 4], yDomain: [-2, 8] },
      questions: [
        {
          id: '2.1-q1',
          type: 'numeric',
          prompt: 'Tentukan kemiringan garis singgung kurva $f(x) = x^2 + 2x$ di $x = 3$.',
          correctNumeric: 8,
          placeholder: 'Masukkan gradien',
          hint: 'Hitung $\\lim_{h \\to 0} \\frac{f(3+h) - f(3)}{h}$.',
          solutionSteps: ['$f\'(x) = 2x + 2$, sehingga di $x = 3$ gradiennya $2(3) + 2 = 8$.']
        },
        {
          id: '2.1-q2',
          type: 'numeric',
          prompt: 'Benda jatuh mengikuti posisi $s(t) = 16t^2$ kaki. Berapakah kecepatan sesaatnya saat $t = 2$ detik?',
          correctNumeric: 64,
          unit: 'kaki/dtk',
          placeholder: 'Masukkan nilai',
          hint: 'Hitung $v(2) = \\lim_{h \\to 0} \\frac{16(2+h)^2 - 64}{h}$.',
          solutionSteps: ['$v(t) = 32t \\implies v(2) = 64\\text{ kaki/dtk}$.']
        }
      ]
    },
    {
      id: '2.2',
      chapterId: 2,
      code: '2.2',
      titleEn: 'The Derivative',
      titleId: 'Turunan',
      page: 100,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Mendefinisikan turunan sebagai fungsi baru $f\'(x)$ serta keterkaitan keterdiferensialan dengan kekontinuan.',
      intuition: [
        'Alih-alih menghitung gradien satu per satu untuk tiap titik $c$, kita biarkan $x$ menjadi peubah bebas sehingga lahir fungsi kemiringan baru $f\'(x)$.',
        'Di setiap titik yang terdiferensialkan, kurva tampak mulus jika diperbesar—sehingga terdiferensialkan selalu menjamin kontinu, namun sudut tajam seperti $|x|$ membuktikan kebalikannya tidak berlaku.'
      ],
      formulas: [
        {
          label: 'Definisi Fungsi Turunan',
          latex: 'f\'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}',
          note: 'Notasi lain yang setara: $\\frac{dy}{dx}$ (Leibniz) atau $D_x f(x)$.',
          proof: 'Jika $f\'(c)$ ada, maka $\\lim_{x \\to c} [f(x) - f(c)] = \\lim_{x \\to c} \\frac{f(x)-f(c)}{x-c}(x-c) = f\'(c) \\cdot 0 = 0$, sehingga $f$ pasti kontinu di $c$.',
          graphTest: { expr: '1/x', x0: 1.5, chapterTool: 2, xDomain: [-4, 4], yDomain: [-4, 4] }
        }
      ],
      examples: [
        {
          title: 'Menemukan f′(x) dari Definisi Limit',
          problem: 'Gunakan definisi limit untuk menentukan turunan $f(x) = \\frac{1}{x}$.',
          steps: [
            {
              title: 'Samakan penyebut pada pembilang',
              latex: '\\frac{\\frac{1}{x+h} - \\frac{1}{x}}{h} = \\frac{x - (x + h)}{h\\,x(x + h)} = \\frac{-1}{x(x + h)}',
              explanation: 'Faktor $h$ habis terbagi secara rapi.'
            },
            {
              title: 'Ambil limit saat h → 0',
              latex: 'f\'(x) = \\lim_{h \\to 0} \\frac{-1}{x(x + h)} = -\\frac{1}{x^2}',
              explanation: 'Perhatikan $f\'(x)$ selalu negatif, sesuai grafik $1/x$ yang selalu turun pada setiap cabangnya.'
            }
          ],
          answerLatex: 'f\'(x) = -\\frac{1}{x^2}',
          graphTest: { expr: '1/x', x0: 1, chapterTool: 2, xDomain: [-4, 4], yDomain: [-4, 4] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menganggap semua fungsi kontinu pasti punya turunan di setiap titik.',
          correction: 'Coba ketik `abs(x)` di Studio Grafik: kurvanya tersambung di $x=0$, tetapi gradien kiri ($-1$) berbeda dari gradien kanan ($+1$).'
        }
      ],
      defaultGraph: { expr: 'x^3/3 - x', x0: 0.5, chapterTool: 2, xDomain: [-3.5, 3.5], yDomain: [-3, 3] },
      questions: [
        {
          id: '2.2-q1',
          type: 'mcq',
          prompt: 'Pernyataan manakah yang selalu benar di titik $x = c$?',
          options: [
            'Jika $f$ kontinu di $c$, maka $f$ terdiferensialkan di $c$',
            'Jika $f$ terdiferensialkan di $c$, maka $f$ kontinu di $c$',
            'Jika $f(c) = 0$, maka $f\'(c) = 0$',
            'Jika limit ada di $c$, maka $f\'(c)$ pasti ada'
          ],
          correctOptionIndex: 1,
          hint: 'Ingat contoh penyangkal $f(x) = |x|$ di $x = 0$.',
          solutionSteps: ['Keterdiferensialan selalu mengakibatkan kekontinuan, tetapi tidak sebaliknya.']
        },
        {
          id: '2.2-q2',
          type: 'numeric',
          prompt: 'Jika $f(x) = \\frac{1}{x}$, tentukan $f\'(2)$.',
          correctNumeric: -0.25,
          tolerance: 0.005,
          placeholder: 'Contoh: -1/4 atau -0.25',
          hint: 'Gunakan $f\'(x) = -1/x^2$.',
          solutionSteps: ['$f\'(2) = -1/2^2 = -1/4 = -0.25$.']
        }
      ]
    },
    {
      id: '2.3',
      chapterId: 2,
      code: '2.3',
      titleEn: 'Rules for Finding Derivatives',
      titleId: 'Aturan Pencarian Turunan',
      page: 107,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Aturan Pangkat, Kelinearan, Hasil Kali, dan Hasil Bagi untuk menurunkan fungsi aljabar dengan cepat.',
      intuition: [
        'Sekali dibuktikan lewat definisi limit, aturan diferensiasi membuat kita dapat menurunkan polinomial dan fungsi rasional dalam hitungan detik.',
        'Khusus perkalian dan pembagian, kedua faktor berubah bersamaan sehingga muncul suku silang $f\'g + fg\'$.'
      ],
      formulas: [
        {
          label: 'Aturan Pangkat, Perkalian, dan Pembagian',
          latex: '(x^n)\' = nx^{n-1}, \\qquad (fg)\' = f\'g + fg\', \\qquad \\left(\\frac{f}{g}\\right)\' = \\frac{f\'g - fg\'}{g^2}',
          note: 'Perhatikan urutan pengurangan pada Aturan Hasil Bagi: $f\'g$ selalu berada di depan.',
          graphTest: { expr: '(3*x - 5)/(x^2 + 7)', x0: 1, chapterTool: 2, xDomain: [-5, 6], yDomain: [-2, 2] }
        }
      ],
      examples: [
        {
          title: 'Menerapkan Aturan Hasil Bagi',
          problem: 'Tentukan turunan dari $f(x) = \\frac{3x - 5}{x^2 + 7}$.',
          steps: [
            {
              title: 'Tentukan turunan pembilang dan penyebut',
              latex: 'u = 3x - 5 \\ (u\' = 3), \\qquad v = x^2 + 7 \\ (v\' = 2x)',
              explanation: 'Pisahkan komponen $u$ dan $v$ secara rapi.'
            },
            {
              title: 'Substitusi ke Aturan Hasil Bagi dan sederhanakan',
              latex: 'f\'(x) = \\frac{3(x^2 + 7) - (3x - 5)(2x)}{(x^2 + 7)^2} = \\frac{-3x^2 + 10x + 21}{(x^2 + 7)^2}',
              explanation: 'Biarkan penyebut dalam bentuk kuadrat $(x^2 + 7)^2$.'
            }
          ],
          answerLatex: '\\frac{-3x^2 + 10x + 21}{(x^2 + 7)^2}',
          graphTest: { expr: '(3*x - 5)/(x^2 + 7)', x0: 1, chapterTool: 2, xDomain: [-5, 6], yDomain: [-2, 2] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menulis $(fg)\' = f\' \\cdot g\'$ dengan menurunkan tiap faktor secara terpisah.',
          correction: 'Gunakan selalu $(fg)\' = f\'g + fg\'$. Uji dengan $x \\cdot x = x^2$: turunannya $2x$, bukan $1 \\cdot 1 = 1$.'
        }
      ],
      defaultGraph: { expr: '2*x^3 - 5*x^2 + 4*x - 1', x0: 1, chapterTool: 2, xDomain: [-2, 4], yDomain: [-5, 8] },
      questions: [
        {
          id: '2.3-q1',
          type: 'numeric',
          prompt: 'Misalkan $f(x) = 2x^3 - 5x^2 + 4x - 9$. Hitung $f\'(2)$.',
          correctNumeric: 8,
          placeholder: 'Masukkan angka',
          hint: 'Gunakan Aturan Pangkat suku demi suku.',
          solutionSteps: ['$f\'(x) = 6x^2 - 10x + 4 \\implies f\'(2) = 24 - 20 + 4 = 8$.']
        },
        {
          id: '2.3-q2',
          type: 'symbolic',
          prompt: 'Tuliskan ekspresi turunan $f\'(x)$ untuk $f(x) = 3x^2 - 4x + 7$ (gunakan sintaks seperti `6*x - 4`).',
          correctExpr: '6*x - 4',
          placeholder: 'Contoh: 6*x - 4',
          hint: 'Turunan $3x^2$ adalah $6x$, turunan $-4x$ adalah $-4$, dan konstanta $7$ menjadi $0$.',
          solutionSteps: ['$f\'(x) = 6x - 4$.']
        }
      ]
    },
    {
      id: '2.4',
      chapterId: 2,
      code: '2.4',
      titleEn: 'Derivatives of Trigonometric Functions',
      titleId: 'Turunan Fungsi Trigonometri',
      page: 114,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Menurunkan enam fungsi trigonometri dasar dari dua limit sudut kecil pada Bab 1.',
      intuition: [
        'Amati kemiringan $y = \\sin x$: di $x = 0$ gradiennya $1$, di $x = \\pi/2$ datar ($0$), dan di $x = \\pi$ menurun dengan gradien $-1$—membentuk kurva $\\cos x$ persis sama.',
        'Dari $(\\sin x)\' = \\cos x$ dan $(\\cos x)\' = -\\sin x$, keempat turunan trigonometri lainnya diturunkan langsung dengan Aturan Hasil Bagi.'
      ],
      formulas: [
        {
          label: 'Enam Turunan Trigonometri Baku',
          latex: '(\\sin x)\' = \\cos x, \\quad (\\cos x)\' = -\\sin x, \\quad (\\tan x)\' = \\sec^2 x',
          note: 'Dan untuk fungsi "ko-": $(\\cot x)\' = -\\csc^2 x$, $(\\sec x)\' = \\sec x\\tan x$, $(\\csc x)\' = -\\csc x\\cot x$.',
          graphTest: { expr: 'sin(x)', x0: 0.7, chapterTool: 2, xDomain: [-6.5, 6.5], yDomain: [-2, 2] }
        }
      ],
      examples: [
        {
          title: 'Aturan Perkalian pada Fungsi Trigonometri',
          problem: 'Tentukan $\\frac{d}{dx}(x^2 \\sin x)$.',
          steps: [
            {
              title: 'Terapkan Aturan Perkalian',
              latex: '(x^2)\'\\sin x + x^2(\\sin x)\' = 2x\\sin x + x^2\\cos x',
              explanation: 'Turunkan $x^2$ lalu $\\sin x$ secara bergantian.'
            }
          ],
          answerLatex: '2x\\sin x + x^2\\cos x',
          graphTest: { expr: 'x^2 * sin(x)', x0: 1, chapterTool: 2, xDomain: [-5, 5], yDomain: [-10, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa tanda negatif pada $\\frac{d}{dx}(\\cos x) = -\\sin x$.',
          correction: 'Di kuadran I ($0 < x < \\pi/2$), kurva $\\cos x$ sedang turun sehingga turunannya wajib negatif.'
        }
      ],
      defaultGraph: { expr: 'sin(x)', x0: 0.7, chapterTool: 2, xDomain: [-6.5, 6.5], yDomain: [-2, 2] },
      questions: [
        {
          id: '2.4-q1',
          type: 'numeric',
          prompt: 'Tentukan gradien garis singgung $y = 2\\sin x + 3\\cos x$ di $x = 0$.',
          correctNumeric: 2,
          placeholder: 'Masukkan gradien',
          hint: 'Turunkan terlebih dahulu: $y\' = 2\\cos x - 3\\sin x$.',
          solutionSteps: ['$y\'(0) = 2(1) - 3(0) = 2$.']
        },
        {
          id: '2.4-q2',
          type: 'mcq',
          prompt: 'Apakah hasil dari $\\frac{d}{dx}(\\tan x)$?',
          options: ['$\\sec x$', '$\\sec^2 x$', '$-\\csc^2 x$', '$\\sec x \\tan x$'],
          correctOptionIndex: 1,
          hint: 'Gunakan Aturan Hasil Bagi pada $\\frac{\\sin x}{\\cos x}$.',
          solutionSteps: ['$\\frac{\\cos^2 x + \\sin^2 x}{\\cos^2 x} = \\frac{1}{\\cos^2 x} = \\sec^2 x$.']
        }
      ]
    },
    {
      id: '2.5',
      chapterId: 2,
      code: '2.5',
      titleEn: 'The Chain Rule',
      titleId: 'Aturan Rantai',
      page: 118,
      estimatedMinutes: 20,
      kind: 'lesson',
      subtitle: 'Menurunkan fungsi komposisi dengan mengalikan laju perubahan lapisan luar dan lapisan dalam.',
      intuition: [
        'Jika roda gigi $y$ berputar $3$ kali lebih cepat dari $u$, dan $u$ berputar $2$ kali lebih cepat dari $x$, maka $y$ berputar $3 \\times 2 = 6$ kali lebih cepat dari $x$.',
        'Aturan Rantai bekerja persis demikian: turunkan fungsi luar dengan isi tetap utuh, lalu kalikan dengan turunan fungsi dalamnya.'
      ],
      formulas: [
        {
          label: 'Aturan Rantai',
          latex: '\\frac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x), \\qquad \\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}',
          note: 'Dapat diterapkan berulang kali untuk komposisi berlapis tiga atau lebih.',
          graphTest: { expr: 'sin(2*x)', x0: 0.4, chapterTool: 2, xDomain: [-4, 4], yDomain: [-2.5, 2.5] }
        }
      ],
      examples: [
        {
          title: 'Komposisi Pangkat dan Trigonometri',
          problem: 'Tentukan $\\frac{d}{dx} \\sin^3(2x + 1)$.',
          steps: [
            {
              title: 'Kupas lapisan pangkat terluar',
              latex: '3\\sin^2(2x + 1) \\cdot \\frac{d}{dx}[\\sin(2x + 1)]',
              explanation: 'Ingat bahwa $\\sin^3(u) = (\\sin u)^3$.'
            },
            {
              title: 'Lanjutkan ke lapisan sinus dan linear di dalam',
              latex: '3\\sin^2(2x + 1) \\cdot \\cos(2x + 1) \\cdot 2 = 6\\sin^2(2x + 1)\\cos(2x + 1)',
              explanation: 'Kalikan seluruh faktor turunan berantai.'
            }
          ],
          answerLatex: '6\\sin^2(2x + 1)\\cos(2x + 1)',
          graphTest: { expr: '(sin(2*x + 1))^3', x0: 0, chapterTool: 2, xDomain: [-3, 3], yDomain: [-3, 3] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menurunkan bagian dalam langsung di dalam $f\'$, misalnya menulis $f\'(g\'(x))$.',
          correction: 'Biarkan $g(x)$ tetap utuh di dalam $f\'$, lalu kalikan $g\'(x)$ di luar.'
        }
      ],
      defaultGraph: { expr: 'sin(2*x)', x0: 0.4, chapterTool: 2, xDomain: [-4, 4], yDomain: [-2.5, 2.5] },
      questions: [
        {
          id: '2.5-q1',
          type: 'numeric',
          prompt: 'Jika $y = (3x - 4)^4$, hitung nilai $\\frac{dy}{dx}$ pada $x = 2$.',
          correctNumeric: 96,
          placeholder: 'Masukkan angka',
          hint: '$y\' = 4(3x - 4)^3 \\cdot 3$.',
          solutionSteps: ['$y\' = 12(3x - 4)^3$; pada $x = 2$, $12(2)^3 = 96$.']
        },
        {
          id: '2.5-q2',
          type: 'symbolic',
          prompt: 'Tuliskan turunan dari $f(x) = \\cos(x^2)$ (contoh format: `-2*x*sin(x^2)`).',
          correctExpr: '-2*x*sin(x^2)',
          placeholder: 'Masukkan ekspresi dalam x',
          hint: 'Turunan luar $-\\sin(u)$ dikalikan turunan dalam $2x$.',
          solutionSteps: ['$\\frac{d}{dx}\\cos(x^2) = -\\sin(x^2) \\cdot 2x = -2x\\sin(x^2)$.']
        }
      ]
    },
    {
      id: '2.6',
      chapterId: 2,
      code: '2.6',
      titleEn: 'Higher-Order Derivatives',
      titleId: 'Turunan Tingkat Tinggi',
      page: 125,
      estimatedMinutes: 15,
      kind: 'lesson',
      subtitle: 'Menurunkan fungsi turunan untuk memperoleh percepatan, kelengkungan, dan pola turunan ke-$n$.',
      intuition: [
        'Karena $f\'(x)$ adalah fungsi baru, kita bisa menurunkannya lagi menjadi turunan kedua $f\'\'(x)$ yang mengukur seberapa cepat kemiringan berubah.',
        'Dalam kinematika, turunan pertama posisi $s(t)$ adalah kecepatan $v(t)$, dan turunan keduanya adalah percepatan $a(t)$.'
      ],
      formulas: [
        {
          label: 'Notasi Turunan Tingkat Tinggi & Kinematika',
          latex: 'f\'\'(x) = \\frac{d^2y}{dx^2}, \\quad f^{(n)}(x) = \\frac{d^ny}{dx^n}, \\qquad a(t) = v\'(t) = s\'\'(t)',
          note: 'Tanda kurung pada $f^{(4)}(x)$ membedakan turunan ke-4 dari perpangkatan ke-4.',
          graphTest: { expr: 'x^4/4 - 1.5*x^2', x0: 1, chapterTool: 2, xDomain: [-3.5, 3.5], yDomain: [-4, 5] }
        }
      ],
      examples: [
        {
          title: 'Percepatan dari Fungsi Posisi Kubik',
          problem: 'Sebuah partikel bergerak dengan posisi $s(t) = t^3 - 6t^2 + 9t$. Hitung percepatannya saat $t = 3$.',
          steps: [
            {
              title: 'Cari kecepatan v(t) dan percepatan a(t)',
              latex: 'v(t) = 3t^2 - 12t + 9 \\implies a(t) = 6t - 12',
              explanation: 'Turunkan dua kali berturut-turut.'
            },
            {
              title: 'Evaluasi pada t = 3',
              latex: 'a(3) = 6(3) - 12 = 6',
              explanation: 'Percepatan bernilai positif $6$ satuan/detik².'
            }
          ],
          answerLatex: 'a(3) = 6',
          graphTest: { expr: 'x^3 - 6*x^2 + 9*x', x0: 3, chapterTool: 2, xDomain: [-1, 5], yDomain: [-5, 10] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Membaca $\\frac{d^2y}{dx^2}$ sebagai kuadrat dari turunan pertama $\\left(\\frac{dy}{dx}\\right)^2$.',
          correction: '$\\frac{d^2y}{dx^2}$ berarti menerapkan operator turunan dua kali, bukan mengkuadratkan $y\'$.'
        }
      ],
      defaultGraph: { expr: 'x^4/4 - 1.5*x^2', x0: 1, chapterTool: 2, xDomain: [-3.5, 3.5], yDomain: [-4, 5] },
      questions: [
        {
          id: '2.6-q1',
          type: 'numeric',
          prompt: 'Jika $f(x) = x^4 - 3x^2 + 5x$, hitung $f\'\'(2)$.',
          correctNumeric: 42,
          placeholder: 'Masukkan angka',
          hint: 'Cari $f\'(x)$ lalu $f\'\'(x) = 12x^2 - 6$.',
          solutionSteps: ['$f\'\'(2) = 12(4) - 6 = 42$.']
        },
        {
          id: '2.6-q2',
          type: 'mcq',
          prompt: 'Berapakah turunan ke-4 dari $y = \\sin x$?',
          options: ['$\\cos x$', '$-\\sin x$', '$-\\cos x$', '$\\sin x$'],
          correctOptionIndex: 3,
          hint: 'Turunan fungsi sinus berulang setiap siklus 4 kali.',
          solutionSteps: ['$y\' = \\cos x$, $y\'\' = -\\sin x$, $y\'\'\' = -\\cos x$, $y^{(4)} = \\sin x$.']
        }
      ]
    },
    {
      id: '2.7',
      chapterId: 2,
      code: '2.7',
      titleEn: 'Implicit Differentiation',
      titleId: 'Diferensiasi Implisit',
      page: 130,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Mencari kemiringan garis singgung pada kurva implisit seperti lingkaran tanpa perlu menyatakan $y$ secara eksplisit.',
      intuition: [
        'Banyak kurva penting seperti $x^2 + y^2 = 25$ tidak dapat ditulis sebagai satu fungsi eksplisit tunggal $y = f(x)$.',
        'Dengan menganggap $y$ sebagai fungsi dari $x$ dan menerapkan Aturan Rantai pada setiap suku $y$ (menempelkan $\\frac{dy}{dx}$), kita langsung mendapatkan rumus gradiennya.'
      ],
      formulas: [
        {
          label: 'Aturan Rantai untuk Suku Implisit y',
          latex: '\\frac{d}{dx}[g(y)] = g\'(y)\\frac{dy}{dx}, \\qquad \\frac{d}{dx}(x^{p/q}) = \\frac{p}{q}x^{(p/q)-1}',
          note: 'Contoh: $\\frac{d}{dx}(y^3) = 3y^2\\frac{dy}{dx}$ dan $\\frac{d}{dx}(xy) = y + x\\frac{dy}{dx}$.',
          graphTest: { expr: 'sqrt(25 - x^2)', x0: 3, chapterTool: 2, xDomain: [-6, 6], yDomain: [-1, 6] }
        }
      ],
      examples: [
        {
          title: 'Gradien Garis Singgung Lingkaran',
          problem: 'Tentukan $\\frac{dy}{dx}$ untuk $x^2 + y^2 = 25$ di titik $(3, 4)$.',
          steps: [
            {
              title: 'Turunkan kedua ruas terhadap x',
              latex: '2x + 2y\\frac{dy}{dx} = 0 \\implies \\frac{dy}{dx} = -\\frac{x}{y}',
              explanation: 'Turunan konstanta $25$ adalah $0$.'
            },
            {
              title: 'Substitusi titik (3, 4)',
              latex: '\\left.\\frac{dy}{dx}\\right|_{(3,4)} = -\\frac{3}{4}',
              explanation: 'Garis singgung tegak lurus terhadap jari-jari bergradien $4/3$.'
            }
          ],
          answerLatex: '-\\frac{3}{4}',
          graphTest: { expr: 'sqrt(25 - x^2)', x0: 3, chapterTool: 2, xDomain: [-6, 6], yDomain: [-1, 6] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa menurunkan konstanta di ruas kanan (menulis $2x + 2yy\' = 25$).',
          correction: 'Turunan konstanta selalu bernilai $0$.'
        }
      ],
      defaultGraph: { expr: 'sqrt(25 - x^2)', x0: 3, chapterTool: 2, xDomain: [-6, 6], yDomain: [-1, 6] },
      questions: [
        {
          id: '2.7-q1',
          type: 'numeric',
          prompt: 'Untuk kurva $x^2 + xy + y^2 = 7$, hitung $\\frac{dy}{dx}$ di titik $(1, 2)$.',
          correctNumeric: -0.8,
          tolerance: 0.01,
          placeholder: 'Contoh: -4/5 atau -0.8',
          hint: 'Gunakan Aturan Perkalian pada $xy$: $2x + y + xy\' + 2yy\' = 0$.',
          solutionSteps: [
            'Substitusi $(1, 2)$: $2 + 2 + y\' + 4y\' = 0 \\implies 5y\' = -4 \\implies y\' = -0.8$.'
          ]
        },
        {
          id: '2.7-q2',
          type: 'numeric',
          prompt: 'Jika $f(x) = x^{3/2}$, hitung $f\'(4)$.',
          correctNumeric: 3,
          placeholder: 'Masukkan angka',
          hint: '$f\'(x) = \\frac{3}{2}\\sqrt{x}$.',
          solutionSteps: ['$f\'(4) = \\frac{3}{2}(2) = 3$.']
        }
      ]
    },
    {
      id: '2.8',
      chapterId: 2,
      code: '2.8',
      titleEn: 'Related Rates',
      titleId: 'Laju yang Berkaitan',
      page: 135,
      estimatedMinutes: 20,
      kind: 'lesson',
      subtitle: 'Menghubungkan laju perubahan waktu dari dua atau lebih besaran geometri/fisika melalui turunan implisit terhadap $t$.',
      intuition: [
        'Saat balon mengembang atau tangga meluncur turun dari dinding, beberapa besaran berubah bersamaan terhadap waktu $t$.',
        'Kunci emasnya: tulis persamaan geometri umum terlebih dahulu, turunkan kedua ruas terhadap $t$, barulah masukkan angka sesaat (snapshot) pada tahap akhir.'
      ],
      formulas: [
        {
          label: 'Strategi 4 Langkah Laju Terkait',
          latex: 'F(x(t), y(t)) = C \\xrightarrow{\\frac{d}{dt}} \\text{Hubungan } \\frac{dx}{dt} \\text{ dan } \\frac{dy}{dt} \\xrightarrow{\\text{substitusi sesaat}} \\text{Solusi}',
          note: 'Jangan pernah memasukkan nilai variabel yang sedang berubah sebelum proses diferensiasi!'
        }
      ],
      examples: [
        {
          title: 'Masalah Tangga Meluncur',
          problem: 'Tangga sepanjang $10\\text{ kaki}$ bersandar di dinding. Jika ujung bawah bergeser menjauh $2\\text{ kaki/dtk}$, seberapa cepat ujung atas turun saat ujung bawah berjarak $6\\text{ kaki}$?',
          steps: [
            {
              title: 'Hubungkan x dan y dengan Pythagoras lalu turunkan terhadap t',
              latex: 'x^2 + y^2 = 100 \\implies 2x\\frac{dx}{dt} + 2y\\frac{dy}{dt} = 0 \\implies \\frac{dy}{dt} = -\\frac{x}{y}\\frac{dx}{dt}',
              explanation: 'Panjang tangga $10$ konstan, sedangkan $x(t)$ dan $y(t)$ berubah.'
            },
            {
              title: 'Masukkan kondisi sesaat x = 6',
              latex: 'y = \\sqrt{100 - 36} = 8 \\implies \\frac{dy}{dt} = -\\frac{6}{8}(2) = -1.5\\text{ kaki/dtk}',
              explanation: 'Tanda negatif menunjukkan ujung atas bergerak turun.'
            }
          ],
          answerLatex: '-1.5\\text{ kaki/dtk}',
          graphTest: { expr: 'sqrt(100 - x^2)', x0: 6, chapterTool: 2, xDomain: [0, 10.5], yDomain: [0, 10.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Memasukkan $x = 6$ sebelum menurunkan persamaan terhadap $t$.',
          correction: 'Memasukkan angka sesaat terlalu dini akan mengubah variabel bergerak menjadi konstanta sehingga turunannya hilang.'
        }
      ],
      defaultGraph: { expr: 'sqrt(100 - x^2)', x0: 6, chapterTool: 2, xDomain: [0, 10.5], yDomain: [0, 10.5] },
      questions: [
        {
          id: '2.8-q1',
          type: 'numeric',
          prompt: 'Jari-jari lingkaran bertambah dengan laju $\\frac{dr}{dt} = 3\\text{ cm/dtk}$. Berapakah koefisien $\\pi$ dari laju pertambahan luas $\\frac{dA}{dt}$ saat $r = 5\\text{ cm}$?',
          correctNumeric: 30,
          placeholder: 'Koefisien π',
          hint: '$A = \\pi r^2 \\implies \\frac{dA}{dt} = 2\\pi r\\frac{dr}{dt}$.',
          solutionSteps: ['$\\frac{dA}{dt} = 2\\pi(5)(3) = 30\\pi$, sehingga koefisiennya $30$.']
        },
        {
          id: '2.8-q2',
          type: 'numeric',
          prompt: 'Rusuk kubus $s$ bertambah $0.5\\text{ m/dtk}$. Seberapa cepat volumenya $V = s^3$ bertambah saat $s = 4\\text{ m}$?',
          correctNumeric: 24,
          unit: 'm³/dtk',
          placeholder: 'Masukkan nilai',
          hint: '$\\frac{dV}{dt} = 3s^2\\frac{ds}{dt}$.',
          solutionSteps: ['$\\frac{dV}{dt} = 3(16)(0.5) = 24\\text{ m}^3/\\text{dtk}$.']
        }
      ]
    },
    {
      id: '2.9',
      chapterId: 2,
      code: '2.9',
      titleEn: 'Differentials and Approximations',
      titleId: 'Diferensial dan Aproksimasi',
      page: 142,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Menggunakan garis singgung sebagai aproksimasi linear lokal dan menaksir perambatan galat pengukuran.',
      intuition: [
        'Perbesar kurva mulus di sekitar $x = a$: kurva hampir tak dapat dibedakan dari garis singgungnya $L(x) = f(a) + f\'(a)(x - a)$.',
        'Diferensial $dy = f\'(x)\\,dx$ memberi taksiran cepat untuk perubahan sesungguhnya $\\Delta y$ ketika $dx$ kecil.'
      ],
      formulas: [
        {
          label: 'Diferensial & Aproksimasi Linear',
          latex: 'dy = f\'(x)\\,dx, \\qquad f(a + \\Delta x) \\approx f(a) + f\'(a)\\Delta x',
          note: 'Semakin kecil $|\\Delta x|$, semakin akurat taksiran garis singgung.',
          graphTest: { expr: 'sqrt(x + 4)', x0: 0, chapterTool: 2, xDomain: [-4, 6], yDomain: [0, 4] }
        }
      ],
      examples: [
        {
          title: 'Aproksimasi Linear Akar Kuadrat',
          problem: 'Gunakan diferensial untuk menaksir nilai $\\sqrt{4.2}$.',
          steps: [
            {
              title: 'Pilih titik jangkar a = 4 dengan dx = 0.2',
              latex: 'f(x) = \\sqrt{x}, \\quad f(4) = 2, \\quad f\'(4) = \\frac{1}{2\\sqrt{4}} = 0.25',
              explanation: 'Nilai $\\sqrt{4} = 2$ diketahui eksak.'
            },
            {
              title: 'Hitung dy dan jumlahkan',
              latex: 'dy = 0.25(0.2) = 0.05 \\implies \\sqrt{4.2} \\approx 2 + 0.05 = 2.05',
              explanation: 'Nilai sebenarnya $2.04939\\dots$—galatnya kurang dari $0.0007$!'
            }
          ],
          answerLatex: '\\sqrt{4.2} \\approx 2.05',
          graphTest: { expr: 'sqrt(x)', x0: 4, chapterTool: 2, xDomain: [0, 8], yDomain: [0, 3.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menggunakan aproksimasi garis singgung untuk langkah $dx$ yang terlalu jauh dari $a$.',
          correction: 'Galat linearisasi membesar sebanding dengan $(\\Delta x)^2$, jadi jaga agar $dx$ tetap kecil.'
        }
      ],
      defaultGraph: { expr: 'sqrt(x + 4)', x0: 0, chapterTool: 2, xDomain: [-4, 6], yDomain: [0, 4] },
      questions: [
        {
          id: '2.9-q1',
          type: 'numeric',
          prompt: 'Gunakan aproksimasi linear di $a = 9$ untuk menaksir $\\sqrt{9.6}$.',
          correctNumeric: 3.1,
          tolerance: 0.005,
          placeholder: 'Contoh: 3.1',
          hint: '$f(9) = 3$, $f\'(9) = 1/6$, dan $dx = 0.6$.',
          solutionSteps: ['$dy = (1/6)(0.6) = 0.1 \\implies \\sqrt{9.6} \\approx 3.1$.']
        },
        {
          id: '2.9-q2',
          type: 'numeric',
          prompt: 'Untuk $y = x^3$, hitung diferensial $dy$ saat $x = 2$ dan $dx = 0.05$.',
          correctNumeric: 0.6,
          tolerance: 0.005,
          placeholder: 'Masukkan dy',
          hint: '$dy = 3x^2\\,dx$.',
          solutionSteps: ['$dy = 3(4)(0.05) = 0.6$.']
        }
      ]
    },
    {
      id: '2.10',
      chapterId: 2,
      code: '2.10',
      titleEn: 'Chapter Review',
      titleId: 'Tinjauan Bab',
      page: 147,
      estimatedMinutes: 25,
      kind: 'chapter-review',
      subtitle: 'Latihan terpadu aturan turunan, aturan rantai, diferensiasi implisit, laju terkait, dan diferensial.',
      intuition: [
        'Bab 2 memberi Anda perangkat lengkap untuk menghitung laju perubahan. Uji ketepatan Anda melalui soal Tinjauan Bab 2 pada tab Mode Latihan & Coret-Coretan.'
      ],
      formulas: [
        {
          label: 'Ringkasan Aturan Diferensiasi',
          latex: '(fg)\' = f\'g + fg\', \\quad \\left(\\frac{f}{g}\\right)\' = \\frac{f\'g - fg\'}{g^2}, \\quad [f(g(x))]\' = f\'(g(x))g\'(x)',
          note: 'Identifikasi struktur terluar ekspresi (jumlah, hasil kali, hasil bagi, atau komposisi) sebelum mulai menurunkan.'
        }
      ],
      examples: [
        {
          title: 'Kombinasi Aturan Perkalian dan Rantai',
          problem: 'Tentukan turunan dari $y = x\\cos(3x)$.',
          steps: [
            {
              title: 'Terapkan Aturan Perkalian lalu Rantai',
              latex: 'y\' = (1)\\cos(3x) + x(-3\\sin(3x)) = \\cos(3x) - 3x\\sin(3x)',
              explanation: 'Jangan lupa faktor turunan dalam $3$ dari $3x$.'
            }
          ],
          answerLatex: '\\cos(3x) - 3x\\sin(3x)',
          graphTest: { expr: 'x * cos(3*x)', x0: 0.5, chapterTool: 2, xDomain: [-4, 4], yDomain: [-5, 5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa mengalikan turunan dalam saat menurunkan fungsi berpangkat seperti $(x^2+1)^3$.',
          correction: 'Setiap basis selain $x$ tunggal wajib dikalikan turunan dalamnya.'
        }
      ],
      defaultGraph: { expr: 'x * cos(3*x)', x0: 0.5, chapterTool: 2, xDomain: [-4, 4], yDomain: [-5, 5] },
      questions: [
        {
          id: '2.10-q1',
          type: 'numeric',
          prompt: 'Hitung $f\'(1)$ untuk $f(x) = (x^2 + 1)^3$.',
          correctNumeric: 24,
          placeholder: 'Masukkan angka',
          hint: '$f\'(x) = 3(x^2+1)^2 \\cdot 2x$.',
          solutionSteps: ['$f\'(1) = 6(1)(2)^2 = 24$.']
        },
        {
          id: '2.10-q2',
          type: 'numeric',
          prompt: 'Tentukan $f\'\'(0)$ untuk $f(x) = \\cos(2x)$.',
          correctNumeric: -4,
          placeholder: 'Masukkan angka',
          hint: '$f\'(x) = -2\\sin(2x)$, $f\'\'(x) = -4\\cos(2x)$.',
          solutionSteps: ['$f\'\'(0) = -4\\cos(0) = -4$.']
        },
        {
          id: '2.10-q3',
          type: 'numeric',
          prompt: 'Untuk $x^2 - y^2 = 9$, hitung $\\frac{dy}{dx}$ di titik $(5, 4)$.',
          correctNumeric: 1.25,
          placeholder: 'Contoh: 5/4 atau 1.25',
          hint: '$2x - 2yy\' = 0 \\implies y\' = x/y$.',
          solutionSteps: ['$y\' = 5/4 = 1.25$.']
        },
        {
          id: '2.10-q4',
          type: 'numeric',
          prompt: 'Gunakan diferensial pada $f(x) = x^3$ di $a = 3$ untuk menaksir $(3.01)^3$.',
          correctNumeric: 27.27,
          placeholder: 'Contoh: 27.27',
          hint: '$f(3) = 27$ dan $f\'(3) = 27$.',
          solutionSteps: ['$27 + 27(0.01) = 27.27$.']
        },
        {
          id: '2.10-q5',
          type: 'mcq',
          prompt: 'Manakah hasil yang tepat untuk $\\frac{d}{dx}\\left(\\frac{\\sin x}{x}\\right)$?',
          options: [
            '$\\cos x$',
            '$\\frac{x\\cos x - \\sin x}{x^2}$',
            '$\\frac{\\sin x - x\\cos x}{x^2}$',
            '$\\frac{x\\cos x + \\sin x}{x^2}$'
          ],
          correctOptionIndex: 1,
          hint: 'Gunakan Aturan Hasil Bagi.',
          solutionSteps: ['$\\frac{(\\cos x)(x) - (\\sin x)(1)}{x^2} = \\frac{x\\cos x - \\sin x}{x^2}$.']
        }
      ]
    },
    {
      id: '2-rp',
      chapterId: 2,
      code: 'R&P',
      titleEn: 'Review and Preview Problems',
      titleId: 'Soal Tinjauan & Pratinjau',
      page: 150,
      estimatedMinutes: 20,
      kind: 'review-preview',
      subtitle: 'Mencari akar $f\'(x) = 0$ dan analisis tanda sebagai bekal optimasi dan sketsa grafik di Bab 3.',
      intuition: [
        'Di Bab 3, tanda dari $f\'(x)$ dan $f\'\'(x)$ akan memetakan seluruh bukit, lembah, dan lekukan kurva. Latihan ini menyiapkan keterampilan menyelesaikan persamaan $f\'(x) = 0$.'
      ],
      formulas: [
        {
          label: 'Pratinjau Titik Stasioner',
          latex: 'f\'(x) = 0 \\quad \\text{(kandidat puncak dan lembah)}',
          note: 'Garis singgung mendatar menandai tempat kurva berpotensi berbalik arah.',
          graphTest: { expr: 'x^3 - 3*x + 2', x0: 1, chapterTool: 2, xDomain: [-3, 3], yDomain: [-2, 6] }
        }
      ],
      examples: [
        {
          title: 'Mencari Titik Garis Singgung Mendatar',
          problem: 'Tentukan semua nilai $x$ di mana $f(x) = x^3 - 3x + 2$ memiliki garis singgung mendatar.',
          steps: [
            {
              title: 'Turunkan dan faktorkan',
              latex: 'f\'(x) = 3x^2 - 3 = 3(x - 1)(x + 1) = 0 \\implies x = -1,\\ 1',
              explanation: 'Titik-titik inilah yang akan diklasifikasikan di Bab 3.1.'
            }
          ],
          answerLatex: 'x = -1,\\ 1',
          graphTest: { expr: 'x^3 - 3*x + 2', x0: -1, chapterTool: 2, xDomain: [-3, 3], yDomain: [-2, 6] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Membagi kedua ruas $3x^2 - 6x = 0$ dengan $x$ sehingga kehilangan akar $x = 0$.',
          correction: 'Selalu faktorkan: $3x(x - 2) = 0$ agar semua solusi tetap terjaga.'
        }
      ],
      defaultGraph: { expr: 'x^3 - 3*x + 2', x0: 1, chapterTool: 2, xDomain: [-3, 3], yDomain: [-2, 6] },
      questions: [
        {
          id: '2-rp-q1',
          type: 'numeric',
          prompt: 'Tentukan nilai $x > 0$ di mana $f(x) = x^3 - 12x + 5$ memiliki garis singgung mendatar.',
          correctNumeric: 2,
          placeholder: 'Masukkan x > 0',
          hint: 'Selesaikan $3x^2 - 12 = 0$.',
          solutionSteps: ['$x^2 = 4 \\implies x = 2$ (positif).']
        },
        {
          id: '2-rp-q2',
          type: 'mcq',
          prompt: 'Pada selang manakah $f\'(x) = 2x - 6$ bernilai positif?',
          options: ['$(-\\infty, 3)$', '$(3, \\infty)$', '$(-3, 3)$', '$(6, \\infty)$'],
          correctOptionIndex: 1,
          hint: 'Selesaikan $2x - 6 > 0$.',
          solutionSteps: ['$x > 3$, yaitu $(3, \\infty)$.']
        },
        {
          id: '2-rp-q3',
          type: 'numeric',
          prompt: 'Luas persegi panjang diberikan oleh $A(x) = x(20 - x)$. Tentukan nilai $x$ saat $A\'(x) = 0$.',
          correctNumeric: 10,
          placeholder: 'Masukkan x',
          hint: 'Turunkan $20x - x^2$ lalu samakan dengan $0$.',
          solutionSteps: ['$20 - 2x = 0 \\implies x = 10$.']
        },
        {
          id: '2-rp-q4',
          type: 'numeric',
          prompt: 'Selesaikan $f\'\'(x) = 0$ untuk $f(x) = x^3 - 9x^2 + 15x$.',
          correctNumeric: 3,
          placeholder: 'Masukkan x',
          hint: '$f\'\'(x) = 6x - 18$.',
          solutionSteps: ['$6x - 18 = 0 \\implies x = 3$.']
        },
        {
          id: '2-rp-q5',
          type: 'mcq',
          prompt: 'Fungsi manakah yang memiliki turunan $F\'(x) = 3x^2$?',
          options: ['$F(x) = 6x$', '$F(x) = x^3 + 7$', '$F(x) = 3x^3$', '$F(x) = x^2$'],
          correctOptionIndex: 1,
          hint: 'Turunkan tiap pilihan; konstanta turunannya $0$.',
          solutionSteps: ['$(x^3 + 7)\' = 3x^2$, pratinjau antiturunan Bab 3.8.']
        }
      ]
    }
  ]
};
