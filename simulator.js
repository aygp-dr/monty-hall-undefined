class MontyHallSimulator {
    constructor() {
        this.ambigResults = null;
        this.standardResults = null;
        this.comparisonChart = null;
        this.creditsChart = null;
        
        this.initializeEventListeners();
        this.initializeCharts();
        this.updateDecisionMatrix(3);
    }
    
    initializeEventListeners() {
        document.getElementById('run-ambig').addEventListener('click', () => this.runAmbiguousSimulation());
        document.getElementById('run-standard').addEventListener('click', () => this.runStandardSimulation());
        
        document.getElementById('ambig-doors').addEventListener('change', (e) => {
            this.updateDecisionMatrix(parseInt(e.target.value));
        });
        
        document.getElementById('standard-doors').addEventListener('change', (e) => {
            this.updateDecisionMatrix(parseInt(e.target.value));
        });
    }
    
    initializeCharts() {
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e2e8f0' }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: '#334155' }
                },
                y: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: '#334155' }
                }
            }
        };
        
        const comparisonCtx = document.getElementById('comparison-chart').getContext('2d');
        this.comparisonChart = new Chart(comparisonCtx, {
            type: 'bar',
            data: {
                labels: ['Times Asked (%)', 'Win Rate (%)', 'Avg Credits/Game'],
                datasets: [
                    {
                        label: 'Ambiguous',
                        data: [0, 0, 0],
                        backgroundColor: '#ef4444'
                    },
                    {
                        label: 'Standard',
                        data: [0, 0, 0],
                        backgroundColor: '#10b981'
                    }
                ]
            },
            options: chartOptions
        });
        
        const creditsCtx = document.getElementById('credits-chart').getContext('2d');
        this.creditsChart = new Chart(creditsCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Ambiguous Credits',
                        data: [],
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.1
                    },
                    {
                        label: 'Standard Credits',
                        data: [],
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.1
                    }
                ]
            },
            options: {
                ...chartOptions,
                scales: {
                    ...chartOptions.scales,
                    x: {
                        ...chartOptions.scales.x,
                        title: {
                            display: true,
                            text: 'Game Number',
                            color: '#94a3b8'
                        }
                    },
                    y: {
                        ...chartOptions.scales.y,
                        title: {
                            display: true,
                            text: 'Credits',
                            color: '#94a3b8'
                        }
                    }
                }
            }
        });
    }
    
    updateDecisionMatrix(doors) {
        const deviationCost = Math.ceil(doors / 2);
        
        // Ambiguous probabilities
        document.getElementById('ambig-goat-prob').textContent = `${((doors-1)/doors * 100).toFixed(1)}%`;
        document.getElementById('ambig-car-stay-prob').textContent = `${(1/doors * 100).toFixed(1)}%`;
        document.getElementById('ambig-car-switch-prob').textContent = `${(1/doors * 100).toFixed(1)}%`;
        document.getElementById('ambig-switch-penalty').textContent = `-${10 + deviationCost}`;
        
        // Standard probabilities (assuming switch strategy)
        document.getElementById('standard-goat-stay-prob').textContent = `${((doors-1)/doors * 100).toFixed(1)}%`;
        document.getElementById('standard-goat-switch-prob').textContent = `${((doors-1)/doors * 100).toFixed(1)}%`;
        document.getElementById('standard-car-stay-prob').textContent = `${(1/doors * 100).toFixed(1)}%`;
        document.getElementById('standard-car-switch-prob').textContent = `${(1/doors * 100).toFixed(1)}%`;
    }
    
    runAmbiguousSimulation() {
        const doors = parseInt(document.getElementById('ambig-doors').value);
        const strategy = document.getElementById('ambig-strategy').value;
        const numGames = parseInt(document.getElementById('ambig-games').value);
        
        const results = this.simulateAmbiguous(doors, strategy, numGames);
        this.ambigResults = results;
        
        this.updateStats('ambig', results);
        this.updateLog('ambig', results.log);
        this.updateCharts();
    }
    
    runStandardSimulation() {
        const doors = parseInt(document.getElementById('standard-doors').value);
        const strategy = document.getElementById('standard-strategy').value;
        const numGames = parseInt(document.getElementById('standard-games').value);
        
        const results = this.simulateStandard(doors, strategy, numGames);
        this.standardResults = results;
        
        this.updateStats('standard', results);
        this.updateLog('standard', results.log);
        this.updateCharts();
    }
    
    simulateAmbiguous(doors, strategy, numGames) {
        let credits = 100;
        let wins = 0;
        let timesAsked = 0;
        let gamesPlayed = 0;
        const creditHistory = [100];
        const log = [];
        const deviationCost = Math.ceil(doors / 2);
        
        for (let i = 0; i < numGames && credits >= 10; i++) {
            gamesPlayed++;
            credits -= 10; // Entry fee
            
            const carPosition = Math.floor(Math.random() * doors);
            const playerChoice = Math.floor(Math.random() * doors);
            
            if (playerChoice === carPosition) {
                // Asked to decide
                timesAsked++;
                
                let action = strategy;
                if (strategy === 'optimal') {
                    action = 'stay'; // Optimal is to stay when asked
                }
                
                if (action === 'stay') {
                    wins++;
                    credits += 10;
                    log.push({
                        game: gamesPlayed,
                        type: 'win',
                        message: `Game ${gamesPlayed}: Asked to decide, stayed and won! (+10)`
                    });
                } else {
                    // Switch loses and costs deviation penalty if not your strategy
                    if (strategy === 'stay') {
                        credits -= deviationCost;
                    }
                    log.push({
                        game: gamesPlayed,
                        type: 'loss',
                        message: `Game ${gamesPlayed}: Asked to decide, switched and lost (-${strategy === 'stay' ? deviationCost : 0})`
                    });
                }
            } else {
                // Immediate failure
                log.push({
                    game: gamesPlayed,
                    type: 'loss',
                    message: `Game ${gamesPlayed}: Door opened showing goat (immediate loss)`
                });
            }
            
            creditHistory.push(credits);
        }
        
        return {
            gamesPlayed,
            wins,
            timesAsked,
            askRate: timesAsked / gamesPlayed,
            winRate: wins / gamesPlayed,
            finalCredits: credits,
            netChange: credits - 100,
            creditHistory,
            log: log.slice(-10) // Last 10 entries
        };
    }
    
    simulateStandard(doors, strategy, numGames) {
        let credits = 100;
        let wins = 0;
        const creditHistory = [100];
        const log = [];
        
        for (let i = 0; i < numGames && credits >= 10; i++) {
            credits -= 10; // Entry fee
            
            const carPosition = Math.floor(Math.random() * doors);
            const playerChoice = Math.floor(Math.random() * doors);
            
            // In standard Monty Hall, you always get to decide
            let action = strategy;
            if (strategy === 'random') {
                action = Math.random() < 0.5 ? 'stay' : 'switch';
            }
            
            const won = (playerChoice === carPosition && action === 'stay') ||
                       (playerChoice !== carPosition && action === 'switch');
            
            if (won) {
                wins++;
                credits += 10;
                log.push({
                    game: i + 1,
                    type: 'win',
                    message: `Game ${i + 1}: ${action === 'stay' ? 'Stayed' : 'Switched'} and won! (+10)`
                });
            } else {
                log.push({
                    game: i + 1,
                    type: 'loss',
                    message: `Game ${i + 1}: ${action === 'stay' ? 'Stayed' : 'Switched'} and lost`
                });
            }
            
            creditHistory.push(credits);
        }
        
        return {
            gamesPlayed: Math.min(numGames, i + 1),
            wins,
            timesAsked: Math.min(numGames, i + 1), // Always asked in standard
            askRate: 1.0,
            winRate: wins / Math.min(numGames, i + 1),
            finalCredits: credits,
            netChange: credits - 100,
            creditHistory,
            log: log.slice(-10)
        };
    }
    
    updateStats(type, results) {
        const statsContainer = document.getElementById(`${type}-stats`);
        const statCards = statsContainer.querySelectorAll('.stat-value');
        
        statCards[0].textContent = results.gamesPlayed;
        statCards[1].textContent = `${results.timesAsked} (${(results.askRate * 100).toFixed(1)}%)`;
        statCards[2].textContent = `${(results.winRate * 100).toFixed(1)}%`;
        statCards[3].textContent = results.netChange > 0 ? `+${results.netChange}` : results.netChange;
        
        // Color code based on value
        statCards[2].className = results.winRate > 0.4 ? 'stat-value positive' : 'stat-value negative';
        statCards[3].className = results.netChange >= 0 ? 'stat-value positive' : 'stat-value negative';
    }
    
    updateLog(type, logEntries) {
        const logContainer = document.getElementById(`${type}-log`);
        logContainer.innerHTML = '';
        
        logEntries.forEach(entry => {
            const div = document.createElement('div');
            div.className = `log-entry log-${entry.type}`;
            div.textContent = entry.message;
            logContainer.appendChild(div);
        });
        
        logContainer.scrollTop = logContainer.scrollHeight;
    }
    
    updateCharts() {
        if (!this.ambigResults || !this.standardResults) return;
        
        // Update comparison chart
        this.comparisonChart.data.datasets[0].data = [
            this.ambigResults.askRate * 100,
            this.ambigResults.winRate * 100,
            this.ambigResults.netChange / this.ambigResults.gamesPlayed
        ];
        
        this.comparisonChart.data.datasets[1].data = [
            this.standardResults.askRate * 100,
            this.standardResults.winRate * 100,
            this.standardResults.netChange / this.standardResults.gamesPlayed
        ];
        
        this.comparisonChart.update();
        
        // Update credits chart
        const maxGames = Math.max(
            this.ambigResults.creditHistory.length,
            this.standardResults.creditHistory.length
        );
        
        this.creditsChart.data.labels = Array.from({length: maxGames}, (_, i) => i);
        this.creditsChart.data.datasets[0].data = this.ambigResults.creditHistory;
        this.creditsChart.data.datasets[1].data = this.standardResults.creditHistory;
        
        this.creditsChart.update();
    }
}

// Initialize simulator when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MontyHallSimulator();
});