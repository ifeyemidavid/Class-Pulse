
    (function(){
        "use strict";

        // State
        let currentView = 'join';
        let studentName = 'Alex Rivera';
        let roomCode = 'SCI2024';
        let pollInterval;
        let timerInterval;
        let timerValue = 30;
        let answersLocked = false;
        let charts = {};

        const contentDiv = document.getElementById('contentArea');
        const syncSpan = document.querySelector('#syncIndicator span');

        // Polling simulation
        function startPolling() {
            if(pollInterval) clearInterval(pollInterval);
            pollInterval = setInterval(() => {
                syncSpan.innerHTML = '<i class="fas fa-sync-alt fa-spin me-1"></i>Syncing';
                setTimeout(() => {
                    if(currentView === 'lobby') updateLobbyStats();
                    if(currentView === 'live') updateLiveStats();
                    syncSpan.innerHTML = '<i class="fas fa-check-circle me-1" style="color:#2ecc71;"></i>Live';
                }, 200);
            }, 2500);
        }

        // Render views
        function renderView(view) {
            currentView = view;
            stopTimer();
            destroyCharts();
            let html = '';
            
            switch(view) {
                case 'join': html = renderJoinPage(); break;
                case 'lobby': html = renderLobbyPage(); break;
                case 'answer': html = renderAnswerPage(); break;
                case 'result': html = renderResultPage(); break;
                case 'teacher': html = renderTeacherDashboard(); break;
                case 'creator': html = renderSessionCreator(); break;
                case 'live': html = renderTeacherLive(); break;
                case 'ai': html = renderAIAnalytics(); break;
            }
            
            contentDiv.innerHTML = html;
            
            // Post-render initialization
            if(view === 'answer') initAnswerTimer();
            if(view === 'live') initLiveCharts();
            if(view === 'ai') initAnalyticsCharts();
            if(view === 'teacher') initTeacherCharts();
            
            // Update active nav
            document.querySelectorAll('[data-view]').forEach(btn => {
                btn.classList.remove('btn-glow', 'btn-soft');
                if(btn.dataset.view === view) {
                    btn.classList.add('btn-glow');
                } else {
                    btn.classList.add('btn-soft');
                }
            });
        }


        // 1. JOIN PAGE 
        function renderJoinPage() {
            return `
                <div class="idea-card">
                    <div class="d-flex align-items-center mb-3">
                        <i class="fas fa-door-open fa-2x me-3 gradient-text"></i>
                        <h3 class="mb-0 fw-bold">Join Session</h3>
                    </div>
                    
                    <!-- IDEA 1: Recent rooms / QR scanner hint -->
                    <div class="mb-3">
                        <div class="d-flex gap-2 mb-2">
                            <span class="feature-tag"><i class="far fa-clock me-1"></i>Recent: PHYS101</span>
                            <span class="feature-tag"><i class="fas fa-qrcode me-1"></i>Scan QR</span>
                            <span class="feature-tag"><i class="fas fa-link me-1"></i>Paste link</span>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-semibold mb-2">📝 Room Code</label>
                        <div class="input-group">
                            <input type="text" id="roomInput" class="input-idea" value="${roomCode}" placeholder="Enter 6-digit code">
                            <button class="btn-soft px-3" id="randomRoomBtn" title="Generate demo room"><i class="fas fa-dice"></i></button>
                        </div>
                        <small class="text-secondary">Try: MATH2024, BIO101, PHYS2025</small>
                    </div>
                    
                    <div class="mb-3">
                        <label class="fw-semibold mb-2">👤 Your Name</label>
                        <input type="text" id="nameInput" class="input-idea" value="${studentName}" placeholder="How should we call you?">
                        <div class="mt-2 d-flex gap-2">
                            <span class="feature-tag"><i class="fas fa-user-graduate"></i> Student</span>
                            <span class="feature-tag"><i class="fas fa-user-tie"></i> Guest</span>
                        </div>
                    </div>
                    
                    <!-- IDEA 2: Quick join with camera -->
                    <button class="btn-glow w-100 mb-3" id="joinBtn">
                        <i class="fas fa-rocket me-2"></i>Join Classroom Instantly
                    </button>
                    
                    <div class="row g-2">
                        <div class="col-6">
                            <button class="btn-soft w-100" id="cameraJoinBtn">
                                <i class="fas fa-camera me-1"></i>Camera
                            </button>
                        </div>
                        <div class="col-6">
                            <button class="btn-soft w-100" id="pasteJoinBtn">
                                <i class="fas fa-paste me-1"></i>Paste
                            </button>
                        </div>
                    </div>
                    
                    <!-- IDEA 3: Session preview -->
                    <div class="mt-3 p-3 bg-white bg-opacity-50 rounded-4">
                        <small class="fw-semibold">📊 Today's sessions near you:</small>
                        <div class="d-flex justify-content-between mt-1">
                            <span>Physics 101 · 24 online</span>
                            <span class="text-primary">Join →</span>
                        </div>
                        <div class="d-flex justify-content-between">
                            <span>Chemistry Lab · 18 online</span>
                            <span class="text-primary">Join →</span>
                        </div>
                    </div>
                </div>
            `;
        }

        // 2. LOBBY 
        function renderLobbyPage() {
            return `
                <div class="idea-card">
                    <div class="text-center mb-3">
                        <div class="position-relative d-inline-block">
                            <i class="fas fa-user-circle fa-4x gradient-text"></i>
                            <span class="position-absolute bottom-0 end-0 bg-success rounded-circle p-1" style="width:12px;height:12px;"></span>
                        </div>
                        <h3 class="fw-bold mt-2">${studentName}</h3>
                        <span class="idea-badge"><i class="fas fa-users me-1"></i><span id="lobbyCount">14</span> waiting</span>
                    </div>
                    
                    <!-- IDEA 4: Icebreaker / pre-quiz -->
                    <div class="bg-white bg-opacity-50 rounded-4 p-3 mb-3">
                        <div class="d-flex align-items-center">
                            <i class="fas fa-lightbulb fa-2x me-3" style="color:#FDCB6E;"></i>
                            <div>
                                <strong>🎯 Warm-up poll</strong>
                                <p class="mb-0 small">What's your confidence level today?</p>
                                <div class="btn-group mt-2 w-100" role="group">
                                    <button class="btn-soft btn-sm">😊 High</button>
                                    <button class="btn-soft btn-sm">🤔 Medium</button>
                                    <button class="btn-soft btn-sm">😰 Low</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 5: Teacher message / countdown -->
                    <div class="alert bg-gradient text-white mb-3" style="background: linear-gradient(105deg, #6C5CE7, #a78bfa);">
                        <i class="fas fa-bullhorn me-2"></i>
                        <strong>Teacher:</strong> "Starting in 2 minutes, get ready!"
                    </div>
                    
                    <!-- IDEA 6: Participant avatars -->
                    <div class="mb-3">
                        <label class="fw-semibold">👥 Participants (14)</label>
                        <div class="d-flex flex-wrap gap-2 mt-2">
                            <span class="feature-tag"><i class="fas fa-crown text-warning"></i> You</span>
                            <span class="feature-tag">Maria G.</span>
                            <span class="feature-tag">James K.</span>
                            <span class="feature-tag">Sofia L.</span>
                            <span class="feature-tag">+10 others</span>
                        </div>
                    </div>
                    
                    <!-- Navigation to all flows -->
                    <div class="d-flex flex-wrap gap-2 mt-3">
                        <button class="btn-soft flex-fill" data-nav="answer"><i class="fas fa-play"></i> Start Quiz</button>
                        <button class="btn-soft flex-fill" data-nav="result"><i class="fas fa-medal"></i> Results</button>
                        <button class="btn-soft flex-fill" data-nav="teacher"><i class="fas fa-chalkboard"></i> Teacher</button>
                        <button class="btn-soft flex-fill" data-nav="creator"><i class="fas fa-edit"></i> Create</button>
                        <button class="btn-soft flex-fill" data-nav="live"><i class="fas fa-chart-bar"></i> Live</button>
                        <button class="btn-soft flex-fill" data-nav="ai"><i class="fas fa-microchip"></i> AI</button>
                    </div>
                    
                    <!-- IDEA 7: Session info card -->
                    <div class="mt-3 small text-secondary">
                        <i class="fas fa-info-circle me-1"></i> Room: ${roomCode} · Duration: ~15 min · Questions: 5
                    </div>
                </div>
            `;
        }

        // 3. ANSWER PAGE 
        function renderAnswerPage() {
            return `
                <div class="idea-card">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <span class="idea-badge mb-2 d-inline-block">Question 3/5</span>
                            <h4 class="fw-bold">What is the powerhouse of the cell?</h4>
                        </div>
                        <span class="badge bg-warning bg-opacity-25 p-2">Medium</span>
                    </div>
                    
                    <!-- Timer enhanced -->
                    <div class="mt-3">
                        <div class="d-flex justify-content-between">
                            <span><i class="far fa-clock me-1"></i>Time remaining</span>
                            <span class="fw-bold" id="timerDisplay">30s</span>
                        </div>
                        <div class="progress-idea mt-1">
                            <div class="progress-fill" id="timerProgress" style="width:100%"></div>
                        </div>
                    </div>
                    
                    <!-- Options with rich feedback -->
                    <div class="mt-4" id="optionsContainer">
                        <button class="btn-soft w-100 mb-2 text-start p-3 option-btn" data-opt="0">
                            <span class="fw-bold me-2">A</span> Nucleus
                        </button>
                        <button class="btn-soft w-100 mb-2 text-start p-3 option-btn" data-opt="1">
                            <span class="fw-bold me-2">B</span> Mitochondria
                        </button>
                        <button class="btn-soft w-100 mb-2 text-start p-3 option-btn" data-opt="2">
                            <span class="fw-bold me-2">C</span> Ribosome
                        </button>
                        <button class="btn-soft w-100 mb-2 text-start p-3 option-btn" data-opt="3">
                            <span class="fw-bold me-2">D</span> Golgi body
                        </button>
                    </div>
                    
                    <!-- IDEA 8: Hint system -->
                    <div class="mt-3">
                        <button class="btn-soft btn-sm" id="hintBtn">
                            <i class="fas fa-lightbulb me-1" style="color:#FDCB6E;"></i>Need a hint? (2 left)
                        </button>
                        <span class="feature-tag ms-2" id="hintDisplay"></span>
                    </div>
                    
                    <!-- Enhanced confusion meter -->
                    <div class="mt-4">
                        <label class="fw-semibold mb-2">🤔 How do you feel?</label>
                        <div class="confusion-meter">
                            <button class="btn-soft flex-fill confusion-btn" data-conf="got">
                                <i class="far fa-smile"></i> Got it
                            </button>
                            <button class="btn-soft flex-fill confusion-btn" data-conf="unsure">
                                <i class="far fa-meh"></i> Unsure
                            </button>
                            <button class="btn-soft flex-fill confusion-btn" data-conf="lost">
                                <i class="far fa-frown"></i> Lost
                            </button>
                        </div>
                    </div>
                    
                    <!-- IDEA 9: Quick reactions + note taking -->
                    <div class="d-flex gap-2 mt-3">
                        <button class="btn-soft px-3 emoji-btn">👍</button>
                        <button class="btn-soft px-3 emoji-btn">👏</button>
                        <button class="btn-soft px-3 emoji-btn">🤔</button>
                        <button class="btn-soft px-3 emoji-btn">😕</button>
                        <button class="btn-soft ms-auto" id="noteBtn">
                            <i class="far fa-sticky-note"></i> Note
                        </button>
                    </div>
                    
                    <!-- IDEA 10: Live class pulse -->
                    <div class="mt-3 small text-secondary">
                        <i class="fas fa-users me-1"></i> 18 students answered · Class confidence: 72%
                    </div>
                    
                    <div id="feedbackMessage" class="mt-3"></div>
                </div>
            `;
        }

        // 4. RESULT PAGE 
        function renderResultPage() {
            return `
                <div class="idea-card">
                    <div class="text-center mb-3">
                        <i class="fas fa-trophy fa-3x mb-2" style="color:#FDCB6E;"></i>
                        <h2 class="fw-bold">Great work, ${studentName}!</h2>
                        <div class="display-4 fw-bold gradient-text">860 pts</div>
                        <span class="idea-badge">🏆 Rank #3 of 24</span>
                    </div>
                    
                    <!-- IDEA 11: Performance breakdown -->
                    <div class="row g-3 mb-3">
                        <div class="col-4 text-center">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2">
                                <i class="fas fa-check-circle text-success"></i>
                                <div class="fw-bold">4/5</div>
                                <small>Correct</small>
                            </div>
                        </div>
                        <div class="col-4 text-center">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2">
                                <i class="fas fa-clock text-primary"></i>
                                <div class="fw-bold">12.3s</div>
                                <small>Avg time</small>
                            </div>
                        </div>
                        <div class="col-4 text-center">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2">
                                <i class="fas fa-chart-line text-info"></i>
                                <div class="fw-bold">+15%</div>
                                <small>Improvement</small>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Leaderboard with animations -->
                    <h5 class="fw-bold mb-2">🏅 Class Leaderboard</h5>
                    <div class="mb-3">
                        <div class="d-flex align-items-center p-2 rounded-3 mb-1" style="background: linear-gradient(90deg, rgba(253,203,110,0.3), transparent);">
                            <span class="fw-bold me-3">🥇 1</span> Maria Garcia <span class="ms-auto fw-bold">1240</span>
                        </div>
                        <div class="d-flex align-items-center p-2 rounded-3 mb-1" style="background: linear-gradient(90deg, rgba(192,192,192,0.2), transparent);">
                            <span class="fw-bold me-3">🥈 2</span> James Kim <span class="ms-auto fw-bold">1180</span>
                        </div>
                        <div class="d-flex align-items-center p-2 rounded-3 mb-1" style="background: linear-gradient(90deg, rgba(205,127,50,0.2), transparent);">
                            <span class="fw-bold me-3">🥉 3</span> You <span class="ms-auto fw-bold">860</span>
                        </div>
                        <div class="d-flex align-items-center p-2">4. Sofia Lee <span class="ms-auto">840</span></div>
                        <div class="d-flex align-items-center p-2">5. Liam Nguyen <span class="ms-auto">790</span></div>
                    </div>
                    
                    <!-- IDEA 12: Personalized feedback -->
                    <div class="alert border-0 mb-3" style="background: rgba(108,92,231,0.1);">
                        <i class="fas fa-lightbulb me-2"></i>
                        <strong>AI Insight:</strong> You excel in biology! Review cell structure for mastery.
                    </div>
                    
                    <!-- IDEA 13: Badges earned -->
                    <div class="mb-3">
                        <label class="fw-semibold">🎖️ Badges Earned</label>
                        <div class="d-flex gap-2 mt-2">
                            <span class="feature-tag"><i class="fas fa-bolt"></i> Speed Demon</span>
                            <span class="feature-tag"><i class="fas fa-brain"></i> Bio Expert</span>
                            <span class="feature-tag"><i class="fas fa-users"></i> Top 10%</span>
                        </div>
                    </div>
                    
                    <button class="btn-glow w-100" data-nav="lobby">
                        <i class="fas fa-redo me-2"></i>Back to Lobby
                    </button>
                </div>
            `;
        }

        // 5. TEACHER DASHBOARD
        function renderTeacherDashboard() {
            return `
                <div class="idea-card">
                    <div class="d-flex justify-content-between align-items-center">
                        <h3 class="fw-bold">📚 My Classes</h3>
                        <button class="btn-soft btn-sm" id="createClassBtn"><i class="fas fa-plus"></i> New</button>
                    </div>
                    
                    <!-- IDEA 14: Quick stats overview -->
                    <div class="row g-2 my-3">
                        <div class="col-4">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2 text-center">
                                <div class="fw-bold fs-5">24</div>
                                <small>Active</small>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2 text-center">
                                <div class="fw-bold fs-5">78%</div>
                                <small>Avg Score</small>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="bg-white bg-opacity-50 rounded-4 p-2 text-center">
                                <div class="fw-bold fs-5">4.8</div>
                                <small>Rating</small>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 15: Session cards with actions -->
                    <div class="mb-3">
                        <div class="bg-white bg-opacity-50 rounded-4 p-3 mb-2">
                            <div class="d-flex justify-content-between">
                                <div>
                                    <h5 class="mb-1">Physics 101</h5>
                                    <small><i class="fas fa-users me-1"></i>24 students · <i class="far fa-clock"></i> 10:30 AM</small>
                                </div>
                                <div>
                                    <span class="badge bg-success">Live</span>
                                </div>
                            </div>
                            <div class="mt-2">
                                <button class="btn-soft btn-sm me-1" data-nav="live">📊 Monitor</button>
                                <button class="btn-soft btn-sm me-1">📝 Edit</button>
                                <button class="btn-soft btn-sm">📈 Report</button>
                            </div>
                        </div>
                        
                        <div class="bg-white bg-opacity-50 rounded-4 p-3 mb-2">
                            <div class="d-flex justify-content-between">
                                <div>
                                    <h5 class="mb-1">Chemistry Lab</h5>
                                    <small><i class="fas fa-users me-1"></i>18 students · Tomorrow 2PM</small>
                                </div>
                                <span class="badge bg-secondary">Scheduled</span>
                            </div>
                        </div>
                        
                        <div class="bg-white bg-opacity-50 rounded-4 p-3">
                            <div class="d-flex justify-content-between">
                                <div>
                                    <h5 class="mb-1">Biology Review</h5>
                                    <small><i class="fas fa-users me-1"></i>32 students · Completed</small>
                                </div>
                                <span class="badge bg-info">Analyze</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 16: Upcoming schedule -->
                    <div class="mt-3">
                        <label class="fw-semibold">📅 Upcoming</label>
                        <div class="d-flex mt-2 p-2 bg-white bg-opacity-50 rounded-4">
                            <div class="text-center me-3">
                                <div class="fw-bold">15</div>
                                <small>MON</small>
                            </div>
                            <div>
                                <strong>Physics Midterm Review</strong>
                                <div class="small">24 students enrolled</div>
                            </div>
                        </div>
                    </div>
                    
                    <button class="btn-soft w-100 mt-3" data-nav="lobby">← Back to Lobby</button>
                </div>
            `;
        }

        // 6. SESSION CREATOR 
        function renderSessionCreator() {
            return `
                <div class="idea-card">
                    <h3 class="fw-bold mb-3">✏️ Create New Session</h3>
                    
                    <div class="mb-3">
                        <input type="text" class="input-idea" placeholder="Session Title" value="Biology 101 - Cell Structure">
                    </div>
                    
                    <!-- IDEA 17: AI generation options -->
                    <div class="bg-white bg-opacity-50 rounded-4 p-3 mb-3">
                        <div class="d-flex align-items-center mb-2">
                            <i class="fas fa-robot fa-2x me-3 gradient-text"></i>
                            <div>
                                <strong>🤖 AI Question Generator</strong>
                                <p class="mb-0 small">Upload notes, paste text, or enter topic</p>
                            </div>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn-soft flex-fill" id="uploadNotesBtn">
                                <i class="fas fa-upload"></i> Upload PDF
                            </button>
                            <button class="btn-soft flex-fill" id="pasteTextBtn">
                                <i class="fas fa-paste"></i> Paste Text
                            </button>
                            <button class="btn-soft flex-fill" id="topicGenBtn">
                                <i class="fas fa-lightbulb"></i> Topic
                            </button>
                        </div>
                    </div>
                    
                    <!-- IDEA 18: Question bank with drag-drop -->
                    <div class="mb-3">
                        <label class="fw-semibold">📋 Questions (3)</label>
                        <div class="bg-white bg-opacity-50 rounded-4 p-2">
                            <div class="d-flex align-items-center p-2 border-bottom">
                                <i class="fas fa-grip-lines me-3 text-secondary"></i>
                                <span class="flex-fill">1. What is the powerhouse of the cell?</span>
                                <div>
                                    <button class="btn-soft btn-sm me-1"><i class="fas fa-edit"></i></button>
                                    <button class="btn-soft btn-sm"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="d-flex align-items-center p-2 border-bottom">
                                <i class="fas fa-grip-lines me-3 text-secondary"></i>
                                <span class="flex-fill">2. Which organelle contains DNA?</span>
                                <div>
                                    <button class="btn-soft btn-sm me-1"><i class="fas fa-edit"></i></button>
                                    <button class="btn-soft btn-sm"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="d-flex align-items-center p-2">
                                <i class="fas fa-grip-lines me-3 text-secondary"></i>
                                <span class="flex-fill">3. What is the function of ribosomes?</span>
                                <div>
                                    <button class="btn-soft btn-sm me-1"><i class="fas fa-edit"></i></button>
                                    <button class="btn-soft btn-sm"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        </div>
                        <button class="btn-soft w-100 mt-2" id="addQuestionBtn">
                            <i class="fas fa-plus-circle me-1"></i>Add Question
                        </button>
                    </div>
                    
                    <!-- IDEA 19: Session settings -->
                    <div class="mb-3">
                        <label class="fw-semibold">⚙️ Settings</label>
                        <div class="row g-2">
                            <div class="col-6">
                                <select class="input-idea">
                                    <option>Timer: 30 seconds</option>
                                    <option>45 seconds</option>
                                    <option>60 seconds</option>
                                </select>
                            </div>
                            <div class="col-6">
                                <select class="input-idea">
                                    <option>Points: 100 per Q</option>
                                    <option>200 per Q</option>
                                    <option>Variable</option>
                                </select>
                            </div>
                        </div>
                        <div class="mt-2">
                            <label class="d-flex align-items-center">
                                <input type="checkbox" checked> Show correct answer immediately
                            </label>
                            <label class="d-flex align-items-center">
                                <input type="checkbox" checked> Allow answer changes
                            </label>
                            <label class="d-flex align-items-center">
                                <input type="checkbox"> Enable leaderboard during session
                            </label>
                        </div>
                    </div>
                    
                    <!-- IDEA 20: Preview and launch -->
                    <div class="d-flex gap-2">
                        <button class="btn-soft flex-fill" id="previewBtn">
                            <i class="fas fa-eye"></i> Preview
                        </button>
                        <button class="btn-glow flex-fill" id="launchSessionBtn">
                            <i class="fas fa-rocket"></i> Launch Session
                        </button>
                    </div>
                    
                    <button class="btn-soft w-100 mt-3" data-nav="lobby">← Back</button>
                </div>
            `;
        }

        // 7. TEACHER LIVE 
        function renderTeacherLive() {
            return `
                <div class="idea-card">
                    <div class="d-flex justify-content-between">
                        <div>
                            <h3 class="fw-bold">📊 Live: Physics 101</h3>
                            <span class="idea-badge"><i class="fas fa-users"></i> 24 active</span>
                        </div>
                        <button class="btn-soft btn-sm" id="refreshLiveBtn">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                    
                    <!-- IDEA 21: Real-time response chart -->
                    <div class="mt-3">
                        <label class="fw-semibold">📈 Response Distribution</label>
                        <div class="bg-white bg-opacity-50 rounded-4 p-2">
                            <canvas id="liveResponseChart" height="150"></canvas>
                        </div>
                    </div>
                    
                    <!-- IDEA 22: Student progress tracker -->
                    <div class="mt-3">
                        <div class="d-flex justify-content-between">
                            <label class="fw-semibold">👨‍🎓 Student Progress</label>
                            <span>18/24 answered</span>
                        </div>
                        <div class="progress-idea mt-1">
                            <div class="progress-fill" style="width:75%"></div>
                        </div>
                        <div class="mt-2" style="max-height:200px;overflow-y:auto;">
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-circle text-success me-1"></i>Maria G.</span>
                                <span>✓ Answered (12s)</span>
                            </div>
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-circle text-success me-1"></i>James K.</span>
                                <span>✓ Answered (8s)</span>
                            </div>
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-circle text-warning me-1"></i>Sofia L.</span>
                                <span>⏳ Thinking</span>
                            </div>
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-circle text-warning me-1"></i>Liam N.</span>
                                <span>⏳ Not started</span>
                            </div>
                            <div class="d-flex justify-content-between p-2">
                                <span><i class="fas fa-circle text-danger me-1"></i>Emma W.</span>
                                <span>❓ Confused</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 23: Confusion heatmap -->
                    <div class="mt-3">
                        <label class="fw-semibold">🔥 Confusion Meter</label>
                        <div class="bg-white bg-opacity-50 rounded-4 p-3">
                            <div class="d-flex align-items-center mb-2">
                                <span style="width:80px;">Got it</span>
                                <div class="progress-idea flex-fill mx-2">
                                    <div class="progress-fill bg-success" style="width:45%"></div>
                                </div>
                                <span>45%</span>
                            </div>
                            <div class="d-flex align-items-center mb-2">
                                <span style="width:80px;">Unsure</span>
                                <div class="progress-idea flex-fill mx-2">
                                    <div class="progress-fill bg-warning" style="width:30%"></div>
                                </div>
                                <span>30%</span>
                            </div>
                            <div class="d-flex align-items-center">
                                <span style="width:80px;">Lost</span>
                                <div class="progress-idea flex-fill mx-2">
                                    <div class="progress-fill bg-danger" style="width:25%"></div>
                                </div>
                                <span>25%</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 24: Quick actions -->
                    <div class="d-flex gap-2 mt-4">
                        <button class="btn-glow flex-fill" id="nextQuestionBtn">
                            <i class="fas fa-forward"></i> Next Question
                        </button>
                        <button class="btn-soft flex-fill" id="pauseSessionBtn">
                            <i class="fas fa-pause"></i> Pause
                        </button>
                        <button class="btn-soft flex-fill" id="endSessionLiveBtn">
                            <i class="fas fa-stop"></i> End
                        </button>
                    </div>
                    
                    <!-- IDEA 25: Quick message to class -->
                    <div class="mt-3">
                        <div class="input-group">
                            <input type="text" class="input-idea" placeholder="Send message to class...">
                            <button class="btn-soft">Send</button>
                        </div>
                    </div>
                    
                    <button class="btn-soft w-100 mt-3" data-nav="lobby">← Lobby</button>
                </div>
            `;
        }

        // 8. AI ANALYTICS 
        function renderAIAnalytics() {
            return `
                <div class="idea-card">
                    <div class="d-flex align-items-center mb-3">
                        <i class="fas fa-brain fa-2x me-3 gradient-text"></i>
                        <h3 class="fw-bold mb-0">AI Learning Analytics</h3>
                    </div>
                    
                    <!-- IDEA 26: Performance overview -->
                    <div class="bg-white bg-opacity-50 rounded-4 p-3 mb-3">
                        <canvas id="scoreDistributionChart" height="120"></canvas>
                    </div>
                    
                    <!-- IDEA 27: Key metrics -->
                    <div class="row g-2 mb-3">
                        <div class="col-6">
                            <div class="bg-white bg-opacity-50 rounded-4 p-3">
                                <small>Class Average</small>
                                <div class="fw-bold fs-4">76.5%</div>
                                <span class="text-success">↑ 5.2%</span>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="bg-white bg-opacity-50 rounded-4 p-3">
                                <small>Participation</small>
                                <div class="fw-bold fs-4">92%</div>
                                <span class="text-success">↑ 8%</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 28: Weak topics identification -->
                    <div class="mb-3">
                        <label class="fw-semibold">🎯 Topics Needing Review</label>
                        <div class="bg-white bg-opacity-50 rounded-4 p-3">
                            <div class="d-flex align-items-center mb-2">
                                <span class="badge bg-danger me-2">Priority 1</span>
                                <span>Cell Division (42% mastery)</span>
                                <i class="fas fa-chevron-right ms-auto"></i>
                            </div>
                            <div class="d-flex align-items-center mb-2">
                                <span class="badge bg-warning me-2">Priority 2</span>
                                <span>DNA Replication (58% mastery)</span>
                                <i class="fas fa-chevron-right ms-auto"></i>
                            </div>
                            <div class="d-flex align-items-center">
                                <span class="badge bg-info me-2">Priority 3</span>
                                <span>Protein Synthesis (65% mastery)</span>
                                <i class="fas fa-chevron-right ms-auto"></i>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 29: Student performance list -->
                    <div class="mb-3">
                        <label class="fw-semibold">📋 Students Needing Support</label>
                        <div class="bg-white bg-opacity-50 rounded-4 p-2">
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-exclamation-triangle text-warning me-2"></i>Emma Wilson</span>
                                <span>58% · Cell Division</span>
                            </div>
                            <div class="d-flex justify-content-between p-2 border-bottom">
                                <span><i class="fas fa-exclamation-triangle text-warning me-2"></i>David Chen</span>
                                <span>62% · Multiple topics</span>
                            </div>
                            <div class="d-flex justify-content-between p-2">
                                <span><i class="fas fa-info-circle text-info me-2"></i>Sophia Martinez</span>
                                <span>68% · DNA Replication</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- IDEA 30: AI Recommendations -->
                    <div class="alert border-0 mb-3" style="background: linear-gradient(105deg, rgba(108,92,231,0.1), rgba(253,203,110,0.1));">
                        <i class="fas fa-robot me-2"></i>
                        <strong>AI Recommendation:</strong> Review cell division with interactive diagrams. Schedule remedial session for 5 students.
                    </div>
                    
                    <!-- IDEA 31: Trend analysis -->
                    <div class="mb-3">
                        <canvas id="trendAnalysisChart" height="100"></canvas>
                    </div>
                    
                    <div class="d-flex gap-2">
                        <button class="btn-glow flex-fill">
                            <i class="fas fa-file-pdf"></i> Export Report
                        </button>
                        <button class="btn-soft flex-fill" data-nav="lobby">
                            <i class="fas fa-arrow-left"></i> Lobby
                        </button>
                    </div>
                </div>
            `;
        }

        // Helper functions
        function stopTimer() {
            if(timerInterval) clearInterval(timerInterval);
        }

        function destroyCharts() {
            Object.values(charts).forEach(chart => { if(chart) chart.destroy(); });
            charts = {};
        }

        function initAnswerTimer() {
            stopTimer();
            timerValue = 30;
            const timerDisplay = document.getElementById('timerDisplay');
            const progressBar = document.getElementById('timerProgress');
            
            timerInterval = setInterval(() => {
                if(timerValue <= 0) {
                    stopTimer();
                    answersLocked = true;
                    document.querySelectorAll('.option-btn').forEach(btn => btn.disabled = true);
                    document.getElementById('feedbackMessage').innerHTML = '<div class="alert alert-info">⏰ Time\'s up! Correct answer: Mitochondria</div>';
                    return;
                }
                timerValue--;
                if(timerDisplay) timerDisplay.textContent = timerValue + 's';
                if(progressBar) progressBar.style.width = (timerValue/30 * 100) + '%';
            }, 1000);
        }

        function initLiveCharts() {
            const ctx = document.getElementById('liveResponseChart')?.getContext('2d');
            if(ctx) {
                charts.live = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['A', 'B', 'C', 'D'],
                        datasets: [{
                            label: 'Responses',
                            data: [5, 12, 4, 3],
                            backgroundColor: ['#6C5CE7', '#8B74F7', '#FDCB6E', '#FFB347']
                        }]
                    }
                });
            }
        }

        function initAnalyticsCharts() {
            const scoreCtx = document.getElementById('scoreDistributionChart')?.getContext('2d');
            if(scoreCtx) {
                charts.score = new Chart(scoreCtx, {
                    type: 'bar',
                    data: {
                        labels: ['0-60', '61-70', '71-80', '81-90', '91-100'],
                        datasets: [{
                            data: [3, 6, 8, 5, 2],
                            backgroundColor: '#6C5CE7'
                        }]
                    }
                });
            }
            
            const trendCtx = document.getElementById('trendAnalysisChart')?.getContext('2d');
            if(trendCtx) {
                charts.trend = new Chart(trendCtx, {
                    type: 'line',
                    data: {
                        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                        datasets: [{
                            label: 'Class Average',
                            data: [68, 72, 75, 78],
                            borderColor: '#6C5CE7',
                            tension: 0.3
                        }]
                    }
                });
            }
        }

        function initTeacherCharts() {
            // Placeholder for teacher dashboard charts
        }

        function updateLobbyStats() {
            const countEl = document.getElementById('lobbyCount');
            if(countEl) {
                let current = parseInt(countEl.textContent) || 14;
                countEl.textContent = Math.min(30, current + Math.floor(Math.random()*2));
            }
        }

        function updateLiveStats() {
            if(charts.live) {
                charts.live.data.datasets[0].data = [
                    Math.floor(Math.random()*10),
                    Math.floor(Math.random()*15),
                    Math.floor(Math.random()*8),
                    Math.floor(Math.random()*6)
                ];
                charts.live.update();
            }
        }

        // Event delegation
        document.addEventListener('click', (e) => {
            // Navigation
            const navBtn = e.target.closest('[data-nav]');
            if(navBtn) {
                renderView(navBtn.dataset.nav);
                return;
            }
            
            // View switching
            const viewBtn = e.target.closest('[data-view]');
            if(viewBtn) {
                renderView(viewBtn.dataset.view);
                return;
            }
            
            // Join button
            if(e.target.id === 'joinBtn') {
                const nameInput = document.getElementById('nameInput');
                if(nameInput && nameInput.value.trim()) {
                    studentName = nameInput.value.trim();
                }
                renderView('lobby');
            }
            
            // Hint button
            if(e.target.id === 'hintBtn' || e.target.closest('#hintBtn')) {
                document.getElementById('hintDisplay').textContent = '💡 Hint: It produces energy for the cell';
            }
            
            // Option selection
            if(e.target.classList.contains('option-btn') && !answersLocked) {
                document.querySelectorAll('.option-btn').forEach(btn => {
                    btn.classList.remove('btn-glow');
                    btn.classList.add('btn-soft');
                });
                e.target.classList.remove('btn-soft');
                e.target.classList.add('btn-glow');
                selectedAnswer = e.target.dataset.opt;
            }
            
            // Confusion buttons
            if(e.target.classList.contains('confusion-btn') || e.target.closest('.confusion-btn')) {
                const btn = e.target.closest('.confusion-btn');
                document.querySelectorAll('.confusion-btn').forEach(b => {
                    b.classList.remove('btn-glow');
                    b.classList.add('btn-soft');
                });
                btn.classList.remove('btn-soft');
                btn.classList.add('btn-glow');
            }
            
            // Modal triggers
            if(e.target.id === 'randomRoomBtn') {
                const rooms = ['MATH101', 'PHYS2025', 'CHEM303', 'BIO404', 'CS505'];
                document.getElementById('roomInput').value = rooms[Math.floor(Math.random()*rooms.length)];
            }
        });

        // Initialize
        startPolling();
        renderView('join');
    })();