let canvas;
let context;
let Xchange = 4
let Ychange = 4

let distanceX
let distanceY
let distance


let request_id;

let fpsInterval = 1000 / 30
let now
let then = Date.now()


let enemies = [];
let bullets = []


let up = false;
let left = false;
let down = false;
let right = false;

let score = 0


let player = {
    x: 0,
    y: 0,
    width: 128,
    height: 128,
    health: 10,
    FrameX: 0,
    FrameY: 0,
    bx: 49,
    by: 80,
    bwidth: 23,
    bheight: 40,
    shield: 0

}





let playerImage = new Image()
let enemyImage = new Image()

let can_spawn_health = false
let can_spawn = false
let shields = []
let health_packs = []


document.addEventListener("DOMContentLoaded", init, false)

function init() {
    canvas = document.querySelector("canvas");
    context = canvas.getContext("2d");
    window.addEventListener("keydown", activate, false)
    window.addEventListener("keyup", deactivate, false)

    load_assets([
        { "var": playerImage, "url": "Run.png" },
        { "var": enemyImage, "url": "blue.png" },
    
    ], draw)


}



function draw() {


    request_id = window.requestAnimationFrame(draw)
    let now = Date.now()
    let elapsed = now - then
    if (elapsed <= fpsInterval) {
        return;
    }
    then = now - (elapsed % fpsInterval);



    context.clearRect(0, 0, canvas.width, canvas.height)
    
    context.drawImage(playerImage, player.FrameX * player.width, player.FrameY * player.height
        , player.width, player.height, player.x, player.y, player.width, player.height)
    
    let p_health_width = player.width - 20
    let p_health_height = 10
    let p_healthX = player.bx - player.bwidth / 2 
    let p_healthY = player.by - player.bheight / 2 - 10

    let p_shield_width = player.width - 20
    let p_shield_height = 10
    let p_shieldX = player.bx - player.bwidth / 2 
    let p_shieldY = player.by - player.bheight / 2 - 30



    context.fillStyle = "green"
    context.fillRect(p_healthX, p_healthY, p_health_width * (player.health / 10), p_health_height)

    context.fillStyle = "yellow"
    context.fillRect(p_shieldX, p_shieldY, p_shield_width * (player.shield / 20), p_shield_height)


    if ((left || right) &&
        !(left && right)) {
        player.FrameX = (player.FrameX + 1) % 8
    }

    if ((up || down) &&
        !(up && down)) {
        player.FrameX = (player.FrameX + 1) % 8
    }

    if (enemies.length < 11) {
        let enemy = {
            x: randint(0, canvas.width),
            y: randint(0, canvas.height),
            width:40,
            height: 40,
            speed: 2,
            health: 5,
            FrameX: 0,
            FrameY: 0
        }
        enemies.push(enemy)
    }

    for (let enemy of enemies) {
        context.drawImage(enemyImage, enemy.FrameX * enemy.width, enemy.FrameY * enemy.height
            , enemy.width, enemy.height, enemy.x, enemy.y, enemy.width, enemy.height)
        let health_width = enemy.width
        let health_height = 5
        let healthX = enemy.x - enemy.width / 2;
        let healthY = enemy.y - enemy.height / 2 - 10;
        context.fillStyle = "blue"
        context.fillRect(healthX, healthY, health_width * (enemy.health / 5), health_height)
    }

    for (let bullet of bullets) {
        context.fillStyle = bullet.color;
        context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        bullet.x += bullet.speed;
    };

    for (let bullet of bullets) {
        if (bullet.x + bullet.width > canvas.width) {
            let index = bullets.indexOf(bullet)
            bullets.splice(index, 1)
        }
    }



    if (right) {
        player.x = player.x + Xchange
        player.bx = player.bx + Xchange
        player.FrameY = 0
    }
    if (left) {
        player.x = player.x - Xchange
        player.bx = player.bx - Xchange
        player.FrameY = 0
    }
    if (up) {
        player.y = player.y - Ychange
        player.by = player.by - Ychange
        player.FrameY = 0
    }
    if (down) {
        player.y = player.y + Ychange
        player.by = player.by + Ychange
        player.FrameY = 0
    }


    if (player.by + player.bheight > canvas.height) {
        player.y = canvas.height - 125;
        player.by = canvas.height - player.bheight
    }

    else if (player.bx + player.bwidth > canvas.width) {
        player.x = canvas.width - 80
        player.bx = canvas.width - player.bwidth
    }

    else if (player.bx < 0) {
        player.bx = 0;
        player.x = -50
    }

    else if (player.by < 0) {
        player.by = 0
        player.y = -80
    }





    for (let enemy of enemies) {

        distanceX = player.bx - enemy.x
        distanceY = player.by - enemy.y
        distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY)
        enemy.x += (distanceX / distance) * enemy.speed
        enemy.y += (distanceY / distance) * enemy.speed

    }

    for (let bullet of bullets) {
        for (let enemy of enemies) {
            if (isCollision(bullet, enemy)) {
                enemy.health -= 1
                let index = bullets.indexOf(bullet)
                bullets.splice(index, 1)
            }

        }
    }

    for (let enemy of enemies) {
        if (enemy.health <= 0) {
            let index = enemies.indexOf(enemy)
            enemies.splice(index, 1)
            score += 1
        }
    }

    for (let enemy of enemies) {
        if (playerCol(player, enemy) && player.shield === 0){
            player.health -= 1
        }
        else if(playerCol(player,enemy) && player.shield >0){
            player.shield -= 1
        }
    }

    if (player.health <= 0) {
        stop("Game Over, You Scored "+ score +" Kills")
        return
    }

    setInterval(() => {
        can_spawn = true;
        if (can_spawn) {
            if (shields.length < 1) {
                let shield = {
                    width:20,
                    height:20,
                    x: randint(0,canvas.width-player.bwidth),
                    y: randint(0,canvas.height-player.bheight),
                };
                shields.push(shield);
            }
        }
    
    }, 30000);

    for (let shield of shields) {
        context.fillStyle = "blue";
        context.fillRect(shield.x, shield.y, shield.width, shield.height);
    }
    
    for(let shield of shields){
        if(playerCol(player,shield)){
            player.shield += 20
            let index = shields.indexOf(shield)
            shields.splice(index,1)
        }
       
    }
    
    setInterval(() => {
        can_spawn_health = true;
        if (can_spawn_health) {
            if (health_packs.length < 1) {
                let healthpack = {
                    width: 20,
                    height:20,
                    x: randint(0,canvas.width-player.bwidth),
                    y: randint(0,canvas.height-player.bheight),
                };
                health_packs.push(healthpack);
            }
        }
    
    }, 45000);

    for (let healthpack of health_packs) {
        context.fillStyle = "green";
        context.fillRect(healthpack.x, healthpack.y, healthpack.width, healthpack.height);
    }
    
    for(let healthpack of health_packs){
        if(playerCol(player,healthpack)){
            player.health += 20
            let index = health_packs.indexOf(healthpack)
            health_packs.splice(index,1)
        }
       
    }

};



