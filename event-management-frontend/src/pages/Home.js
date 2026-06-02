import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="hero-section">
      <div className="hero-content">
        <h1>Discover Amazing University Events</h1>
        <p>Join, explore, and participate in events happening around your campus.</p>
        <Link to="/dashboard" className="btn btn-primary btn-browse">
          Browse Events
        </Link>
      </div>
    </div>
  );
}

export default Home;
