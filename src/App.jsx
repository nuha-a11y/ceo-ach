import { useState, useEffect } from "react";
import { usePlaidLink } from "react-plaid-link";

function App() {
  const [linkToken, setLinkToken] = useState(null);

  // Fetch the link token from the backend
 useEffect(() => {
  fetch("http://localhost:8000/api/create_link_token", { method: "POST" })
    .then(res => res.json())
    .then(data => {
      console.log("Link token received:", data.link_token);
      setLinkToken(data.link_token);
    })
    .catch(err => console.error("Error fetching link token:", err));
}, []);

  // Configure Plaid Link
  const config = {
    token: linkToken, // Must not be null
    onSuccess: (public_token) => {
      console.log("Public token received:", public_token);
      fetch("/api/exchange_public_token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_token }),
      })
        .then(res => res.json())
        .then(data => console.log("Access token response:", data))
        .catch(err => console.error("Error exchanging public token:", err));
    },
    onExit: (err) => {
      if (err) console.error("Plaid Link exited with error:", err);
    },
    onEvent: (eventName, metadata) => {
      console.log(`Plaid event: ${eventName}`, metadata);
    },
  };

  const { open } = usePlaidLink(config);

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Plaid Sandbox Test</h1>
      <button
        onClick={() => open()}
        disabled={!linkToken}
        style={{
          padding: "1rem 2rem",
          fontSize: "1rem",
          cursor: linkToken ? "pointer" : "not-allowed",
        }}
      >
        Launch Plaid Link
      </button>
    </div>
  );
}

export default App;