function activate(event) {
    let key = event.key;
    let key2 = event.code
    if (key === "ArrowLeft") {
        left = true
    }
    else if (key === "ArrowUp") {
        up = true
    }
    else if (key === "ArrowDown") {
        down = true
    }
    else if (key === "ArrowRight") {
        right = true
    }

    if (key2 === "Space") {
        shooting();
    }

}



function deactivate(event) {
    let key = event.key;
    if (key === "ArrowLeft") {
        left = false
    }
    else if (key === "ArrowUp") {
        up = false
    }
    else if (key === "ArrowDown") {
        down = false
    }
    else if (key === "ArrowRight") {
        right = false
    }


}

function stop(outcome) {
    window.removeEventListener("keydown", activate, false)
    window.removeEventListener("keyup", deactivate, false)
    window.cancelAnimationFrame(request_id)
    let outcome_element= document.querySelector("#outcome")
    outcome_element.innerHTML= outcome
}

function shooting() {
    let bullet = {
        x: player.bx + player.bwidth,
        y: player.by + (player.bheight / 2) - 8,
        width: 5,
        height: 5,
        color: "red",
        speed: 5
    }
    bullets.push(bullet);

}

function randint(min, max) {
    return Math.round(Math.random() * (max - min) + min)

}

function isCollision(object1, object2) {
    if (object1.x > object2.x + object2.width ||
        object1.x + object1.width < object2.x ||
        object1.y > object2.y + object2.height ||
        object1.y + object1.height < object2.y) {
        return false
    }
    else {
        return true
    }

}

function playerCol(object1, object2) {
    if (object1.bx > object2.x + object2.width ||
        object1.bx + object1.bwidth < object2.x ||
        object1.by > object2.y + object2.height ||
        object1.by + object1.bheight < object2.y) {
        return false
    }
    else {
        return true
    }
}

function load_assets(assets, callback) {
    let num_assets = assets.length
    let loaded = function () {
        console.log("loaded")
        num_assets = num_assets - 1
        if (num_assets === 0) {
            callback()
        }
    }

    for (let asset of assets) {
        let element = asset.var
        if (element instanceof HTMLImageElement) {
            console.log("img")
            element.addEventListener("load", loaded, false)
        }
        else if (element instanceof HTMLAudioElement) {
            console.log("audio")
            element.addEventListener("canplaythrough", loaded, false)
        }
        element.src = asset.url
    }

}
