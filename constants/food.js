// Food priority table: higher = better
// We also special-case golden apples: they are reserved for when health is low
const foodPriority = {
    "golden_apple": 100,          // only when health is critical
    "enchanted_golden_apple": 110,// only when health is critical
    "cooked_beef": 90,
    "cooked_porkchop": 85,
    "cooked_mutton": 80,
    "cooked_chicken": 75,
    "cooked_rabbit": 70,
    "cooked_cod": 65,
    "cooked_salmon": 64,
    "bread": 60,
    "baked_potato": 55,
    "carrot": 50,
    "apple": 45,
    "melon_slice": 40,
    "potato": 30,
    "beetroot": 25,
    "sweet_berries": 20,
    "glow_berries": 19,
    "cookie": 15,
    "rotten_flesh": 5,
    "spider_eye": 4
}

module.exports = {
    foodPriority,
}