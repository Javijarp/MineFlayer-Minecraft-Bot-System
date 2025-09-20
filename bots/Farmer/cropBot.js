const mineflayer = require('mineflayer');
const { pathfinder } = require('mineflayer-pathfinder');
const addBasicAbilities = require('../../plugins/addBasicsPluggins');
const { findFullyGrownCrops, harvestAndReplant, sortCropsByRow } = require('../../utils/farmerUtils');
require('dotenv').config({ debug: true });

// Create the bot
const bot = mineflayer.createBot({
  host: process.env.LOCAL_DESKTOP_IP, // server IP
  port: 3000,       // server port
  username: process.argv[2]
});

bot.loadPlugins([ addBasicAbilities, pathfinder ]);

// // Event: bot spawned in the world
bot.once('spawn', async () => {
    console.log(`[${bot.username}] Scanning for crops...`);
    let crops = findFullyGrownCrops(bot, 12);

    for (const cropPos of crops) {
      crops = sortCropsByRow(bot, crops);
      await harvestAndReplant(bot, cropPos);
  }

  console.log('Farming complete!');
});

// @ts-ignore
bot.on('chat', async (username, message) => {
  if (message.includes('farmScan')) {
    console.log(`[${bot.username}] Scanning for crops...`);
    let crops = findFullyGrownCrops(bot, 12);

    for (const cropPos of crops) {
      crops = sortCropsByRow(bot, crops);
      await harvestAndReplant(bot, cropPos);
  }

  console.log('Farming complete!');
  }
})

// Handle errors
bot.on('error', err => console.log('Error: ', err));
bot.on('end', () => console.log('Bot disconnected.'));
