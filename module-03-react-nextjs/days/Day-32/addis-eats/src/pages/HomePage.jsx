import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Authentic Ethiopian Cuisine</h1>
      <p>Delivering classic dishes straight to your doorstep in Addis Ababa.</p>
      <Link to="/menu">
        <button style={{ padding: "0.5rem 1rem", fontSize: "1rem" }}>
          Browse Menu
        </button>
      </Link>
    </div>
  );
}