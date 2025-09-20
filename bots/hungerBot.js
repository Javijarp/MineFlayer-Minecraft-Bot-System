const mineflayer = require('mineflayer')
require('dotenv').config({ debug: true });
const { LoggedIn, LoggedOut, eatBestFood } = require('../utils/utils.js')

const bot = mineflayer.createBot({
    host: process.env.LOCAL_DESKTOP_IP,
    port: 3000,
    username: 'HungerBot'
})

bot.once('login', () => LoggedIn(true, bot));
bot.once('logout', () => LoggedOut());

bot.once('spawn', () => {
    bot.mcData = require('minecraft-data')(bot.version);
    console.log(bot.food); // value from 0 to 20 (full hunger)
})
  

bot.on('death', () => bot.respawn())

bot.on('health', () => eatBestFood(bot));
