import { Link } from "react-router-dom";
import logoMark from "../../../assets/brand/logo-mark.png";

/** Cropped Cognify mark + live-text wordmark (adapts to light/dark automatically). */
export default function BrandMark() {
  return (
    <Link to="/" className="auth-brand" aria-label="Cognify home">
      <img src={logoMark} alt="" />
      <span>Cognify</span>
    </Link>
  );
}
