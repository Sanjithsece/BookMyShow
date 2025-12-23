import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./App.css";

const API = "http://localhost:5000";

// 🔥 SOCKET (OUTSIDE COMPONENT)
const socket = io("http://localhost:5000");

export default function App() {
  const [showId, setShowId] = useState("");
  const [searchShowId, setSearchShowId] = useState("");
  const [seats, setSeats] = useState([]);
  const [seatId, setSeatId] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("—");
  const [bookingId, setBookingId] = useState(null);
  const [snapshot, setSnapshot] = useState(null);

  /* FETCH SEATS */
  const fetchSeats = async () => {
    if (!showId) return;
    const res = await axios.get(`${API}/seats/${showId}`);
    setSeats(res.data);
  };

  /* SOCKET LISTENER */
  useEffect(() => {
    if (!showId) return;

    fetchSeats();

    socket.on("seat_update", (updatedShowId) => {
      if (updatedShowId === showId) {
        fetchSeats();
      }
    });

    return () => socket.off("seat_update");
  }, [showId]);

  /* SEED SHOW */
  const seedShow = async () => {
    const res = await axios.post(`${API}/seats/seed`);
    setShowId(res.data.showId);
    setSearchShowId(res.data.showId);
    setStatus("New show created");
    setBookingId(null);
    setSnapshot(null);
  };

  /* VIEW SHOW */
  const viewShow = async () => {
    const res = await axios.get(`${API}/seats/${searchShowId}`);
    setShowId(searchShowId);
    setSeats(res.data);
    setStatus("Show loaded");
  };

  /* HOLD */
  const holdSeat = async () => {
    const res = await axios.post(`${API}/seats/hold`, {
      showId,
      seatId,
      user: name
    });

    setBookingId(res.data.bookingId);
    setSnapshot(res.data.seat);
    setStatus("Seat held");
  };

  /* CONFIRM */
  const confirmBooking = async () => {
    const res = await axios.post(`${API}/seats/confirm`, {
      showId,
      seatId,
      bookingId,
      user: name
    });

    setSnapshot(res.data.seat);
    setStatus("Seat booked");
  };

  /* CANCEL */
  const cancelHold = async () => {
    await axios.post(`${API}/seats/cancel`, { showId, seatId });
    setBookingId(null);
    setSnapshot(null);
    setStatus("Hold cancelled");
  };

 return (
  <div className="app">
    <h1>Book My Show</h1>

    <div className="section">
      <button onClick={seedShow}>Create New Show</button>
      <input
        placeholder="Paste Show ID"
        value={searchShowId}
        onChange={(e) => setSearchShowId(e.target.value)}
      />
      <button onClick={viewShow} style={{ background: '#444' }}>View Show</button>
    </div>

    <p className="status-text">Status: {status}</p>

    <div className="section">
      <select value={seatId} onChange={(e) => setSeatId(e.target.value)}>
        <option value="">Select a Seat</option>
        {seats.map((s) => (
          <option key={s.seatId} value={s.seatId} disabled={s.status !== "AVAILABLE"}>
            {s.seatId} - {s.status}
          </option>
        ))}
      </select>
      <input
        placeholder="Enter Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
    </div>

    <div className="btn-group">
      <button onClick={holdSeat} disabled={!seatId || !name}>Checkout</button>
      <button onClick={confirmBooking} disabled={!bookingId} style={{ background: '#2e7d32' }}>Confirm</button>
      <button onClick={cancelHold} disabled={!bookingId} style={{ background: '#555' }}>Cancel</button>
    </div>

    {/* Added Legend for better UX */}
    <div className="legend" style={{marginTop: '30px'}}>
      <div className="legend-item"><span className="dot" style={{background: '#a5d6a7'}}></span> Available</div>
      <div className="legend-item"><span className="dot" style={{background: '#fbc02d'}}></span> Held</div>
      <div className="legend-item"><span className="dot" style={{background: '#ef9a9a'}}></span> Booked</div>
    </div>

    <div className="seat-grid">
      {seats.map((s) => (
        <div
          key={s.seatId}
          className={`seat ${s.status.toLowerCase()}`}
        >
          {s.seatId}
        </div>
      ))}
    </div>
  </div>
);
}
