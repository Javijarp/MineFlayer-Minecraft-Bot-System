const mineflayer = require('mineflayer')
require('dotenv').config({ debug: true });
const { LoggedIn, LoggedOut } = require('../utils/utils.js')

const bot = mineflayer.createBot({
    host: 'localhost',
    port: 3000,
    username: 'Bot'
})

bot.once('login', () => LoggedIn(true, bot));
bot.once('logout', () => LoggedOut());