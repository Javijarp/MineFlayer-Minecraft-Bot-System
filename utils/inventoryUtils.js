const { Movements, goals } = require('mineflayer-pathfinder');
const { GoalBlock } = goals;

async function checkInventory(bot) {
    // Count empty slots
    const emptySlots = bot.inventory.emptySlotCount();
    
    if (emptySlots === 0) {
      bot.chat("My inventory is full. Looking for a chest nearby...");
    }
}

function isInventoryFull(bot) {
  return bot.inventory.emptySlotCount() === 0
}

function getLevel(bot) {
  return bot.experience.level;
}

function findNearbyChest(bot, range = 6) {

  const pos = bot.findBlock({
    matching: block => block.name.includes("chest"),
    maxDistance: range
  }).position;

  bot.chat(`Found nearest chest at: ${pos}`);
  return pos;
}

function startEnchanting(bot) {

  bot.chat('Ask me what to enchant...');

  bot.removeAllListeners('chat')

  bot.on('chat', (username, message) => {
    if (!message.startsWith(bot.username)) return

    const args = message.split(" ")
    if (args[1] === "enchant") {
      const itemName = args[2]
      if (!itemName) {
        bot.chat("Please specify an item to enchant, e.g. diamond_pickaxe.")
        return
      }

      // Check inventory for tool
      const item = bot.inventory.items().find(i => i.name === itemName)
      if (!item) {
        bot.chat(`I don't have a ${itemName} in my inventory.`)
        return
      }

      // Check for lapis lazuli
      const lapis = bot.inventory.items().find(i => i.name === "lapis_lazuli")
      if (!lapis) {
        bot.chat("I don't have any lapis lazuli to enchant with!")
        return
      }

      // Find enchantment table nearby
      const enchantTableBlock = bot.findBlock({
        matching: bot.registry.blocksByName.enchanting_table.id,
        maxDistance: 6
      })
      if (!enchantTableBlock) {
        bot.chat("No enchantment table nearby.")
        return
      }

      // Walk to enchantment table
      // @ts-ignore
      const defaultMove = new Movements(bot, bot.mcData)
      bot.pathfinder.setMovements(defaultMove)
      bot.pathfinder.setGoal(new GoalBlock(
        enchantTableBlock.position.x,
        enchantTableBlock.position.y,
        enchantTableBlock.position.z - 1
      ))

      bot.once('goal_reached', async () => {
        try {
          const table = await bot.openEnchantmentTable(enchantTableBlock)
          await bot.waitForTicks(10);
          console.log('Opened the enchantment table');
          
          // Put tool
          await table.putTargetItem(item)
          await bot.waitForTicks(10);
          console.log('Put in the item');
          
          // Put lapis
          await table.putLapis(lapis)
          await bot.waitForTicks(10);
          console.log('Put the lapis');
          
          await new Promise(resolve => {
            console.log('Waiting for the table');
            table.once('ready', resolve)
          })

          const enchantedItem = await table.enchant(30)
          bot.chat(`Enchanted ${enchantedItem.name} with highest level.`)

          // Take item back
          await table.takeTargetItem()
          table.close()
        } catch (err) {
          bot.chat("Enchant failed: " + err.message)
          console.log(err);
        }
      })
    }
  })
}

// utils/inventoryUtils.js

async function dropAllBlocks(bot) {
  for (const item of bot.inventory.items()) {
    // Check if the item is a block
    if (bot.registry.blocksByName[item.name]) {
      try {
        await bot.tossStack(item) // Drop the entire stack
        bot.chat(`Dropped ${item.count}x ${item.displayName}`)
      } catch (err) {
        bot.chat(`Failed to drop ${item.displayName}: ${err.message}`)
      }
    }
  }
}

async function dropAllTools(bot) {
  // Tools to check for
  const toolKeywords = ['sword', 'pickaxe', 'axe', 'shovel', 'hoe']

  for (const item of bot.inventory.items()) {
    if (toolKeywords.some(keyword => item.name.includes(keyword))) {
      try {
        await bot.tossStack(item)
        bot.chat(`Dropped ${item.count}x ${item.displayName}`)
      } catch (err) {
        bot.chat(`Failed to drop ${item.displayName}: ${err.message}`)
      }
    }
  }
}

async function equipPickaxe(bot) {
  const pickaxe = bot.inventory.items().find(item => item.name.includes('pickaxe'));
  if (pickaxe) {
    try {
      await bot.equip(pickaxe, 'hand');
      bot.chat(`Equipped ${pickaxe.name}!`);
    } catch (e) {
      bot.chat('Failed to equip pickaxe: ' + e.message);
    }
  } else {
    bot.chat('No pickaxe in inventory!');
  }
}

module.exports = {
    checkInventory,
    isInventoryFull,
    findNearbyChest,
    dropAllBlocks,
    dropAllTools,
    equipPickaxe,
    getLevel,
    startEnchanting,
}