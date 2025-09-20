const { LoggedIn, LoggedOut, eatBestFood, getHealth, getFood, findNearestHostile, runAndHeal, mineArea, mineTunnel, startHitting, stopHitting, equipBestArmor, lookSameDirection } = require('../utils/utils.js');
const { getLevel, dropAllBlocks, dropAllTools, findNearbyChest } = require('../utils/inventoryUtils.js');
const { registerChest, depositBlocks, depositAllExceptTools, depositToChest, depositCrops } = require('../utils/chestUtils.js');
const { walkToBlock, walkToPlayer, stepHere } = require('../utils/pathfindingUtils.js');

function addBasicAbilities(bot) {
    bot.on('login', () => LoggedIn(false, bot))
    bot.on('logout', () => LoggedOut())

    bot.setMaxListeners(20)

    bot.once('spawn', () => {
        bot.mcData = require('minecraft-data')(bot.version);
        console.log(bot.food);
    })
    
    let following = false;

    bot.filter = {}

    bot.on('death', () => bot.respawn());

    bot.on('health', () => eatBestFood(bot));

    bot.on('entityHurt', (entity) => {
        if (entity === bot.entity) {
            const attacker = findNearestHostile(bot);
            if (attacker && attacker.type === 'mob') {
                bot.chat(`Ouch! Mob hit me! Runnig Away...`);
                runAndHeal(bot, attacker);
            } else {
                setTimeout(() => {
                    bot.chat('Something is hurting me!');
                }, 2000);
            }
        }
    });

    let chestLocation = null;

    bot.on('chat', async (username, message) => {
        
        //write find [block_name]

        const args = message.split(' ')

        try {
            if (args[0] === bot.username) {
                switch (args[1]) {
                    case 'find':
                        if (!args[2]) {
                            console.log(`${args[2]} Does not exist!`);
                            throw new Error(`${args[2]} is not there\n`);
                        }
                        walkToBlock(bot, args[2]);
                        break;
                    case 'follow':
                        if (following) {
                            bot.pathfinder.stop();
                            bot.chat('Stopped following!');
                            following = false;
                            break;
                        } else {
                            walkToPlayer(bot, bot.players[username]);
                            following = true;
                            break;
                        }
                    case 'stepHere':
                        stepHere(bot, bot.players[username]);
                        break;

                    // Mine
                    case 'mine':
                        { let dimensions = args[2].split('x');

                        mineArea(bot, bot.entity.position.offset(0, -1, 0), dimensions[0], dimensions[1], dimensions[2]);
                        break; }
                    case 'tunnel':
                        if (!args[2]) {
                            bot.chat(`${args[2]} is not a valid length to tunnel!`);
                        }
                        mineTunnel(bot, args[2]);
                        break;
                    
                    // Entity
                    case 'lookwith':
                        lookSameDirection(bot, username);
                        break;
                    case 'hit':
                        {
                            // bot_name hit <mob_name> <interval_in_ms>
                            if (args[2]) startHitting(bot, args[2], args[3]);
                            else startHitting(bot)
                            break;
                        }
                    case 'stophit':
                        {
                            stopHitting(bot)
                            break;
                        }
                    
                    // Entity Blocks
                    case 'enchant':
                        break;
                    case 'registerChest':
                        chestLocation = registerChest(bot, bot.blockAt(bot.players[username].entity.position.offset(0, 0, 0)));
                        break;
                    case 'depositBlocks':
                        depositBlocks(bot, chestLocation);
                        break;
                    case 'depositTools':
                        depositAllExceptTools(bot, chestLocation);
                        break;
                    case 'depositChest':
                        depositToChest(bot, chestLocation);
                        break;
                    case 'depositCrops':
                        depositCrops(bot, chestLocation);
                        break;
                    case 'findChestNear':
                        chestLocation = findNearbyChest(bot, 12);
                        console.log(`[${bot.username}] Newest registeredChest: ${chestLocation}`);
                        break;
                    
                    // All equips
                    case 'equipArmor':
                        equipBestArmor(bot)
                        break;
                    
                    // Drops

                    case 'dropBlocks':
                        dropAllBlocks(bot)
                        break;
                    case 'dropTools':
                        dropAllTools(bot)
                        break;

                    // All getters are at the bottom
                    case 'hearts':
                        getHealth(bot)
                        break;
                    case 'hunger':
                        getFood(bot)
                        break;
                    case 'level':
                        bot.chat(`I am level ${getLevel(bot)}`)
                        break;
                    case 'bring':
                        if (!bot.username.includes('manager')) break;
                        else break;
                    default:
                        console.log(`[${bot.username}] ${args[1]} is not a valid request...`);
                        break;
                }
                
            }
        } catch (e) {
            console.log(`Error: ${e.message}`);
            bot.chat(`"${args[2]}" might not be a complete block to walk to...`);
    }
    })
}

module.exports = addBasicAbilities;