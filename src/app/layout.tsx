// The real root layout (with <html>) lives in [locale]/layout.tsx.
// This pass-through is required so the root not-found.tsx has a layout.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
