import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CURRICULUM, TOTAL_SECTIONS } from '../../data/curriculum';
import { RichMathText } from '../MathFormula';

interface AboutViewProps {
  onStartSimulation: () => void;
  onOpenCustomFormula: () => void;
  onOpenChapters: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  onStartSimulation,
  onOpenCustomFormula,
  onOpenChapters,
}) => {
  return (
    <div className="max-w-[920px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-14">
      <header className="space-y-4 pb-8 border-b border-[#E5E7EB] dark:border-[#272C36]">
        <p className="text-xs font-mono text-[#71717A] dark:text-[#9CA3AF]">
          Tentang Laboratorium · Metodologi Visualisasi
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F4F6] leading-tight">
          Mengubah Rumus Kalkulus Menjadi Intuisi yang Dapat Disentuh.
        </h1>
        <p className="text-base leading-[1.75] text-[#52525B] dark:text-[#A1A1AA] max-w-[64ch]">
          CALCLAB dirancang sebagai ruang laboratorium interaktif untuk mempelajari Kalkulus I
          (Bab 1 hingga Bab 4, halaman 55–274) dalam Bahasa Indonesia. Alih-alih menghafal
          definisi secara pasif, setiap konsep—mulai dari pendekatan limit, turunan garis
          singgung, analisis titik kritis, hingga jumlah Riemann—dapat diuji secara langsung
          pada kanvas grafik yang responsif.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <p className="text-xs font-mono text-[#E05A47] dark:text-[#F06A57]">01</p>
          <h2 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F3F4F6]">
            Kurikulum Lengkap Bab 1–4
          </h2>
          <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Mencakup seluruh {TOTAL_SECTIONS} subbab resmi termasuk Tinjauan Bab dan Soal
            Tinjauan &amp; Pratinjau (hal. 55–274) lengkap dengan judul asli Bahasa Inggris
            serta penjelasan Bahasa Indonesia yang jernih.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono text-[#E05A47] dark:text-[#F06A57]">02</p>
          <h2 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F3F4F6]">
            Mesin Matematika Simbolik
          </h2>
          <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Didukung parser ekspresi matematika langsung dan rendering notasi KaTeX sehingga
            Anda bisa mengetik fungsi sembarang seperti{' '}
            <code className="font-mono text-xs text-[#18181B] dark:text-[#F3F4F6]">
              sin(x)/x
            </code>{' '}
            atau{' '}
            <code className="font-mono text-xs text-[#18181B] dark:text-[#F3F4F6]">
              exp(-x)
            </code>{' '}
            dan melihat turunan, limit, atau integralnya seketika.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono text-[#E05A47] dark:text-[#F06A57]">03</p>
          <h2 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F3F4F6]">
            Latihan &amp; Progres Lokal
          </h2>
          <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Setiap subbab dilengkapi soal latihan pilihan ganda, isian numerik, dan verifikasi
            ekivalensi aljabar disertai petunjuk bertahap, coret-coretan kalkulus, serta
            penyimpanan progres otomatis di peramban Anda.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#18181B] dark:text-[#F3F4F6]">
          Cakupan Referensi Halaman
        </h2>
        <div className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#272C36] rounded-xl divide-y divide-[#E5E7EB] dark:divide-[#272C36] overflow-hidden">
          {CURRICULUM.map((ch) => {
            const last = ch.sections[ch.sections.length - 1];
            return (
              <div
                key={ch.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F4F6]">
                    Bab {ch.number}. {ch.titleEn}{' '}
                    <span className="text-[#52525B] dark:text-[#A1A1AA] font-normal">
                      — {ch.titleId}
                    </span>
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#9CA3AF] mt-0.5">
                    <RichMathText text={ch.summary} />
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA] shrink-0">
                  {ch.sections.length} subbab · hal. {ch.startPage}–{last.page}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="pt-8 border-t border-[#E5E7EB] dark:border-[#272C36] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
          <p className="font-medium text-[#18181B] dark:text-[#F3F4F6]">
            Pintasan Navigasi Cepat
          </p>
          <p className="text-xs text-[#71717A] dark:text-[#9CA3AF]">
            Tekan{' '}
            <kbd className="px-1.5 py-0.5 rounded border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#151921] font-mono text-[11px] text-[#18181B] dark:text-[#F3F4F6]">
              ⌘K
            </kbd>{' '}
            atau{' '}
            <kbd className="px-1.5 py-0.5 rounded border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#151921] font-mono text-[11px] text-[#18181B] dark:text-[#F3F4F6]">
              Ctrl+K
            </kbd>{' '}
            di Ruang Simulasi untuk membuka silabus, gulir tetikus pada grafik untuk zoom, dan
            seret kanvas untuk menggeser koordinat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartSimulation}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <span>Mulai Simulasi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenCustomFormula}
            className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#151921] hover:border-[#18181B] dark:hover:border-[#F3F4F6] text-xs font-medium text-[#18181B] dark:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            Rumus Kustom
          </button>
          <button
            type="button"
            onClick={onOpenChapters}
            className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2D3340] bg-white dark:bg-[#151921] hover:border-[#18181B] dark:hover:border-[#F3F4F6] text-xs font-medium text-[#18181B] dark:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            Daftar Bab
          </button>
        </div>
      </section>
    </div>
  );
};
