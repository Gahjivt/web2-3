const canvas=document.getElementById("canvas");
const ctx = canvas.getContext("2d");

//Velicina kanvasa
canvas.height=900;
canvas.width=1300;

let rightPressed=false;
let leftPressed=false;

document.addEventListener('keydown',keyDownHandler);
document.addEventListener('keyup',keyUpHandler);

//provjera pritiska i kada
function keyDownHandler(e){
    if(e.key=='Right' || e.key=='ArrowRight'){
        rightPressed=true;
    }
    else if(e.key=='Left' || e.key=='ArrowLeft') {
        leftPressed=true;
    }
    else if(e.key==' ' && gameOver){
        resetGame(); // nova igra
    }
}

function keyUpHandler(e){
    if(e.key=='Right' || e.key=='ArrowRight'){
        rightPressed=false;
    }
    else if(e.key=='Left' || e.key=='ArrowLeft') {
        leftPressed=false;
    }
}

let score=0;
let highScore=Number(localStorage.getItem("highScore"));
// game ovjer je i win
let gameOver=true;

function resetGame(){
    score=0;
    paddle.x=canvas.width/2-paddle.width/2;
    //loptica na pola palice
    ball.x=paddle.x+paddle.width/2;
    ball.y=canvas.height-paddle.height-ball.radius;
    //45 stupnjeva jer x i y isti
    ball.dx=Math.random()<0.5 ? -BALL_SPEED : BALL_SPEED;
    ball.dy=-BALL_SPEED;
    generateBricks();
    gameOver=false;
    play();
}

//Start screen
function drawStartScreen(){
    ctx.fillStyle='white';
    ctx.textAlign='center';
    ctx.font='bold 36px Verdana, Helvetica';
    ctx.textBaseline='middle';
    ctx.fillText("BREAKOUT",canvas.width/2,canvas.height/2);
    ctx.font='italic bold 18px Verdana, Helvetica';
    ctx.textBaseline='top';
    ctx.fillText("Press SPACE to begin",canvas.width/2,canvas.height/2+18+10);
}

function drawScore(){
    ctx.font='16px Verdana, Helvetica';
    ctx.fillStyle='white';
    ctx.textBaseline='top';
    ctx.textAlign='left';
    ctx.fillText("Score " + score ,20,20);
    ctx.textAlign='right';
    ctx.fillText("High score " + highScore ,canvas.width-100,20);
}

function drawGameOver(){
    ctx.font='bold 40px Verdana, Helvetica';
    ctx.fillStyle='yellow';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText("GAME OVER",canvas.width/2,canvas.height/2);
}

function drawYouWin(){
    ctx.font='bold 40px Verdana, Helvetica';
    ctx.fillStyle='yellow';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText("YOU WIN!",canvas.width/2,canvas.height/2);
}


function movePaddle(){
    if(rightPressed){
        paddle.x+=7;
        if(paddle.x+paddle.width>=canvas.width){
            paddle.x=canvas.width-paddle.width;
        }
    }
    else if(leftPressed){
        paddle.x-=7;
        if(paddle.x <0){
            paddle.x=0;
        }
    }
}


const BALL_SPEED=3;

// definicija loptice, velicine, spawn point, brzina
let ball={
    x:canvas.width/2,
    y:canvas.height - 50,
    dx:Math.random()<0.5 ? -BALL_SPEED : BALL_SPEED,
    dy:-BALL_SPEED,
    radius:7,
    //crta lopticu kao bijeli kvadrat
    draw:function(){
        ctx.beginPath();
        ctx.fillStyle= 'white';
        ctx.rect(this.x-this.radius,this.y-this.radius,this.radius*2,this.radius*2);
        ctx.closePath();
        ctx.fill();
    }
};
//palica: velicina i x polozaj, stoji na dnu canvasa
let paddle={
    height:10,
    width:76,
    x: canvas.width/2-76/2,
    //crta palicu kao svijetlo sivi pravokutnik
    draw:function(){
        ctx.beginPath();
        ctx.rect(this.x,canvas.height-this.height,this.width,this.height)
        ctx.fillStyle= 'lightgrey';
        ctx.closePath();
        ctx.fill();
    }
};

