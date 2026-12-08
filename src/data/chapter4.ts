import { ChapterMeta } from '../types/curriculum';

export const chapter4: ChapterMeta = {
  id: 4,
  number: 4,
  titleEn: 'The Definite Integral',
  titleId: 'Integral Tentu',
  startPage: 215,
  summary:
    'Membangun integral tentu dari luas poligon dan jumlah Riemann, membuktikan Teorema Dasar Kalkulus Pertama dan Kedua, metode substitusi, simetri, serta integrasi numerik.',
  sections: [
    {
      id: '4.1',
      chapterId: 4,
      code: '4.1',
      titleEn: 'Introduction to Area',
      titleId: 'Pengenalan Luas',
      page: 215,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Menaksir luas daerah melengkung dengan persegi panjang dalam dan luar lalu mengambil limit $n \\to \\infty$.',
      intuition: [
        'Untuk mengukur luas daerah di bawah kurva $y = f(x)$ pada $[a, b]$, kita membagi alas menjadi $n$ strip selebar $\\Delta x = \\frac{b - a}{n}$ dan menjumlahkan luas persegi panjangnya.',
        'Saat $n \\to \\infty$, galat tangga menyusut hingga nol sehingga jumlah Riemann kiri, kanan, maupun titik tengah semuanya konvergen ke luas eksak.'
      ],
      formulas: [
        {
          label: 'Limit Luas Jumlah Riemann Ujung Kanan',
          latex: 'A = \\lim_{n \\to \\infty} \\sum_{i=1}^n f(x_i)\\Delta x, \\qquad \\Delta x = \\frac{b - a}{n}, \\quad x_i = a + i\\Delta x',
          note: 'Geser slider $n$ dari $1$ hingga $100$ di Studio Grafik untuk melihat konvergensi luas secara langsung!',
          graphTest: { expr: 'x^2', a: 0, b: 2, n: 8, chapterTool: 4, xDomain: [-0.5, 3], yDomain: [-0.5, 5] }
        }
      ],
      examples: [
        {
          title: 'Luas Eksak di Bawah y = x² pada [0, 2]',
          problem: 'Hitung luas daerah di bawah $f(x) = x^2$ pada $[0, 2]$ menggunakan persegi panjang ujung kanan.',
          steps: [
            {
              title: 'Susun Δx dan jumlah Riemann',
              latex: '\\Delta x = \\frac{2}{n},\\ x_i = \\frac{2i}{n} \\implies \\sum_{i=1}^n \\left(\\frac{2i}{n}\\right)^2\\frac{2}{n} = \\frac{8}{n^3}\\cdot\\frac{n(n+1)(2n+1)}{6}',
              explanation: 'Manfaatkan rumus jumlah kuadrat $\\sum i^2$.'
            },
            {
              title: 'Ambil limit n → ∞',
              latex: '\\lim_{n \\to \\infty} \\frac{8}{6}\\left(1 + \\frac{1}{n}\\right)\\left(2 + \\frac{1}{n}\\right) = \\frac{8}{3}',
              explanation: 'Luas eksak di bawah $y = x^2$ pada $[0, 2]$ adalah $8/3 \\approx 2.6667$.'
            }
          ],
          answerLatex: '\\frac{8}{3}',
          graphTest: { expr: 'x^2', a: 0, b: 2, n: 12, chapterTool: 4, xDomain: [-0.5, 3], yDomain: [-0.5, 5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengira Jumlah Riemann Kiri selalu lebih kecil daripada luas sebenarnya.',
          correction: 'Riemann Kiri menaksir *di bawah* untuk fungsi naik, tetapi menaksir *di atas* untuk fungsi turun!'
        }
      ],
      defaultGraph: { expr: 'x^2', a: 0, b: 2, n: 10, chapterTool: 4, xDomain: [-0.5, 3], yDomain: [-0.5, 5] },
      questions: [
        {
          id: '4.1-q1',
          type: 'numeric',
          prompt: 'Hitung taksiran luas di bawah $f(x) = x^2$ pada $[0, 2]$ dengan $n = 2$ persegi panjang ujung kanan.',
          correctNumeric: 5,
          placeholder: 'Masukkan nilai',
          hint: '$\\Delta x = 1$ dengan ujung kanan $x_1 = 1$ dan $x_2 = 2$.',
          solutionSteps: ['$R_2 = f(1)(1) + f(2)(1) = 1 + 4 = 5$.']
        },
        {
          id: '4.1-q2',
          type: 'numeric',
          prompt: 'Hitung taksiran luas yang sama dengan $n = 2$ persegi panjang ujung kiri.',
          correctNumeric: 1,
          placeholder: 'Masukkan nilai',
          hint: 'Ujung kiri adalah $x_0 = 0$ dan $x_1 = 1$.',
          solutionSteps: ['$L_2 = f(0)(1) + f(1)(1) = 0 + 1 = 1$.']
        }
      ]
    },
    {
      id: '4.2',
      chapterId: 4,
      code: '4.2',
      titleEn: 'The Definite Integral',
      titleId: 'Integral Tentu',
      page: 224,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Memperluas konsep luas menjadi luas bertanda (signed area), keterintegralan, dan sifat-sifat integral tentu.',
      intuition: [
        'Ketika $f(x)$ turun ke bawah sumbu-$x$, jumlah Riemann $\\sum f(\\bar{x}_i)\\Delta x_i$ secara alami menghitung daerah di atas sumbu-$x$ sebagai positif dan di bawah sumbu-$x$ sebagai negatif—menghasilkan *luas bertanda bersih*.',
        'Setiap fungsi kontinu atau kontinu sepotong-sepotong pada $[a, b]$ pasti terintegralkan.'
      ],
      formulas: [
        {
          label: 'Definisi Integral Tentu & Sifat Batas',
          latex: '\\int_a^b f(x)\\,dx = \\lim_{\\|P\\| \\to 0} \\sum_{i=1}^n f(\\bar{x}_i)\\Delta x_i, \\qquad \\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx',
          note: 'Berlaku juga sifat aditif selang: $\\int_a^c f = \\int_a^b f + \\int_b^c f$ dan $\\int_a^a f = 0$.',
          graphTest: { expr: 'x^3 - 2*x', a: -1.5, b: 2, n: 16, chapterTool: 4, xDomain: [-2.5, 2.8], yDomain: [-3, 6] }
        }
      ],
      examples: [
        {
          title: 'Integral Tentu sebagai Luas Bertanda',
          problem: 'Hitung $\\int_0^4 (x - 2)\\,dx$ secara geometris.',
          steps: [
            {
              title: 'Bandingkan luas di bawah dan di atas sumbu-x',
              latex: 'A_{\\text{bawah}} = \\frac{1}{2}(2)(2) = 2,\\quad A_{\\text{atas}} = \\frac{1}{2}(2)(2) = 2 \\implies \\int_0^4 (x - 2)\\,dx = 2 - 2 = 0',
              explanation: 'Dua segitiga sama besar saling meniadakan dalam luas bertanda.'
            }
          ],
          answerLatex: '0',
          graphTest: { expr: 'x - 2', a: 0, b: 4, n: 12, chapterTool: 4, xDomain: [-0.5, 4.5], yDomain: [-2.5, 2.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengira integral tentu $\\int_a^b f(x)\\,dx$ tidak mungkin bernilai nol atau negatif.',
          correction: 'Integral tentu adalah *luas bertanda*. Jika diminta luas geometris total, gunakan $\\int_a^b |f(x)|\\,dx$.'
        }
      ],
      defaultGraph: { expr: 'x^3 - 2*x', a: -1.5, b: 2, n: 14, chapterTool: 4, xDomain: [-2.5, 2.8], yDomain: [-3, 6] },
      questions: [
        {
          id: '4.2-q1',
          type: 'numeric',
          prompt: 'Diketahui $\\int_0^3 f(x)\\,dx = 7$ dan $\\int_3^5 f(x)\\,dx = -2$. Hitung $\\int_0^5 f(x)\\,dx$.',
          correctNumeric: 5,
          placeholder: 'Masukkan nilai',
          hint: 'Jumlahkan kedua selang: $\\int_0^3 + \\int_3^5$.',
          solutionSteps: ['$7 + (-2) = 5$.']
        },
        {
          id: '4.2-q2',
          type: 'numeric',
          prompt: 'Hitung koefisien $\\pi$ dari $\\int_{-2}^2 \\sqrt{4 - x^2}\\,dx$.',
          correctNumeric: 2,
          placeholder: 'Koefisien π',
          hint: 'Grafik $y = \\sqrt{4 - x^2}$ adalah setengah lingkaran berjari-jari $2$.',
          solutionSteps: ['Luas setengah lingkaran $= \\frac{1}{2}\\pi(2^2) = 2\\pi$, koefisiennya $2$.']
        }
      ]
    },
    {
      id: '4.3',
      chapterId: 4,
      code: '4.3',
      titleEn: 'The First Fundamental Theorem of Calculus',
      titleId: 'Teorema Dasar Kalkulus Pertama',
      page: 232,
      estimatedMinutes: 20,
      kind: 'lesson',
      subtitle: 'Membuktikan bahwa diferensiasi membalikkan proses akumulasi luas—menghubungkan dua cabang utama kalkulus.',
      intuition: [
        'Definisikan fungsi akumulasi luas $A(x) = \\int_a^x f(t)\\,dt$ dari titik awal $a$ hingga dinding kanan bergerak $x$.',
        'Menggeser dinding kanan sebesar langkah tipis $h$ menambah luas kira-kira $f(x)\\cdot h$, sehingga laju pertambahan luas $A\'(x)$ persis sama dengan ketinggian kurva $f(x)$!'
      ],
      formulas: [
        {
          label: 'Teorema Dasar Kalkulus I (TDK I) & Aturan Rantai',
          latex: '\\frac{d}{dx}\\left[\\int_a^x f(t)\\,dt\\right] = f(x), \\qquad \\frac{d}{dx}\\left[\\int_a^{u(x)} f(t)\\,dt\\right] = f(u(x))\\cdot u\'(x)',
          note: 'Kita dapat langsung menemukan turunan integral tanpa pernah perlu mencari antiturunannya!',
          proof: 'Untuk $h$ kecil, $\\frac{A(x+h) - A(x)}{h} = \\frac{1}{h}\\int_x^{x+h} f(t)\\,dt$, yang diapit antara nilai minimum dan maksimum $f$ pada $[x, x+h]$ dan menuju $f(x)$ saat $h \\to 0$.',
          graphTest: { expr: 'sin(x) + 1.2', a: 0, b: 3.14, n: 20, chapterTool: 4, xDomain: [-0.5, 4.5], yDomain: [-0.5, 2.8] }
        }
      ],
      examples: [
        {
          title: 'Menurunkan Integral dengan Batas Atas Berupa Fungsi',
          problem: 'Tentukan $\\frac{d}{dx} \\int_1^{x^3} \\sqrt{t^2 + 1}\\,dt$.',
          steps: [
            {
              title: 'Terapkan TDK I digabung Aturan Rantai',
              latex: 'f(u(x))\\cdot u\'(x) = \\sqrt{(x^3)^2 + 1}\\cdot(3x^2) = 3x^2\\sqrt{x^6 + 1}',
              explanation: 'Ganti $t$ dengan $x^3$ lalu kalikan turunan batas atas $(x^3)\' = 3x^2$.'
            }
          ],
          answerLatex: '3x^2\\sqrt{x^6 + 1}',
          graphTest: { expr: 'sqrt(x^2 + 1)', a: 1, b: 2.5, n: 16, chapterTool: 4, xDomain: [-0.5, 3.5], yDomain: [-0.5, 4] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Lupa mengalikan $u\'(x)$ ketika batas atasnya bukan $x$ polos (misalnya $x^2$ atau $3x$).',
          correction: 'Selalu cek apakah batas atas fungsi komposisi—jika ya, tempelkan faktor $u\'(x)$.'
        }
      ],
      defaultGraph: { expr: 'sin(x) + 1.2', a: 0, b: 3.14, n: 20, chapterTool: 4, xDomain: [-0.5, 4.5], yDomain: [-0.5, 2.8] },
      questions: [
        {
          id: '4.3-q1',
          type: 'numeric',
          prompt: 'Misalkan $G(x) = \\int_2^x (t^2 + 3)\\,dt$. Hitung $G\'(4)$.',
          correctNumeric: 19,
          placeholder: 'Masukkan G′(4)',
          hint: 'Menurut TDK I, $G\'(x) = x^2 + 3$.',
          solutionSteps: ['$G\'(4) = 4^2 + 3 = 19$.']
        },
        {
          id: '4.3-q2',
          type: 'numeric',
          prompt: 'Misalkan $H(x) = \\int_0^{x^2} (2t + 1)\\,dt$. Hitung $H\'(2)$.',
          correctNumeric: 36,
          placeholder: 'Masukkan H′(2)',
          hint: 'TDK I + Aturan Rantai: $H\'(x) = (2x^2 + 1)(2x)$.',
          solutionSteps: ['$H\'(2) = (2(4) + 1)(4) = 9 \\times 4 = 36$.']
        }
      ]
    },
    {
      id: '4.4',
      chapterId: 4,
      code: '4.4',
      titleEn: 'The Second Fundamental Theorem of Calculus and the Method of Substitution',
      titleId: 'TDK Kedua & Metode Substitusi',
      page: 243,
      estimatedMinutes: 22,
      kind: 'lesson',
      subtitle: 'Menghitung integral tentu secara eksak via $F(b) - F(a)$ dan membalik Aturan Rantai dengan substitusi-$u$.',
      intuition: [
        'TDK Kedua mengubah masalah limit jumlah Riemann yang rumit menjadi dua baris aljabar: temukan sembarang antiturunan $F(x)$ dari $f(x)$, lalu hitung $F(b) - F(a)$.',
        'Metode substitusi-$u$ membalikkan Aturan Rantai; pada integral tentu, langsung ubah batas $[a, b]$ menjadi $[g(a), g(b)]$ agar hemat langkah.'
      ],
      formulas: [
        {
          label: 'TDK Kedua & Aturan Substitusi Integral Tentu',
          latex: '\\int_a^b f(x)\\,dx = F(b) - F(a), \\qquad \\int_a^b f(g(x))g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du',
          note: 'Konstanta $+C$ selalu saling meniadakan dalam $F(b) - F(a)$.',
          graphTest: { expr: 'x * sqrt(x^2 + 1)', a: 0, b: 2, n: 16, chapterTool: 4, xDomain: [-0.5, 2.8], yDomain: [-0.5, 6] }
        }
      ],
      examples: [
        {
          title: 'Integral Tentu dengan Substitusi-u',
          problem: 'Hitunglah $\\int_0^2 x\\sqrt{x^2 + 1}\\,dx$.',
          steps: [
            {
              title: 'Tetapkan u = x² + 1 dan ubah batas',
              latex: 'du = 2x\\,dx \\implies x\\,dx = \\frac{1}{2}\\,du; \\qquad x = 0 \\to u = 1,\\quad x = 2 \\to u = 5',
              explanation: 'Semua komponen integral berpindah bersih ke variabel $u$.'
            },
            {
              title: 'Integralkan dengan TDK II',
              latex: '\\frac{1}{2}\\int_1^5 u^{1/2}\\,du = \\frac{1}{3}\\left[u^{3/2}\\right]_1^5 = \\frac{5\\sqrt{5} - 1}{3} \\approx 3.3934',
              explanation: 'Cocokkan nilai ini dengan integral eksak pada Studio Grafik!'
            }
          ],
          answerLatex: '\\frac{5\\sqrt{5} - 1}{3}',
          graphTest: { expr: 'x * sqrt(x^2 + 1)', a: 0, b: 2, n: 16, chapterTool: 4, xDomain: [-0.5, 2.8], yDomain: [-0.5, 6] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Mengubah integran ke $u$ tetapi masih memasukkan batas lama $x = a$ dan $x = b$.',
          correction: 'Pastikan batas ikut ditransformasi ke $u(a)$ dan $u(b)$, atau kembalikan $u$ ke $x$ terlebih dahulu.'
        }
      ],
      defaultGraph: { expr: 'x * sqrt(x^2 + 1)', a: 0, b: 2, n: 16, chapterTool: 4, xDomain: [-0.5, 2.8], yDomain: [-0.5, 6] },
      questions: [
        {
          id: '4.4-q1',
          type: 'numeric',
          prompt: 'Hitunglah $\\int_1^3 (3x^2 - 2x)\\,dx$.',
          correctNumeric: 18,
          placeholder: 'Masukkan nilai',
          hint: 'Antiturunannya $F(x) = x^3 - x^2$.',
          solutionSteps: ['$F(3) - F(1) = (27 - 9) - (1 - 1) = 18$.']
        },
        {
          id: '4.4-q2',
          type: 'numeric',
          prompt: 'Dengan substitusi-$u$, hitung $\\int_0^1 2x(x^2 + 1)^3\\,dx$.',
          correctNumeric: 3.75,
          placeholder: 'Contoh: 15/4 atau 3.75',
          hint: 'Misalkan $u = x^2 + 1$, batas berubah dari $1$ ke $2$.',
          solutionSteps: ['$\\int_1^2 u^3\\,du = [u^4/4]_1^2 = 16/4 - 1/4 = 15/4 = 3.75$.']
        }
      ]
    },
    {
      id: '4.5',
      chapterId: 4,
      code: '4.5',
      titleEn: 'The Mean Value Theorem for Integrals and the Use of Symmetry',
      titleId: 'Teorema Nilai Rata-Rata Integral & Simetri',
      page: 253,
      estimatedMinutes: 16,
      kind: 'lesson',
      subtitle: 'Menghitung nilai rata-rata kontinu suatu fungsi dan menyederhanakan integral pada selang simetris $[-a, a]$.',
      intuition: [
        'Nilai rata-rata fungsi $f_{\\text{rata}} = \\frac{1}{b-a}\\int_a^b f(x)\\,dx$ adalah tinggi persegi panjang datar yang luasnya persis sama dengan luas di bawah kurva.',
        'Pada selang simetris $[-a, a]$, integral fungsi ganjil otomatis $0$ sedangkan fungsi genap cukup digandakan dari $[0, a]$.'
      ],
      formulas: [
        {
          label: 'Nilai Rata-Rata & Teorema Simetri pada [−a, a]',
          latex: 'f_{\\text{rata}} = \\frac{1}{b-a}\\int_a^b f(x)\\,dx, \\qquad \\text{Genap: } 2\\int_0^a f(x)\\,dx, \\qquad \\text{Ganjil: } 0',
          note: 'Cek selalu apakah selang integrasinya simetris $[-a, a]$ sebelum menggunakan pintasan simetri.',
          graphTest: { expr: '4 - x^2', a: -2, b: 2, n: 16, chapterTool: 4, xDomain: [-3, 3], yDomain: [-1, 5] }
        }
      ],
      examples: [
        {
          title: 'Nilai Rata-Rata dengan Pintasan Simetri Genap',
          problem: 'Tentukan nilai rata-rata $f(x) = 4 - x^2$ pada $[-2, 2]$.',
          steps: [
            {
              title: 'Gunakan simetri genap untuk integralnya',
              latex: '\\int_{-2}^2 (4 - x^2)\\,dx = 2\\int_0^2 (4 - x^2)\\,dx = 2\\left[4x - \\frac{x^3}{3}\\right]_0^2 = \\frac{32}{3}',
              explanation: 'Batas bawah $0$ memperkecil risiko salah tanda.'
            },
            {
              title: 'Bagi dengan panjang selang b − a = 4',
              latex: 'f_{\\text{rata}} = \\frac{1}{4}\\cdot\\frac{32}{3} = \\frac{8}{3} \\approx 2.667',
              explanation: 'Nilai rata-ratanya tepat $8/3$.'
            }
          ],
          answerLatex: '\\frac{8}{3}',
          graphTest: { expr: '4 - x^2', a: -2, b: 2, n: 16, chapterTool: 4, xDomain: [-3, 3], yDomain: [-1, 5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menganggap $\\int_{-1}^2 x^3\\,dx = 0$ karena $x^3$ ganjil.',
          correction: 'Selang $[-1, 2]$ tidak simetris! Hanya bagian $[-1, 1]$ yang nol, tersisa $\\int_1^2 x^3\\,dx = 15/4$.'
        }
      ],
      defaultGraph: { expr: '4 - x^2', a: -2, b: 2, n: 16, chapterTool: 4, xDomain: [-3, 3], yDomain: [-1, 5] },
      questions: [
        {
          id: '4.5-q1',
          type: 'numeric',
          prompt: 'Gunakan simetri untuk menghitung $\\int_{-5}^5 (x^5 - 3x^3 + \\sin x)\\,dx$.',
          correctNumeric: 0,
          placeholder: 'Masukkan nilai',
          hint: 'Periksa apakah seluruh suku merupakan fungsi ganjil.',
          solutionSteps: ['Semua suku ganjil pada selang simetris $[-5, 5]$, sehingga integralnya $0$.']
        },
        {
          id: '4.5-q2',
          type: 'numeric',
          prompt: 'Tentukan nilai rata-rata $f(x) = 3x^2$ pada $[0, 2]$.',
          correctNumeric: 4,
          placeholder: 'Masukkan nilai rata-rata',
          hint: '$\\frac{1}{2}\\int_0^2 3x^2\\,dx$.',
          solutionSteps: ['$\\int_0^2 3x^2\\,dx = 8$, dibagi panjang selang $2$ menjadi $4$.']
        }
      ]
    },
    {
      id: '4.6',
      chapterId: 4,
      code: '4.6',
      titleEn: 'Numerical Integration',
      titleId: 'Integrasi Numerik',
      page: 260,
      estimatedMinutes: 18,
      kind: 'lesson',
      subtitle: 'Menghampiri integral yang tidak memiliki antiturunan elementer dengan Aturan Trapesium dan Aturan Simpson.',
      intuition: [
        'Banyak integral penting seperti $\\int_0^1 e^{-x^2}\\,dx$ tidak memiliki rumus antiturunan elementer.',
        'Mengganti atap datar persegi panjang dengan garis miring (Aturan Trapesium) atau lengkungan parabola (Aturan Simpson) menghasilkan akurasi luar biasa bahkan dengan $n$ kecil.'
      ],
      formulas: [
        {
          label: 'Aturan Trapesium & Aturan Parabola (Simpson, n genap)',
          latex: 'T_n = \\frac{h}{2}[y_0 + 2y_1 + \\cdots + 2y_{n-1} + y_n], \\qquad S_n = \\frac{h}{3}[y_0 + 4y_1 + 2y_2 + \\cdots + 4y_{n-1} + y_n]',
          note: 'Dengan $h = (b - a)/n$; galat Trapesium $O(1/n^2)$ sedangkan galat Simpson jauh lebih cepat $O(1/n^4)$.',
          graphTest: { expr: '1/(1 + x^2)', a: 0, b: 1, n: 6, chapterTool: 4, xDomain: [-0.3, 1.4], yDomain: [-0.1, 1.3] }
        }
      ],
      examples: [
        {
          title: 'Menghampiri π/4 dengan Aturan Trapesium',
          problem: 'Hampiri $\\int_0^1 \\frac{1}{1 + x^2}\\,dx = \\frac{\\pi}{4} \\approx 0.7854$ menggunakan Aturan Trapesium $n = 4$.',
          steps: [
            {
              title: 'Evaluasi titik kisi dengan h = 0.25',
              latex: 'y_0=1,\\ y_1=0.9412,\\ y_2=0.8,\\ y_3=0.64,\\ y_4=0.5',
              explanation: 'Masukkan ke bobot Trapesium $1, 2, 2, 2, 1$.'
            },
            {
              title: 'Hitung T₄',
              latex: 'T_4 = \\frac{0.25}{2}[1 + 2(0.9412 + 0.8 + 0.64) + 0.5] \\approx 0.7828',
              explanation: 'Coba bandingkan Trapesium vs Eksak di Studio Grafik dengan menggeser $n$!'
            }
          ],
          answerLatex: 'T_4 \\approx 0.7828',
          graphTest: { expr: '1/(1 + x^2)', a: 0, b: 1, n: 4, chapterTool: 4, xDomain: [-0.3, 1.4], yDomain: [-0.1, 1.3] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Menerapkan Aturan Simpson dengan jumlah subinterval $n$ ganjil.',
          correction: 'Aturan Simpson mensyaratkan $n$ genap agar pasangan parabola utuh dengan pola bobot $1, 4, 2, 4, \\dots, 4, 1$.'
        }
      ],
      defaultGraph: { expr: '1/(1 + x^2)', a: 0, b: 1, n: 6, chapterTool: 4, xDomain: [-0.3, 1.4], yDomain: [-0.1, 1.3] },
      questions: [
        {
          id: '4.6-q1',
          type: 'numeric',
          prompt: 'Gunakan Aturan Trapesium $n = 2$ untuk menghampiri $\\int_0^2 x^2\\,dx$.',
          correctNumeric: 3,
          placeholder: 'Masukkan T₂',
          hint: '$h = 1$; $T_2 = \\frac{1}{2}[f(0) + 2f(1) + f(2)]$.',
          solutionSteps: ['$T_2 = \\frac{1}{2}[0 + 2(1) + 4] = 3$.']
        },
        {
          id: '4.6-q2',
          type: 'mcq',
          prompt: 'Pola bobot manakah yang dipakai Aturan Simpson untuk $n = 4$?',
          options: ['$1, 2, 2, 2, 1$', '$1, 4, 2, 4, 1$', '$1, 3, 3, 1$', '$1, 4, 4, 4, 1$'],
          correctOptionIndex: 1,
          hint: 'Indeks ganjil berbobot $4$, indeks genap di dalam berbobot $2$.',
          solutionSteps: ['Untuk $n = 4$, pola bobot Simpson adalah $1, 4, 2, 4, 1$.']
        }
      ]
    },
    {
      id: '4.7',
      chapterId: 4,
      code: '4.7',
      titleEn: 'Chapter Review',
      titleId: 'Tinjauan Bab',
      page: 270,
      estimatedMinutes: 25,
      kind: 'chapter-review',
      subtitle: 'Evaluasi menyeluruh jumlah Riemann, TDK I & II, substitusi-$u$, simetri, dan integrasi numerik.',
      intuition: [
        'Bab 4 menyatukan turunan dan integral melalui Teorema Dasar Kalkulus. Kerjakan seluruh soal Tinjauan Bab 4 di tab Mode Latihan & Coret-Coretan untuk menguji penguasaan akhir Anda.'
      ],
      formulas: [
        {
          label: 'Ringkasan Teorema Dasar Kalkulus',
          latex: '\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x), \\qquad \\int_a^b f(x)\\,dx = F(b) - F(a)',
          note: 'Manfaatkan simetri terlebih dahulu pada $[-a, a]$ sebelum menghitung manual.'
        }
      ],
      examples: [
        {
          title: 'Kombinasi Simetri & TDK II',
          problem: 'Hitunglah $\\int_{-1}^1 (x^3 + 3x^2)\\,dx$.',
          steps: [
            {
              title: 'Hilangkan suku ganjil dan gandakan suku genap',
              latex: '0 + 2\\int_0^1 3x^2\\,dx = 2[x^3]_0^1 = 2',
              explanation: 'Lebih cepat dan minim kesalahan tanda.'
            }
          ],
          answerLatex: '2',
          graphTest: { expr: 'x^3 + 3*x^2', a: -1, b: 1, n: 16, chapterTool: 4, xDomain: [-1.8, 1.8], yDomain: [-1, 5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Malah menurunkan integran padahal sedang mencari antiturunan pada TDK II.',
          correction: 'Pastikan selalu $F\'(x) = f(x)$ sebelum mengevaluasi $F(b) - F(a)$.'
        }
      ],
      defaultGraph: { expr: 'x^3 + 3*x^2', a: -1, b: 1, n: 16, chapterTool: 4, xDomain: [-1.8, 1.8], yDomain: [-1, 5] },
      questions: [
        {
          id: '4.7-q1',
          type: 'numeric',
          prompt: 'Hitung $\\int_0^2 (3x^2 + 2x)\\,dx$.',
          correctNumeric: 12,
          placeholder: 'Masukkan nilai',
          hint: 'Antiturunan: $x^3 + x^2$.',
          solutionSteps: ['$[x^3 + x^2]_0^2 = 8 + 4 = 12$.']
        },
        {
          id: '4.7-q2',
          type: 'numeric',
          prompt: 'Jika $F(x) = \\int_3^x \\sqrt{t^3 + 1}\\,dt$, hitung $F\'(2)$.',
          correctNumeric: 3,
          placeholder: 'Masukkan F′(2)',
          hint: 'TDK I: $F\'(x) = \\sqrt{x^3 + 1}$.',
          solutionSteps: ['$F\'(2) = \\sqrt{8 + 1} = 3$.']
        },
        {
          id: '4.7-q3',
          type: 'numeric',
          prompt: 'Hitung $\\int_0^{\\pi/2} \\sin x\\,dx$.',
          correctNumeric: 1,
          placeholder: 'Masukkan nilai',
          hint: '$[-\\cos x]_0^{\\pi/2}$.',
          solutionSteps: ['$0 - (-1) = 1$.']
        },
        {
          id: '4.7-q4',
          type: 'numeric',
          prompt: 'Hitung $\\int_{-3}^3 (x^7 + 4)\\,dx$.',
          correctNumeric: 24,
          placeholder: 'Masukkan nilai',
          hint: '$x^7$ ganjil $\\to 0$; konstanta $4$ pada panjang $6$.',
          solutionSteps: ['$0 + 4(6) = 24$.']
        },
        {
          id: '4.7-q5',
          type: 'numeric',
          prompt: 'Hitung $S_2$ (Aturan Simpson $n = 2$) untuk $\\int_0^2 x^3\\,dx$.',
          correctNumeric: 4,
          placeholder: 'Masukkan S₂',
          hint: '$h = 1$, $S_2 = \\frac{1}{3}[0 + 4(1) + 8]$.',
          solutionSteps: ['$S_2 = 12/3 = 4$ (eksak untuk semua fungsi kubik!).']
        }
      ]
    },
    {
      id: '4-rp',
      chapterId: 4,
      code: 'R&P',
      titleEn: 'Review and Preview Problems',
      titleId: 'Soal Tinjauan & Pratinjau',
      page: 274,
      estimatedMinutes: 20,
      kind: 'review-preview',
      subtitle: 'Menghubungkan integral tentu dengan luas di antara dua kurva, volume benda putar, dan usaha fisika (pratinjau Bab 5).',
      intuition: [
        'Penguasaan integral tentu membuka aplikasi geometri lanjut: mengiris daerah di antara dua kurva menjadi pita vertikal $[f(x) - g(x)]\\,dx$ atau mengiris benda putar 3D menjadi cakram $\\pi [R(x)]^2\\,dx$.'
      ],
      formulas: [
        {
          label: 'Pratinjau Luas Antarkurva & Volume Cakram',
          latex: 'A = \\int_a^b [f(x) - g(x)]\\,dx, \\qquad V = \\int_a^b \\pi [R(x)]^2\\,dx',
          note: 'Pastikan selalu $f(x) \\ge g(x)$ pada selang $[a, b]$.',
          graphTest: { expr: '2*x - x^2', a: 0, b: 2, n: 16, chapterTool: 4, xDomain: [-0.5, 2.8], yDomain: [-0.5, 2] }
        }
      ],
      examples: [
        {
          title: 'Pratinjau Luas Daerah Antara Dua Kurva',
          problem: 'Tentukan luas daerah yang dibatasi oleh $y = x$ dan $y = x^2$ pada $[0, 1]$.',
          steps: [
            {
              title: 'Integralkan kurva atas dikurangi kurva bawah',
              latex: '\\int_0^1 (x - x^2)\\,dx = \\left[\\frac{x^2}{2} - \\frac{x^3}{3}\\right]_0^1 = \\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}',
              explanation: 'Pada $[0, 1]$, garis $y = x$ berada di atas parabola $y = x^2$.'
            }
          ],
          answerLatex: '\\frac{1}{6}',
          graphTest: { expr: 'x - x^2', a: 0, b: 1, n: 16, chapterTool: 4, xDomain: [-0.3, 1.4], yDomain: [-0.2, 0.5] }
        }
      ],
      pitfalls: [
        {
          misconception: 'Tertukar antara kurva atas dan kurva bawah sehingga menghasilkan luas bertanda negatif.',
          correction: 'Uji titik tengah selang $[a, b]$ untuk memastikan $f(x_{\\text{tengah}}) \\ge g(x_{\\text{tengah}})$.'
        }
      ],
      defaultGraph: { expr: '2*x - x^2', a: 0, b: 2, n: 16, chapterTool: 4, xDomain: [-0.5, 2.8], yDomain: [-0.5, 2] },
      questions: [
        {
          id: '4-rp-q1',
          type: 'numeric',
          prompt: 'Hitung luas antara $y = 4 - x^2$ dan sumbu-$x$ pada $[-1, 1]$.',
          correctNumeric: 7.333,
          tolerance: 0.02,
          placeholder: 'Contoh: 22/3',
          hint: '$2\\int_0^1 (4 - x^2)\\,dx$.',
          solutionSteps: ['$2(4 - 1/3) = 22/3 \\approx 7.333$.']
        },
        {
          id: '4-rp-q2',
          type: 'numeric',
          prompt: 'Tentukan titik potong $x > 0$ antara $y = x^2$ dan $y = 2x$.',
          correctNumeric: 2,
          placeholder: 'Masukkan x > 0',
          hint: 'Selesaikan $x^2 = 2x$.',
          solutionSteps: ['$x(x - 2) = 0 \\implies x = 2$.']
        },
        {
          id: '4-rp-q3',
          type: 'numeric',
          prompt: 'Hitung luas daerah tertutup antara $y = 2x$ dan $y = x^2$ pada $[0, 2]$.',
          correctNumeric: 1.333,
          tolerance: 0.02,
          placeholder: 'Contoh: 4/3',
          hint: 'Hitung $\\int_0^2 (2x - x^2)\\,dx$.',
          solutionSteps: ['$[x^2 - x^3/3]_0^2 = 4 - 8/3 = 4/3 \\approx 1.333$.']
        },
        {
          id: '4-rp-q4',
          type: 'numeric',
          prompt: 'Hitung koefisien $\\pi$ dari volume kerucut $V = \\int_0^3 \\pi x^2\\,dx$.',
          correctNumeric: 9,
          placeholder: 'Koefisien π',
          hint: 'Hitung $\\int_0^3 x^2\\,dx$.',
          solutionSteps: ['$[x^3/3]_0^3 = 9$, sehingga $V = 9\\pi$.']
        },
        {
          id: '4-rp-q5',
          type: 'numeric',
          prompt: 'Gaya variabel $F(x) = 4x\\text{ N}$ memindahkan benda dari $x = 0$ ke $x = 5\\text{ m}$. Hitung usaha $W = \\int_0^5 4x\\,dx$ (dalam Joule).',
          correctNumeric: 50,
          unit: 'J',
          placeholder: 'Masukkan Joule',
          hint: 'Evaluasi $[2x^2]_0^5$.',
          solutionSteps: ['$W = 2(25) = 50\\text{ J}$.']
        }
      ]
    }
  ]
};
