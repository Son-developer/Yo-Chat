import { useState, useEffect } from "react";
import { db, auth } from "./firebase"; // Thêm auth vào đây để dùng cho đăng xuất
import { collection, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth"; // Import hàm đăng xuất của Firebase

function Sidebar({ onSelectUser, currentUser }) {
    const [users, setUsers] = useState([]);
    const colours = ["#ff4d4d", "#ff944d", "#ffdb4d", "#94ff4d", "#4dff88", "#4dd2ff", "#4d94ff", "#944dff"];

    useEffect(() => {
        if (!currentUser) return;

        const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
            const userList = snapshot.docs
                .map(doc => ({ uid: doc.id, ...doc.data() }))
                .filter(u => u.uid !== currentUser.uid);

            setUsers(userList);
        });

        return () => unsubscribe();
    }, [currentUser]);

    // 🔥 HÀM XỬ LÝ ĐĂNG XUẤT
    const handleLogout = async () => {
        try {
            const confirmLogout = window.confirm("Bạn có chắc chắn muốn đăng xuất không?");
            if (confirmLogout) {
                await signOut(auth);
                alert("Đã đăng xuất thành công!");
            }
        } catch (error) {
            console.error("Lỗi đăng xuất:", error.message);
        }
    };

    return (
        <div style={{ width: "300px", backgroundColor: "#5017cb", color: "white", height: "100vh", display: "flex", flexDirection: "column" }}>

            {/* Header: Hiển thị tiêu đề và nút Đăng xuất */}
            <div style={{ padding: "20px", borderBottom: "1px solid rgba(255,255,255,0.2)", display: "flex", justifyContent: "between", alignItems: "center", gap: "10px" }}>
                <span style={{ fontWeight: "bold", flex: 1 }}>Danh sách chat</span>

                {/* Nút đăng xuất nhỏ gọn */}
                <button
                    onClick={handleLogout}
                    style={{ padding: "6px 12px", backgroundColor: "#ff4d4d", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold", fontSize: "12px" }}
                >
                    Đăng xuất
                </button>
            </div>

            {/* Danh sách người dùng */}
            <div style={{ flex: 1, overflowY: "auto" }}>
                {users.map((user) => (
                    <div
                        key={user.uid}
                        onClick={() => onSelectUser(user)}
                        style={{ padding: "15px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", gap: "10px" }}
                    >
                        <div style={{ width: "35px", height: "35px", borderRadius: "50%", backgroundColor: colours[Math.floor(Math.random() * colours.length)], display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
                            {user.email ? user.email[0].toUpperCase() : "U"}
                        </div>
                        <span style={{ fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Sidebar;