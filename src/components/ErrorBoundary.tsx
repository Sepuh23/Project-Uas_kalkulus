import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('CALCLAB runtime error:', error);
  }

  handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAF9] dark:bg-[#0B0D12] text-[#111827] dark:text-[#F8FAFC] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#11151E] border border-[#E5E7EB] dark:border-[#1E2430] p-6 sm:p-7 space-y-4 shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
            <p className="font-mono text-xs uppercase tracking-widest text-[#E05A47]">
              CALCLAB
            </p>
            <h1 className="font-sans text-xl font-bold tracking-tight">
              Terjadi kendala saat memuat tampilan
            </h1>
            <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#94A3B8]">
              Progres belajar Anda tetap tersimpan dengan aman di perangkat ini.
              Muat ulang halaman untuk melanjutkan simulasi kalkulus.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E05A47] hover:bg-[#C94836] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Muat Ulang Aplikasi</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
