const playButton = document.querySelector('#play-button');
const coinButton = document.querySelector('#coin-button');
const creditsCount = document.querySelector('#credits-count');
const comboScore = document.querySelector('#combo-score');
const machineStatus = document.querySelector('#machine-status');

let credits = 3;
let combo = 1280;

function updateMachine() {
  creditsCount.textContent = credits;
  comboScore.textContent = combo.toLocaleString();

  if (credits === 0) {
    machineStatus.textContent = 'INSERT COIN';
  } else if (combo > 3000) {
    machineStatus.textContent = 'MEGA COMBO!';
  } else {
    machineStatus.textContent = 'READY PLAYER 1';
  }
}

playButton.addEventListener('click', () => {
  if (credits === 0) {
    credits = 3;
    combo = 1280;
    updateMachine();
    return;
  }

  credits -= 1;
  combo += Math.floor(Math.random() * 900) + 250;
  updateMachine();
});

coinButton.addEventListener('click', () => {
  credits = 3;
  updateMachine();
});

updateMachine();
