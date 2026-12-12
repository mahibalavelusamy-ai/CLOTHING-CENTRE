import React from 'react';
import { RefreshCw, Phone, AlertTriangle } from 'lucide-react';
import { STORE_CENTRE_INFO } from '../data/clothingData';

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

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Unhandled application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const phone = STORE_CENTRE_INFO.phone?.trim();
      return (
        <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#E8E8ED] rounded-3xl p-8 text-center shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-[#1D1D1F] font-serif-display mb-2">
              Something went wrong — please refresh or call us
            </h1>
            <p className="text-xs text-[#6E6E73] mb-6 leading-relaxed">
              We hit an unexpected issue while loading this page. Refreshing usually resolves it.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full py-3 px-4 bg-[#6D1A33] hover:bg-[#561428] text-white rounded-2xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh Page</span>
              </button>
              {phone ? (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="w-full py-2.5 px-4 bg-[#F5F5F7] hover:bg-[#EFEFF2] border border-[#E8E8ED] text-[#1D1D1F] rounded-2xl text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#6D1A33]" />
                  <span>Call {phone}</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
