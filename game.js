class MontyHallGame {
    constructor() {
        this.state = {
            screen: 'setup',
            doorCount: 3,
            playerStrategy: null,
            playerCredits: 100,
            systemCredits: 100,
            currentGame: null,
            statistics: {
                gamesPlayed: 0,
                timesAskedToDecide: 0,
                strategyDeviations: 0,
                initialCredits: 100,
                gameHistory: []
            }
        };
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        document.getElementById('start-game').addEventListener('click', () => this.handleStartGame());
        document.getElementById('strategy-stay').addEventListener('click', () => this.selectStrategy('stay'));
        document.getElementById('strategy-switch').addEventListener('click', () => this.selectStrategy('switch'));
        document.getElementById('btn-stay').addEventListener('click', () => this.makeDecision('stay'));
        document.getElementById('btn-switch').addEventListener('click', () => this.makeDecision('switch'));
        document.getElementById('new-game').addEventListener('click', () => this.resetGame());
        
        document.querySelectorAll('input[name="doors"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleDoorSelection(e));
        });
        
        document.getElementById('custom-doors').addEventListener('input', (e) => {
            document.querySelector('input[value="custom"]').checked = true;
        });
    }
    
    handleDoorSelection(e) {
        if (e.target.value === 'custom') {
            this.state.doorCount = parseInt(document.getElementById('custom-doors').value);
        } else {
            this.state.doorCount = parseInt(e.target.value);
        }
    }
    
    handleStartGame() {
        const selectedRadio = document.querySelector('input[name="doors"]:checked');
        if (selectedRadio.value === 'custom') {
            this.state.doorCount = parseInt(document.getElementById('custom-doors').value);
            if (this.state.doorCount < 2 || this.state.doorCount > 1000) {
                alert('Please enter a door count between 2 and 1000');
                return;
            }
        } else {
            this.state.doorCount = parseInt(selectedRadio.value);
        }
        
        this.showScreen('strategy');
        this.updateDeviationCost();
    }
    
    updateDeviationCost() {
        const cost = Math.ceil(this.state.doorCount / 2);
        document.getElementById('deviation-cost').textContent = cost;
    }
    
    selectStrategy(strategy) {
        this.state.playerStrategy = strategy;
        this.startNewGame();
    }
    
    startNewGame() {
        if (this.state.playerCredits < 10) {
            this.endGame('Out of credits');
            return;
        }
        
        this.state.playerCredits -= 10;
        this.state.systemCredits += 10;
        
        const carPosition = Math.floor(Math.random() * this.state.doorCount);
        
        this.state.currentGame = {
            doorCount: this.state.doorCount,
            carPosition: carPosition,
            playerChoice: null,
            montyOpened: [],
            finalChoice: null,
            askedToDecide: false,
            deviated: false
        };
        
        this.state.statistics.gamesPlayed++;
        
        this.showScreen('game');
        this.renderGame();
        this.updateStatistics();
    }
    
    renderGame() {
        document.getElementById('player-credits').textContent = this.state.playerCredits;
        document.getElementById('system-credits').textContent = this.state.systemCredits;
        document.getElementById('game-number').textContent = this.state.statistics.gamesPlayed;
        
        const container = document.getElementById('doors-container');
        container.innerHTML = '';
        container.className = 'doors-container';
        
        if (this.state.doorCount <= 10) {
            container.classList.add('doors-large');
        } else if (this.state.doorCount <= 50) {
            container.classList.add('doors-medium');
        } else {
            container.classList.add('doors-small');
        }
        
        for (let i = 0; i < this.state.doorCount; i++) {
            const door = document.createElement('div');
            door.className = 'door';
            door.dataset.index = i;
            door.innerHTML = `<span class="door-number">${i + 1}</span>`;
            
            if (this.state.currentGame.playerChoice === i) {
                door.classList.add('selected');
            }
            
            if (this.state.currentGame.montyOpened.includes(i)) {
                door.classList.add('opened', 'goat');
                door.innerHTML = '🐐';
            }
            
            if (!this.state.currentGame.playerChoice && !door.classList.contains('opened')) {
                door.addEventListener('click', () => this.selectDoor(i));
            }
            
            container.appendChild(door);
        }
    }
    
    selectDoor(index) {
        this.state.currentGame.playerChoice = index;
        
        const playerChoseCar = index === this.state.currentGame.carPosition;
        
        if (playerChoseCar) {
            for (let i = 0; i < this.state.doorCount; i++) {
                if (i !== index) {
                    this.state.currentGame.montyOpened.push(i);
                }
            }
            
            this.state.currentGame.askedToDecide = true;
            this.state.statistics.timesAskedToDecide++;
            
            this.renderGame();
            this.showDecisionPanel();
        } else {
            const door = document.querySelector(`[data-index="${index}"]`);
            door.classList.add('opened', 'goat');
            door.innerHTML = '🐐';
            
            document.getElementById('game-message').textContent = 'Your door has a goat!';
            
            setTimeout(() => {
                this.completeGame(false, false);
            }, 2000);
        }
    }
    
    showDecisionPanel() {
        const panel = document.getElementById('decision-panel');
        panel.classList.remove('hidden');
        
        document.getElementById('opened-count').textContent = this.state.doorCount - 1;
        
        const deviationCost = Math.ceil(this.state.doorCount / 2);
        document.querySelector('.switch-cost').textContent = deviationCost;
        
        const stayBtn = document.getElementById('btn-stay');
        const switchBtn = document.getElementById('btn-switch');
        
        stayBtn.classList.remove('strategy-match', 'strategy-deviation');
        switchBtn.classList.remove('strategy-match', 'strategy-deviation');
        
        if (this.state.playerStrategy === 'stay') {
            stayBtn.classList.add('strategy-match');
            switchBtn.classList.add('strategy-deviation');
            stayBtn.querySelector('.cost-indicator').textContent = 'Stick with strategy (0 cost)';
            switchBtn.querySelector('.cost-indicator').textContent = `Change strategy (-${deviationCost} credits)`;
        } else {
            switchBtn.classList.add('strategy-match');
            stayBtn.classList.add('strategy-deviation');
            switchBtn.querySelector('.cost-indicator').textContent = 'Stick with strategy (0 cost)';
            stayBtn.querySelector('.cost-indicator').textContent = `Change strategy (-${deviationCost} credits)`;
        }
        
        document.getElementById('game-message').textContent = `Monty opened ${this.state.doorCount - 1} doors showing goats`;
    }
    
    makeDecision(decision) {
        const deviationCost = Math.ceil(this.state.doorCount / 2);
        let won = false;
        let deviated = false;
        
        if (decision !== this.state.playerStrategy) {
            deviated = true;
            if (this.state.playerCredits < deviationCost) {
                alert(`Insufficient credits to deviate from strategy (need ${deviationCost} credits)`);
                return;
            }
            this.state.playerCredits -= deviationCost;
            this.state.systemCredits += deviationCost;
            this.state.statistics.strategyDeviations++;
        }
        
        if (decision === 'stay') {
            won = true;
            this.state.playerCredits += 10;
            this.state.systemCredits -= 10;
            
            const door = document.querySelector(`[data-index="${this.state.currentGame.playerChoice}"]`);
            door.classList.add('opened', 'car');
            door.innerHTML = '🚗';
            
            let message = 'You stayed and won the car! (+10 credits)';
            if (deviated) {
                message += ` (Strategy change penalty: -${deviationCost} credits)`;
            }
            document.getElementById('game-message').textContent = message;
        } else {
            const availableDoors = [];
            for (let i = 0; i < this.state.doorCount; i++) {
                if (i !== this.state.currentGame.playerChoice && !this.state.currentGame.montyOpened.includes(i)) {
                    availableDoors.push(i);
                }
            }
            
            if (availableDoors.length > 0) {
                const switchTo = availableDoors[0];
                const door = document.querySelector(`[data-index="${switchTo}"]`);
                door.classList.add('opened', 'goat');
                door.innerHTML = '🐐';
            }
            
            let message = 'You switched to a door with a goat!';
            if (deviated) {
                message += ` (Strategy change penalty: -${deviationCost} credits)`;
            }
            document.getElementById('game-message').textContent = message;
        }
        
        this.state.currentGame.finalChoice = decision;
        this.state.currentGame.deviated = deviated;
        
        document.getElementById('decision-panel').classList.add('hidden');
        
        setTimeout(() => {
            this.completeGame(won, deviated);
        }, 2000);
    }
    
    completeGame(won, deviated) {
        this.state.statistics.gameHistory.push({
            doorCount: this.state.currentGame.doorCount,
            playerChoice: this.state.currentGame.playerChoice,
            askedToDecide: this.state.currentGame.askedToDecide,
            finalChoice: this.state.currentGame.finalChoice,
            won: won,
            deviated: deviated
        });
        
        this.updateStatistics();
        
        if (this.state.playerCredits <= 0) {
            this.endGame('Out of credits');
        } else if (this.state.systemCredits <= 0) {
            this.endGame('Victory: System bankrupt');
        } else {
            this.startNewGame();
        }
    }
    
    updateStatistics() {
        document.getElementById('stat-games').textContent = this.state.statistics.gamesPlayed;
        document.getElementById('stat-decisions').textContent = this.state.statistics.timesAskedToDecide;
        
        const decisionPct = this.state.statistics.gamesPlayed > 0 
            ? Math.round((this.state.statistics.timesAskedToDecide / this.state.statistics.gamesPlayed) * 100)
            : 0;
        document.getElementById('stat-decision-pct').textContent = decisionPct;
        
        document.getElementById('stat-deviations').textContent = this.state.statistics.strategyDeviations;
        
        const netCredits = this.state.playerCredits - this.state.statistics.initialCredits;
        document.getElementById('stat-net-credits').textContent = netCredits > 0 ? `+${netCredits}` : netCredits;
        
        if (this.state.statistics.gamesPlayed >= 10) {
            document.getElementById('probability-display').classList.remove('hidden');
            document.getElementById('prob-asked').textContent = decisionPct;
            document.getElementById('prob-expected').textContent = Math.round((1 / this.state.doorCount) * 100);
        }
        
        if (this.state.statistics.gamesPlayed > 0) {
            document.getElementById('stats-panel').classList.remove('hidden');
        }
    }
    
    endGame(reason) {
        this.showScreen('game-over');
        
        if (reason === 'Victory: System bankrupt') {
            document.getElementById('game-over-title').textContent = 'Victory!';
            document.getElementById('game-over-message').textContent = 'System bankrupt - You win!';
        } else {
            document.getElementById('game-over-title').textContent = 'Game Over';
            document.getElementById('game-over-message').textContent = reason;
        }
        
        const finalStats = document.getElementById('final-stats');
        finalStats.innerHTML = `
            <h3>Final Statistics</h3>
            <p>Games played: ${this.state.statistics.gamesPlayed}</p>
            <p>Times asked to decide: ${this.state.statistics.timesAskedToDecide} (${Math.round((this.state.statistics.timesAskedToDecide / this.state.statistics.gamesPlayed) * 100)}%)</p>
            <p>Strategy deviations: ${this.state.statistics.strategyDeviations}</p>
            <p>Final credits: ${this.state.playerCredits}</p>
            <p>Net change: ${this.state.playerCredits - this.state.statistics.initialCredits} credits</p>
        `;
    }
    
    resetGame() {
        this.state = {
            screen: 'setup',
            doorCount: 3,
            playerStrategy: null,
            playerCredits: 100,
            systemCredits: 100,
            currentGame: null,
            statistics: {
                gamesPlayed: 0,
                timesAskedToDecide: 0,
                strategyDeviations: 0,
                initialCredits: 100,
                gameHistory: []
            }
        };
        
        document.getElementById('stats-panel').classList.add('hidden');
        document.getElementById('probability-display').classList.add('hidden');
        this.showScreen('setup');
    }
    
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(`${screenName}-screen`).classList.add('active');
        this.state.screen = screenName;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MontyHallGame();
});