const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

let database = {};

function loadDatabase() {
    try {
        if (fs.existsSync(DB_FILE)) {
            database = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        } else {
            saveDatabase();
        }
    } catch (error) {
        console.error('Database Load Error:', error);
        database = {};
    }
}

function saveDatabase() {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2));
    } catch (error) {
        console.error('Database Save Error:', error);
    }
}

function get(key) {
    return database[key];
}

function set(key, value) {
    database[key] = value;
    saveDatabase();
}

function remove(key) {
    delete database[key];
    saveDatabase();
}

loadDatabase();

module.exports = {
    get,
    set,
    remove,
    saveDatabase,
    loadDatabase
};
