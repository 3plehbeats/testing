import { photos } from "./photos";
import { content } from "./db";
export const dynamic = "force-dynamic";
export function generateMetadata() {
  return { icons: { icon: photos(content()).favicon.src } };
}
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
