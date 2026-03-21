export default function Layout({ children, noPadding = false }) {
  return (
    <div className="relative w-full min-h-dvh max-w-md bg-sp-navy overflow-hidden">
      <div className={noPadding ? '' : 'px-5 py-6'}>
        {children}
      </div>
    </div>
  );
}
