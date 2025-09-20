// @ts-ignore
// @ts-ignore
const { goals, Movements } = require('mineflayer-pathfinder');
const { GoalFollow, GoalBlock } = goals;

function stepHere(bot, player) {
    const pos = player.entity.position.offset(0, 1, 0);

     // @ts-ignore
    const movements = new Movements(bot, bot.mcData);
    bot.pathfinder.setMovements(movements);

    const goal = new GoalBlock(pos.x, pos.y, pos.z);

    bot.pathfinder.setGoal(goal);

    bot.chat(`Going to that position, ${player.username}!`);
}

function walkToPlayer(bot, player) {
    if (!player || !player.entity) {
      bot.chat(`I can't see ${player?.username || 'that player'} right now!`);
      return;
    }
  
    // @ts-ignore
    const movements = new Movements(bot, bot.mcData);
    bot.pathfinder.setMovements(movements);
  
    const goal = new GoalFollow(player.entity, 1)
    bot.pathfinder.setGoal(goal, true);
    bot.chat(`Following you ${player.username}!`);
  
    if (!player) {
      console.log(`${player} not found...`);
      bot.chat(`${player} not found...`);
    }
}

function walkToBlock(bot, block_name) {

    const blockId = bot.mcData.blocksByName[block_name].id
  
    // Find the nearest oak log within 16 blocks
    const block = bot.findBlock({
      matching: blockId,
      maxDistance: 16
    })
  
    if (!block) {
      // Optional: chat or just skip
      console.log(`[${bot.username}] No oak log found nearby!`);
      return;
    }
  
    bot.chat(`Found ${block_name} at ${block.position}, moving to it...`);
  
    // Set goal to walk on top of it
    const goal = new GoalBlock(
      block.position.x,
      block.position.y + 1,
      block.position.z
    );
  
    bot.pathfinder.setGoal(goal);
}

module.exports = {
    stepHere,
    walkToPlayer,
    walkToBlock,
}