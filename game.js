// 游戏配置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 设置画布大小
canvas.width = 800;
canvas.height = 500;

// 游戏状态
let gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    level: 1,
    gameOver: false
};

// 玩家对象
const player = {
    x: 100,
    y: 350,
    width: 32,
    height: 32,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 12,
    isJumping: false,
    color: '#FF0000'
};

// 重力
const gravity = 0.5;
const groundLevel = canvas.height - 100;

// 平台数组
let platforms = [];
let enemies = [];
let coins = [];

// 键盘输入
const keys = {
    left: false,
    right: false,
    space: false
};

// 初始化关卡
function initLevel() {
    platforms = [
        // 地面平台
        { x: 0, y: groundLevel + 50, width: canvas.width, height: 50, color: '#8B4513' },
        // 浮空平台
        { x: 200, y: 400, width: 120, height: 20, color: '#228B22' },
        { x: 400, y: 320, width: 120, height: 20, color: '#228B22' },
        { x: 600, y: 250, width: 120, height: 20, color: '#228B22' },
        { x: 300, y: 180, width: 150, height: 20, color: '#228B22' },
        { x: 100, y: 280, width: 100, height: 20, color: '#228B22' }
    ];

    enemies = [
        { x: 250, y: 368, width: 30, height: 30, velocityX: 2, color: '#800080' },
        { x: 450, y: 288, width: 30, height: 30, velocityX: -2, color: '#800080' },
        { x: 650, y: 218, width: 30, height: 30, velocityX: 2, color: '#800080' }
    ];

    coins = [
        { x: 260, y: 360, width: 20, height: 20, collected: false },
        { x: 460, y: 280, width: 20, height: 20, collected: false },
        { x: 660, y: 210, width: 20, height: 20, collected: false },
        { x: 350, y: 140, width: 20, height: 20, collected: false },
        { x: 150, y: 240, width: 20, height: 20, collected: false }
    ];

    player.x = 100;
    player.y = 350;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isJumping = false;
}

// 绘制玩家
function drawPlayer() {
    // 绘制马里奥（简化版）
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // 帽子
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(player.x + 4, player.y, player.width - 8, 8);

    // 脸
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(player.x + 8, player.y + 8, player.width - 16, 12);

    // 眼睛
    ctx.fillStyle = '#000000';
    ctx.fillRect(player.x + 10, player.y + 12, 4, 4);
    ctx.fillRect(player.x + 18, player.y + 12, 4, 4);

    // 身体
    ctx.fillStyle = '#0000FF';
    ctx.fillRect(player.x + 6, player.y + 20, player.width - 12, 12);
}

// 绘制平台
function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = platform.color;
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

        // 添加纹理
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
}

