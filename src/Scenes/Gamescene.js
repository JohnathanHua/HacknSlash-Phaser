export default class Gamescene extends Phaser.Scene {
    constructor() {
        super('Gamescene');
    }

    preload() {
        //Load assets here
        //this.load.image('player', 'assets/images/player.png');
    }   

    create() {
        console.log('Game scene start');   
        

        this.physics.world.setBounds(0, 0, 3000, 600); // wider world

        
        //player
        this.player = this.physics.add.sprite(200,200,null);
        this.player.setDisplaySize(60, 60);
        this.player.setCollideWorldBounds(true);
        this.player.body.setCollideWorldBounds(true);

        //Hitbox
        this.attackHitBox = this.physics.add.sprite(this.player.x, this.player.y, null);
        this.attackHitBox.displayWidth = 100;
        this.attackHitBox.displayHeight = 160;
        this.attackHitBox.body.setAllowGravity(false);
        this.attackHitBox.body.enable = false;
        //this.attackHitBox.setVisible(false);

        
        this.enemies = this.physics.add.group();
        this.spawnEnemy(800,540);
        this.time.addEvent(
            {
                delay: 2000,
                loop: true,
                callback: () => {
                    if (this.enemies.countActive(true) < 10) {

                       const spawnY = 540; // ground level
                        const spawnX = Math.random() < 0.5 
                        ? this.cameras.main.scrollX - 50 // left edge
                        : this.cameras.main.scrollX + this.cameras.main.width + 50; // right edge

                        this.spawnEnemy(spawnX, spawnY);
                    }
                }
            }
        );

        

        this.physics.add.overlap(
            this.attackHitBox,
            this.enemies,
            this.handleEnemyHit,
            null,
            this
        );

        this.physics.add.collider(
            this.player,
            this.enemies,
            this.onPlayerEnemyCollide,
            null,
            this
        );


        const ground = this.physics.add.staticGroup();
        ground.create(0,600,null)
                .setDisplaySize(6000,50)
                .setVisible(true)
                .refreshBody();
        ground.create(200,450,null)
                .setDisplaySize(200,50)
                .refreshBody();
        ground.create(500,300,null)
                .setDisplaySize(100,50)
                .refreshBody();
        //Collision
        this.physics.add.collider(this.enemies, ground);
        this.physics.add.collider(this.player, ground);
        this.player.isKnockedBack = false;

        //Camera follows player
        this.cameras.main.setBounds(0,50,3000,600);
        this.cameras.main.startFollow(this.player);

        this.facingRight = true;        

        //input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    }

    update() {
        const sprite = this.player;
        const body = this.player.body;
        

        if (!sprite.isKnockedBack) {
            body.setVelocityX(0);

            if (this.cursors.left.isDown) {
                this.facingRight = false;
                body.setVelocityX(-500);
            }
            if (this.cursors.right.isDown) {
                this.facingRight = true;
                body.setVelocityX(500);
            }
        }

        if (this.cursors.up.isDown && body.blocked.down) body.setVelocityY(-500);
       
            
        if(Phaser.Input.Keyboard.JustDown(this.attackKey)) {
            
            const offsetX = this.facingRight ? 70 : -70;
            this.attackHitBox.setPosition(this.player.x + offsetX, this.player.y )
     
            this.attackHitBox.body.enable = true;
            this.attackHitBox.setVisible(true);
            this.time.delayedCall( 60 , () => {
                this.attackHitBox.body.enable = false;
                this.attackHitBox.setVisible(false);
            })
        }

        this.enemies.children.iterate( (enemy) => {
                if (!enemy) return;
                

                if (enemy.body.blocked.left) enemy.facingRight = true;
                if (enemy.body.blocked.right) enemy.facingRight = false;
                enemy.setVelocityX(enemy.facingRight ? enemy.speed : -enemy.speed);
                
        });


    
    }
    spawnEnemy(x,y) {
            const enemy = this.enemies.create(x, y, null);
            enemy.setDisplaySize(60, 60);
            enemy.body.setAllowGravity(true);
            enemy.setCollideWorldBounds(true);
            
            enemy.speed = Phaser.Math.Between(150,300);
            enemy.facingRight = Math.random() < 0.5;
            return enemy;
    }

    handleEnemyHit(hitbox, enemy) {
            console.log('Enemy HIT!');
            enemy.destroy();

            // prevent multi-hit
            hitbox.body.enable = false;
    }

    onPlayerEnemyCollide(player, enemy)  {
        if (player.invulnerable) return;

        player.isKnockedBack = true;
        player.invulnerable = true;

        console.log('Player hit');
        const direction = player.x < enemy.x ? -1 : 1; // left or right
        player.setVelocityY(-400);
        player.setVelocityX( 700 * direction);
        

        this.time.delayedCall ( 300, () => {
            player.isKnockedBack = false;
        });
        this.time.delayedCall( 1000, () => {
            player.invulnerable = false;

        }); 

    }
}