import logo from "../assets/rozgar-logo.png";

export default function Logo({ height = 40 }) {
  return <img src={logo} alt="Rozgar" height={height} style={{ height, width: "auto" }} />;
}
