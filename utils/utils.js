/* eslint-disable no-unused-vars */
// @ts-ignore
// @ts-ignore
const mineflayer = require('mineflayer');
// @ts-ignore
// @ts-ignore
const { goals, pathfinder, Movements } = require('mineflayer-pathfinder');
const { GoalBlock, GoalFollow, GoalNear } = goals;
// @ts-ignore
// @ts-ignore
const { checkInventory, findNearbyChest, isInventoryFull, equipPickaxe } = require('./inventoryUtils.js');
// @ts-ignore
// @ts-ignore
const { depositBlocks, depositAllExceptTools } = require('./chestUtils.js');
const Vec3 = require('vec3');
const { foodPriority } = require('../constants/food.js');
const { nonMinableBlocks } = require('../constants/nonMinableBlocks.js');
const { hostileMobs } = require('../constants/hostileMobs.js');
const { armorValues } = require('../constants/armor.js');

function LoggedIn(log_on_chat=false, bot) {
    console.log("Logged In!")

    if (log_on_chat) {
        bot.chat('Logged On!')
    }
}

function LoggedOut() {
    console.log('Logged Out!')
}

function delay(ms) {
    ms = ms * 1000
    setTimeout(ms)
}

/**
 * Picks the best food in the inventory based on hunger and health.
 * @param {object} bot - Mineflayer bot instance
 * @returns {import('minecraft-data').Items|null} - Best food item to eat, or null if none found
 */
