export class Message {
    constructor(id, text, senderId, timestamp, fileUrl = null, fileType = null, seen = false) {
        this.id = id;
        this.text = text;
        this.senderId = senderId;
        this.timestamp = timestamp;
        this.fileUrl = fileUrl;
        this.fileType = fileType;
        this.seen = seen;  // ← thêm dòng này
    }

    static fromFirestore(doc) {
        const data = doc.data();
        return new Message(
            doc.id,
            data.text,
            data.senderId,
            data.timestamp,
            data.fileUrl || null,
            data.fileType || null,
            data.seen || false  // ← thêm dòng này
        );
    }

    isMine(currentUserId) {
        return this.senderId === currentUserId;
    }
}