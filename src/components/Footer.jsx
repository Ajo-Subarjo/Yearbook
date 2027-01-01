import "../styles/footer.css";

export default function Footer({ className = "" }) {
  return (
    <footer className={`yearbook-footer ${className}`.trim()} aria-label="Yearbook footer">
      <span />
      <strong>EXVERTY 33</strong>
      <span />
    </footer>
  );
}
