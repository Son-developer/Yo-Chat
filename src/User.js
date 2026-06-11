export class Message {
    constructor(id, text, senderId, timestamp) {
        this.id = id;
        this.text = text;
        this.senderId = senderId; // ID của người gửi (ví dụ: "abc123xyz")
        this.timestamp = timestamp;
    }

    static fromFirestore(doc) {
        const data = doc.data();
        return new Message(doc.id, data.text, data.senderId, data.timestamp);
    }

    // Hàm OOP: Truyền ID của bạn vào để check xem có phải bạn gửi không
    isMine(currentUserId) {
        return this.senderId === currentUserId;
    }
}