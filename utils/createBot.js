const mineflayer = require('mineflayer');
const addBasicAbilities = require('../plugins/addBasicsPluggins.js');
const { pathfinder } = require('mineflayer-pathfinder');

/**
 * Creates the bot that is being desired
 * @param {string} bot_name
 * @param {string} host_ip - The second number to add.
 * @param {number} port - The sum of num1 and num2.
 * @example
 * const result = addNumbers(5, 3); // result will be 8
 */
function createNewBot(bot_name='bot', host_ip='localhost', port=3000) {

    let bot = mineflayer.createBot({
        host: host_ip,
        port: port,
        username: bot_name
    });
    bot.loadPlugins([addBasicAbilities, pathfinder]);
    return bot;
}

module.exports = {
    createNewBot
}