// 绘制敌人
function drawEnemies() {
    enemies.forEach(enemy => {
        // 敌人身体
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // 眼睛
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(enemy.x + 10, enemy.y + 12, 5, 0, Math.PI * 2);
        ctx.arc(enemy.x + 20, enemy.y + 12, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(enemy.x + 10, enemy.y + 12, 2, 0, Math.PI * 2);
        ctx.arc(enemy.x + 20, enemy.y + 12, 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 绘制金币
function drawCoins() {
    coins.forEach(coin => {
        if (!coin.collected) {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(coin.x + coin.width / 2, coin.y + coin.height / 2, coin.width / 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 2;
            ctx.stroke();

            // 金币上的符号
            ctx.fillStyle = '#FFA500';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('$', coin.x + coin.width / 2, coin.y + coin.height / 2 + 4);
        }
    });
}

// 碰撞检测
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 更新玩家
function updatePlayer() {
    // 水平移动
    if (keys.left) {
        player.velocityX = -player.speed;
    } else if (keys.right) {
        player.velocityX = player.speed;
    } else {
        player.velocityX = 0;
    }

    // 跳跃
    if (keys.space && !player.isJumping) {
        player.velocityY = -player.jumpPower;
        player.isJumping = true;
    }

    // 应用重力
    player.velocityY += gravity;

    // 更新位置
    player.x += player.velocityX;
    player.y += player.velocityY;

    // 边界检测
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    // 平台碰撞检测
    let onPlatform = false;
    platforms.forEach(platform => {
        if (checkCollision(player, platform)) {
            // 从上方落到平台上
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.isJumping = false;
                onPlatform = true;
            }
        }
    });

    // 掉出屏幕底部
    if (player.y > canvas.height) {
        loseLife();
    }

    // 金币收集
    coins.forEach(coin => {
        if (!coin.collected && checkCollision(player, coin)) {
            coin.collected = true;
            gameState.score += 100;
            updateScore();
        }
    });

    // 敌人碰撞
    enemies.forEach(enemy => {
        if (checkCollision(player, enemy)) {
            // 从上方跳到敌人头上
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= enemy.y + 10) {
                enemy.y = -100; // 暂时移出屏幕
                gameState.score += 50;
                updateScore();
                player.velocityY = -8; // 弹起
            } else {
                loseLife();
            }
        }
    });
}

// 更新敌人
function updateEnemies() {
    enemies.forEach(enemy => {
        enemy.x += enemy.velocityX;

        // 敌人在平台边缘转向
        platforms.forEach(platform => {
            if (enemy.y + enemy.height >= platform.y &&
                enemy.y + enemy.height <= platform.y + platform.height) {
                if (enemy.x <= platform.x || enemy.x + enemy.width >= platform.x + platform.width) {
                    enemy.velocityX *= -1;
                }
            }
        });

        // 屏幕边界转向
        if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
            enemy.velocityX *= -1;
        }
    });
}

// 失去生命
function loseLife() {
    gameState.lives--;
    updateLives();

    if (gameState.lives <= 0) {
        endGame();
    } else {
        // 重置玩家位置
        player.x = 100;
        player.y = 350;
        player.velocityX = 0;
        player.velocityY = 0;
        player.isJumping = false;
    }
}

// 更新得分显示
function updateScore() {
    document.getElementById('score').textContent = gameState.score;
}

// 更新生命显示
function updateLives() {
    document.getElementById('lives').textContent = gameState.lives;
}

// 更新关卡显示
function updateLevel() {
    document.getElementById('level').textContent = gameState.level;
}

// 结束游戏
function endGame() {
    gameState.isRunning = false;
    gameState.gameOver = true;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('pauseBtn').style.display = 'none';
}

// 绘制背景
function drawBackground() {
    // 天空渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 云朵
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    drawCloud(100, 50);
    drawCloud(300, 80);
    drawCloud(500, 60);
    drawCloud(650, 40);
}

// 绘制云朵
function drawCloud(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.arc(x + 25, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
    ctx.fill();
}

// 游戏循环
function gameLoop() {
    if (!gameState.isRunning || gameState.isPaused) return;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制
    drawBackground();
    drawPlatforms();
    drawCoins();
    drawEnemies();
    drawPlayer();

    // 更新
    updatePlayer();
    updateEnemies();

    // 继续循环
    requestAnimationFrame(gameLoop);
}

// 开始游戏
function startGame() {
    gameState.isRunning = true;
    gameState.isPaused = false;
    gameState.gameOver = false;
    gameState.score = 0;
    gameState.lives = 3;
    gameState.level = 1;

    updateScore();
    updateLives();
    updateLevel();

    initLevel();

    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'inline-block';
    document.getElementById('restartBtn').style.display = 'inline-block';
    document.getElementById('gameOver').style.display = 'none';

    gameLoop();
}

// 暂停游戏
function pauseGame() {
    gameState.isPaused = !gameState.isPaused;
    document.getElementById('pauseBtn').textContent = gameState.isPaused ? '继续' : '暂停';

    if (!gameState.isPaused) {
        gameLoop();
    }
}

// 重新开始
function restartGame() {
    startGame();
}

// 键盘事件
document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'Space') {
        e.preventDefault();
        keys.space = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'Space') keys.space = false;
});

// 按钮事件
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', pauseGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('playAgainBtn').addEventListener('click', () => {
    document.getElementById('gameOver').style.display = 'none';
    startGame();
});

// 初始化显示
updateScore();
updateLives();
updateLevel();
