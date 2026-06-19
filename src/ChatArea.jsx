import { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { Message } from "./User";
import { getRoomId } from "./chatUtils";

function ChatArea({ currentUser, selectedUser }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const fileInputRef = useRef(null);

    const roomId = selectedUser && currentUser ? getRoomId(currentUser.uid, selectedUser.uid) : null;
    const emojis = ["😀", "😂", "😍", "👍", "🙏", "🎉", "😢", "😎"];

    useEffect(() => {
        if (!roomId) return;
        const q = query(collection(db, "chatRooms", roomId, "messages"), orderBy("timestamp", "asc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => Message.fromFirestore(doc));
            setMessages(msgs);
        });
        return () => unsubscribe();
    }, [roomId]);

    useEffect(() => {
        if (!roomId || !currentUser) return;
        messages.forEach(async (msg) => {
            if (!msg.isMine(currentUser.uid) && !msg.seen) {
                await updateDoc(doc(db, "chatRooms", roomId, "messages", msg.id), {
                    seen: true
                });
            }
        });
    }, [messages, roomId]);

    const sendMessage = async (text, fileUrl = null, fileType = null) => {
        if (!roomId) return;
        if (!text.trim() && !fileUrl) return;
        await addDoc(collection(db, "chatRooms", roomId, "messages"), {
            text: text,
            fileUrl: fileUrl,
            fileType: fileType,
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
            seen: false
        });
        setInput("");
    };

    const uploadFile = async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "chat_upload");
        const res = await fetch("https://api.cloudinary.com/v1_1/ddencyvbo/auto/upload", {
            method: "POST",
            body: formData
        });
        const data = await res.json();
        return { url: data.secure_url, type: file.type };
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const { url, type } = await uploadFile(file);
        await sendMessage("", url, type);
    };

    if (!selectedUser) {
        return (
            <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", color: "white", backgroundColor: "#1e1e24" }}>
                <h3>Chọn một người trong danh sách để bắt đầu chat 1-1</h3>
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", flex: 1, height: "100vh", backgroundColor: "#1e1e24" }}>

            <div style={{ padding: "15px", borderBottom: "1px solid #333", color: "white", fontWeight: "bold", backgroundColor: "#111" }}>
                Chat với: <span style={{ color: "#00adb5" }}>{selectedUser.email}</span>
            </div>

            <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
                {messages.map((msg) => {
                    const isMyMessage = msg.isMine(currentUser.uid);
                    return (
                        <div key={msg.id} style={{ display: "flex", justifyContent: isMyMessage ? "flex-end" : "flex-start", marginBottom: "10px" }}>
                            <div style={{ backgroundColor: isMyMessage ? "#5017cb" : "#3a3a44", color: "white", padding: "10px 15px", borderRadius: "12px", maxWidth: "60%", wordBreak: "break-word" }}>
                                {msg.fileUrl && msg.fileType?.startsWith("image/") && (
                                    <img src={msg.fileUrl} style={{
                                        maxWidth: "200px",  // không bao giờ chàn viền 
                                        borderRadius: "8px",
                                        maxHeight: "300px",
                                        display: "block", // tránh khoảng trắng thừa
                                        objectFit: "contain"    //giữ tỉ lệ ảnh
                                    }} />
                                )}
                                {msg.fileUrl && msg.fileType?.startsWith("video/") && (
                                    <video src={msg.fileUrl} controls style={{ maxWidth: "200px", borderRadius: "8px" }} />
                                )}
                                {msg.fileUrl && !msg.fileType?.startsWith("image/") && !msg.fileType?.startsWith("video/") && (
                                    <a href={msg.fileUrl} target="_blank" style={{ color: "#00adb5" }}>📎 Tải file</a>
                                )}
                                {msg.text && <div>{msg.text}</div>}
                                <div style={{ fontSize: "11px", color: "#cfcfd6", textAlign: "right", marginTop: "4px", lineHeight: "1.3" }}>
                                    {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "..."}
                                    {isMyMessage && (
                                        <span style={{ marginLeft: "6px", whiteSpace: "nowrap" }}>
                                            {msg.seen ? "✓✓" : "✓"}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showEmojiPicker && (
                <div style={{ position: "absolute", bottom: "70px", right: "80px", backgroundColor: "#333", padding: "10px", borderRadius: "8px", display: "flex", gap: "10px", flexWrap: "wrap", width: "220px" }}>
                    {emojis.map((emoji, index) => (
                        <span key={index} style={{ fontSize: "24px", cursor: "pointer" }}
                            onClick={() => setInput(prev => prev + emoji)}>
                            {emoji}
                        </span>
                    ))}
                </div>
            )}

            <div style={{ padding: "15px", display: "flex", gap: "10px", backgroundColor: "#111", alignItems: "center" }}>
                <span onClick={() => fileInputRef.current.click()} style={{ fontSize: "20px", cursor: "pointer" }}>📎</span>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />
                <div style={{ flex: 1, display: "flex", alignItems: "center", backgroundColor: "#222", borderRadius: "8px", border: "1px solid #444", paddingRight: "10px" }}>
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") sendMessage(input); }}
                        placeholder="Nhập tin nhắn..."
                        style={{ flex: 1, padding: "12px", border: "none", backgroundColor: "transparent", color: "white", outline: "none" }}
                    />
                    <span onClick={() => setShowEmojiPicker(!showEmojiPicker)} style={{ fontSize: "20px", cursor: "pointer" }}>😊</span>
                </div>
                <button onClick={() => sendMessage(input)} style={{ padding: "0 20px", backgroundColor: "#5017cb", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", height: "45px" }}>
                    Gửi
                </button>
            </div>
        </div>
    );
}

export default ChatArea;