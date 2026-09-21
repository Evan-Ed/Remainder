export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <div className="max-w-2xl mx-auto pb-24 px-4 md:px-6">{children}</div>;
}
