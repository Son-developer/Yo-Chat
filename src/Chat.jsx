import { useState } from "react";
import Sidebar from "./Sidebar";
import ChatArea from "./ChatArea";

function Chat({ currentUser }) {
    const [selectedUser, setSelectedUser] = useState(null);

    return (
        <div className="chat-app-wrapper" style={{ height: "100vh", width: "100vw", overflow: "hidden" }}>

            {/* Nếu CHƯA chọn user: Hiển thị Sidebar */}
            {!selectedUser && (
                <div className="sidebar-view" style={{ width: "100%", height: "100%" }}>
                    <Sidebar onSelectUser={setSelectedUser} currentUser={currentUser} />
                </div>
            )}

            {/* Nếu ĐÃ chọn user: Hiển thị ChatArea */}
            {selectedUser && (
                <div className="chat-view" style={{ width: "100%", height: "100%" }}>
                    {/* Nút quay lại để về danh sách chat */}
                    <button
                        onClick={() => setSelectedUser(null)}
                        style={{ position: "absolute", top: "10px", left: "10px", zIndex: 10 }}
                    >
                        ⬅ Quay lại
                    </button>
                    <ChatArea currentUser={currentUser} selectedUser={selectedUser} />
                </div>
            )}
        </div>
    );
}

export default Chat;