If Light Had a Voice
======
![image](image/start_anim.png "开始动画")

——Special Award Work of the 7th Tsinghua University Software Development Competition

## Game Overview
*If Light Had a Voice* is a healing-type 2D music puzzle game. Players use clues hidden within the music to control Eltara as she steps on piano keys in a specific sequence and rhythm to replay, complete, reverse, or transpose the melody. This unlocks mechanisms, illuminates different corners of the maze, and helps her find the lost glow lamp to escape.

Background Music - Start: https://github.com/zr-zhou0o0/light/blob/main/Assets/music/bgmStart.wav


![image](image/sky3.png "示例")
(Example: Sky)

![image](image/forest1.png "示例")
(Example: Forest)

## Game Genre
Healing-type Music Puzzle Game

## Creative Inspiration
Monument Valley, Rainy Season

## Story Background
In a world where light and sound govern all order, the stability of the world has gradually eroded. The light dims, and melodies fade... You are Eltara. Using the faint light around you, you must play melodies to solve mechanisms, find the lost glow lamp, and escape the maze. As the maze illuminates, the truth of the world will slowly reveal itself.

![image](image/start_sky.png "示例")
Sky: The cross symbolizes redemption. Eltara awakens in the Sky Maze, illuminates three glow lamps, and falls from the sky.

![image](image/start_forest.png "示例")
Forest: The triangle symbolizes chaos. Eltara falls into the misty forest, where unknown dangers force her every step to be cautious. Eltara falls asleep in a corner of the maze.

![image](image/start_dream.png "示例")
Dream: The circle symbolizes reincarnation. Sleeping Eltara seeks an exit in her dream...

## Gameplay Mechanics
**Music Puzzle Methods**: By finding clues hidden in the background music and the patterns of the "Sound-Emitting Piano Keys" in the maze, players can unlock various mechanisms. Hidden clues include but are not limited to replaying, completing, reversing music, changing pitch, and interpreting musical metaphors. Each "Sound-Emitting Piano Key" has a fixed sound.

Player (Eltara): Players control Eltara's left/right movement, jumping, and mechanism activation via keyboard and mouse.

Piano Keys: Eltara can step on piano keys to produce sound, which helps unlock the maze. Some piano keys can move.

Light Points: Light points may be hidden in wall lamps or dandelions. They can activate mechanisms or illuminate glow lamps.

Light Field: When lit, it provides an upward force to Eltara.

Light Beam: Some piano keys emit light beams when activated.

Walls: Part of the maze. Some walls can move. Walls can reflect light beams.

Trees: Eltara can climb upward using tree branches.

Clocks: Clocks can reverse music playback.

Gears: Gears can move walls.

Flowers: Flowers can move walls.

Jellyfish: Symbolize danger.

Dandelions: Function similarly to wall lamps. They can also adjust piano keys by ±8 octaves.

Wall Lamps: When a room's mechanism is successfully unlocked, the room's wall lamps light up, activating the room. In an activated room, the piano keys play at +8 octaves.

Glow Lamps: Each map contains exactly one special "Glow Lamp." Lighting the glow lamp completes the map. Touching a lit glow lamp teleports Eltara to a new map.

Completion: After lighting the Glow Lamp on a map, touching it unlocks the next level.

Death: Eltara falls into the abyss below the maze.


![image](image/sky4.png "示例")
(Example: Sky)

## Functional Pages
Main Menu: Click "play" to start the game, "exit" to quit, and "portal" to enter the level selection screen.

Level Selection Screen: Can enter the Sky, Forest, or Dream levels.


![image](image/portal.png "示例")
(Example: Level Selection Screen)


![image](image/death.png "示例")
(Example: Death Screen)



## Game Art
**Note: All art assets are original except for fonts**

Art Style: Gothic Retro, Surrealism.

![image](image/sky2.png "示例")
"Sky" uses a black-blue-gold color palette, aiming to create a sense of vast space and intricate design.


![image](image/forest2.png "示例")
"Forest" uses a black-green-brown-gold color palette, emphasizing magical and mysterious hues.


"Dream" uses a black-pink-purple-gold color palette, creating a dreamy atmosphere.

## Game Music
**Note: All music assets are original**

Music Style: Classical, Light Music

Metaphors:

Sky:

The five background musics of the first map progress from calm to intense and back to calm, matching the difficulty of the puzzles.

The first and second background musics are simple; players only need to use piano keys to reproduce the music.

The third background music's main melody ascends and then descends, symbolizing a cycle, hinting at the clock's ability to reverse music.

The fourth background music repeatedly plays a segment, with each repetition missing two notes compared to the first. Players can complete the level by filling in the missing two notes.

The fifth background music gradually shifts from high to low pitches, symbolizing descent. Players must follow the staircase of piano keys downward. In the third map, the reverse occurs—when players climb upward, the piano keys produce ascending pitches, symbolizing ascent and completion.

Examples:

Background Music - Sky - 4: https://github.com/zr-zhou0o0/light/blob/main/Assets/music/bgm_room5%20with%20internal.mp3


Forest:

The first background music symbolizes the forest's vitality and danger.

The second background music plays when the player reaches the treetops, is relatively quiet, and reflects the density of the foliage. A trio of one high and two low notes repeats, suggesting that +8 octave piano keys are needed and that the puzzle should be solved in a high-low-low order.

Examples:

Background Music - Forest - 1: https://github.com/zr-zhou0o0/light/blob/main/Assets/music/startForest2.mp3


![image](image/sky5.png "示例")
(Example: Puzzle Process)


## Team Roles and Responsibilities
Zhou Zirui: Music, Art, Level 1 Programming and Scene Creation

Pan Cuiqing: Planning, Level 3 Programming and Scene Creation

Jiang Yunhan: Planning, Storyline, Level 2 Programming and Scene Creation

## Source Code Build Instructions

Unity Editor: Version 2022.3.17f1c1. Open the folder, double-click the "start" scene in the "Assets" folder to launch the game. Alternatively, use Unity - File - Build Settings - Build and Run.


## Development Tools and Versions
Unity 2022.3.17f1c1  
Visual Studio 2019  
Photoshop 2019cc  
FL Studio 20  
Procreate


## Exporting the Web Portfolio to PDF

The web portfolio can be directly rendered into a PDF using Playwright. Text remains selectable and searchable, and backgrounds, fonts, images, and web styles are preserved.

First-time use:

```bash
npm install
npm run pdf
```

The generated result is located at `dist/如果光有声音-作品集.pdf`.

Page order, single-page width, height, and custom section pagination are configured in `pdf.config.mjs`. `height: "auto"` reads the actual height of the web page; setting `selector` allows a specific section of the HTML to be exported as a separate page.
