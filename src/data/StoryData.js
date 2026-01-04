/**
 * StoryData - Comprehensive Story Content System
 * 
 * Contains all story dialogues, character data, and narrative sequences
 * for a rich storytelling experience throughout the game.
 */

// Character definitions with portraits and personalities
export const CHARACTERS = {
    hero: {
        id: 'hero',
        name: 'Mario',
        portrait: 'player',
        color: '#ff4444',
        personality: 'brave and determined'
    },
    princess: {
        id: 'princess',
        name: 'Princess Peach',
        portrait: 'princess',
        color: '#ff69b4',
        personality: 'kind and wise'
    },
    toad: {
        id: 'toad',
        name: 'Toad',
        portrait: 'toad',
        color: '#ffffff',
        personality: 'helpful and nervous'
    },
    narrator: {
        id: 'narrator',
        name: 'Narrator',
        portrait: null,
        color: '#ffd700',
        personality: 'mysterious'
    },
    goomba_king: {
        id: 'goomba_king',
        name: 'Goomba King',
        portrait: 'enemy',
        color: '#8b4513',
        personality: 'arrogant and clumsy'
    },
    desert_king: {
        id: 'desert_king',
        name: 'Pharaoh Koopa',
        portrait: 'enemy',
        color: '#daa520',
        personality: 'ancient and cunning'
    },
    dark_king: {
        id: 'dark_king',
        name: 'Dark Bowser',
        portrait: 'enemy',
        color: '#4b0082',
        personality: 'evil and powerful'
    },
    sage: {
        id: 'sage',
        name: 'Elder Sage',
        portrait: 'toad',
        color: '#87ceeb',
        personality: 'wise and prophetic'
    },
    merchant: {
        id: 'merchant',
        name: 'Traveling Merchant',
        portrait: 'toad',
        color: '#32cd32',
        personality: 'friendly and shrewd'
    }
};

// Story segment generator for dynamic content
function generateDialogue(character, text) {
    return {
        character: character,
        portrait: CHARACTERS[character]?.portrait || null,
        text: text
    };
}

