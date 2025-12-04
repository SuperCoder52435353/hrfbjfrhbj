/**
 * =============================================
 * ULTIMATE ENGLISH MASTER - APPLICATION CORE
 * Version: 2.0 Professional
 * All Features: Reading, Games, Tests, AI, Admin
 * =============================================
 */

// ========== INITIALIZE APP ========== //
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Ultimate English Master v2.0 Starting...');
    Auth.init();
    initParticles();
    console.log('✅ App Initialized Successfully!');
});

// ========== PARTICLES BACKGROUND ========== //
function initParticles() {
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    for (let i = 0; i < 80; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fill();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ========== READING MODULE ========== //
const ReadingModule = {
    currentLevel: 'beginner',
    currentStory: null,
    answers: {},
    
    init() {
        this.loadStories('beginner');
    },
    
    loadStories(level) {
        this.currentLevel = level;
        const stories = DataHelpers.getStoriesByLevel(level);
        
        if (!stories || stories.length === 0) {
            document.getElementById('readingContent').innerHTML = `
                <p style="text-align: center; padding: 60px; color: #6c757d;">
                    📚 No stories available yet. More content coming soon!
                </p>
            `;
            return;
        }
        
        let html = `
            <div style="margin-bottom: 30px;">
                <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;">
                    <button onclick="ReadingModule.loadStories('beginner')" class="btn" style="flex: 1; min-width: 120px;">🌱 Beginner</button>
                    <button onclick="ReadingModule.loadStories('b1')" class="btn" style="flex: 1; min-width: 120px;">📗 B1</button>
                    <button onclick="ReadingModule.loadStories('b2')" class="btn" style="flex: 1; min-width: 120px;">📘 B2</button>
                    <button onclick="ReadingModule.loadStories('c1')" class="btn" style="flex: 1; min-width: 120px;">📙 C1</button>
                    <button onclick="ReadingModule.loadStories('c2')" class="btn" style="flex: 1; min-width: 120px;">🏆 C2</button>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;">
        `;
        
        stories.forEach(story => {
            const badge = story.type === 'short' ? '📄 Short' : '📜 Long';
            const preview = story.text.substring(0, 120) + '...';
            
            html += `
                <div style="background: white; padding: 25px; border-radius: 16px; box-shadow: 0 5px 15px rgba(0,0,0,0.08); cursor: pointer; transition: transform 0.3s;"
                     onclick="ReadingModule.openStory('${story.id}')"
                     onmouseover="this.style.transform='translateY(-5px)'"
                     onmouseout="this.style.transform='translateY(0)'">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                        <h3 style="margin: 0; font-size: 18px;">${story.title}</h3>
                        <span style="background: #e3f2fd; color: #2196f3; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">${badge}</span>
                    </div>
                    <p style="color: #6c757d; font-size: 14px; line-height: 1.6;">${preview}</p>
                    <div style="margin-top: 15px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: #667eea; font-size: 12px;">📖 ${story.wordCount} words</span>
                        <span style="color: #667eea; font-size: 12px;">❓ ${story.questions?.length || 0} questions</span>
                    </div>
                </div>
            `;
        });
        
        html += `</div></div>`;
        document.getElementById('readingContent').innerHTML = html;
    },
    
    openStory(storyId) {
        const stories = DataHelpers.getStoriesByLevel(this.currentLevel);
        const story = stories.find(s => s.id === storyId);
        
        if (!story) {
            showNotification('Story not found!', 'error');
            return;
        }
        
        this.currentStory = story;
        this.answers = {};
        
        let html = `
            <div style="background: white; padding: 40px; border-radius: 20px; max-width: 800px; margin: 0 auto; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                <button onclick="ReadingModule.loadStories('${this.currentLevel}')" style="margin-bottom: 20px; padding: 10px 20px; background: #f8f9fa; border: none; border-radius: 8px; cursor: pointer;">← Back to Stories</button>
                
                <h2 style="margin-bottom: 20px;">${story.title}</h2>
                <div style="background: #f8f9fa; padding: 3px 12px; border-radius: 12px; display: inline-block; margin-bottom: 20px;">
                    <span>${story.type === 'short' ? '📄 Short' : '📜 Long'} • ${story.wordCount} words • ${story.level}</span>
                </div>
                
                <div style="font-size: 18px; line-height: 1.8; margin-bottom: 40px;">${story.text}</div>
                
                <div style="border-top: 2px solid #f8f9fa; padding-top: 30px;">
                    <h3 style="margin-bottom: 20px;">📝 Comprehension Questions</h3>
        `;
        
        if (story.questions && story.questions.length > 0) {
            story.questions.forEach((q, index) => {
                html += `
                    <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin-bottom: 20px;" id="question_${index}">
                        <div style="font-weight: 600; margin-bottom: 15px;">${index + 1}. ${q.q}</div>
                        <div style="display: grid; gap: 10px;">
                `;
                
                q.options.forEach((opt, optIndex) => {
                    html += `
                        <button onclick="ReadingModule.checkAnswer(${index}, ${optIndex})" 
                                style="padding: 15px; text-align: left; background: white; border: 2px solid #e9ecef; border-radius: 10px; cursor: pointer; transition: all 0.3s;"
                                onmouseover="this.style.borderColor='#667eea'"
                                onmouseout="this.style.borderColor='#e9ecef'">
                            ${String.fromCharCode(65 + optIndex)}) ${opt}
                        </button>
                    `;
                });
                
                html += `
                        </div>
                        <div id="result_${index}" style="margin-top: 15px; padding: 15px; border-radius: 10px; display: none;"></div>
                    </div>
                `;
            });
            
            html += `
                <button onclick="ReadingModule.completeReading()" 
                        style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 20px;">
                    Complete Reading
                </button>
            `;
        }
        
        html += `</div></div>`;
        document.getElementById('readingContent').innerHTML = html;
    },
    
    checkAnswer(questionIndex, selectedOption) {
        const question = this.currentStory.questions[questionIndex];
        const isCorrect = selectedOption === question.answer;
        
        this.answers[questionIndex] = {
            selected: selectedOption,
            correct: isCorrect
        };
        
        const buttons = document.querySelectorAll(`#question_${questionIndex} button`);
        buttons.forEach((btn, idx) => {
            btn.disabled = true;
            btn.style.cursor = 'not-allowed';
            
            if (idx === question.answer) {
                btn.style.background = '#00d4aa';
                btn.style.color = 'white';
                btn.style.borderColor = '#00d4aa';
            }
            if (idx === selectedOption && !isCorrect) {
                btn.style.background = '#ff5252';
                btn.style.color = 'white';
                btn.style.borderColor = '#ff5252';
            }
        });
        
        const resultDiv = document.getElementById(`result_${questionIndex}`);
        resultDiv.style.display = 'block';
        
        if (isCorrect) {
            resultDiv.style.background = '#e8f5e9';
            resultDiv.style.color = '#00d4aa';
            resultDiv.innerHTML = `<strong>✓ Correct!</strong><br>${question.explanation}`;
        } else {
            resultDiv.style.background = '#ffebee';
            resultDiv.style.color = '#ff5252';
            resultDiv.innerHTML = `<strong>✗ Wrong!</strong><br>${question.explanation}<br>Correct answer: ${question.options[question.answer]}`;
        }
        
        showNotification(isCorrect ? 'Correct! ✓' : 'Wrong! ✗', isCorrect ? 'success' : 'error');
    },
    
    completeReading() {
        const totalQuestions = this.currentStory.questions?.length || 0;
        const answeredCount = Object.keys(this.answers).length;
        
        if (answeredCount < totalQuestions) {
            showNotification(`Please answer all ${totalQuestions} questions!`, 'warning');
            return;
        }
        
        const correctCount = Object.values(this.answers).filter(a => a.correct).length;
        const percentage = Math.round((correctCount / totalQuestions) * 100);
        
        // Update user progress
        if (APP.currentUser) {
            const users = Storage.load(APP.config.usersKey, []);
            const userIndex = users.findIndex(u => u.id === APP.currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].profile.readingsCompleted++;
                users[userIndex].profile.points += correctCount * 10;
                Storage.save(APP.config.usersKey, users);
                APP.currentUser = users[userIndex];
            }
        }
        
        showNotification(`Reading Complete! Score: ${correctCount}/${totalQuestions} (${percentage}%)`, 'success');
        
        setTimeout(() => {
            this.loadStories(this.currentLevel);
        }, 2000);
    }
};

// ========== WORD GAME MODULE ========== //
const WordGameModule = {
    state: {
        level: 'beginner',
        count: 30,
        currentIndex: 0,
        correct: 0,
        wrong: 0,
        words: [],
        direction: 'en-uz'
    },
    
    init() {
        this.showSetup();
    },
    
    showSetup() {
        const html = `
            <div style="background: white; padding: 50px; border-radius: 20px; max-width: 700px; margin: 0 auto; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                <h2 style="text-align: center; margin-bottom: 40px;">🎮 Select Game Options</h2>
                
                <h3 style="margin-bottom: 15px;">Choose Level:</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 15px; margin-bottom: 30px;">
                    ${['beginner', 'b1', 'b2', 'c1', 'c2'].map(level => `
                        <button onclick="WordGameModule.selectLevel('${level}')" 
                                style="padding: 20px; border: 2px solid #e9ecef; background: white; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s;">
                            ${level === 'beginner' ? '🌱 Beginner' : level === 'b1' ? '📗 B1' : level === 'b2' ? '📘 B2' : level === 'c1' ? '📙 C1' : '🏆 C2'}
                        </button>
                    `).join('')}
                </div>
                
                <h3 style="margin-bottom: 15px;">Select Word Count:</h3>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 30px;">
                    ${[20, 30, 45].map(count => `
                        <button onclick="WordGameModule.selectCount(${count})" 
                                style="padding: 20px; border: 2px solid #e9ecef; background: white; border-radius: 12px; cursor: pointer; font-weight: 600;">
                            ${count} Words
                        </button>
                    `).join('')}
                </div>
                
                <button onclick="WordGameModule.startGame()" 
                        style="width: 100%; padding: 18px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 12px; font-size: 18px; font-weight: 600; cursor: pointer;">
                    🎯 Start Game
                </button>
            </div>
        `;
        
        document.getElementById('wordGameContent').innerHTML = html;
    },
    
    selectLevel(level) {
        this.state.level = level;
        event.target.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        event.target.style.color = 'white';
        event.target.style.borderColor = 'transparent';
    },
    
    selectCount(count) {
        this.state.count = count;
        event.target.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        event.target.style.color = 'white';
        event.target.style.borderColor = 'transparent';
    },
    
    startGame() {
        const allWords = DataHelpers.getVocabularyByLevel(this.state.level);
        
        if (!allWords || allWords.length === 0) {
            showNotification('No words available for this level!', 'error');
            return;
        }
        
        this.state.words = allWords.sort(() => 0.5 - Math.random()).slice(0, this.state.count);
        this.state.currentIndex = 0;
        this.state.correct = 0;
        this.state.wrong = 0;
        
        this.showQuestion();
    },
    
    showQuestion() {
        if (this.state.currentIndex >= this.state.words.length) {
            this.showResults();
            return;
        }
        
        const word = this.state.words[this.state.currentIndex];
        this.state.direction = Math.random() > 0.5 ? 'en-uz' : 'uz-en';
        
        const question = this.state.direction === 'en-uz' ? word.en : word.uz;
        const correctAnswer = this.state.direction === 'en-uz' ? word.uz : word.en;
        
        // Generate wrong options
        const allWords = DataHelpers.getVocabularyByLevel(this.state.level);
        const wrongOptions = allWords
            .filter(w => {
                const ans = this.state.direction === 'en-uz' ? w.uz : w.en;
                return ans !== correctAnswer;
            })
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(w => this.state.direction === 'en-uz' ? w.uz : w.en);
        
        const options = [...wrongOptions, correctAnswer].sort(() => 0.5 - Math.random());
        
        const html = `
            <div style="background: white; padding: 40px; border-radius: 20px; max-width: 700px; margin: 0 auto; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: #667eea;">${this.state.currentIndex + 1}</div>
                        <div style="font-size: 12px; color: #6c757d;">Question</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: #00d4aa;">${this.state.correct}</div>
                        <div style="font-size: 12px; color: #6c757d;">Correct</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: #ff5252;">${this.state.wrong}</div>
                        <div style="font-size: 12px; color: #6c757d;">Wrong</div>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 60px 40px; border-radius: 20px; text-align: center; margin-bottom: 30px;">
                    <div style="font-size: 48px; font-weight: 700; margin-bottom: 15px;">${question}</div>
                    <div style="font-size: 16px; opacity: 0.9;">${this.state.direction === 'en-uz' ? 'English → Uzbek' : 'Uzbek → English'}</div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;" id="optionsContainer">
                    ${options.map(opt => `
                        <button onclick="WordGameModule.checkAnswer('${opt.replace(/'/g, "\\'")}', '${correctAnswer.replace(/'/g, "\\'")}')}"
                                style="padding: 20px; border: 2px solid #e9ecef; background: white; border-radius: 12px; cursor: pointer; font-size: 18px; transition: all 0.3s;"
                                onmouseover="this.style.borderColor='#667eea'"
                                onmouseout="this.style.borderColor='#e9ecef'">
                            ${opt}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.getElementById('wordGameContent').innerHTML = html;
    },
    
    checkAnswer(selected, correct) {
        const isCorrect = selected === correct;
        
        if (isCorrect) {
            this.state.correct++;
            showNotification('Correct! ✓', 'success');
        } else {
            this.state.wrong++;
            showNotification(`Wrong! Correct: ${correct}`, 'error');
        }
        
        setTimeout(() => {
            this.state.currentIndex++;
            this.showQuestion();
        }, 1500);
    },
    
    showResults() {
        const percentage = Math.round((this.state.correct / this.state.words.length) * 100);
        
        // Update user progress
        if (APP.currentUser) {
            const users = Storage.load(APP.config.usersKey, []);
            const userIndex = users.findIndex(u => u.id === APP.currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].profile.wordsLearned += this.state.correct;
                users[userIndex].profile.points += this.state.correct * 5;
                Storage.save(APP.config.usersKey, users);
                APP.currentUser = users[userIndex];
            }
        }
        
        const html = `
            <div style="background: white; padding: 60px; border-radius: 20px; max-width: 600px; margin: 0 auto; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
                <div style="font-size: 80px; margin-bottom: 20px;">🎉</div>
                <h2 style="margin-bottom: 20px;">Game Complete!</h2>
                <div style="font-size: 48px; font-weight: 700; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 15px;">
                    ${this.state.correct}/${this.state.words.length}
                </div>
                <div style="font-size: 24px; color: #6c757d; margin-bottom: 40px;">${percentage}% Correct</div>
                
                <button onclick="WordGameModule.showSetup()" 
                        style="width: 100%; padding: 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; margin-bottom: 10px;">
                    Play Again
                </button>
                <button onclick="showPage('dashboardPage')" 
                        style="width: 100%; padding: 16px; background: #f8f9fa; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer;">
                    Back to Dashboard
                </button>
            </div>
        `;
        
        document.getElementById('wordGameContent').innerHTML = html;
    }
};

// ========== LOGOUT FUNCTION ========== //
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        Auth.logout();
    }
}

console.log('✅ App Core Loaded - All Modules Ready!');