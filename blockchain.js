const crypto = require('crypto');

/**
 * Block klassi - blokcheyndagi har bir blokni ifodalaydi
 */
class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0; // Proof-of-Work uchun
        this.hash = this.calculateHash();
    }

    /**
     * Blokning xesh qiymatini SHA-256 algoritmi orqali hisoblaydi
     */
    calculateHash() {
        return crypto
            .createHash('sha256')
            .update(
                this.index + 
                this.previousHash + 
                this.timestamp + 
                JSON.stringify(this.data) + 
                this.nonce
            )
            .digest('hex');
    }

    /**
     * Proof-of-Work - blokni "qazib olish" (mining)
     * @param {number} difficulty - xesh boshidagi nollar soni
     */
    mineBlock(difficulty) {
        console.log(`⛏️  Blok qazib olinmoqda (id: ${this.index})...`);
        const target = Array(difficulty + 1).join("0");
        
        while (this.hash.substring(0, difficulty) !== target) {
            this.nonce++;
            this.hash = this.calculateHash();
        }

        console.log(`✅ Blok qazib olindi! Hash: ${this.hash}`);
    }
}

/**
 * Blockchain klassi - butun zanjirni boshqaradi
 */
class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 2; // Qiyinchilik darajasi
    }

    /**
     * Birinchi (Genesis) blokni yaratish
     */
    createGenesisBlock() {
        return new Block(0, "01/01/2026", "Genesis Block", "0");
    }

    /**
     * Zanjirdagi oxirgi blokni olish
     */
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    /**
     * Yangi blok qo'shish
     * @param {Block} newBlock 
     */
    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.mineBlock(this.difficulty);
        this.chain.push(newBlock);
    }

    /**
     * Zanjir validatsiyasini tekshirish
     */
    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            // 1. Joriy blok xeshini tekshirish
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                console.log(`❌ ERROR: ${i}-blok xeshi mos kelmadi!`);
                return false;
            }

            // 2. Bog'lanishni (previousHash) tekshirish
            if (currentBlock.previousHash !== previousBlock.hash) {
                console.log(`❌ ERROR: ${i}-blok oldingi blok bilan bog'lanmagan!`);
                return false;
            }
        }
        return true;
    }
}

// --- DEMO ---

console.log('🚀 Blokcheyn ishga tushirildi...');
let myCoin = new Blockchain();

console.log('\n--- 1-blok qo\'shilmoqda ---');
myCoin.addBlock(new Block(1, "15/04/2026", { amount: 50, sender: 'Ali', recipient: 'Vali' }));

console.log('\n--- 2-blok qo\'shilmoqda ---');
myCoin.addBlock(new Block(2, "16/04/2026", { amount: 100, sender: 'Vali', recipient: 'Sami' }));

console.log('\n--- Zanjirni tekshirish ---');
console.log('Blockchain valid: ' + myCoin.isChainValid());

// --- Buzib ko'rish (Tampering) ---
console.log('\n⚠️  Blokcheyn ma\'lumotini o\'zgartirish (buzish)...');
myCoin.chain[1].data = { amount: 1000000 }; // Hack!
// myCoin.chain[1].hash = myCoin.chain[1].calculateHash(); // Agar xeshni ham qayta hisoblasak ham, bog'liqlik buziladi

console.log('Blockchain valid: ' + myCoin.isChainValid());

console.log('\n--- Yakuniy Blokcheyn Ro\'yxati ---');
console.log(JSON.stringify(myCoin.chain, null, 4));
