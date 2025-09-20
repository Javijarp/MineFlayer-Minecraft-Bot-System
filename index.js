const mineflayer = require('mineflayer')
const { LoggedIn, LoggedOut } = require('./utils/utils.js');
const { managerChatHandler } = require('./utils/manager/utils.js');
const addBasicAbilities = require('./plugins/addBasicsPluggins.js');
const { pathfinder } = require('mineflayer-pathfinder');
require('dotenv').config({ debug: true });

const local = false

const ip = local ? 'localhost' : process.env.LOCAL_DESKTOP_IP;

// Create the bot
const bot = mineflayer.createBot({
  host: ip, // Minecraft server IP
  port: 3000,       // Server port
  username: 'Manager_Matthew' // Bot username
})

const instanced_bots = new Map();

bot.once('login', () => LoggedIn(true, bot))
// @ts-ignore
bot.once('logout', () => LoggedOut())

// const mineflayerViewer = require('prismarine-viewer').mineflayer;

bot.once('spawn', () => {
  bot.chat(`Hello I am ${bot.username}! When you can want me to bring any of my bot freinds simply type: ${bot.username} bring <bot_name>`)
  bot.chat(`He will be happy to help!`)
  bot.chat(`If you need any help type: ${bot.username} help`)
  // mineflayerViewer(bot, { port: 3007, firstPerson: true });
})

bot.loadPlugins([addBasicAbilities, pathfinder])

bot.on('chat', (username, message) => {
  managerChatHandler(ip, username, message, bot, instanced_bots);
})
