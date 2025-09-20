const { fullyGrownAge } = require("../constants/fullyGrownCrop");
const { goals: { GoalBlock } } = require('mineflayer-pathfinder');
const Vec3 = require('vec3');

function findFullyGrownCrops(bot, radius = 10) {
  const botY = Math.floor(bot.entity.position.offset(0, 1, 0).y);
  
  const crops = bot.findBlocks({
    matching: block => {
      console.log(`Block: ${block.name}`);
      
      if (block?.position && Math.floor(block.position.y) === botY) {
        console.log(`Block: ${block.name}`);
      }
      
      if (!block?.position) return false; // ignore nulls
      if (!fullyGrownAge[block.name]) return false;
    
      // crops grow 1 level above farmland
      return (
        fullyGrownAge[block.name] === block.metadata
      );
    },
    maxDistance: radius,
    count: 100
  });

  if (crops.length > 0) {
    console.log('Fully grown crops detected at the correct crop level:');
    crops.forEach(pos =>
      console.log(`Crop found at x:${pos.x}, y:${pos.y}, z:${pos.z}`)
    );
    bot.chat(`Scan complete! Found ${crops.length} fully grown crops!`);
  } else {
    console.log('No fully grown crops nearby.');
    console.log(`Bot Y-Position: ${botY}`);
    bot.chat('No fully grown crops found at my level.');
  }

  return crops;
}

// Map crop to corresponding seed
function getSeedName(cropName) {
  switch (cropName) {
      case 'wheat': return 'wheat_seeds';
      case 'carrots': return 'carrot';
      case 'potatoes': return 'potato';
      case 'beetroots': return 'beetroot_seeds';
      default: return null;
  }
}

async function harvestAndReplant(bot, pos) {
  const block = bot.blockAt(pos);
  if (!block) return;

  try {
      // Move to the block
      await bot.pathfinder.goto(new GoalBlock(pos.x, pos.y, pos.z));

      // Dig the crop
      await bot.dig(block);

      // Replant
      const seedName = getSeedName(block.name);
      if (!seedName) return;

      const seedItem = bot.inventory.items().find(item => item.name === seedName);
      if (!seedItem) return;

      await bot.equip(seedItem, 'hand');
      // @ts-ignore
      await bot.placeBlock(bot.blockAt(pos.offset(0, -1, 0)), new Vec3(0, 1, 0));
  } catch (err) {
      console.log('Error harvesting/replanting:', err.message);
  }
}

function sortCropsByDistance(bot, crops) {
  const botPos = bot.entity.position;
  return crops.sort((a, b) => {
      // @ts-ignore
      const distA = botPos.distanceTo(new Vec3(a.x, a.y, a.z));
      // @ts-ignore
      const distB = botPos.distanceTo(new Vec3(b.x, b.y, b.z));
      return distA - distB;
  });
}

function sortCropsByRow(bot, crops) {
    if (!crops || crops.length === 0) return [];

    // Clone to avoid mutating original array
    const sortedCrops = [...crops];

    // Sort primarily by Z (rows), then by X (columns)
    sortedCrops.sort((a, b) => {
        if (a.z !== b.z) return a.z - b.z; // row-first
        return a.x - b.x;                  // then column
    });

    return sortedCrops;
}


module.exports = {
    findFullyGrownCrops,
    getSeedName,
    harvestAndReplant,
    sortCropsByDistance,
    sortCropsByRow,
}