import Gamescene from './Scenes/Gamescene.js';

const config = {
    type: Phaser.AUTO,
    width: 1400,
    height: 600,
    backgroundColor: '#222222',
    physics: {
        default: 'arcade',
        pixelArt: true,
        arcade: {
            gravity: { y: 800 },
            debug: true
        }
    },
    scene: [Gamescene]
    
};
const game = new Phaser.Game(config);