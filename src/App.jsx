import { useState, useEffect } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import Login from "./Login";
import Chat from "./Chat";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser); // Lưu user thật từ Firebase vào state
    });
    return () => unsubscribe();
  }, []);

  return (
    <div>
      {/* TRUYỀN BIẾN user vào thuộc tính currentUser của component Chat */}
      {user ? <Chat currentUser={user} /> : <Login />}
    </div>
  );
}

export default App;