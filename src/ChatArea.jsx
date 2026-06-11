import { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "firebase/firestore";
import { Message } from "./User"; // Khớp với Class Message nằm trong file User.js của bạn
import { getRoomId } from "./chatUtils"; // Gọi hàm ghép ID phòng chung

function ChatArea({ currentUser, selectedUser }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");

    // Tạo ID phòng chat độc nhất giữa bạn và người được chọn
    const roomId = selectedUser && currentUser ? getRoomId(currentUser.uid, selectedUser.uid) : null;

    useEffect(() => {
        if (!roomId) return;

        // Trỏ thẳng vào thư mục messages nằm sâu bên trong phòng chat của cặp đôi này
        const q = query(
            collection(db, "chatRooms", roomId, "messages"),
            orderBy("timestamp", "asc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            // Ép dữ liệu thô từ Firebase về Class Message (OOP) của bạn
            const msgs = snapshot.docs.map(doc => Message.fromFirestore(doc));
            setMessages(msgs);
        });

        return () => unsubscribe();
    }, [roomId]); // Cứ đổi người chat (roomId đổi) là tự động load tin nhắn mới

    const sendMessage = async () => {
        if (input.trim() === "" || !roomId) return;

        // Đẩy tin nhắn lên đúng phòng chat riêng trên Firebase
        await addDoc(collection(db, "chatRooms", roomId, "messages"), {
            text: input,
            senderId: currentUser.uid, // Lưu ID người gửi để phân biệt trái/phải
            timestamp: serverTimestamp() // Lấy thời gian chuẩn của server Firebase
        });

        setInput("");
    };

    // Nếu chưa bấm chọn ai ở danh bạ bên trái
    if (!selectedUser) {
        return (
            <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", color: "white", backgroundColor: "#1e1e24" }}>
                <h3>Chọn một người trong danh sách để bắt đầu chat 1-1</h3>
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", flex: 1, height: "100vh", backgroundColor: "#1e1e24" }}>

            {/* Header hiển thị email người đang chat cùng */}
            <div style={{ padding: "15px", borderBottom: "1px solid #333", color: "white", fontWeight: "bold", backgroundColor: "#111" }}>
                Chat với: <span style={{ color: "#00adb5" }}>{selectedUser.email}</span>
            </div>

            {/* Khung hiển thị nội dung tin nhắn */}
            <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
                {messages.map((msg) => {
                    // Sử dụng hàm OOP isMine trong file User.js của bạn để check vế Trái / Phải
                    const isMyMessage = msg.isMine(currentUser.uid);

                    return (
                        <div key={msg.id} style={{ display: "flex", justifyContent: isMyMessage ? "flex-end" : "flex-start", marginBottom: "10px" }}>
                            <div style={{
                                backgroundColor: isMyMessage ? "#5017cb" : "#3a3a44",
                                color: "white",
                                padding: "10px 15px",
                                borderRadius: "12px",
                                maxWidth: "60%",
                                wordBreak: "break-word"
                            }}>
                                <div>{msg.text}</div>
                                <div style={{ fontSize: "10px", color: "#aaa", textAlign: "right", marginTop: "4px" }}>
                                    {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "..."}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Ô nhập text và nút gửi */}
            <div style={{ padding: "15px", display: "flex", gap: "10px", backgroundColor: "#111" }}>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                    placeholder="Nhập tin nhắn..."
                    style={{ flex: 1, padding: "12px", borderRadius: "8px", border: "1px solid #444", backgroundColor: "#222", color: "white" }}
                />
                <button onClick={sendMessage} style={{ padding: "0 20px", backgroundColor: "#5017cb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
                    Gửi
                </button>
            </div>
        </div>
    );
}

export default ChatArea;