function play(){

    ctx.clearRect(0,0,canvas.width,canvas.height);
    //pozivi crtanje loptice, palice i bricka
    ball.draw();
    paddle.draw();
    drawBricks();
// WIN
    if(score==BRICK_COUNT){
        drawScore();
        drawYouWin();
        gameOver=true;
        return;
    }
    //pomak palice, sudar, ispis
    movePaddle();
    collisionDetection();
    drawScore();
    ball.x+=ball.dx;
    ball.y+=ball.dy;

    //odbijanje od lijevog i desnog ruba
    if(ball.x+ball.radius>canvas.width || ball.x-ball.radius<0){
        ball.dx*=-1;
    }
    //odbijanje od gornjeg ruba
    if(ball.y-ball.radius<0){
        ball.dy*=-1;
    }
//BOUNDE PADDLE
    if(ball.dy>0 && ball.x>=paddle.x && ball.x<=paddle.x+paddle.width && ball.y+ball.radius>=canvas.height-paddle.height){
        console.log("hit");
        ball.dy*=-1;

    }
//GAME OVER
    if(ball.y-ball.radius>canvas.height){
        drawGameOver();
        gameOver=true;
        return;
    }

    //poziv: sljedeci okvir (~60 puta u sekundi)
    requestAnimationFrame(play);

}


//cigle: broj redova i stupaca, ukupan broj (simbolicka konstanta), velicina i razmaci
const brickRowCount=5;
const brickColumnCount = 10;
const BRICK_COUNT=brickRowCount*brickColumnCount;
let brickWidth=60;
let brickHeight=20;
let brickPaddingX=30;
let brickPaddingY=15;
let brickOffsetTop=60;
//pomak lijevo da cigle budu centrirane
let brickOffsetLeft=(canvas.width-(brickColumnCount*brickWidth+(brickColumnCount-1)*brickPaddingX))/2;

let brickColors=["rgb(153,51,0)","rgb(255,0,0)","rgb(255,153,204)","rgb(0,255,0)","rgb(255,255,153)"];

let bricks=[];

// generiranje brickova
function generateBricks(){
    for(let c=0;c<brickColumnCount;c++){
        bricks[c]=[];
        for(let r=0;r<brickRowCount;r++){
            bricks[c][r]={x:0,y:0,status:1};
        }
    }
}
//crta cigle koje jos nisu razbijene i sprema njihov polozaj
function drawBricks(){
    for (let c=0;c<brickColumnCount;c++){
        for (let r=0;r<brickRowCount;r++){
            if(bricks[c][r].status==1){
                let brickX=c*(brickWidth+brickPaddingX)+brickOffsetLeft;
                let brickY=r*(brickHeight+brickPaddingY) + brickOffsetTop;
                bricks[c][r].x= brickX;
                bricks[c][r].y= brickY;
                ctx.beginPath();
                ctx.rect(brickX,brickY,brickWidth,brickHeight);
                ctx.fillStyle=brickColors[r];
                ctx.fill();
                ctx.closePath();
            }

        }
    }
}

function collisionDetection(){
    for(let c=0;c<brickColumnCount;c++){
        for(let r=0;r<brickRowCount;r++){
            let b=bricks[c][r];
            if(b.status==1){
                if(ball.x>=b.x && ball.x<=b.x+ brickWidth && ball.y>=b.y&& ball.y<=b.y+ brickHeight){
                    //pozicija loptice pri udarcu
                    let prevX=ball.x-ball.dx;
                    let prevY=ball.y-ball.dy;
                    let fromSide=prevX<b.x || prevX>b.x+brickWidth; //true false je li udaren s boka
                    let fromTopBottom=prevY<b.y || prevY>b.y+brickHeight; // gore dolje
                    // UDAR U KUT
                    if(fromSide && fromTopBottom){
                        ball.dx*=-1.01;
                        ball.dy*=-1.01;
                    }
                    //UDAR U BOK
                    //else if(fromSide){
                    //    ball.dx*=-1.01;
                    //    ball.dy*=1.01;
                    //}
                    //udar od dolje
                    else{
                        ball.dy*=-1;
                    }
                    //NOTE
                    //Nisam znao kada ste napisali kut, odnosi li se na edge ili kada ste prevodili je doslo do greske pa sam implementirao oboje
                    // lopta ubrza kada je kut i kada je brid
                    b.status=0;
                    score++;
                    if(score>highScore){
                        highScore=score;
                        localStorage.setItem("highScore",highScore);
                    }
                }
            }

        }
    }
}

drawStartScreen();