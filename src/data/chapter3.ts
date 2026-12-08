import { ChapterMeta } from '../types/curriculum';

export const chapter3: ChapterMeta = {
  id: 3,
  number: 3,
  titleEn: 'Applications of the Derivative',
  titleId: 'Aplikasi Turunan',
  startPage: 151,
  summary:
    'Memanfaatkan turunan pertama dan kedua untuk mencari nilai ekstrem, memetakan kemonotonan dan kecekungan, memecahkan masalah optimasi, Teorema Nilai Rata-Rata, Metode Newton, antiturunan, dan persamaan diferensial.',
  sections: [
    {
      id: '3.1',
      chapterId: 3,
      code: '3.1',
      titleEn: 'Maxima and Minima',
      titleId: 'Maksimum dan Minimum',
      page: 151,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Menentukan nilai ekstrem global pada selang tertutup lewat Teorema Nilai Ekstrem dan titik kritis.',
      intuition: [
        'Setiap fungsi kontinu pada selang tertutup dan terbatas $[a, b]$ pasti mencapai nilai tertinggi (maksimum global) dan nilai terendah (minimum global).',
        'Nilai ekstrem hanya mungkin muncul di tiga jenis titik kritis: titik ujung $a$ dan $b$, titik stasioner ($f\'(c) = 0$), atau titik singular ($f\'(c)$ tidak ada).'
      ],
      formulas: [
        {
          label: 'Teorema Titik Kritis',
          latex: '\\text{Ekstrem di } c \\in [a, b] \\implies c \\in \\{a, b\\},\\ f\'(c) = 0,\\ \\text{atau } f\'(c) \\text{ tidak ada}',
          note: 'Cukup evaluasi $f(x)$ pada semua titik kritis dan titik ujung, lalu bandingkan hasilnya.',
          graphTest: { expr: 'x^3 - 3*x', chapterTool: 3, xDomain: [-3, 3], yDomain: [-4, 4] }
        }
      ],
      examples: [
        {
          title: 'Ekstrem Global pada Selang Tertutup',
          problem: 'Tentukan nilai maksimum dan minimum $f(x) = x^3 - 3x$ pada $[-2, 2]$.',
          steps: [
            {
              title: 'Cari titik stasioner',
              latex: 'f\'(x) = 3x^2 - 3 = 3(x - 1)(x + 1) = 0 \\implies x = -1,\\ 1',
              explanation: 'Kedua titik berada di dalam $[-2, 2]$.'
            },
            {
              title: 'Evaluasi di semua kandidat',
              latex: 'f(-2) = -2,\\quad f(-1) = 2,\\quad f(1) = -2,\\quad f(2) = 2',
              explanation: 'Nilai maksimum global adalah $2$ dan minimum global adalah $-2$.'
            }
          ],
          answerLatex: '\\max = 2,\\quad \\min = -2',
          graphTest: { expr: 'x^3 - 3*x', chapterTool: 3, xDomain: [-3, 3], yDomain: [-4, 4] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Hanya memeriksa $f\'(x) = 0$ dan melupakan titik ujung selang $a$ dan $b$.',
          correction: 'Pada selang tertutup, nilai tertinggi atau terendah sangat sering terjadi tepat di titik ujung.'
        }
      ],
      defaultGraph: { expr: 'x^3 - 3*x', chapterTool: 3, xDomain: [-3, 3], yDomain: [-4, 4] },
      questions: [
        {
          id: '3.1-q1',
          type: 'numeric',
          prompt: 'Tentukan nilai maksimum global $f(x) = -x^2 + 4x + 1$ pada selang $[0, 3]$.',
          correctNumeric: 5,
          placeholder: 'Masukkan nilai maksimum',
          hint: 'Selesaikan $f\'(x) = -2x + 4 = 0$ lalu uji $f(0), f(2), f(3)$.',
          solutionSteps: ['$f\'(x) = 0 \\implies x = 2$. $f(0)=1$, $f(2)=5$, $f(3)=4$. Maksimum $= 5$.']
        },
        {
          id: '3.1-q2',
          type: 'mcq',
          prompt: 'Manakah yang BUKAN merupakan kandidat titik ekstrem pada selang $[a, b]$?',
          options: ['Titik ujung $a$ dan $b$', 'Titik stasioner $f\'(c) = 0$', 'Titik singular ($f\'(c)$ tidak ada)', 'Akar fungsi $f(c) = 0$'],
          correctOptionIndex: 3,
          hint: 'Memotong sumbu-$x$ tidak berarti kurva berbalik arah.',
          solutionSteps: ['Akar $f(c) = 0$ hanya menunjukkan perpotongan sumbu-$x$, bukan syarat titik kritis.']
        }
      ]
    },
    {
      id: '3.2',
      chapterId: 3,
      code: '3.2',
      titleEn: 'Monotonicity and Concavity',
      titleId: 'Kemonotonan dan Kecekungan',
      page: 155,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Membaca arah naik-turun kurva dari tanda $f\'(x)$ dan arah lengkung kecekungan dari tanda $f\'\'(x)$.',
      intuition: [
        'Tanda turunan pertama $f\'(x)$ menentukan arah: positif berarti fungsi naik, negatif berarti fungsi turun.',
        'Tanda turunan kedua $f\'\'(x)$ menentukan kelengkungan: positif berarti cekung ke atas (membentuk mangkuk), negatif berarti cekung ke bawah; titik tempat kecekungan berubah tanda disebut titik belok (inflection point).'
      ],
      formulas: [
        {
          label: 'Teorema Kemonotonan & Kecekungan',
          latex: 'f\'(x) > 0 \\implies \\text{naik}; \\qquad f\'\'(x) > 0 \\implies \\text{cekung atas}; \\qquad f\'\'(x) < 0 \\implies \\text{cekung bawah}',
          note: 'Titik belok $(c, f(c))$ wajib disertai perubahan tanda $f\'\'(x)$ di kiri dan kanan $c$.',
          graphTest: { expr: 'x^4/4 - 1.5*x^2', chapterTool: 3, xDomain: [-3.5, 3.5], yDomain: [-3.5, 4.5] }
        }
      ],
      examples: [
        {
          title: 'Kecekungan dan Titik Belok Kurva Kuartik',
          problem: 'Tentukan titik belok dan selang kecekungan dari $f(x) = \\frac{1}{4}x^4 - \\frac{3}{2}x^2$.',
          steps: [
            {
              title: 'Hitung turunan pertama dan kedua',
              latex: 'f\'(x) = x^3 - 3x, \\qquad f\'\'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)',
              explanation: 'Kandidat titik belok adalah $x = -1$ dan $x = 1$.'
            },
            {
              title: 'Uji tanda f″(x)',
              latex: '(-\\infty, -1): f\'\' > 0; \\quad (-1, 1): f\'\' < 0; \\quad (1, \\infty): f\'\' > 0',
              explanation: 'Karena tanda berubah di kedua titik, $(-1, -5/4)$ dan $(1, -5/4)$ adalah titik belok.'
            }
          ],
          answerLatex: '\\text{Titik belok di } x = \\pm 1',
          graphTest: { expr: 'x^4/4 - 1.5*x^2', chapterTool: 3, xDomain: [-3.5, 3.5], yDomain: [-3.5, 4.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menyimpulkan titik belok setiap kali $f\'\'(c) = 0$.',
          correction: 'Untuk $f(x) = x^4$, $f\'\'(0) = 0$ namun $f\'\'(x) = 12x^2 \\ge 0$ di mana-mana—kecekungan tak berubah sehingga $(0, 0)$ bukan titik belok.'
        }
      ],
      defaultGraph: { expr: 'x^4/4 - 1.5*x^2', chapterTool: 3, xDomain: [-3.5, 3.5], yDomain: [-3.5, 4.5] },
      questions: [
        {
          id: '3.2-q1',
          type: 'numeric',
          prompt: 'Tentukan koordinat $x$ titik belok dari $f(x) = x^3 - 6x^2 + 9x + 2$.',
          correctNumeric: 2,
          placeholder: 'Masukkan nilai x',
          hint: 'Selesaikan $f\'\'(x) = 6x - 12 = 0$.',
          solutionSteps: ['$f\'\'(x) = 6x - 12 = 0 \\implies x = 2$, dan tanda $f\'\'$ berubah dari negatif ke positif.']
        },
        {
          id: '3.2-q2',
          type: 'mcq',
          prompt: 'Jika $f\'(x) < 0$ dan $f\'\'(x) > 0$ pada suatu selang, bagaimana bentuk kurvanya?',
          options: [
            'Naik dan cekung ke atas',
            'Turun dan cekung ke atas',
            'Naik dan cekung ke bawah',
            'Turun dan cekung ke bawah'
          ],
          correctOptionIndex: 1,
          hint: '$f\' < 0$ artinya turun; $f\'\' > 0$ artinya cekung ke atas.',
          solutionSteps: ['Kurva bergerak turun sambil melengkung ke atas seperti sisi kiri mangkuk.']
        }
      ]
    },
    {
      id: '3.3',
      chapterId: 3,
      code: '3.3',
      titleEn: 'Local Extrema and Extrema on Open Intervals',
      titleId: 'Ekstrem Lokal & Interval Terbuka',
      page: 162,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Mengklasifikasikan puncak dan lembah menggunakan Uji Turunan Pertama dan Uji Turunan Kedua.',
      intuition: [
        'Pada selang terbuka atau tak hingga, tidak ada titik ujung. Sebagai gantinya, kita menguji perubahan tanda $f\'$ atau melihat kelengkungan $f\'\'(c)$ tepat di titik stasioner.',
        'Jika garis singgung datar ($f\'(c)=0$) dan kurva cekung ke atas ($f\'\'(c) > 0$), titik itu pasti berada di dasar lembah (minimum lokal).'
      ],
      formulas: [
        {
          label: 'Uji Turunan Pertama & Kedua',
          latex: 'f\'(c) = 0:\\quad f\'\'(c) > 0 \\implies \\text{min lokal}; \\quad f\'\'(c) < 0 \\implies \\text{maks lokal}',
          note: 'Jika $f\'\'(c) = 0$, Uji Turunan Kedua tidak dapat menyimpulkan—kembali gunakan Uji Turunan Pertama.',
          graphTest: { expr: 'x^3 - 3*x^2 - 9*x + 5', chapterTool: 3, xDomain: [-3, 5.5], yDomain: [-25, 16] }
        }
      ],
      examples: [
        {
          title: 'Klasifikasi Ekstrem Lokal dengan Uji Turunan Kedua',
          problem: 'Klasifikasikan ekstrem lokal dari $f(x) = x^3 - 3x^2 - 9x + 5$.',
          steps: [
            {
              title: 'Cari titik stasioner',
              latex: 'f\'(x) = 3(x - 3)(x + 1) = 0 \\implies x = -1,\\ 3',
              explanation: 'Terdapat dua kandidat ekstrem lokal.'
            },
            {
              title: 'Evaluasi f″(x) = 6x − 6',
              latex: 'f\'\'(-1) = -12 < 0 \\text{ (maks lokal)}, \\qquad f\'\'(3) = 12 > 0 \\text{ (min lokal)}',
              explanation: 'Tanda $f\'\'$ langsung memastikan jenis setiap titik.'
            }
          ],
          answerLatex: '\\text{Maks lokal di } x = -1;\\quad \\text{Min lokal di } x = 3',
          graphTest: { expr: 'x^3 - 3*x^2 - 9*x + 5', chapterTool: 3, xDomain: [-3, 5.5], yDomain: [-25, 16] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengira $f\'\'(c) = 0$ berarti tidak ada ekstrem lokal di $c$.',
          correction: 'Uji Turunan Kedua hanya "tidak konklusif" saat $f\'\'(c)=0$; misalnya $x^4$ tetap punya minimum lokal di $x=0$.'
        }
      ],
      defaultGraph: { expr: 'x + 4/x', chapterTool: 3, xDomain: [-6, 6], yDomain: [-10, 10] },
      questions: [
        {
          id: '3.3-q1',
          type: 'numeric',
          prompt: 'Pada $(0, \\infty)$, di nilai $x$ berapakah $f(x) = x + \\frac{4}{x}$ mencapai minimum lokal?',
          correctNumeric: 2,
          placeholder: 'Masukkan x > 0',
          hint: 'Selesaikan $f\'(x) = 1 - 4/x^2 = 0$.',
          solutionSteps: ['$x^2 = 4 \\implies x = 2$, dengan $f\'\'(2) = 8/8 = 1 > 0$ (minimum).']
        },
        {
          id: '3.3-q2',
          type: 'mcq',
          prompt: 'Diketahui $f\'(4) = 0$ dan $f\'\'(4) = -7$. Kesimpulan yang tepat di $x = 4$ adalah...',
          options: ['Minimum lokal', 'Maksimum lokal', 'Titik belok', 'Tidak dapat disimpulkan'],
          correctOptionIndex: 1,
          hint: '$f\'\'(4) < 0$ berarti cekung ke bawah.',
          solutionSteps: ['Menurut Uji Turunan Kedua, $f\'(4) = 0$ dan $f\'\'(4) < 0$ menjamin maksimum lokal.']
        }
      ]
    },
    {
      id: '3.4',
      chapterId: 3,
      code: '3.4',
      titleEn: 'Practical Problems',
      titleId: 'Masalah Praktis Optimasi',
      page: 167,
      estimatedMinutes: 22,
      kind: 'lesson',
      subtitle: 'Menerjemahkan kendala geometri, teknik, dan ekonomi menjadi fungsi sasaran satu variabel.',
      intuition: [
        'Masalah optimasi nyata (memaksimumkan volume kotak, meminimumkan bahan kaleng, atau memaksimumkan luas lahan) dimulai dengan menuliskan persamaan kendala agar fungsi tujuan hanya bergantung pada satu peubah $x$.',
        'Setelah domain fisik $[a, b]$ ditetapkan, kalkulus menemukan desain optimal secara eksak.'
      ],
      formulas: [
        {
          label: 'Alur 5 Langkah Optimasi',
          latex: '\\text{1. Sketsa} \\to \\text{2. Fungsi Tujuan } Q \\to \\text{3. Kendala} \\to \\text{4. Domain } [a,b] \\to \\text{5. Selesaikan } Q\'(x) = 0',
          note: 'Selalu cek titik ujung domain dan pastikan jawaban benar-benar maksimum/minimum sesuai pertanyaan.'
        }
      ],
      examples: [
        {
          title: 'Volume Maksimum Kotak Tanpa Tutup',
          problem: 'Empat sudut persegi berukuran $x \\times x$ dipotong dari karton $8 \\times 8$ untuk melipat kotak bervolume $V(x) = x(8 - 2x)^2$. Cari $x$ agar volume maksimum.',
          steps: [
            {
              title: 'Tetapkan domain fisik dan turunkan V(x)',
              latex: '0 \\le x \\le 4; \\qquad V\'(x) = 12x^2 - 64x + 64 = 4(3x - 4)(x - 4)',
              explanation: 'Akar turunan adalah $x = 4/3$ dan $x = 4$.'
            },
            {
              title: 'Verifikasi nilai maksimum',
              latex: 'V(0) = 0,\\quad V(4/3) = \\frac{1024}{27} \\approx 37.93,\\quad V(4) = 0',
              explanation: 'Pemotongan $x = 4/3 \\approx 1.333$ menghasilkan volume terbesar.'
            }
          ],
          answerLatex: 'x = \\frac{4}{3}',
          graphTest: { expr: 'x*(8 - 2*x)^2', chapterTool: 3, xDomain: [-0.5, 4.5], yDomain: [-4, 44] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Berhenti setelah menemukan $x$ tanpa mengecek apakah soal menanyakan ukuran atau nilai maksimumnya.',
          correction: 'Baca kembali kalimat terakhir soal untuk memastikan besaran dan satuan yang diminta.'
        }
      ],
      defaultGraph: { expr: 'x*(8 - 2*x)^2', chapterTool: 3, xDomain: [-0.5, 4.5], yDomain: [-4, 44] },
      questions: [
        {
          id: '3.4-q1',
          type: 'numeric',
          prompt: 'Seorang petani memiliki pagar sepanjang $120\\text{ m}$ untuk memagari lahan persegi panjang di tepi sungai lurus (hanya 3 sisi dipagari: $2x + y = 120$). Berapakah luas maksimumnya (dalam $\\text{m}^2$)?',
          correctNumeric: 1800,
          unit: 'm²',
          placeholder: 'Masukkan luas maksimum',
          hint: 'Maksimalkan $A(x) = x(120 - 2x) = 120x - 2x^2$.',
          solutionSteps: ['$A\'(x) = 120 - 4x = 0 \\implies x = 30$, $y = 60$, sehingga $A_{\\max} = 30 \\times 60 = 1800\\text{ m}^2$.']
        },
        {
          id: '3.4-q2',
          type: 'numeric',
          prompt: 'Dua bilangan positif berjumlah $20$. Berapakah hasil kali terbesar yang mungkin dicapai keduanya?',
          correctNumeric: 100,
          placeholder: 'Masukkan hasil kali',
          hint: 'Maksimalkan $P(x) = x(20 - x)$.',
          solutionSteps: ['$P\'(x) = 20 - 2x = 0 \\implies x = 10$, sehingga hasil kali maksimum $= 10 \\times 10 = 100$.']
        }
      ]
    },
    {
      id: '3.5',
      chapterId: 3,
      code: '3.5',
      titleEn: 'Graphing Functions Using Calculus',
      titleId: 'Menggambar Grafik dengan Kalkulus',
      page: 178,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Memadukan simetri, perpotongan sumbu, asimtot miring, kemonotonan, dan kecekungan menjadi sketsa kurva utuh.',
      intuition: [
        'Memplot beberapa titik sembarang sering melewatkan puncak tersembunyi, asimtot miring, atau perubahan kelengkungan.',
        'Daftar periksa kalkulus menggabungkan fitur prakalkulus (domain, simetri genap/ganjil, asimtot) dengan analisis tanda $f\'$ dan $f\'\'$ agar bentuk global kurva pasti akurat.'
      ],
      formulas: [
        {
          label: 'Simetri & Asimtot Miring (Oblique)',
          latex: 'f(-x) = f(x) \\text{ (genap)}, \\quad f(-x) = -f(x) \\text{ (ganjil)}, \\quad \\lim_{x \\to \\pm\\infty}[f(x) - (mx + b)] = 0',
          note: 'Jika derajat pembilang tepat $1$ lebih besar dari derajat penyebut, pembagian polinomial menghasilkan asimtot miring $y = mx + b$.',
          graphTest: { expr: '(x^2 + 3*x + 5)/(x + 1)', chapterTool: 3, xDomain: [-8, 6], yDomain: [-12, 14] }
        }
      ],
      examples: [
        {
          title: 'Menemukan Asimtot Miring Fungsi Rasional',
          problem: 'Analisis asimtot dari $f(x) = \\frac{x^2 + 3x + 5}{x + 1}$.',
          steps: [
            {
              title: 'Bagi pembilang dengan penyebut',
              latex: '\\frac{x^2 + 3x + 5}{x + 1} = (x + 2) + \\frac{3}{x + 1}',
              explanation: 'Saat $x \\to \\pm\\infty$, sisa $\\frac{3}{x + 1} \\to 0$.'
            },
            {
              title: 'Simpulkan asimtot tegak dan miring',
              latex: '\\text{Asimtot tegak } x = -1; \\qquad \\text{Asimtot miring } y = x + 2',
              explanation: 'Uji grafik ini di Studio untuk melihat kedua cabangnya memeluk garis miring $y = x + 2$.'
            }
          ],
          answerLatex: 'y = x + 2,\\quad x = -1',
          graphTest: { expr: '(x^2 + 3*x + 5)/(x + 1)', chapterTool: 3, xDomain: [-8, 6], yDomain: [-12, 14] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa memasukkan titik asimtot tegak ke dalam garis bilangan tanda $f\'$ dan $f\'\'$.',
          correction: 'Tanda $f\'$ dan $f\'\'$ sangat sering berbalik ketika melompati asimtot tegak.'
        }
      ],
      defaultGraph: { expr: '(x^2 + 3*x + 5)/(x + 1)', chapterTool: 3, xDomain: [-8, 6], yDomain: [-12, 14] },
      questions: [
        {
          id: '3.5-q1',
          type: 'mcq',
          prompt: 'Apakah asimtot miring dari $f(x) = \\frac{x^2 + 3x + 5}{x + 1}$?',
          options: ['$y = x + 2$', '$y = x + 3$', '$y = x + 1$', '$y = 2x + 1$'],
          correctOptionIndex: 0,
          hint: 'Lakukan pembagian bersusun $(x^2 + 3x + 5) \\div (x + 1)$.',
          solutionSteps: ['Hasil bagi adalah $x + 2$ dengan sisa $3$, jadi asimtot miringnya $y = x + 2$.']
        },
        {
          id: '3.5-q2',
          type: 'mcq',
          prompt: 'Jika $f$ fungsi ganjil ($f(-x) = -f(x)$) dan memiliki maksimum lokal di $(2, 5)$, apa yang terjadi di $x = -2$?',
          options: ['Maksimum lokal di $(-2, 5)$', 'Minimum lokal di $(-2, -5)$', 'Titik belok di $(-2, 0)$', 'Asimtot tegak di $x = -2$'],
          correctOptionIndex: 1,
          hint: 'Fungsi ganjil simetris putar $180^\\circ$ terhadap titik asal.',
          solutionSteps: ['Rotasi $180^\\circ$ mengubah puncak $(2, 5)$ menjadi lembah minimum lokal $(-2, -5)$.']
        }
      ]
    },
    {
      id: '3.6',
      chapterId: 3,
      code: '3.6',
      titleEn: 'The Mean Value Theorem for Derivatives',
      titleId: 'Teorema Nilai Rata-Rata Turunan',
      page: 185,
      estimatedMinutes: 17,
      kind: 'lesson',
      subtitle: 'Menghubungkan gradien sekan rata-rata pada $[a, b]$ dengan gradien garis singgung eksak di suatu titik dalam $c$.',
      intuition: [
        'Jika Anda menempuh $120\\text{ km}$ dalam $2\\text{ jam}$ (kecepatan rata-rata $60\\text{ km/jam}$), speedometer Anda pasti pernah menunjuk *tepat* $60\\text{ km/jam}$ setidaknya sekali selama perjalanan.',
        'Secara geometris, ada minimal satu titik $c \\in (a, b)$ yang garis singgungnya sejajar dengan garis sekan penghubung $(a, f(a))$ dan $(b, f(b))$.'
      ],
      formulas: [
        {
          label: 'Teorema Nilai Rata-Rata (MVT)',
          latex: 'f\'(c) = \\frac{f(b) - f(a)}{b - a} \\quad \\text{untuk minimal satu } c \\in (a, b)',
          note: 'Syarat wajib: $f$ kontinu pada $[a, b]$ dan terdiferensialkan pada $(a, b)$.',
          proof: 'Akibat langsung MVT: jika $f\'(x) = g\'(x)$ di seluruh selang, maka $f(x) = g(x) + C$ untuk suatu konstanta $C$.',
          graphTest: { expr: 'x^3 - x', x0: 1.155, chapterTool: 2, xDomain: [-1, 3], yDomain: [-2, 7] }
        }
      ],
      examples: [
        {
          title: 'Mencari Titik c yang Dijamin MVT',
          problem: 'Tentukan bilangan $c \\in (0, 2)$ yang dijamin oleh MVT untuk $f(x) = x^3 - x$.',
          steps: [
            {
              title: 'Hitung kemiringan sekan rata-rata',
              latex: '\\frac{f(2) - f(0)}{2 - 0} = \\frac{6 - 0}{2} = 3',
              explanation: 'Gradien sekan dari $(0, 0)$ ke $(2, 6)$ adalah $3$.'
            },
            {
              title: 'Samakan f′(c) dengan 3',
              latex: '3c^2 - 1 = 3 \\implies c^2 = \\frac{4}{3} \\implies c = \\frac{2}{\\sqrt{3}} \\approx 1.155',
              explanation: 'Pilih akar positif karena $c$ harus berada di dalam $(0, 2)$.'
            }
          ],
          answerLatex: 'c = \\frac{2}{\\sqrt{3}} \\approx 1.155',
          graphTest: { expr: 'x^3 - x', x0: 1.155, chapterTool: 2, xDomain: [-1, 3], yDomain: [-2, 7] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menerapkan MVT pada $f(x) = |x|$ di $[-1, 2]$ padahal $f\'(0)$ tidak ada.',
          correction: 'Satu titik sudut tajam saja di dalam $(a, b)$ sudah membatalkan jaminan MVT.'
        }
      ],
      defaultGraph: { expr: 'x^3 - x', chapterTool: 3, xDomain: [-2.5, 2.5], yDomain: [-3, 6] },
      questions: [
        {
          id: '3.6-q1',
          type: 'numeric',
          prompt: 'Tentukan nilai eksak $c \\in (1, 5)$ menurut MVT untuk $f(x) = x^2 - 2x$.',
          correctNumeric: 3,
          placeholder: 'Masukkan c',
          hint: 'Samakan $f\'(c) = 2c - 2$ dengan $\\frac{f(5) - f(1)}{5 - 1}$.',
          solutionSteps: ['Gradien sekan $= \\frac{15 - (-1)}{4} = 4$. $2c - 2 = 4 \\implies c = 3$.']
        },
        {
          id: '3.6-q2',
          type: 'mcq',
          prompt: 'Mengapa MVT tidak berlaku untuk $f(x) = x^{2/3}$ pada $[-1, 1]$?',
          options: ['$f$ tidak kontinu di $0$', '$f$ tidak terdiferensialkan di $0$', '$f(-1) \\neq f(1)$', '$f$ tak terbatas di $[-1, 1]$'],
          correctOptionIndex: 1,
          hint: 'Periksa $f\'(x) = \\frac{2}{3x^{1/3}}$ di $x = 0$.',
          solutionSteps: ['Turunannya menuju tak hingga di $x = 0$ (titik taring/cusp).']
        }
      ]
    },
    {
      id: '3.7',
      chapterId: 3,
      code: '3.7',
      titleEn: 'Solving Equations Numerically',
      titleId: 'Menyelesaikan Persamaan secara Numerik',
      page: 190,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Menemukan akar persamaan non-linear dengan cepat melalui iterasi garis singgung Metode Newton.',
      intuition: [
        'Persamaan seperti $x^3 - 2x - 2 = 0$ atau $\\cos x - x = 0$ tidak punya rumus akar aljabar sederhana.',
        'Metode Newton berawal dari tebakan awal $x_0$, menarik garis singgung di $(x_0, f(x_0))$, lalu mengambil titik potong garis singgung itu dengan sumbu-$x$ sebagai $x_1$—umumnya menggandakan jumlah digit akurat di tiap iterasi.'
      ],
      formulas: [
        {
          label: 'Rumus Iterasi Metode Newton',
          latex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)} \\qquad (f\'(x_n) \\neq 0)',
          note: 'Uji langsung di panel kanan dengan mengaktifkan mode Metode Newton dan memilih tebakan awal $x_0$!',
          graphTest: { expr: 'x^3 - 2*x - 2', chapterTool: 3, newtonMode: true, newtonX0: 2.5, xDomain: [-2, 3.5], yDomain: [-4, 12] }
        }
      ],
      examples: [
        {
          title: 'Dua Iterasi Metode Newton untuk √2',
          problem: 'Terapkan Metode Newton pada $f(x) = x^2 - 2 = 0$ mulai dari $x_0 = 1.5$.',
          steps: [
            {
              title: 'Susun rumus iterasi',
              latex: 'x_{n+1} = x_n - \\frac{x_n^2 - 2}{2x_n} = \\frac{1}{2}\\left(x_n + \\frac{2}{x_n}\\right)',
              explanation: 'Menghasilkan rata-rata harmonik yang konvergen sangat cepat.'
            },
            {
              title: 'Hitung x₁ dan x₂',
              latex: 'x_1 = 1.41667, \\qquad x_2 = 1.414216',
              explanation: 'Hanya dalam 2 langkah sudah akurat 5 angka di belakang koma terhadap $\\sqrt{2}$!'
            }
          ],
          answerLatex: 'x_2 \\approx 1.41422',
          graphTest: { expr: 'x^2 - 2', chapterTool: 3, newtonMode: true, newtonX0: 2.2, xDomain: [-1, 3.5], yDomain: [-3, 6] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Memilih tebakan awal $x_0$ tepat di puncak/lembah di mana $f\'(x_0) = 0$.',
          correction: 'Garis singgung mendatar tidak memotong sumbu-$x$ dan menyebabkan pembagian dengan nol.'
        }
      ],
      defaultGraph: { expr: 'x^3 - 2*x - 2', chapterTool: 3, newtonMode: true, newtonX0: 2.5, xDomain: [-2, 3.5], yDomain: [-4, 12] },
      questions: [
        {
          id: '3.7-q1',
          type: 'numeric',
          prompt: 'Lakukan satu langkah Metode Newton pada $f(x) = x^3 - 2x - 2$ mulai dari $x_0 = 2$. Hitung $x_1$.',
          correctNumeric: 1.8,
          tolerance: 0.005,
          placeholder: 'Masukkan x₁',
          hint: '$f(2) = 2$ dan $f\'(2) = 3(4) - 2 = 10$.',
          solutionSteps: ['$x_1 = 2 - \\frac{2}{10} = 1.8$.']
        },
        {
          id: '3.7-q2',
          type: 'mcq',
          prompt: 'Kapan iterasi Metode Newton langsung gagal pada langkah ke-$n$?',
          options: ['Saat $f(x_n) > 0$', 'Saat $f\'(x_n) = 0$', 'Saat $x_n < 0$', 'Saat $f\'\'(x_n) > 0$'],
          correctOptionIndex: 1,
          hint: 'Lihat penyebut pada rumus Newton.',
          solutionSteps: ['Jika $f\'(x_n) = 0$, terjadi pembagian dengan nol karena garis singgung sejajar sumbu-$x$.']
        }
      ]
    },
    {
      id: '3.8',
      chapterId: 3,
      code: '3.8',
      titleEn: 'Antiderivatives',
      titleId: 'Antiturunan',
      page: 197,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Membalik proses diferensiasi untuk menemukan keluarga antiturunan dan integral tak tentu.',
      intuition: [
        'Jika kecepatan $v(t)$ diketahui di setiap saat, bagaimana memulihkan posisi $s(t)$? Kita membalik aturan turunan untuk mencari $F(x)$ sehingga $F\'(x) = f(x)$.',
        'Karena setiap konstanta $C$ turunannya $0$, selalu ada keluarga vertikal fungsi $F(x) + C$ yang berbagi turunan yang sama.'
      ],
      formulas: [
        {
          label: 'Aturan Pangkat & Trigonometri Integral Tak Tentu',
          latex: '\\int x^r\\,dx = \\frac{x^{r+1}}{r+1} + C\\ (r \\neq -1), \\quad \\int \\sin x\\,dx = -\\cos x + C, \\quad \\int \\cos x\\,dx = \\sin x + C',
          note: 'Selalu uji hasil integral tak tentu Anda dengan menurunkannya kembali.',
          graphTest: { expr: 'x^3/3 - x + 1', chapterTool: 2, x0: 1, xDomain: [-3, 3], yDomain: [-4, 5] }
        }
      ],
      examples: [
        {
          title: 'Menemukan Antiturunan Khusus dengan Syarat Awal',
          problem: 'Tentukan $F(x)$ yang memenuhi $F\'(x) = 3x^2 - 4x + 5$ dan $F(1) = 7$.',
          steps: [
            {
              title: 'Integralkan suku demi suku',
              latex: 'F(x) = x^3 - 2x^2 + 5x + C',
              explanation: 'Sertakan konstanta integrasi $C$.'
            },
            {
              title: 'Gunakan F(1) = 7 untuk mencari C',
              latex: '1 - 2 + 5 + C = 7 \\implies C = 3 \\implies F(x) = x^3 - 2x^2 + 5x + 3',
              explanation: 'Syarat awal memilih satu kurva unik dari seluruh keluarga.'
            }
          ],
          answerLatex: 'F(x) = x^3 - 2x^2 + 5x + 3',
          graphTest: { expr: 'x^3 - 2*x^2 + 5*x + 3', chapterTool: 2, x0: 1, xDomain: [-2, 3], yDomain: [-4, 14] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa tanda minus pada $\\int \\sin x\\,dx = -\\cos x + C$ atau melupakan $+C$.',
          correction: 'Cek ulang: turunan dari $-\\cos x$ adalah $-(-\\sin x) = +\\sin x$.'
        }
      ],
      defaultGraph: { expr: 'x^3/3 - x + 1', chapterTool: 3, xDomain: [-3, 3], yDomain: [-4, 5] },
      questions: [
        {
          id: '3.8-q1',
          type: 'numeric',
          prompt: 'Diketahui $F\'(x) = 4x^3 - 2x$ dan $F(0) = 5$. Hitung $F(2)$.',
          correctNumeric: 17,
          placeholder: 'Masukkan F(2)',
          hint: '$F(x) = x^4 - x^2 + C$; cari $C$ dari $F(0) = 5$.',
          solutionSteps: ['$C = 5$, sehingga $F(2) = 16 - 4 + 5 = 17$.']
        },
        {
          id: '3.8-q2',
          type: 'mcq',
          prompt: 'Hasil dari $\\int (6x^2 + \\cos x)\\,dx$ adalah...',
          options: ['$12x - \\sin x + C$', '$2x^3 + \\sin x + C$', '$2x^3 - \\sin x + C$', '$6x^3 + \\sin x + C$'],
          correctOptionIndex: 1,
          hint: 'Turunkan tiap opsi untuk memeriksa mana yang kembali menjadi $6x^2 + \\cos x$.',
          solutionSteps: ['$\\int 6x^2\\,dx = 2x^3$ dan $\\int \\cos x\\,dx = \\sin x$, hasilnya $2x^3 + \\sin x + C$.']
        }
      ]
    },
    {
      id: '3.9',
      chapterId: 3,
      code: '3.9',
      titleEn: 'Introduction to Differential Equations',
      titleId: 'Pengantar Persamaan Diferensial',
      page: 203,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Menyelesaikan persamaan diferensial terpisahkan dan masalah nilai awal gerak benda.',
      intuition: [
        'Persamaan diferensial mengaitkan fungsi tak diketahui $y(x)$ dengan turunannya $\\frac{dy}{dx}$—memodelkan gerak jatuh bebas, pertumbuhan, hingga peluruhan.',
        'Jika variabel $y$ dan $x$ dapat dipisahkan ke ruas berbeda, cukup integralkan kedua ruas lalu masukkan syarat awal.'
      ],
      formulas: [
        {
          label: 'Metode Pemisahan Variabel & Gerak Vertikal',
          latex: '\\frac{dy}{dx} = g(x)h(y) \\implies \\int \\frac{dy}{h(y)} = \\int g(x)\\,dx; \\qquad s(t) = -\\frac{1}{2}gt^2 + v_0 t + s_0',
          note: 'Kumpulkan seluruh suku $y$ bersama $dy$ dan seluruh suku $x$ bersama $dx$.',
          graphTest: { expr: 'sqrt(x^2 + 9)', chapterTool: 2, x0: 4, xDomain: [-6, 6], yDomain: [0, 8] }
        }
      ],
      examples: [
        {
          title: 'Masalah Nilai Awal Terpisahkan',
          problem: 'Selesaikan $\\frac{dy}{dx} = \\frac{x}{y}$ dengan syarat awal $y(0) = 3$.',
          steps: [
            {
              title: 'Pisahkan variabel dan integralkan kedua ruas',
              latex: 'y\\,dy = x\\,dx \\implies \\frac{1}{2}y^2 = \\frac{1}{2}x^2 + C_1 \\implies y^2 = x^2 + C',
              explanation: 'Gabungkan konstanta menjadi satu $C$.'
            },
            {
              title: 'Substitusi y(0) = 3',
              latex: '9 = 0 + C \\implies C = 9 \\implies y = \\sqrt{x^2 + 9}',
              explanation: 'Pilih akar positif karena $y(0) = +3 > 0$.'
            }
          ],
          answerLatex: 'y = \\sqrt{x^2 + 9}',
          graphTest: { expr: 'sqrt(x^2 + 9)', chapterTool: 2, x0: 0, xDomain: [-6, 6], yDomain: [0, 8] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Salah memilih tanda $\\pm$ akar saat menyatakan solusi eksplisit $y(x)$.',
          correction: 'Uji kembali hasil akhir dengan memasukkan titik syarat awal $(x_0, y_0)$.'
        }
      ],
      defaultGraph: { expr: '-16*x^2 + 64*x', chapterTool: 3, xDomain: [-0.5, 4.5], yDomain: [-5, 72] },
      questions: [
        {
          id: '3.9-q1',
          type: 'numeric',
          prompt: 'Selesaikan $\\frac{dy}{dx} = 2x$ dengan $y(1) = 4$. Hitung $y(3)$.',
          correctNumeric: 12,
          placeholder: 'Masukkan y(3)',
          hint: '$y = x^2 + C$, cari $C$ dari $y(1) = 4$.',
          solutionSteps: ['$C = 3$, maka $y(3) = 9 + 3 = 12$.']
        },
        {
          id: '3.9-q2',
          type: 'numeric',
          prompt: 'Bola dilempar ke atas dari tanah dengan $v_0 = 64\\text{ kaki/dtk}$ di bawah $a = -32\\text{ kaki/dtk}^2$. Pada detik ke berapa bola mencapai tinggi maksimum?',
          correctNumeric: 2,
          unit: 'dtk',
          placeholder: 'Masukkan detik',
          hint: 'Tinggi maksimum dicapai saat $v(t) = -32t + 64 = 0$.',
          solutionSteps: ['$-32t + 64 = 0 \\implies t = 2\\text{ detik}$.']
        }
      ]
    },
    {
      id: '3.10',
      chapterId: 3,
      code: '3.10',
      titleEn: 'Chapter Review',
      titleId: 'Tinjauan Bab',
      page: 209,
      estimatedMinutes: 25,
      kind: 'chapter-review',
      subtitle: 'Evaluasi menyeluruh ekstrem, kecekungan, optimasi, MVT, Metode Newton, dan antiturunan.',
      intuition: [
        'Gunakan Tinjauan Bab 3 ini untuk memastikan Anda mampu membaca perilaku kurva dari $f\'$ dan $f\'\'$, menaksir akar secara numerik, serta membalik diferensiasi dengan lancar.'
      ],
      formulas: [
        {
          label: 'Ringkasan Diagnostik Bab 3',
          latex: 'f\'(c)=0,\\quad f\'\'(c) \\gtrless 0,\\quad f\'(c)=\\frac{f(b)-f(a)}{b-a},\\quad x_{n+1}=x_n-\\frac{f(x_n)}{f\'(x_n)}',
          note: 'Kaitkan setiap rumus aljabar dengan tanda visualnya langsung di Studio Grafik.'
        }
      ],
      examples: [
        {
          title: 'Sintesis Ekstrem dan Titik Belok',
          problem: 'Tentukan minimum lokal dan titik belok dari $f(x) = x^3 - 3x^2$.',
          steps: [
            {
              title: 'Cari titik kritis dan titik belok',
              latex: 'f\'(x) = 3x(x - 2) = 0 \\implies x = 0, 2; \\qquad f\'\'(x) = 6x - 6 = 0 \\implies x = 1',
              explanation: '$f\'\'(2) = 6 > 0$ (minimum lokal di $(2, -4)$) dan titik belok di $(1, -2)$.'
            }
          ],
          answerLatex: '\\text{Min lokal } (2, -4);\\quad \\text{Titik belok } (1, -2)',
          graphTest: { expr: 'x^3 - 3*x^2', chapterTool: 3, xDomain: [-2, 4], yDomain: [-6, 4] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Tertukar antara peran $f$, $f\'$, dan $f\'\'$ saat menafsirkan grafik.',
          correction: '$f$ = ketinggian, $f\'$ = arah naik/turun, $f\'\'$ = arah lengkungan cekung.'
        }
      ],
      defaultGraph: { expr: 'x^3 - 3*x^2', chapterTool: 3, xDomain: [-2, 4], yDomain: [-6, 4] },
      questions: [
        {
          id: '3.10-q1',
          type: 'numeric',
          prompt: 'Tentukan nilai minimum global $f(x) = x^2 - 6x + 11$ pada $[0, 5]$.',
          correctNumeric: 2,
          placeholder: 'Masukkan nilai minimum',
          hint: 'Titik kritis $x = 3 \\in [0, 5]$.',
          solutionSteps: ['$f(3) = 9 - 18 + 11 = 2$.']
        },
        {
          id: '3.10-q2',
          type: 'numeric',
          prompt: 'Tentukan koordinat $x$ titik belok $f(x) = x^3 + 3x^2 - 9x + 1$.',
          correctNumeric: -1,
          placeholder: 'Masukkan x',
          hint: 'Selesaikan $f\'\'(x) = 6x + 6 = 0$.',
          solutionSteps: ['$6x + 6 = 0 \\implies x = -1$.']
        },
        {
          id: '3.10-q3',
          type: 'numeric',
          prompt: 'Cari $c \\in (0, 3)$ dari MVT untuk $f(x) = x^2 + 4x$.',
          correctNumeric: 1.5,
          placeholder: 'Contoh: 1.5',
          hint: '$2c + 4 = (21 - 0)/3 = 7$.',
          solutionSteps: ['$2c = 3 \\implies c = 1.5$.']
        },
        {
          id: '3.10-q4',
          type: 'numeric',
          prompt: 'Satu langkah Metode Newton pada $f(x) = x^2 - 5$ dari $x_0 = 2$ menghasilkan $x_1 = \\dots$',
          correctNumeric: 2.25,
          tolerance: 0.005,
          placeholder: 'Contoh: 2.25',
          hint: '$x_1 = 2 - (4 - 5)/4$.',
          solutionSteps: ['$x_1 = 2 + 0.25 = 2.25$.']
        },
        {
          id: '3.10-q5',
          type: 'numeric',
          prompt: 'Jika $F\'(x) = 3x^2 + 2$ dan $F(1) = 6$, hitung $F(2)$.',
          correctNumeric: 15,
          placeholder: 'Masukkan F(2)',
          hint: '$F(x) = x^3 + 2x + C$; $C = 3$.',
          solutionSteps: ['$F(2) = 8 + 4 + 3 = 15$.']
        }
      ]
    },
    {
      id: '3-rp',
      chapterId: 3,
      code: 'R&P',
      titleEn: 'Review and Preview Problems',
      titleId: 'Soal Tinjauan & Pratinjau',
      page: 214,
      estimatedMinutes: 20,
      kind: 'review-preview',
      subtitle: 'Melatih notasi sigma penjumlahan dan luas geometri sebagai jembatan menuju Bab 4 Integral Tentu.',
      intuition: [
        'Bab 4 beralih dari laju sesaat ke akumulasi total—menghitung luas daerah melengkung dengan mengirisnya menjadi $n$ persegi panjang tipis dan menjumlahkannya lewat notasi $\\Sigma$.'
      ],
      formulas: [
        {
          label: 'Rumus Notasi Sigma Pratinjau Bab 4',
          latex: '\\sum_{i=1}^n i = \\frac{n(n+1)}{2}, \\qquad \\sum_{i=1}^n i^2 = \\frac{n(n+1)(2n+1)}{6}',
          note: 'Langsung dipakai pada Subbab 4.1 untuk menghitung limit jumlah Riemann secara eksak.'
        }
      ],
      examples: [
        {
          title: 'Menghitung Deret Berhingga dengan Notasi Sigma',
          problem: 'Hitunglah $\\sum_{i=1}^{10} (2i - 1)$.',
          steps: [
            {
              title: 'Gunakan sifat kelinearan sigma',
              latex: '2\\sum_{i=1}^{10} i - \\sum_{i=1}^{10} 1 = 2\\cdot\\frac{10(11)}{2} - 10 = 100',
              explanation: 'Jumlah $n$ bilangan ganjil pertama selalu sama dengan $n^2$.'
            }
          ],
          answerLatex: '100',
          graphTest: { expr: '2*x + 1', a: 0, b: 3, n: 6, chapterTool: 4, xDomain: [-1, 4], yDomain: [-1, 9] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menulis $\\sum_{i=1}^n c = c$ bukannya $n \\cdot c$.',
          correction: 'Menjumlahkan konstanta $c$ sebanyak $n$ kali menghasilkan $nc$.'
        }
      ],
      defaultGraph: { expr: '2*x + 1', a: 0, b: 3, n: 6, chapterTool: 4, xDomain: [-1, 4], yDomain: [-1, 9] },
      questions: [
        {
          id: '3-rp-q1',
          type: 'numeric',
          prompt: 'Hitung $\\sum_{i=1}^{5} i^2$.',
          correctNumeric: 55,
          placeholder: 'Masukkan jumlah',
          hint: '$1 + 4 + 9 + 16 + 25$.',
          solutionSteps: ['$\\frac{5(6)(11)}{6} = 55$.']
        },
        {
          id: '3-rp-q2',
          type: 'numeric',
          prompt: 'Hitung $\\sum_{i=1}^{20} i$.',
          correctNumeric: 210,
          placeholder: 'Masukkan jumlah',
          hint: 'Gunakan $\\frac{20 \\times 21}{2}$.',
          solutionSteps: ['$10 \\times 21 = 210$.']
        },
        {
          id: '3-rp-q3',
          type: 'numeric',
          prompt: 'Hitung luas trapesium di bawah garis $y = 2x + 1$ dari $x = 0$ sampai $x = 3$.',
          correctNumeric: 12,
          placeholder: 'Masukkan luas',
          hint: 'Tinggi ujung $1$ dan $7$, lebar alas $3$.',
          solutionSteps: ['$\\frac{1 + 7}{2} \\times 3 = 12$.']
        },
        {
          id: '3-rp-q4',
          type: 'numeric',
          prompt: 'Hitung $\\lim_{n \\to \\infty} \\frac{n(n+1)(2n+1)}{6n^3}$.',
          correctNumeric: 0.333,
          tolerance: 0.01,
          placeholder: 'Contoh: 1/3',
          hint: 'Rasio koefisien pangkat tertinggi $2n^3 / 6n^3$.',
          solutionSteps: ['$2/6 = 1/3 \\approx 0.333$.']
        },
        {
          id: '3-rp-q5',
          type: 'mcq',
          prompt: 'Antiturunan manakah yang memenuhi $F\'(x) = x^2$ dan $F(0) = 0$?',
          options: ['$2x$', '$\\frac{1}{3}x^3$', '$\\frac{1}{2}x^2$', '$x^3$'],
          correctOptionIndex: 1,
          hint: 'Gunakan aturan pangkat terbalik.',
          solutionSteps: ['Turunan $\\frac{1}{3}x^3$ adalah $x^2$ dan $F(0) = 0$.']
        }
      ]
    }
  ]
};
