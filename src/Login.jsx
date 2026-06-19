import { useState } from "react";
import { auth, db } from "./firebase"; // Thêm "db" vào đây
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore"; // Import thêm các hàm xử lý Firestore này vào

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async () => {
        if (email.trim() === "" || password.trim() === "") {
            setError("Vui lòng điền đầy đủ thông tin!");
            return;
        }

        try {
            setError("");
            if (isRegister) {
                // 1. Đăng ký tài khoản trên Auth và hứng kết quả trả về vào biến 'userCredential'
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user; // Lấy thông tin user thật ra

                // 2. Đẩy thông tin user đó xuống bảng 'users' trên Database Firestore
                await setDoc(doc(db, "users", user.uid), {
                    uid: user.uid,
                    email: user.email,
                    createdAt: new Date()
                });

                alert("Đăng ký tài khoản thành công!");
            } else {
                // Nếu chỉ Đăng nhập, ta không cần ghi đè vào database nữa
                await signInWithEmailAndPassword(auth, email, password);
                alert("Đăng nhập thành công!");
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ maxWidth: 400, margin: "100px auto", textAlign: "center", backgroundColor: "#111", padding: "30px", borderRadius: "10px", color: "white" }}>
            <h2>{isRegister ? "Đăng ký" : "Đăng nhập"}</h2>
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ display: "block", width: "100%", marginBottom: 10, padding: 8, backgroundColor: "#222", color: "white", border: "1px solid #444", borderRadius: "5px" }}
            />
            <input
                type="password"
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSubmit() }}
                style={{ display: "block", width: "100%", marginBottom: 10, padding: 8, backgroundColor: "#222", color: "white", border: "1px solid #444", borderRadius: "5px" }}
            />
            {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
            <button onClick={handleSubmit}
                onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
                style={{ padding: "8px 20px", marginBottom: 10, backgroundColor: "#5017cb", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
                {isRegister ? "Đăng ký" : "Đăng nhập"}

            </button>
            <p style={{ fontSize: "14px" }}>
                {isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"}
                <span
                    onClick={() => setIsRegister(!isRegister)}
                    style={{ color: "#00adb5", cursor: "pointer", marginLeft: 5, fontWeight: "bold" }}
                >
                    {isRegister ? "Đăng nhập" : "Đăng ký ngay"}
                </span>
            </p>
        </div>
    );
}

export default Login;