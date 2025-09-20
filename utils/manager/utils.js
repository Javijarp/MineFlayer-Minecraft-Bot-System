const { createNewBot } = require('../createBot.js');

const managerFunctions = {
    "<my_username> bring <bot_name>": "brings another bot to the world",
    "<my_username> kick <bot_name>": "kicks the bot out of the world",
    "<my_username> check <bot_name>": "I'll tell you important information about that bot",
}

function askHelp(bot) {
    try {
        const entries = Object.entries(managerFunctions);

        entries.forEach(([command, description], i) => {
            setTimeout(() => {
              bot.chat(`${command} → ${description}`);
            }, i * 1000); // 1 second between lines
        });
    } catch (e) {
        console.log(`Error: ${e.message}`)
    }
}

function kickBot(manager_bot, other_bot_name, instanced_bots) {
    const other_bot = instanced_bots.get(other_bot_name);
    
    if (!other_bot) {
        manager_bot.chat(`I couldn't find that ${other_bot_name}`);
        return;
    }

    manager_bot.chat(`Leave, ${other_bot.username}`);

    setTimeout(() => {
        other_bot.chat(`No please...`);
    }, 500);

    setTimeout(() => {
        other_bot.quit();
        instanced_bots.delete(other_bot_name);
        console.log(`${other_bot_name} has been kicked.`);
        return instanced_bots;
    }, 1500);
}

function leaveBot(bot) {
    bot.quit();
}

function managerChatHandler(ip, username, message, bot, instanced_bots) {
  //write Manager_Matthew bring <bot_name>

  const args = message.toString().split(' ');
  
  try {
    if (args[0] === bot.username && args[1] === 'bring') {
      if (args[2] === bot.username) {
        bot.chat(`That's me silly!`)
        return;
      }
      instanced_bots.set(args[2]), 
      createNewBot(args[2], ip, 3000)
    } else if (args[0] === bot.username && args[1] === 'help') {
      askHelp(bot)
    } else if (args[0] === bot.username && args[1] === 'kick') {
      const target = args[2];
      kickBot(bot, target, instanced_bots);
    } else if (args[0] === bot.username && args[1] === 'leave') {
      leaveBot(bot);
    }
  } catch (e) {
    console.log(`Error: ${e.message}`);
    bot.chat("There seems to be a problem with your request");
  }

  return instanced_bots;
}

module.exports = {
    askHelp,
    kickBot,
    leaveBot,
    managerChatHandler,
}