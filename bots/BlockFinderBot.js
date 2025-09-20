/* eslint-disable no-unused-vars */
const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const { walkToBlock } = require('utils/pathfindingUtils');
const { GoalBlock } = goals;
require('dotenv').config({ debug: true });

function createBot() {
  const bot = mineflayer.createBot({
    host: process.env.LOCAL_DESKTOP_IP, // replace if needed
    port: 3000,
    username: 'OakBot',
    version: '1.21.1'
  });

  bot.loadPlugin(pathfinder);

  bot.once('spawn', () => {
    bot.mcData = require('minecraft-data')(bot.version);
    const defaultMovements = new Movements(bot, bot.mcData);
    defaultMovements.allowSprinting = true;
    bot.pathfinder.setMovements(defaultMovements);
  });

  return bot;
}

let bot = createBot();

bot.on('chat', (username, message) => {

    //write find [block_name]

    const args = message.split(' ')

    try {
        if (args[0] === 'find') walkToBlock(bot, args[1]);
    } catch (e) {
        bot.chat(`"${args[1]}" might not be a complete block to walk to...`)
    }
})