// Comprehensive story content - 100+ story segments
export const STORY_CONTENT = {
    // ========================================
    // PROLOGUE & INTRO (10 segments)
    // ========================================
    intro: {
        title: 'The Adventure Begins',
        background: 'castle',
        music: 'story_intro',
        pages: [
            generateDialogue('narrator', 'Long ago, in the peaceful Mushroom Kingdom, happiness flourished under the wise rule of Princess Peach...'),
            generateDialogue('narrator', 'The kingdom was protected by three mystical Power Stars, each containing immense magical energy.'),
            generateDialogue('narrator', 'These stars brought prosperity, joy, and harmony to all who lived in the land.'),
            generateDialogue('narrator', 'But darkness was brewing in the shadows. An ancient evil had awakened...'),
            generateDialogue('dark_king', 'The time has come! These Power Stars belong to ME! With their power, I shall rule all worlds!'),
            generateDialogue('narrator', 'In a flash of dark lightning, the evil Dark Bowser attacked the castle and stole all three Power Stars!'),
            generateDialogue('princess', 'Oh no! Without the Power Stars, our kingdom will fall into eternal darkness!'),
            generateDialogue('toad', 'Princess! What shall we do? The monsters are everywhere!'),
            generateDialogue('princess', 'There is only one who can save us now... Mario, the legendary hero!'),
            generateDialogue('narrator', 'And so, a brave plumber answered the call of destiny. His journey would take him across three treacherous worlds...'),
            generateDialogue('hero', 'Don\'t worry, Princess! I\'ll get those Power Stars back, no matter what it takes!'),
            generateDialogue('narrator', 'With courage in his heart and determination in his eyes, Mario set forth on his greatest adventure yet!')
        ]
    },

    // ========================================
    // WORLD 1 - MUSHROOM KINGDOM (25 segments)
    // ========================================
    world1_intro: {
        title: 'Chapter 1: The Mushroom Kingdom',
        background: 'grassland',
        music: 'story_world1',
        pages: [
            generateDialogue('narrator', 'Mario\'s journey begins in the familiar fields of the Mushroom Kingdom.'),
            generateDialogue('narrator', 'Once green and vibrant, the land now shows signs of the darkness spreading.'),
            generateDialogue('toad', 'Mario! Thank goodness you\'re here! The Goombas have gone crazy!'),
            generateDialogue('hero', 'What happened here, Toad?'),
            generateDialogue('toad', 'Ever since the Power Stars were stolen, the monsters became more aggressive!'),
            generateDialogue('toad', 'The Goomba King has set up a fortress at the end of these lands.'),
            generateDialogue('hero', 'Then that\'s where I\'m heading. Stay safe, little friend.'),
            generateDialogue('toad', 'Wait! Take this advice: Jump on enemies to defeat them, and collect coins for power!'),
            generateDialogue('narrator', 'Armed with courage and the support of his friends, Mario ventured into the unknown.')
        ]
    },

    level_1_1_intro: {
        title: 'Green Hills',
        background: 'grassland',
        pages: [
            generateDialogue('narrator', 'The Green Hills stretch before you, dotted with familiar pipes and platforms.'),
            generateDialogue('hero', 'These hills... I remember playing here as a child. Now I must fight to save them.'),
            generateDialogue('narrator', 'Goombas patrol the area. Be careful, hero!')
        ]
    },

    level_1_1_complete: {
        title: 'Pressing Forward',
        background: 'grassland',
        pages: [
            generateDialogue('hero', 'That wasn\'t so bad. But I sense greater challenges ahead.'),
            generateDialogue('narrator', 'The path grows darker as Mario ventures deeper into the kingdom.')
        ]
    },

    level_1_2_intro: {
        title: 'Underground Cavern',
        background: 'underground',
        pages: [
            generateDialogue('narrator', 'A mysterious pipe leads Mario into the underground caves.'),
            generateDialogue('hero', 'It\'s dark down here... But I can see coins glittering in the distance!'),
            generateDialogue('narrator', 'Beware! The underground is home to creatures that fear the light.'),
            generateDialogue('toad', '*echoing from above* Watch out for the Piranha Plants, Mario!')
        ]
    },

    level_1_2_complete: {
        title: 'Emerging from Darkness',
        background: 'grassland',
        pages: [
            generateDialogue('hero', 'Fresh air at last! Those caves were treacherous.'),
            generateDialogue('merchant', 'Ho there, traveler! You look like you could use some supplies!'),
            generateDialogue('hero', 'Who are you?'),
            generateDialogue('merchant', 'Just a humble merchant, selling wares to those brave enough to face the Goomba King.'),
            generateDialogue('merchant', 'Word of advice: The King fears fire. Remember that!')
        ]
    },

    boss1_intro: {
        title: 'The Goomba King\'s Castle',
        background: 'boss',
        music: 'story_boss',
        pages: [
            generateDialogue('narrator', 'At last, Mario reaches the fortress of the Goomba King.'),
            generateDialogue('narrator', 'Dark clouds gather overhead as thunder rumbles in the distance.'),
            generateDialogue('hero', 'This is it. Time to face the first guardian of the Power Star!'),
            generateDialogue('goomba_king', 'HALT! Who dares approach my castle?!'),
            generateDialogue('hero', 'I am Mario! Return the Power Star, or face justice!'),
            generateDialogue('goomba_king', 'Bahahaha! The famous Mario? You\'re shorter than I expected!'),
            generateDialogue('goomba_king', 'I am the MIGHTY Goomba King! No one has ever defeated me!'),
            generateDialogue('hero', 'There\'s a first time for everything.'),
            generateDialogue('goomba_king', 'Insolent plumber! I\'ll squash you like the bug you are!'),
            generateDialogue('narrator', 'The battle for the first Power Star begins!')
        ]
    },

    world1_complete: {
        title: 'Victory in the Kingdom!',
        background: 'victory',
        music: 'story_victory',
        pages: [
            generateDialogue('narrator', 'With a mighty stomp, Mario defeats the Goomba King!'),
            generateDialogue('goomba_king', 'Impossible! How could I lose to a mere plumber?!'),
            generateDialogue('hero', 'Your reign of terror is over, Goomba King!'),
            generateDialogue('narrator', 'The first Power Star emerges from the defeated king, gleaming with renewed light!'),
            generateDialogue('hero', 'One down, two to go! Princess, I\'m making progress!'),
            generateDialogue('princess', '*telepathically* Well done, Mario! But the journey is far from over...'),
            generateDialogue('princess', 'The second Power Star is held in the Scorching Sands, guarded by an ancient pharaoh.'),
            generateDialogue('narrator', 'With renewed determination, Mario sets his sights on the distant desert...'),
            generateDialogue('toad', 'Mario! The path to the desert has opened! But be warned, it\'s incredibly hot there!'),
            generateDialogue('hero', 'Heat won\'t stop me. Nothing will!')
        ]
    },

    // ========================================
    // WORLD 2 - SCORCHING SANDS (25 segments)
    // ========================================
    world2_intro: {
        title: 'Chapter 2: Scorching Sands',
        background: 'desert',
        music: 'story_world2',
        pages: [
            generateDialogue('narrator', 'The endless desert stretches before Mario, heat waves dancing on the horizon.'),
            generateDialogue('narrator', 'Ancient pyramids pierce the sky, holding secrets older than time itself.'),
            generateDialogue('hero', 'So this is the Scorching Sands... The heat is intense!'),
            generateDialogue('sage', 'Traveler! You seek the Power Star, do you not?'),
            generateDialogue('hero', 'Yes! Who are you, wise one?'),
            generateDialogue('sage', 'I am the Elder Sage of these sands. I have waited centuries for one worthy of a warning.'),
            generateDialogue('sage', 'The Pharaoh Koopa who guards the Star is no ordinary foe. He commands ancient magic!'),
            generateDialogue('hero', 'Magic or not, I must defeat him.'),
            generateDialogue('sage', 'Brave words. Here, take this wisdom: In the desert, water is life. Seek the oases.'),
            generateDialogue('sage', 'And beware the quicksand pits. Many heroes have met their end in those treacherous traps.'),
            generateDialogue('hero', 'Thank you, Elder Sage. I won\'t forget your words.')
        ]
    },

    level_2_1_intro: {
        title: 'Sandy Dunes',
        background: 'desert',
        pages: [
            generateDialogue('narrator', 'The sandy dunes shift beneath Mario\'s feet.'),
            generateDialogue('hero', 'The ground here is unstable. I need to move carefully.'),
            generateDialogue('narrator', 'Buzzies and Spinies have adapted to this harsh environment. They won\'t be easy to defeat!')
        ]
    },

    level_2_1_complete: {
        title: 'Oasis Rest',
        background: 'desert',
        pages: [
            generateDialogue('narrator', 'Mario discovers a small oasis in the desert.'),
            generateDialogue('hero', 'Ah, water! Just what I need.'),
            generateDialogue('merchant', 'We meet again, hero! Still alive, I see!'),
            generateDialogue('hero', 'The traveling merchant! What are you doing way out here?'),
            generateDialogue('merchant', 'Business, my friend. Desert traversers pay premium prices for water!'),
            generateDialogue('merchant', 'Say, I heard the pyramids ahead are filled with traps. Watch your step!')
        ]
    },

    level_2_2_intro: {
        title: 'Ancient Pyramid',
        background: 'pyramid',
        pages: [
            generateDialogue('narrator', 'The great pyramid looms before Mario, its entrance dark and foreboding.'),
            generateDialogue('hero', 'This pyramid must be thousands of years old...'),
            generateDialogue('narrator', 'Strange hieroglyphics cover the walls, telling tales of a powerful pharaoh.'),
            generateDialogue('hero', 'I can feel ancient power emanating from within. The Power Star must be close!'),
            generateDialogue('narrator', 'Traps and puzzles await. Only the worthy may pass.')
        ]
    },

    level_2_2_complete: {
        title: 'Secrets of the Tomb',
        background: 'pyramid',
        pages: [
            generateDialogue('narrator', 'Deep within the pyramid, Mario discovers ancient writings.'),
            generateDialogue('hero', 'What\'s this? It looks like instructions...'),
            generateDialogue('narrator', 'The hieroglyphics speak of the Pharaoh\'s weakness: He cannot fight in the light of the sun.'),
            generateDialogue('hero', 'Interesting... I\'ll remember that for the battle ahead!')
        ]
    },

    boss2_intro: {
        title: 'Pharaoh\'s Awakening',
        background: 'boss',
        music: 'story_boss',
        pages: [
            generateDialogue('narrator', 'In the heart of the greatest pyramid, Mario finds the throne room.'),
            generateDialogue('narrator', 'A massive sarcophagus sits at the center, covered in golden hieroglyphics.'),
            generateDialogue('hero', 'This must be where the Pharaoh rests...'),
            generateDialogue('narrator', 'The sarcophagus begins to rumble and shake!'),
            generateDialogue('desert_king', 'Who DARES disturb my eternal slumber?!'),
            generateDialogue('hero', 'I am Mario! I\'ve come for the Power Star!'),
            generateDialogue('desert_king', 'The Power Star? That trinket was given to me by the Dark Lord himself!'),
            generateDialogue('desert_king', 'I have guarded it for three thousand years. You think YOU can take it from me?!'),
            generateDialogue('hero', 'Three thousand years is a long time to lose! Get ready, mummy!'),
            generateDialogue('desert_king', 'INSOLENT MORTAL! I shall add your bones to my collection!'),
            generateDialogue('desert_king', 'RISE, MY SERVANTS! DESTROY THIS INTRUDER!'),
            generateDialogue('narrator', 'The ancient pharaoh summons his undead army! The battle begins!')
        ]
    },

    world2_complete: {
        title: 'The Pharaoh Falls!',
        background: 'victory',
        music: 'story_victory',
        pages: [
            generateDialogue('narrator', 'With skill and determination, Mario defeats the ancient Pharaoh Koopa!'),
            generateDialogue('desert_king', 'Impossible! I have lived for millennia! How can I fall to a mortal?!'),
            generateDialogue('hero', 'Your time is over, Pharaoh. Rest in peace, for real this time.'),
            generateDialogue('desert_king', 'The Dark Lord will avenge me... You cannot defeat HIM...'),
            generateDialogue('narrator', 'The Pharaoh crumbles to dust, and the second Power Star rises from the debris!'),
            generateDialogue('hero', 'Two Power Stars recovered! Only one more to go!'),
            generateDialogue('princess', '*telepathically* Mario! You\'re doing wonderfully!'),
            generateDialogue('princess', 'But I must warn you... The final Power Star is held by Dark Bowser himself.'),
            generateDialogue('princess', 'His castle lies beyond the desert, in the realm of eternal night.'),
            generateDialogue('hero', 'I understand. I won\'t stop until all three stars are returned!'),
            generateDialogue('sage', 'Hero! You have proven yourself worthy. Take my blessing for the final battle.'),
            generateDialogue('narrator', 'With the sage\'s blessing and two Power Stars in hand, Mario prepares for the ultimate challenge...')
        ]
    },

    // ========================================
    // WORLD 3 - DARK CASTLE (25 segments)
    // ========================================
    world3_intro: {
        title: 'Chapter 3: The Dark Castle',
        background: 'castle_dark',
        music: 'story_world3',
        pages: [
            generateDialogue('narrator', 'The sky darkens as Mario approaches the realm of Dark Bowser.'),
            generateDialogue('narrator', 'Lightning crashes across purple clouds. This is a place of pure evil.'),
            generateDialogue('hero', 'So this is it... The Dark Castle. I can feel the malevolence from here.'),
            generateDialogue('toad', 'M-Mario! You actually came this far!'),
            generateDialogue('hero', 'Toad?! What are you doing here? It\'s dangerous!'),
            generateDialogue('toad', 'I followed you, Mario! I couldn\'t let you face this alone!'),
            generateDialogue('toad', 'Besides, I know a secret entrance into the castle!'),
            generateDialogue('hero', 'You brave little mushroom! Lead the way!'),
            generateDialogue('narrator', 'With an unlikely ally by his side, Mario approaches the final challenge.'),
            generateDialogue('toad', 'The castle is filled with lava, spikes, and the most dangerous monsters.'),
            generateDialogue('toad', 'But the worst is Dark Bowser himself. He\'s more powerful than any enemy you\'ve faced!'),
            generateDialogue('hero', 'Power isn\'t everything. Justice will prevail!')
        ]
    },

    level_3_1_intro: {
        title: 'Dark Entrance',
        background: 'castle_dark',
        pages: [
            generateDialogue('narrator', 'The castle gates open with an ominous creak.'),
            generateDialogue('hero', 'This place gives me the creeps...'),
            generateDialogue('narrator', 'Boos float through the corridors, and Dry Bones patrol every corner.'),
            generateDialogue('toad', 'Remember, Boos stop when you look at them! Don\'t turn your back!')
        ]
    },

    level_3_1_complete: {
        title: 'Deeper into Darkness',
        background: 'castle_dark',
        pages: [
            generateDialogue('narrator', 'Mario pushes deeper into the castle.'),
            generateDialogue('hero', 'The architecture here is twisted... It\'s like the castle itself is alive.'),
            generateDialogue('dark_king', '*echoing* Welcome to my domain, little plumber...'),
            generateDialogue('hero', 'Dark Bowser! Show yourself!'),
            generateDialogue('dark_king', '*laughing* All in good time. First, survive my gauntlet!')
        ]
    },

    level_3_2_intro: {
        title: 'Lava Halls',
        background: 'lava',
        pages: [
            generateDialogue('narrator', 'The heat becomes unbearable as Mario enters the Lava Halls.'),
            generateDialogue('hero', 'This makes the desert feel like winter!'),
            generateDialogue('narrator', 'Rivers of molten lava flow beneath precarious platforms.'),
            generateDialogue('narrator', 'One wrong step means certain doom.'),
            generateDialogue('toad', 'Be careful, Mario! The platforms here sink into the lava!')
        ]
    },

    level_3_2_complete: {
        title: 'The Final Door',
        background: 'castle_dark',
        pages: [
            generateDialogue('narrator', 'At the end of the Lava Halls stands an massive door.'),
            generateDialogue('hero', 'This is it. Behind this door is Dark Bowser.'),
            generateDialogue('toad', 'Mario... Are you sure about this?'),
            generateDialogue('hero', 'I\'ve never been more sure of anything. The Princess is counting on me.'),
            generateDialogue('toad', 'Then take this! It\'s a Super Star I\'ve been saving!'),
            generateDialogue('hero', 'Thank you, Toad. You\'ve been a true friend.'),
            generateDialogue('toad', 'Go get him, Mario! I believe in you!'),
            generateDialogue('narrator', 'With the support of his friends and the hope of the kingdom, Mario opens the final door...')
        ]
    },

    boss3_intro: {
        title: 'The Dark Lord',
        background: 'boss_final',
        music: 'story_boss_final',
        pages: [
            generateDialogue('narrator', 'The throne room of Dark Bowser is a terrifying sight.'),
            generateDialogue('narrator', 'Flames dance along the walls, and the final Power Star hovers above the throne.'),
            generateDialogue('dark_king', 'So... the legendary Mario finally arrives.'),
            generateDialogue('hero', 'Dark Bowser! Your reign of terror ends today!'),
            generateDialogue('dark_king', 'Reign of terror? I prefer to call it... DESTINY.'),
            generateDialogue('dark_king', 'With the three Power Stars, I will reshape this world in my image!'),
            generateDialogue('hero', 'Not if I have anything to say about it!'),
            generateDialogue('dark_king', 'You? A mere plumber? I\'ve crushed kingdoms! Destroyed heroes!'),
            generateDialogue('dark_king', 'What makes you think you\'re any different?'),
            generateDialogue('hero', 'Because I fight for something greater than myself. I fight for hope!'),
            generateDialogue('hero', 'For the Princess! For the Mushroom Kingdom! For everyone you\'ve hurt!'),
            generateDialogue('dark_king', 'HOPE?! Hope is for the WEAK!'),
            generateDialogue('dark_king', 'Let me show you the TRUE meaning of POWER!'),
            generateDialogue('narrator', 'Dark Bowser rises from his throne, flames erupting around him!'),
            generateDialogue('narrator', 'THE FINAL BATTLE BEGINS!')
        ]
    },

    // ========================================
    // ENDING SEQUENCES (15 segments)
    // ========================================
    ending: {
        title: 'Light Restored!',
        background: 'victory_final',
        music: 'story_ending',
        pages: [
            generateDialogue('narrator', 'With one final, mighty blow, Mario defeats Dark Bowser!'),
            generateDialogue('dark_king', 'NO! This... this cannot be! I am INVINCIBLE!'),
            generateDialogue('hero', 'Nothing is invincible when faced with the power of justice!'),
            generateDialogue('dark_king', 'You haven\'t seen the last of me, Mario! I WILL RETURN!'),
            generateDialogue('narrator', 'Dark Bowser\'s form dissipates into shadows, leaving behind the final Power Star!'),
            generateDialogue('hero', 'Finally! All three Power Stars are recovered!'),
            generateDialogue('narrator', 'The Power Stars begin to glow with brilliant light, their magic restored!'),
            generateDialogue('narrator', 'The darkness that plagued the kingdom starts to fade away.'),
            generateDialogue('princess', 'Mario! You did it! You saved us all!'),
            generateDialogue('hero', 'Princess Peach! Are you safe?'),
            generateDialogue('princess', 'Thanks to you, dear Mario. The kingdom is saved!'),
            generateDialogue('narrator', 'The sun rises over the Mushroom Kingdom, brighter than ever before.'),
            generateDialogue('narrator', 'Flowers bloom, birds sing, and happiness returns to the land.'),
            generateDialogue('toad', 'Three cheers for Mario! Hip-hip-HOORAY!'),
            generateDialogue('narrator', 'And so, peace was restored to the Mushroom Kingdom.'),
            generateDialogue('narrator', 'The three Power Stars shine once again from the castle towers.'),
            generateDialogue('narrator', 'And Mario? He became a legend, forever remembered as the hero who saved them all.'),
            generateDialogue('princess', 'Thank you, Mario. From the bottom of my heart.'),
            generateDialogue('hero', 'No need to thank me, Princess. I\'d do it all over again.'),
            generateDialogue('narrator', 'And they all lived happily ever after...'),
            generateDialogue('narrator', '...until the next adventure!'),
            generateDialogue('narrator', 'THE END'),
            generateDialogue('narrator', 'Thank you for playing!')
        ]
    },

    // ========================================
    // SIDE STORIES & EASTER EGGS (10 segments)
    // ========================================
    secret_area_1: {
        title: 'Hidden Cave',
        background: 'underground',
        pages: [
            generateDialogue('narrator', 'Mario discovers a hidden cave behind a waterfall!'),
            generateDialogue('hero', 'What\'s this place?'),
            generateDialogue('merchant', 'Welcome, welcome! You found my secret shop!'),
            generateDialogue('merchant', 'Only the most observant adventurers find their way here.'),
            generateDialogue('merchant', 'Take this rare power-up as a reward!')
        ]
    },

    hundred_coins: {
        title: 'Coin Master!',
        background: 'victory',
        pages: [
            generateDialogue('narrator', 'INCREDIBLE! Mario has collected 100 coins!'),
            generateDialogue('hero', 'My pockets are overflowing with gold!'),
            generateDialogue('narrator', 'The coins transform into an extra life!'),
            generateDialogue('hero', '1-UP! This will come in handy!')
        ]
    },

    first_death: {
        title: 'A Setback...',
        background: 'dark',
        pages: [
            generateDialogue('narrator', 'Mario falls in battle, but his spirit remains strong!'),
            generateDialogue('hero', 'Ugh... That was careless of me.'),
            generateDialogue('narrator', 'But heroes don\'t give up! Mario returns, more determined than ever!'),
            generateDialogue('hero', 'I won\'t make the same mistake twice!')
        ]
    },

    perfect_run: {
        title: 'Perfect Performance!',
        background: 'victory',
        pages: [
            generateDialogue('narrator', 'AMAZING! Mario completed the level without taking any damage!'),
            generateDialogue('hero', 'Years of training finally paid off!'),
            generateDialogue('narrator', 'This flawless performance earns the maximum star rating!'),
            generateDialogue('toad', 'You\'re my hero, Mario!')
        ]
    },

    all_stars_world: {
        title: 'World Mastered!',
        background: 'victory',
        pages: [
            generateDialogue('narrator', 'Mario has collected all stars in this world!'),
            generateDialogue('hero', 'Not a single star left behind!'),
            generateDialogue('princess', 'Your determination is truly inspiring, Mario!'),
            generateDialogue('narrator', 'A special bonus has been unlocked!')
        ]
    }
};

// Get story content by ID
export function getStoryById(storyId) {
    return STORY_CONTENT[storyId] || STORY_CONTENT.intro;
}

// Get all story IDs
export function getAllStoryIds() {
    return Object.keys(STORY_CONTENT);
}

// Count total story pages
export function getTotalStoryPages() {
    return Object.values(STORY_CONTENT).reduce((total, story) => total + story.pages.length, 0);
}
