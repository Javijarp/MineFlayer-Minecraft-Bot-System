const { goals } = require('mineflayer-pathfinder');
const { GoalNear } = goals;

async function depositToChest(bot, chestLocation) {
  
    const chest = await bot.openChest(chestLocation);
    if (!chestLocation) {
      bot.chat("No chest nearby! Please place one so I can store items.");
      return;
    }
  
    try {
      for (const item of bot.inventory.items()) {
        try {
          await chest.deposit(item.type, null, item.count);
          bot.chat(`Deposited ${item.name} x${item.count}`);
        } catch (err) {
          bot.chat(`Couldn't deposit ${item.name}: ${err.message}`);
        }
      }
    } catch (err) {
      bot.chat("Error opening chest: " + err.message);
    } finally {
      chest.close();
    }
}

/**
 * Deposit only crops from inventory into a chest
 * @param {import('mineflayer').Bot} bot - Mineflayer bot
 * @param chestBlock - Chest block location to deposit items into
 * @param {Array<string>} cropNames - Names of crops to deposit, e.g., ['wheat', 'carrot', 'potato']
 */
async function depositCrops(bot, chestLocation, cropNames = ['wheat', 'carrot', 'potato', 'beetroot', 'nether_wart']) {
    if (!chestLocation) {
        bot.chat("No chest nearby to deposit crops!");
        return;
    }

    // Move close to the chest
    await bot.pathfinder.goto(new GoalNear(chestLocation.x, chestLocation.y, chestLocation.z, 1));

    let chest;
    try {
        let chestBlock = bot.blockAt(chestLocation)
        chest = await bot.openChest(chestBlock);
    } catch (err) {
        bot.chat(`Failed to open chest: ${err.message}`);
        console.log(`Failed to open chest: ${err.message}`);
        return;
    }

    try {
        for (const item of bot.inventory.items()) {
            // Only deposit items in cropNames list
            if (!cropNames.includes(item.name)) continue;

            try {
                await chest.deposit(item.type, null, item.count);
                bot.chat(`Deposited ${item.count}x ${item.name}`);
            } catch (err) {
                bot.chat(`Couldn't deposit ${item.name}: ${err.message}`);
            }
        }
    } finally {
        chest?.close();
    }
}

async function depositAllExceptTools(bot, chestBlock) {
    const chest = await bot.openChest(chestBlock)
  
    try {
      for (const item of bot.inventory.items()) {
        // Skip tools (anything with "pickaxe", "axe", "shovel", "hoe", "sword")
        if (
          item.name.includes('pickaxe') ||
          item.name.includes('axe') ||
          item.name.includes('shovel') ||
          item.name.includes('hoe') ||
          item.name.includes('sword')
        ) {
          continue
        }
  
        try {
          await chest.deposit(item.type, null, item.count)
          bot.chat(`Deposited ${item.count}x ${item.name}`)
        } catch (err) {
          bot.chat(`Couldn't deposit ${item.name}: ${err.message}`)
        }
      }
    } finally {
      chest.close()
    }
}

function registerChest(bot, block) {
  // Example: player looks at a chest and calls this
  bot.chat(`Chest registered at ${block.position}`);
  return block.position;
}

async function depositBlocks(bot, registeredChest) {
  if (!registeredChest) {
    bot.chat("No chest registered yet!")
    return
  }

  const chestBlock = bot.blockAt(registeredChest)
  if (!chestBlock) {
    bot.chat(`Chest block not found at saved location.`)
    return
  }

  // Support multiple chest names
  const chestNames = ['chest', 'trapped_chest', 'ender_chest', 'oak_chest']
  if (!chestNames.includes(chestBlock.name)) {
    bot.chat(`Block at location is not a chest (found ${chestBlock.name})`)
    return
  }

  // Move next to chest
  const pos = chestBlock.position
  await bot.pathfinder.goto(new GoalNear(pos.x, pos.y, pos.z, 1))

  // Try opening chest
  let chest
  try {
    chest = await bot.openChest(chestBlock)
  } catch (err) {
    bot.chat(`Failed to open chest: ${err.message}`)
    return
  }

  // Deposit all items
  for (const item of bot.inventory.items()) {
    try {
      if (bot.registry.blocksByName[item.name]) {
        await chest.deposit(item.type, null, item.count)
        bot.chat(`Deposited ${item.count}x ${item.name}`)
      }
    } catch (err) {
      if (err.message.includes("full")) {
        bot.chat("Chest is full, stopping deposit.")
        break
      } else {
        bot.chat(`Error depositing ${item.name}: ${err.message}`)
      }
    }
  }

  chest.close()
}

module.exports = {
    depositAllExceptTools,
    depositBlocks,
    depositToChest,
    registerChest,
    depositCrops,
}