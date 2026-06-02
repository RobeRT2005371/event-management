import { useState } from "react";

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    setQuery(e.target.value);
    onSearch(e.target.value); // send search term back to Dashboard
  };

  return (
    <input
      type="text"
      placeholder="Search events..."
      className="event-search"
      value={query}
      onChange={handleChange}
    />
  );
}

export default SearchBar;
