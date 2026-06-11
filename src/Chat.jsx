import { useState } from "react";
import Sidebar from "./Sidebar";
import ChatArea from "./ChatArea";

function Chat({ currentUser }) {
    const [selectedUser, setSelectedUser] = useState(null);

    return (
        <div style={{ display: "flex", height: "100vh", width: "100vw" }}>
            {/* Truyền currentUser vào Sidebar để nó biết đường lọc bỏ chính bạn ra khỏi danh bạ */}
            <Sidebar onSelectUser={setSelectedUser} currentUser={currentUser} />

            {/* Truyền cả bạn (currentUser) và người bạn muốn chat (selectedUser) vào đây */}
            <ChatArea currentUser={currentUser} selectedUser={selectedUser} />
        </div>
    );
}

export default Chat;