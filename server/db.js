// server/db.js — async sqlite3 wrapper
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.SQLITE_PATH || path.resolve(__dirname, 'data.sqlite');
const db = new sqlite3.Database(dbPath);

// Promisified helpers
function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}
function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });
}
function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// initialize schema
db.serialize(() => {
    db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      role TEXT
    )
  `);
    db.run(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_active INTEGER DEFAULT 1
    )
  `);
    db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversationId INTEGER,
      senderId INTEGER,
      content TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = {
    run,
    get,
    all,
    // higher-level helpers
    async getUserByUsername(username) {
        return get(`SELECT * FROM users WHERE username = ?`, [username]);
    },
    async createUser(username, role = 'user') {
        await run(`INSERT OR IGNORE INTO users (username, role) VALUES (?, ?)`, [username, role]);
        return get(`SELECT * FROM users WHERE username = ?`, [username]);
    },
    async allUsers() {
        return all(`SELECT * FROM users WHERE role = 'user' ORDER BY id`);
    },
    async allConversations() {
        return all(`
      SELECT c.id, c.userId, c.createdAt, u.username as userName
      FROM conversations c
      LEFT JOIN users u ON u.id = c.userId
      WHERE is_active = 1
      ORDER BY c.createdAt DESC
    `);
    },
    async startConversationForUser(userId) {
        // return existing or create new conversation
        const existingConvo = await get(`SELECT * FROM conversations WHERE userId = ?`, [userId]);
        if (existingConvo) {
            await run(`UPDATE conversations SET is_active = 1 WHERE id = ?`, [existingConvo.id]);
            existingConvo.is_active = 1;
            return existingConvo;
        }
        const res = await run(`INSERT INTO conversations (userId) VALUES (?)`, [userId]);
        return get(`SELECT * FROM conversations WHERE id = ?`, [res.lastID]);
    },
    async getMessagesForConversation(conversationId) {
        return all(`SELECT m.*, u.username as senderName FROM messages m LEFT JOIN users u ON u.id = m.senderId WHERE conversationId = ? ORDER BY createdAt`, [conversationId]);
    },
    async addMessage(conversationId, senderId, content) {
        const res = await run(
            `INSERT INTO messages (conversationId, senderId, content) VALUES (?, ?, ?)`,
            [conversationId, senderId, content]
        );
        return get(`SELECT m.*, u.username as senderName FROM messages m LEFT JOIN users u ON u.id = m.senderId WHERE m.id = ?`, [res.lastID]);
    },
    // seed users if empty
    async seedIfEmpty() {
        const rows = await all(`SELECT COUNT(*) as count FROM users`);
        const count = rows && rows[0] && rows[0].count ? rows[0].count : 0;
        if (!count) {
            await run(`INSERT INTO users (username, role) VALUES ('admin1','admin'), ('admin2','admin'), ('alice','user'), ('bob','user'), ('charlie','user')`);
            console.log('seeded users');
        }
    }
};