function chooseBestFood(bot) {
  const items = bot.inventory.items();

  let bestItem = null;
  let bestScore = -1;

  for (const item of items) {
    const name = item.name;

    if (!(name in foodPriority)) continue; // skip non-food

    // Golden apples only when health is low
    if ((name === "golden_apple" || name === "enchanted_golden_apple") && bot.health > 10) {
      continue;
    }

    const score = foodPriority[name];
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestItem;
}

let isEating = false;

/**
 * Makes the bot eat the best available food.
 */
async function eatBestFood(bot) {
  if (!(bot.food < 20) || isEating) return;
  const food = chooseBestFood(bot);

  if (!food) {
    bot.chat("No food in inventory!");
    return;
  }

  try {
    isEating = true;
    // @ts-ignore
    console.log(`[${bot.username}] Eating ${food.name}`);
    await bot.equip(food, 'hand', err => {
      // @ts-ignore
      console.log(`Error equipping ${food.name}:`, err);
    })
    await bot.consume(food);
  } catch (err) {
    console.log(`Error eating food: ${err.message}`);
  } finally {
    isEating = false;
  }
}


function getHealth(bot) {
  console.log(`[${bot.username}] Health: ${bot.health}, Food: ${bot.food}`);
  bot.chat(`I have ${bot.health} HP!`)
}

function getFood(bot) {
  console.log(`[${bot.username}] Health: ${bot.health}, Food: ${bot.food}`);
  bot.chat(`I have ${bot.food} hunger!`)
}

async function lookWherePlayerLooks(bot, playerName) {
  const player = bot.players[playerName]
  if (!player || !player.entity) {
    bot.chat(`I can't see ${playerName}.`)
    return
  }

  // Get the player's eye position (where they're looking from)
  const eyePos = player.entity.position.offset(0, player.entity.height, 0)

  // Player's look direction (unit vector)
  const dir = player.entity.yaw
  const pitch = player.entity.pitch

  // Convert yaw/pitch to a look vector
  // @ts-ignore
  const lookVec = new Vec3(
    -Math.sin(dir) * Math.cos(pitch),
    -Math.sin(pitch),
    Math.cos(dir) * Math.cos(pitch)
  )

  // Trace a point some blocks ahead (e.g., 6 blocks in front)
  const target = eyePos.plus(lookVec.scaled(6))

  // Make the bot look there
  await bot.lookAt(target, true)
  bot.chat(`Looking where ${playerName} is looking.`)
}

async function lookSameDirection(bot, playerName) {
  const player = bot.players[playerName]
  if (!player || !player.entity) {
    bot.chat(`I can't see ${playerName}.`)
    return
  }

  const yaw = player.entity.yaw
  const pitch = player.entity.pitch

  await bot.look(yaw, pitch, true)
  bot.chat(`Now facing the same direction as ${playerName}.`)
}



function findNearestHostile(bot) {
  const hostiles = bot.entities;
  let closestMob = null;
  let minDist = Infinity;

  for (const id in hostiles) {
    const entity = hostiles[id];
    if (entity.type === 'mob' && entity.displayName && isHostile(entity.mobType)) {
      const dist = bot.entity.position.distanceTo(entity.position);
      if (dist < minDist) {
        minDist = dist;
        closestMob = entity;
      }
    }
  }
  return closestMob;
}

function isHostile(mobType) {
  return hostileMobs.includes(mobType);
}

function runAndHeal(bot, mob) {
  if (!mob) return;

  const mcData = bot.mcData;
  // @ts-ignore
  const movements = new Movements(bot, mcData);
  bot.pathfinder.setMovements(movements);

  // Pick a "run away" location opposite to mob
  const dx = bot.entity.position.x - mob.position.x;
  const dz = bot.entity.position.z - mob.position.z;

  const runX = bot.entity.position.x + dx * 5;
  const runZ = bot.entity.position.z + dz * 5;

  const goal = new GoalNear(runX, bot.entity.position.y, runZ, 2);
  bot.pathfinder.setGoal(goal, false);

  if (bot.health < 15) {
    eatBestFood(bot)
  }
}

function isPickaxe(item) {
  if (!item) return false
  const name = item.name.toLowerCase()
  return name.includes("pickaxe")
}

async function ensurePickaxe(bot) {
  const heldItem = bot.heldItem

  // Check if already holding a pickaxe
  if (isPickaxe(heldItem)) {
    return true
  }

  // Search inventory for a pickaxe
  const pickaxe = bot.inventory.items().find(isPickaxe)
  if (pickaxe) {
    try {
      await bot.equip(pickaxe, "hand")
      bot.chat(`Equipped ${pickaxe.name}`)
      return true
    } catch (err) {
      bot.chat("Error equipping pickaxe: " + err.message)
      return false
    }
  }

  // No pickaxe found
  bot.chat("No pickaxe available!")
  return false
}

let count = 0;

async function mineArea(bot, startPos, width, height, depth) {
  bot.chat(`Starting mining at ${startPos.toString()} (top corner)`)

  for (let y = 0; y < height; y++) {
    const currentY = startPos.y - y
    bot.chat(`Mining layer at Y=${currentY}`)

    for (let x = 0; x < width; x++) {
      for (let z = 0; z < depth; z++) {
        const targetPos = startPos.offset(x, -y, z)
        let block = bot.blockAt(targetPos)

        if (!block) continue
        if (nonMinableBlocks.includes(block.name)) continue
        if (!ensurePickaxe(bot)) await equipPickaxe(bot)

        try {
          // Ensure we are close enough to the block
          let dist = bot.entity.position.distanceTo(block.position)
          if (dist > 4) {
            await bot.pathfinder.goto(
              new GoalNear(block.position.x, block.position.y, block.position.z, 1)
            )
            block = bot.blockAt(targetPos)
            if (!block || nonMinableBlocks.includes(block.name)) continue
          }

          if (!bot.canDigBlock(block)) continue

          await bot.dig(block)

          if (count > width * 2) {
            await placeTorch(bot)
            count = 0;
          }

          count += 1;

          // After mining, check if inventory is full
          if (isInventoryFull(bot)) {
            bot.chat(`Inventory full! Looking for a nearby chest...`)
            const chest = findNearbyChest(bot, 12)

            if (chest) {
              await depositBlocks(bot, chest)
            } else {
              bot.chat(`No chest nearby! Please place one so I can deposit items.`)
              continue
            }
          }

          await bot.waitForTicks(5) // allow world updates
        } catch (err) {
          bot.chat(`Error mining ${block?.name || 'unknown'} at ${targetPos}: ${err.message}`)
        }
      }
    }
  }

  bot.chat('Finished mining area!')
}

function placeTorch(bot) {
  // Check if bot has torches
  const torch = bot.inventory.items().find(i => i.name.includes('torch'));
  if (!torch) return; // no torches

  // Get current light level
  const blockBelow = bot.blockAt(bot.entity.position.offset(0, -1, 0));
  if (!blockBelow || blockBelow.light > 8) return; // bright enough already

  // Set torch to active hotbar slot
  bot.equip(torch, 'hand').catch(() => {});

  // Try to place on the sides first
  const directions = [
    // @ts-ignore
    new Vec3(1, 0, 0),
    // @ts-ignore
    new Vec3(-1, 0, 0),
    // @ts-ignore
    new Vec3(0, 0, 1),
    // @ts-ignore
    new Vec3(0, 0, -1)
  ];

  for (const dir of directions) {
    const sideBlock = bot.blockAt(bot.entity.position.offset(dir.x, dir.y, dir.z));
    if (sideBlock && bot.canSeeBlock(sideBlock)) {
      bot.placeBlock(sideBlock, dir.scaled(-1)).catch(() => {});
      return;
    }
  }

  // Otherwise place on the floor
  if (blockBelow) {
    // @ts-ignore
    bot.placeBlock(blockBelow, new Vec3(0, 1, 0)).catch(() => {});
  }
}

async function mineTunnel(bot, length) {
  // @ts-ignore
  // @ts-ignore
  const mcData = bot.mcData

  // The bot’s facing direction
  const dir = bot.entity.yaw
  // @ts-ignore
  const forward = new Vec3(Math.round(-Math.sin(dir)), 0, Math.round(Math.cos(dir)))

  for (let i = 0; i < length; i++) {
    const targetPos = bot.entity.position.offset(forward.x, forward.y, forward.z).floored()
    const block = bot.blockAt(targetPos)

    if (block && bot.canDigBlock(block)) {
      try {
        await bot.dig(block)
      } catch (err) {
        bot.chat(`Failed to dig: ${err.message}`)
        return
      }
    }

    // Move forward after digging
    try {
      await bot.pathfinder.goto(new GoalBlock(targetPos.x, targetPos.y, targetPos.z))
    } catch (err) {
      bot.chat(`Failed to move forward: ${err.message}`)
      return
    }
  }

  bot.chat(`Finished tunnel of length ${length}!`)
}

let hittingInterval = null

function startHitting(bot, mob = 'enderman', intervalMs = 500,) {
  if (hittingInterval) {
    bot.chat("Already hitting!")
    return
  }
  bot.chat("Starting to hit...")
  hittingInterval = setInterval(() => {
    const enemy = bot.nearestEntity((entity) => entity.name === mob);
    bot.attack(enemy)
  }, intervalMs)
}

function stopHitting(bot) {
  if (hittingInterval) {
    clearInterval(hittingInterval)
    hittingInterval = null
    bot.chat("Stopped hitting.")
  }
}

async function equipBestArmor(bot) {
  const slots = {
    head: ['helmet'],
    torso: ['chestplate'],
    legs: ['leggings'],
    feet: ['boots'],
  };

  for (const [slot, keywords] of Object.entries(slots)) {
    let bestItem = null;
    let bestValue = 0;

    // Scan inventory for best piece
    bot.inventory.items().forEach(item => {
      if (keywords.some(k => item.name.includes(k))) {
        const value = armorValues[item.name] || 0;
        if (value > bestValue) {
          bestValue = value;
          bestItem = item;
        }
      }
    });

    if (bestItem) {
      try {
        await bot.equip(bestItem, slot);
        // @ts-ignore
        bot.chat(`Equipped ${bestItem.name} on ${slot}`);
      } catch (err) {
        // @ts-ignore
        bot.chat(`Failed to equip ${bestItem.name} on ${slot}: ${err.message}`);
      }
    }
  }
}


module.exports = {
    LoggedIn,
    LoggedOut,
    delay,
    eatBestFood,
    runAndHeal,
    getHealth,
    getFood,
    findNearestHostile,
    mineArea,
    mineTunnel,
    equipBestArmor,
    startHitting,
    stopHitting,
    lookWherePlayerLooks,
    lookSameDirection,
}