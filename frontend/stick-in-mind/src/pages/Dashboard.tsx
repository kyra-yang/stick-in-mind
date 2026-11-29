import { Navbar } from "../components/NavBar";
import Note from "../components/Note";

export default function Dashboard() {
  return (
    <div style={{
      height: "100dvh",
      display: "flex",
      flexDirection: "column"
    }}>
      <Navbar />

      <main style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 0
      }}>
        <Note />
      </main>
    </div>
  );
}