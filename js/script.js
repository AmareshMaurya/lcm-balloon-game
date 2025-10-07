document.addEventListener("DOMContentLoaded", () => {

  // 🧮 Utility functions
  function gcd(a,b){ return b===0 ? a : gcd(b, a % b); }
  function lcm(a,b){ return (a*b)/gcd(a,b); }

  // 🎯 DOM Elements
  const num1El = document.getElementById("num1");
  const num2El = document.getElementById("num2");
  const gameArea = document.getElementById("game-area");
  const resultEl = document.getElementById("result");
  const startBtn = document.getElementById("start-btn");
  const scoreEl = document.getElementById("score");
  const speedSelect = document.getElementById("speed");

  // 🧩 Create Stop Button
  const stopBtn = document.createElement("button");
  stopBtn.textContent = "Stop Game";
  stopBtn.id = "stop-btn";
  stopBtn.style.marginLeft = "10px";
  startBtn.insertAdjacentElement("afterend", stopBtn);

  // 🎮 Game Variables
  let score = 0;
  let currentLCM = null;
  let balloonInterval = null;
  let gameRunning = false;
  let speedMultiplier = 1;

  // 🔊 Sounds
  const popSound = new Audio("assets/pop.mp3");
  const wrongSound = new Audio("assets/wrong.mp3");

  // 🎚 Speed Control
  speedSelect.addEventListener("change", updateSpeed);
  function updateSpeed() {
    const v = speedSelect.value;
    if (v === "slow") speedMultiplier = 1.5;
    else if (v === "fast") speedMultiplier = 0.6;
    else speedMultiplier = 1;
  }

  // ▶️ Start Game
  startBtn.addEventListener("click", () => {
    if (gameRunning) return;
    score = 0;
    scoreEl.textContent = `Score: ${score}`;
    startBtn.disabled = true;
    gameRunning = true;
    resultEl.textContent = "";
    newRound();
    startSpawning();
  });

  // ⏹ Stop Game
  stopBtn.addEventListener("click", () => {
    if (!gameRunning) return;
    clearInterval(balloonInterval);
    balloonInterval = null;
    gameRunning = false;
    startBtn.disabled = false;
    resultEl.textContent = "⏸️ Game Stopped!";
    resultEl.style.color = "orange";
  });

  // 🚀 Start Balloon Spawning
  function startSpawning() {
    clearInterval(balloonInterval);
    balloonInterval = setInterval(() => {
      if (gameRunning) spawnBalloon();
    }, 1200); // spawn every 1.2 seconds
  }

  // 🎯 Create New Question
  function newRound(){
    resultEl.textContent = "";
    gameArea.innerHTML = "";

    const n1 = Math.floor(Math.random()*8)+2;
    const n2 = Math.floor(Math.random()*8)+2;
    currentLCM = lcm(n1, n2);

    num1El.textContent = n1;
    num2El.textContent = n2;
  }

  // 🎈 Create a Balloon
  function spawnBalloon(){
    if (!gameRunning) return;

    const value = randomValue();
    const b = document.createElement("div");
    b.className = "balloon";
    b.textContent = value;

    // random left position
    const areaRect = gameArea.getBoundingClientRect();
    const areaWidth = areaRect.width;
    const balloonWidth = 70;
    const left = Math.random() * (areaWidth - balloonWidth);
    b.style.left = `${left}px`;

    // animation speed
    const dur = (7 + Math.random()*3) * speedMultiplier;
    b.style.animationDuration = `${dur}s`;

    b.addEventListener("click", () => handleClick(b, value));
    gameArea.appendChild(b);

    // remove when out of view
    setTimeout(() => {
      if (b.parentElement) b.remove();
    }, dur * 1000);
  }

  // 🎲 Generate Balloon Value (sometimes correct)
  function randomValue() {
    const random = Math.random();
    if (random < 0.25) return currentLCM; // 25% correct chance
    return Math.floor(Math.random()*60)+2;
  }

  // 🖱 Handle Balloon Click
  function handleClick(balloon, value){
    if (value === currentLCM) {
      // ✅ Correct
      resultEl.textContent = "🎉 Correct!";
      resultEl.style.color = "green";
      score++;
      scoreEl.textContent = `Score: ${score}`;
      balloon.classList.add("blast");

      try { popSound.currentTime = 0; popSound.play(); } catch(e){}
      setTimeout(()=> balloon.remove(), 400);

      // New round
      setTimeout(newRound, 1000);
    } else {
      // ❌ Wrong
      resultEl.textContent = "❌ Try again!";
      resultEl.style.color = "red";
      try { wrongSound.currentTime = 0; wrongSound.play(); } catch(e){}
      balloon.classList.add("wrong");
      setTimeout(()=> balloon.classList.remove("wrong"), 350);
    }
  }

});
