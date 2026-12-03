// Template dibuat ulang setiap pindah halaman, sehingga konten masuk dengan transisi halus.
export default function Template({ children }) {
  return <div className="anim-masuk">{children}</div>;
}
