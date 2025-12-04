// 현재 선택된 노래
let currentSong = null;
let quizBlanks = [];

// 현재 재생 중인 오디오 요소
let currentAudioElement = null;

// 가사 시간 동기화 관련 변수
let lyricsLines = [];
let lyricsTiming = [];
let currentLyricsLineIndex = -1;
let lyricsSyncInterval = null;
let syncOffset = 0; // 동기화 오프셋 (밀리초 단위, ms)

// 가사 시간 기록 관련 변수
let timingEditMode = false; // 시간 편집 모드
let currentEditLineIndex = -1; // 현재 편집 중인 줄 인덱스
let tapCount = 0; // 탭 카운터 (0: 시작, 1: 끝)
let recordedTimings = []; // 기록된 시간 데이터

// IndexedDB 관련 변수
let db = null;
const DB_NAME = 'SOENG_AudioDB';
const DB_VERSION = 1;
const STORE_NAME = 'audioFiles';

// 페이지 로드 시 노래 목록 표시
document.addEventListener('DOMContentLoaded', function() {
    initDB().then(() => {
        // 저장된 모든 오디오 파일 삭제 (한 번만 실행)
        const hasDeleted = localStorage.getItem('audioFilesDeleted');
        if (!hasDeleted) {
            deleteAllAudioFiles().then(() => {
                localStorage.setItem('audioFilesDeleted', 'true');
                console.log('모든 오디오 파일이 삭제되었습니다. 이제 직접 오디오 파일을 추가할 수 있습니다.');
            }).catch(() => {
                console.log('오디오 파일 삭제 중 오류가 발생했습니다.');
            });
        } else {
            // 이미 삭제했으면 저장된 오디오 파일 로드
            loadSavedAudioFiles();
        }
        
        displaySongList();
        setupTabs();
        setupFileUpload();
    });
});

// 노래 목록 표시
function displaySongList() {
    const songListContainer = document.getElementById('songList');
    songListContainer.innerHTML = '';

    songs.forEach(song => {
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        const img = document.createElement('img');
        img.className = 'song-cover';
        img.alt = song.title;
        img.src = song.albumCover || '';
        img.onerror = function() {
            // 이미지 로드 실패 시 placeholder 표시
            this.onerror = null; // 무한 루프 방지
            this.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="#667eea" width="200" height="200"/><text fill="white" font-family="Arial" font-size="16" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">${song.title}</text></svg>`);
        };
        
        songCard.innerHTML = '';
        songCard.appendChild(img);
        const h3 = document.createElement('h3');
        h3.textContent = song.title;
        songCard.appendChild(h3);
        const p = document.createElement('p');
        p.textContent = song.artist;
        songCard.appendChild(p);
        songCard.addEventListener('click', () => selectSong(song));
        songListContainer.appendChild(songCard);
    });
}

// 노래 선택
async function selectSong(song) {
    // 이전 오디오 중지
    if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement = null;
    }
    
    currentSong = song;
    document.getElementById('currentSongTitle').textContent = song.title;
    document.getElementById('currentSongArtist').textContent = song.artist;
    
    // 앨범 커버 표시
    const songHeader = document.querySelector('.song-header');
    let albumCoverImg = songHeader.querySelector('.album-cover');
    if (!albumCoverImg) {
        albumCoverImg = document.createElement('img');
        albumCoverImg.className = 'album-cover';
        albumCoverImg.alt = song.title;
        songHeader.insertBefore(albumCoverImg, songHeader.firstChild);
    }
    // 앨범 커버 이미지 설정
    albumCoverImg.src = song.albumCover || '';
    albumCoverImg.onerror = function() {
        // 이미지 로드 실패 시 placeholder 표시
        this.onerror = null; // 무한 루프 방지
        this.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect fill="#667eea" width="300" height="300"/><text fill="white" font-family="Arial" font-size="24" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">${song.title}</text></svg>`);
        console.log('Album cover failed to load, using placeholder:', song.title);
    };
    albumCoverImg.onload = function() {
        // 이미지 로드 성공
        console.log('Album cover loaded:', song.title, albumCoverImg.src);
    };
    
    // HTML5 오디오 플레이어 생성
    const audioContainer = document.getElementById('audioContainer');
    
    // 저장된 오디오 파일이 없으면 IndexedDB에서 불러오기 시도
    let audioUrl = song.audioUrl || song.audioBlobUrl;
    if (!audioUrl) {
        audioUrl = await loadAudioFile(song.id);
        if (audioUrl) {
            song.audioBlobUrl = audioUrl;
        }
    }
    
    if (audioUrl) {
        audioContainer.innerHTML = `
            <audio id="audioPlayer" controls style="width: 100%; max-width: 600px; margin: 0 auto; display: block;">
                <source src="${audioUrl}" type="audio/mpeg">
                <source src="${audioUrl}" type="audio/ogg">
                <source src="${audioUrl}" type="audio/wav">
                브라우저가 오디오 태그를 지원하지 않습니다.
            </audio>
            <div class="audio-info" style="text-align: center; margin-top: 10px; color: #666;">
                <p>재생 속도: <input type="range" id="playbackRate" min="0.5" max="2" step="0.1" value="1" style="width: 200px; vertical-align: middle;">
                <span id="rateValue">1.0x</span></p>
                <p style="margin-top: 10px;">
                    <label style="display: inline-flex; align-items: center; gap: 5px;">
                        <input type="checkbox" id="lyricsSyncToggle" checked>
                        <span>가사 자동 동기화</span>
                    </label>
                </p>
                <p style="margin-top: 10px; font-size: 0.9rem;">
                    동기화 조정 (밀리초): 
                    <input type="number" id="syncOffsetInput" value="0" step="100" min="-10000" max="10000" style="width: 100px; padding: 5px; margin: 0 5px; border: 1px solid #ddd; border-radius: 4px; text-align: center;">
                    <span style="margin: 0 5px;">ms</span>
                    <button class="btn btn-secondary" id="syncBackwardBtn" style="padding: 5px 10px; font-size: 0.85rem; margin: 0 3px;">← -500ms</button>
                    <button class="btn btn-secondary" id="syncForwardBtn" style="padding: 5px 10px; font-size: 0.85rem; margin: 0 3px;">+500ms →</button>
                    <button class="btn btn-secondary" id="resetSyncBtn" style="padding: 5px 10px; font-size: 0.85rem; margin: 0 3px;">초기화</button>
                </p>
            </div>
        `;
        
        currentAudioElement = document.getElementById('audioPlayer');
        
        // 재생 속도 조절
        const playbackRateControl = document.getElementById('playbackRate');
        const rateValue = document.getElementById('rateValue');
        
        playbackRateControl.addEventListener('input', (e) => {
            const rate = parseFloat(e.target.value);
            currentAudioElement.playbackRate = rate;
            rateValue.textContent = rate.toFixed(1) + 'x';
        });
        
        // 가사 동기화 토글
        const lyricsSyncToggle = document.getElementById('lyricsSyncToggle');
        lyricsSyncToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                startLyricsSync();
            } else {
                stopLyricsSync();
            }
        });
        
        // 동기화 조정 입력 필드 및 버튼
        const syncOffsetInput = document.getElementById('syncOffsetInput');
        const syncBackwardBtn = document.getElementById('syncBackwardBtn');
        const syncForwardBtn = document.getElementById('syncForwardBtn');
        const resetSyncBtn = document.getElementById('resetSyncBtn');
        
        // syncOffset 입력 필드 업데이트 함수
        const updateSyncOffsetInput = () => {
            syncOffsetInput.value = syncOffset;
        };
        
        // 초기값 설정
        updateSyncOffsetInput();
        
        // 입력 필드에서 직접 값 변경
        syncOffsetInput.addEventListener('input', (e) => {
            const newValue = parseInt(e.target.value) || 0;
            syncOffset = Math.max(-10000, Math.min(10000, newValue)); // -10000ms ~ 10000ms 제한
            e.target.value = syncOffset;
        });
        
        // 입력 필드에서 Enter 키 또는 포커스 아웃 시 적용
        syncOffsetInput.addEventListener('change', (e) => {
            const newValue = parseInt(e.target.value) || 0;
            syncOffset = Math.max(-10000, Math.min(10000, newValue));
            e.target.value = syncOffset;
        });
        
        // -500ms 버튼
        syncBackwardBtn.addEventListener('click', () => {
            syncOffset = Math.max(-10000, syncOffset - 500);
            updateSyncOffsetInput();
        });
        
        // +500ms 버튼
        syncForwardBtn.addEventListener('click', () => {
            syncOffset = Math.min(10000, syncOffset + 500);
            updateSyncOffsetInput();
        });
        
        // 초기화 버튼
        resetSyncBtn.addEventListener('click', () => {
            syncOffset = 0;
            updateSyncOffsetInput();
        });
        
        // 오디오 메타데이터 로드 후 가사 시간 계산
        currentAudioElement.addEventListener('loadedmetadata', async () => {
            // JSON 파일에서 타임스탬프 로드 시도 (비동기)
            const jsonLoaded = await loadTimingsFromJSON(song.id);
            if (!jsonLoaded) {
                // JSON 파일이 없거나 비어있으면 자동 계산 사용
                console.log('JSON 타임스탬프를 찾을 수 없어 자동 계산을 사용합니다.');
                lyricsTiming = []; // 자동 계산을 위해 초기화
            }
            initializeLyricsTiming();
        });
        
        // 오디오 재생/일시정지 이벤트
        currentAudioElement.addEventListener('play', () => {
            if (lyricsSyncToggle.checked) {
                startLyricsSync();
            }
        });
        
        currentAudioElement.addEventListener('pause', () => {
            stopLyricsSync();
        });
        
        currentAudioElement.addEventListener('ended', () => {
            stopLyricsSync();
            resetLyricsHighlight();
        });
    } else {
        audioContainer.innerHTML = `
            <div style="text-align: center; padding: 30px; background: #f8f9fa; border-radius: 12px; color: #666;">
                <p style="margin-bottom: 15px;">이 노래의 오디오 파일이 없습니다.</p>
                <p style="margin-bottom: 15px;">오디오 파일을 업로드하여 사용하세요.</p>
                <button class="btn btn-primary" onclick="document.getElementById('audioFileInput').click()">
                    오디오 파일 업로드
                </button>
            </div>
        `;
    }
    
    // 현재 노래 섹션 표시
    document.getElementById('currentSongSection').style.display = 'block';
    
    // 가사 탭 활성화
    showTab('lyrics');
    
    // 가사 표시
    displayLyrics();
    
    // 스크롤을 현재 노래 섹션으로
    document.getElementById('currentSongSection').scrollIntoView({ behavior: 'smooth' });
}

// 단어 정제 함수 (비교를 위해)
function normalizeWord(word) {
    if (!word) return '';
    return word.toLowerCase().trim().replace(/[.,!?;:'"—\-]/g, '');
}

// vocabulary에서 단어 정보 찾기
function findWordInVocabulary(word) {
    if (!currentSong) return null;
    
    const cleanWord = normalizeWord(word);
    if (!cleanWord || cleanWord.length < 2) return null;
    
    // 모든 vocabulary 가져오기
    const allVocab = currentSong.vocabulary;
    if (!allVocab || !Array.isArray(allVocab) || allVocab.length === 0) {
        return null;
    }
    
    // 모든 vocabulary 항목을 순회하면서 검색
    for (let i = 0; i < allVocab.length; i++) {
        const vocab = allVocab[i];
        if (!vocab || typeof vocab !== 'object') continue;
        
        const vocabWordStr = vocab.word;
        if (!vocabWordStr || typeof vocabWordStr !== 'string') continue;
        
        const vocabWord = normalizeWord(vocabWordStr);
        
        // 정확히 일치
        if (vocabWord === cleanWord) {
            return vocab;
        }
        
        // 대소문자 무시하고 비교
        if (vocabWord.toLowerCase() === cleanWord.toLowerCase()) {
            return vocab;
        }
    }
    
    // 형태 변화 고려
    const cleanRoot = cleanWord.replace(/ing$|ed$|s$|es$|er$|est$|ly$/i, '').replace(/ied$/, 'y');
    if (cleanRoot.length >= 3) {
        for (let i = 0; i < allVocab.length; i++) {
            const vocab = allVocab[i];
            if (!vocab || typeof vocab !== 'object') continue;
            
            const vocabWordStr = vocab.word;
            if (!vocabWordStr || typeof vocabWordStr !== 'string') continue;
            
            const vocabWord = normalizeWord(vocabWordStr);
            const vocabRoot = vocabWord.replace(/ing$|ed$|s$|es$|er$|est$|ly$/i, '').replace(/ied$/, 'y');
            
            if (cleanRoot === vocabRoot && cleanRoot.length >= 3) {
                return vocab;
            }
        }
    }
    
    return null;
}

// 가사 표시
function displayLyrics() {
    const lyricsText = document.getElementById('lyricsText');
    
    // 가사를 줄 단위로 분할 (빈 줄 포함)
    lyricsLines = currentSong.lyrics.split('\n');
    
    // 번역 배열 가져오기 (없으면 빈 배열)
    const translations = currentSong.translation || [];
    
    // 각 줄을 div로 감싸서 표시 (시간 동기화를 위해)
    let lyricsHTML = '';
    lyricsLines.forEach((line, index) => {
        if (line.trim() === '') {
            lyricsHTML += `<div class="lyrics-line lyrics-line-empty" data-line-index="${index}">&nbsp;</div>`;
        } else {
            const translation = translations[index] || '';
            
            // 단어 단위로 분할하여 각 단어를 span으로 감싸기
            const wordsHTML = splitLineIntoWords(line);
            
            lyricsHTML += `<div class="lyrics-line" data-line-index="${index}">
                <div class="lyrics-english">${wordsHTML}</div>
                ${translation ? `<div class="lyrics-translation">${translation}</div>` : ''}
            </div>`;
        }
    });
    
    lyricsText.innerHTML = lyricsHTML;
    
    // 단어에 마우스 오버 이벤트 추가
    setupWordTooltips();
    
    // 가사 시간 정보 초기화
    lyricsTiming = [];
    currentLyricsLineIndex = -1;
    
    // 시간 기록 모드 설정
    setupTimingEditMode();
    
    // 가사 라인 클릭 이벤트는 시간 정보가 초기화된 후에 설정됨 (initializeLyricsTiming에서)
}

// HTML 이스케이프 함수
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 가사 줄을 단어 단위로 분할하여 HTML 생성
function splitLineIntoWords(line) {
    // 단어와 구두점을 분리하는 정규식
    const wordPattern = /(\S+)/g;
    const words = line.match(wordPattern) || [];
    
    return words.map(word => {
        // 구두점 제거한 깨끗한 단어
        const cleanWord = normalizeWord(word);
        
        if (!cleanWord || cleanWord.length < 2) {
            // 너무 짧은 단어는 그대로 반환
            return escapeHTML(word);
        }
        
        // vocabulary에서 단어 찾기 (여러 번 시도)
        let vocab = findWordInVocabulary(cleanWord);
        
        // 찾지 못했으면 원본 단어로도 시도
        if (!vocab && word !== cleanWord) {
            vocab = findWordInVocabulary(word);
        }
        
        const safeWord = escapeHTML(cleanWord);
        const safeDisplayWord = escapeHTML(word);
        
        if (vocab && (vocab.meaning || vocab.pronunciation)) {
            // vocabulary에 있고 의미나 발음이 있는 단어는 tooltip 추가
            const safeMeaning = escapeHTML(vocab.meaning || '');
            const safePronunciation = escapeHTML(vocab.pronunciation || '');
            const safeExample = escapeHTML(vocab.example || word);
            
            return `<span class="lyrics-word has-vocab" data-word="${safeWord}" 
                        data-meaning="${safeMeaning}" 
                        data-pronunciation="${safePronunciation}"
                        data-example="${safeExample}">${safeDisplayWord}</span>`;
        } else if (cleanWord.length >= 3) {
            // vocabulary에 없지만 3글자 이상인 단어는 기본 tooltip
            // 나중에 실시간으로 vocabulary를 검색할 수 있도록 data-word만 설정
            return `<span class="lyrics-word" data-word="${safeWord}">${safeDisplayWord}</span>`;
        } else {
            // 짧은 단어는 그대로
            return escapeHTML(word);
        }
    }).join(' ');
}

// 단어 툴팁 설정
function setupWordTooltips() {
    // 기존 툴팁이 있으면 제거
    const existingTooltip = document.getElementById('word-tooltip');
    if (existingTooltip) {
        existingTooltip.remove();
    }
    
    // 새 툴팁 생성
    const tooltip = document.createElement('div');
    tooltip.id = 'word-tooltip';
    tooltip.className = 'word-tooltip';
    document.body.appendChild(tooltip);
    
    const wordSpans = document.querySelectorAll('.lyrics-word');
    
    wordSpans.forEach(span => {
        let hoverTimeout = null;
        
        span.addEventListener('mouseenter', (e) => {
            const word = e.target;
            let meaning = word.getAttribute('data-meaning');
            let pronunciation = word.getAttribute('data-pronunciation');
            let example = word.getAttribute('data-example');
            const wordText = word.getAttribute('data-word') || word.textContent.trim().replace(/[.,!?;:'"]/g, '');
            
            // data 속성이 비어있으면 실시간으로 vocabulary에서 다시 검색
            if (!meaning && !pronunciation && wordText) {
                const vocab = findWordInVocabulary(wordText);
                if (vocab) {
                    meaning = vocab.meaning || '';
                    pronunciation = vocab.pronunciation || '';
                    example = vocab.example || '';
                }
            }
            
            // 단어가 있으면 툴팁 표시
            if (wordText && wordText.length >= 2) {
                hoverTimeout = setTimeout(() => {
                    showTooltip(word, wordText, meaning, pronunciation, example);
                }, 150);
            }
        });
        
        span.addEventListener('mouseleave', () => {
            if (hoverTimeout) {
                clearTimeout(hoverTimeout);
            }
            hideTooltip();
        });
        
        span.addEventListener('mousemove', (e) => {
            if (hoverTimeout) {
                clearTimeout(hoverTimeout);
                hoverTimeout = null;
                
                const word = e.target;
                let meaning = word.getAttribute('data-meaning');
                let pronunciation = word.getAttribute('data-pronunciation');
                let example = word.getAttribute('data-example');
                const wordText = word.getAttribute('data-word') || word.textContent.trim().replace(/[.,!?;:'"]/g, '');
                
                // data 속성이 비어있으면 실시간으로 vocabulary에서 다시 검색
                if (!meaning && !pronunciation && wordText) {
                    const vocab = findWordInVocabulary(wordText);
                    if (vocab) {
                        meaning = vocab.meaning || '';
                        pronunciation = vocab.pronunciation || '';
                        example = vocab.example || '';
                    }
                }
                
                if (wordText && wordText.length >= 2) {
                    showTooltip(word, wordText, meaning, pronunciation, example);
                }
            }
            if (document.getElementById('word-tooltip')?.style.display === 'block') {
                updateTooltipPosition(e, e.target);
            }
        });
    });
}

// 툴팁 표시
function showTooltip(element, word, meaning, pronunciation, example) {
    const tooltip = document.getElementById('word-tooltip');
    if (!tooltip) {
        return;
    }
    
    if (!word || word.trim() === '') {
        return;
    }
    
    // vocabulary에서 다시 검색 시도 (항상 시도)
    let finalMeaning = meaning || '';
    let finalPronunciation = pronunciation || '';
    let finalExample = example || '';
    
    // vocabulary에서 단어 찾기 (data 속성이 비어있거나 없으면)
    if (!finalMeaning && !finalPronunciation) {
        const vocab = findWordInVocabulary(word);
        if (vocab) {
            finalMeaning = vocab.meaning || '';
            finalPronunciation = vocab.pronunciation || '';
            finalExample = vocab.example || '';
        }
    }
    
    // 의미나 발음이 하나라도 있어야 툴팁 표시
    if (!finalMeaning && !finalPronunciation) {
        // vocabulary에서 다시 한 번 확인 (단어 정규화 문제일 수 있음)
        const cleanWord = normalizeWord(word);
        if (cleanWord && cleanWord.length >= 3) {
            const vocab = findWordInVocabulary(cleanWord);
            if (vocab) {
                finalMeaning = vocab.meaning || '';
                finalPronunciation = vocab.pronunciation || '';
                finalExample = vocab.example || '';
            }
        }
        
        // 여전히 없으면 표시하지 않음
        if (!finalMeaning && !finalPronunciation) {
            return;
        }
    }
    
    // HTML 이스케이프 처리
    const safeWord = escapeHTML(word || '');
    const safeMeaning = escapeHTML(finalMeaning || '');
    const safePronunciation = escapeHTML(finalPronunciation || '');
    const safeExample = escapeHTML(finalExample || '');
    
    // 툴팁 HTML 생성
    let tooltipHTML = `<div class="tooltip-word">${safeWord}</div>`;
    
    if (safePronunciation) {
        tooltipHTML += `<div class="tooltip-pronunciation">${safePronunciation}</div>`;
    }
    
    if (safeMeaning) {
        tooltipHTML += `<div class="tooltip-meaning">${safeMeaning}</div>`;
    }
    
    if (safeExample) {
        tooltipHTML += `<div class="tooltip-example">"${safeExample}"</div>`;
    }
    
    tooltip.innerHTML = tooltipHTML;
    
    // 툴팁 표시
    tooltip.style.display = 'block';
    tooltip.style.visibility = 'visible';
    tooltip.style.opacity = '1';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.zIndex = '10000';
    
    // 위치 업데이트 (DOM 업데이트 후)
    requestAnimationFrame(() => {
        if (element) {
            const rect = element.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top - 10;
            
            tooltip.style.left = `${x}px`;
            tooltip.style.top = `${y}px`;
            tooltip.style.transform = 'translate(-50%, -100%)';
            
            // 화면 경계 체크
            setTimeout(() => {
                updateTooltipPosition({ clientX: x, clientY: y }, element);
            }, 0);
        }
    });
}

// 툴팁 숨기기
function hideTooltip() {
    const tooltip = document.getElementById('word-tooltip');
    if (tooltip) {
        tooltip.style.display = 'none';
    }
}

// 툴팁 위치 업데이트
function updateTooltipPosition(e, element) {
    const tooltip = document.getElementById('word-tooltip');
    if (!tooltip || tooltip.style.display === 'none') return;
    
    let x, y;
    
    if (element && element.getBoundingClientRect) {
        const rect = element.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top - 10;
    } else if (e) {
        x = e.clientX || 0;
        y = e.clientY || 0;
    } else {
        return;
    }
    
    // 기본 위치 설정
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
    tooltip.style.transform = 'translate(-50%, -100%)';
    
    // 잠시 후 위치 조정 (DOM 업데이트 후)
    setTimeout(() => {
        const tooltipRect = tooltip.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const padding = 10;
        
        let finalX = x;
        let finalY = y;
        let transformX = '-50%';
        let transformY = '-100%';
        
        // 좌우 경계 체크
        if (tooltipRect.left < padding) {
            finalX = padding + tooltipRect.width / 2;
            transformX = '0%';
        } else if (tooltipRect.right > windowWidth - padding) {
            finalX = windowWidth - padding - tooltipRect.width / 2;
            transformX = '0%';
        }
        
        // 상하 경계 체크
        if (tooltipRect.top < padding) {
            transformY = '0%';
            finalY = y + (element ? element.getBoundingClientRect().height : 20) + 10;
        } else if (tooltipRect.bottom > windowHeight - padding) {
            finalY = windowHeight - padding - tooltipRect.height;
        }
        
        tooltip.style.left = `${finalX}px`;
        tooltip.style.top = `${finalY}px`;
        tooltip.style.transform = `translate(${transformX}, ${transformY})`;
    }, 0);
}

// 탭 설정
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            showTab(tabName);
        });
    });
}

// 탭 전환
function showTab(tabName) {
    // 모든 탭 버튼 비활성화
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 모든 탭 콘텐츠 숨기기
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // 선택된 탭 활성화
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}Tab`).classList.add('active');
    
    // 탭별 콘텐츠 로드
    if (tabName === 'quiz') {
        generateQuiz();
    } else if (tabName === 'vocabulary') {
        displayVocabulary();
    }
}

// 빈칸 채우기 퀴즈 생성
function generateQuiz() {
    if (!currentSong) return;
    
    const quizContent = document.getElementById('quizContent');
    const quizResult = document.getElementById('quizResult');
    quizResult.innerHTML = '';
    quizResult.className = 'quiz-result';
    
    // 가사를 줄 단위로 분할
    const lines = currentSong.lyrics.split('\n');
    quizBlanks = [];
    
    // 각 줄에서 중요한 단어들을 선택하여 빈칸으로 만들기
    // 더 많은 단어 타입을 포함하는 확장된 목록
    const importantWords = [
        // 동사
        'love', 'want', 'need', 'feel', 'see', 'know', 'think', 'say', 'tell', 'show', 'find', 'get', 'go', 'come', 'take', 'make', 'give', 'call', 'stay', 'leave', 'move', 'run', 'walk', 'dance', 'sing', 'play', 'touch', 'kiss', 'hold', 'grab', 'push', 'pull',
        // 명사
        'heart', 'time', 'night', 'day', 'dream', 'light', 'dark', 'sun', 'moon', 'star', 'sky', 'room', 'bed', 'hand', 'eye', 'face', 'body', 'mind', 'soul', 'life', 'world', 'way', 'road', 'car', 'home', 'house', 'door', 'window', 'love', 'baby', 'girl', 'boy',
        // 형용사
        'good', 'bad', 'new', 'old', 'long', 'short', 'high', 'low', 'right', 'wrong', 'sweet', 'sour', 'warm', 'cold', 'hot', 'cool', 'nice', 'fine', 'great', 'perfect', 'beautiful', 'wonderful', 'happy', 'sad', 'mad', 'crazy', 'real', 'true', 'sure', 'clear',
        // 부사
        'now', 'then', 'here', 'there', 'away', 'around', 'away', 'back', 'up', 'down', 'out', 'in', 'over', 'under', 'never', 'always', 'maybe', 'really', 'very', 'too', 'so', 'just', 'only', 'even', 'still', 'yet', 'again', 'more', 'most', 'all', 'both'
    ];
    
    // 제외할 단어들 (너무 흔하거나 짧은 단어)
    const excludedWords = ['i', 'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'it', 'you', 'he', 'she', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that', 'these', 'those', 'and', 'or', 'but', 'if', 'when', 'where', 'why', 'how', 'what', 'who', 'which', 'whom', 'to', 'for', 'of', 'with', 'on', 'at', 'by', 'from', 'about', 'into', 'onto', 'upon', 'off', 'out', 'over', 'under', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'among', 'within', 'without', 'oh', 'yeah', 'hey', 'yes', 'no', 'not'];
    
    let quizHTML = '';
    lines.forEach(line => {
        if (line.trim() === '') {
            quizHTML += '<br>';
            return;
        }
        
        const words = line.split(/(\s+)/);
        let lineHTML = '';
        let wordCount = 0; // 줄 내 단어 카운터
        
        words.forEach(word => {
            const cleanWord = word.trim().toLowerCase().replace(/[.,!?;:'"]/g, '');
            
            // 빈칸 생성 조건:
            // 1. 단어가 3글자 이상
            // 2. 제외 목록에 없음
            // 3. 중요 단어 목록에 있거나, 랜덤하게 선택 (더 많은 빈칸을 위해)
            const isLongEnough = cleanWord.length >= 3;
            const isNotExcluded = !excludedWords.includes(cleanWord);
            const isImportantWord = importantWords.includes(cleanWord);
            
            // 빈칸 생성 확률:
            // - 중요 단어인 경우: 70% 확률
            // - 그 외 단어인 경우: 30% 확률
            const shouldCreateBlank = isLongEnough && isNotExcluded && (
                (isImportantWord && Math.random() > 0.3) || 
                (!isImportantWord && Math.random() > 0.7)
            );
            
            if (shouldCreateBlank) {
                // 빈칸 생성
                const blankId = `blank-${quizBlanks.length}`;
                quizBlanks.push({
                    id: blankId,
                    correctAnswer: word.trim(),
                    userAnswer: ''
                });
                
                lineHTML += `<input type="text" class="quiz-blank" id="${blankId}" data-correct="${word.trim()}" placeholder="___">`;
            } else {
                lineHTML += word;
            }
            
            if (word.trim() !== '') {
                wordCount++;
            }
        });
        
        quizHTML += `<div>${lineHTML}</div>`;
    });
    
    quizContent.innerHTML = quizHTML;
    
    // 입력 필드에 이벤트 리스너 추가
    quizBlanks.forEach(blank => {
        const input = document.getElementById(blank.id);
        input.addEventListener('input', (e) => {
            blank.userAnswer = e.target.value.trim();
        });
    });
    
    // 정답 확인 버튼 이벤트
    document.getElementById('checkAnswersBtn').onclick = checkAnswers;
    document.getElementById('resetQuizBtn').onclick = generateQuiz;
}

// 정답 확인
function checkAnswers() {
    let correctCount = 0;
    let totalCount = quizBlanks.length;
    
    quizBlanks.forEach(blank => {
        const input = document.getElementById(blank.id);
        const userAnswer = blank.userAnswer.toLowerCase();
        const correctAnswer = blank.correctAnswer.toLowerCase();
        
        if (userAnswer === correctAnswer) {
            input.classList.add('correct');
            input.classList.remove('incorrect');
            correctCount++;
        } else {
            input.classList.add('incorrect');
            input.classList.remove('correct');
            // 정답 표시
            input.value = blank.correctAnswer;
            input.style.textDecoration = 'line-through';
        }
    });
    
    // 결과 표시
    const quizResult = document.getElementById('quizResult');
    const percentage = Math.round((correctCount / totalCount) * 100);
    
    if (correctCount === totalCount) {
        quizResult.className = 'quiz-result success';
        quizResult.innerHTML = `🎉 완벽합니다! ${correctCount}/${totalCount} 정답 (${percentage}%)`;
    } else if (correctCount > 0) {
        quizResult.className = 'quiz-result';
        quizResult.innerHTML = `좋아요! ${correctCount}/${totalCount} 정답 (${percentage}%)`;
    } else {
        quizResult.className = 'quiz-result error';
        quizResult.innerHTML = `다시 시도해보세요! ${correctCount}/${totalCount} 정답 (${percentage}%)`;
    }
}

// 가사에서 단어와 숙어 자동 추출
function extractVocabularyFromLyrics(lyrics) {
    if (!lyrics) return [];
    
    const extractedVocab = [];
    const seenWords = new Set();
    
    // 제외할 단어들 (너무 흔한 단어)
    const excludedWords = new Set([
        'i', 'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
        'can', 'may', 'might', 'it', 'you', 'he', 'she', 'we', 'they', 'me', 'him',
        'her', 'us', 'them', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that',
        'these', 'those', 'and', 'or', 'but', 'if', 'when', 'where', 'why', 'how', 'what',
        'who', 'which', 'whom', 'to', 'for', 'of', 'with', 'on', 'at', 'by', 'from',
        'about', 'into', 'onto', 'upon', 'off', 'out', 'over', 'under', 'through',
        'during', 'before', 'after', 'above', 'below', 'between', 'among', 'within',
        'without', 'oh', 'yeah', 'hey', 'yes', 'no', 'not', 'so', 'just', 'only', 'even',
        'still', 'yet', 'again', 'more', 'most', 'all', 'both', 'each', 'every', 'some',
        'any', 'other', 'another', 'much', 'many', 'few', 'little', 'too', 'very', 'really',
        'quite', 'pretty', 'well', 'good', 'bad', 'okay', 'ok', 'yeah', 'yep', 'yup', 'nope'
    ]);
    
    // 일반적인 숙어 패턴
    const commonPhrases = [
        /(?:i|you|he|she|we|they|it) (?:am|is|are|was|were|will|would|can|could|should|may|might) .{0,30}/gi,
        /(?:i|you|he|she|we|they) (?:want|need|like|love|hate|know|think|feel|see|get|go|come|take|make|give) .{0,30}/gi,
        /(?:let|don't|do|does|did) .{0,30}/gi,
        /(?:come on|go on|get up|wake up|look up|turn on|turn off|put on|take off) .{0,20}/gi
    ];
    
    // 가사를 줄 단위로 분할
    const lines = lyrics.split('\n');
    
    // 각 줄에서 단어 추출
    lines.forEach((line, lineIndex) => {
        if (!line || line.trim() === '') return;
        
        // 구두점 제거하고 소문자로 변환
        const cleanLine = line.trim().toLowerCase();
        
        // 단어 추출 (구두점과 공백으로 분리)
        const words = cleanLine.match(/[a-z]+(?:'[a-z]+)?/g) || [];
        
        words.forEach(word => {
            // 단어 정제 (소유격, 축약형 처리)
            const cleanedWord = word.replace(/'s$/, '').replace(/n't$/, '').trim();
            
            // 제외 목록 확인 및 길이 확인
            if (cleanedWord.length >= 3 && !excludedWords.has(cleanedWord) && !seenWords.has(cleanedWord)) {
                seenWords.add(cleanedWord);
                
                // 해당 단어가 나타나는 줄 찾기 (예문용)
                const exampleLine = lines.find(l => 
                    l && l.toLowerCase().includes(cleanedWord) && l.trim().length > 0
                ) || line;
                
                extractedVocab.push({
                    word: cleanedWord,
                    pronunciation: "", // 자동 추출된 단어는 발음 정보 없음
                    meaning: "", // 의미도 없음 (사용자가 추가할 수 있도록)
                    example: exampleLine.trim(),
                    isExtracted: true
                });
            }
        });
        
        // 2-3단어 조합 추출 (숙어)
        for (let i = 0; i < words.length - 1; i++) {
            // 2단어 조합
            const twoWordPhrase = `${words[i]} ${words[i + 1]}`.replace(/'s$/, '').replace(/n't$/, '');
            if (twoWordPhrase.length >= 6 && !seenWords.has(twoWordPhrase) && 
                !excludedWords.has(words[i]) && !excludedWords.has(words[i + 1])) {
                seenWords.add(twoWordPhrase);
                extractedVocab.push({
                    word: twoWordPhrase,
                    pronunciation: "",
                    meaning: "",
                    example: line.trim(),
                    isExtracted: true,
                    isPhrase: true
                });
            }
            
            // 3단어 조합 (중요한 숙어 패턴만)
            if (i < words.length - 2) {
                const threeWordPhrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`.replace(/'s$/, '').replace(/n't$/, '');
                const importantPhrases = ['all you can', 'turn me on', 'run away with', 'take you for', 'feel your touch', 'away from you', 'need you to', 'good for you'];
                if (importantPhrases.some(phrase => threeWordPhrase.includes(phrase)) && !seenWords.has(threeWordPhrase)) {
                    seenWords.add(threeWordPhrase);
                    extractedVocab.push({
                        word: threeWordPhrase,
                        pronunciation: "",
                        meaning: "",
                        example: line.trim(),
                        isExtracted: true,
                        isPhrase: true
                    });
                }
            }
        }
    });
    
    // 알파벳 순으로 정렬
    return extractedVocab.sort((a, b) => a.word.localeCompare(b.word));
}

// 단어 학습 표시
function displayVocabulary() {
    if (!currentSong) return;
    
    const vocabList = document.getElementById('vocabList');
    vocabList.innerHTML = '';
    
    // 기존 vocabulary 배열
    let allVocabulary = currentSong.vocabulary ? [...currentSong.vocabulary] : [];
    
    // 가사에서 자동 추출한 단어 추가
    const extractedVocab = extractVocabularyFromLyrics(currentSong.lyrics);
    
    // 기존 vocabulary에 있는 단어는 제외 (중복 방지)
    const existingWords = new Set(
        allVocabulary.map(v => v.word.toLowerCase().trim())
    );
    
    // 추출된 단어 중 기존에 없는 것만 추가
    extractedVocab.forEach(extracted => {
        if (!existingWords.has(extracted.word.toLowerCase().trim())) {
            allVocabulary.push(extracted);
        }
    });
    
    if (allVocabulary.length > 0) {
        // 기존 vocabulary를 먼저 표시 (발음과 의미가 있는 것)
        const withDetails = allVocabulary.filter(v => v.meaning && v.pronunciation);
        const withoutDetails = allVocabulary.filter(v => !v.meaning || !v.pronunciation);
        
        // 기존 vocabulary (상세 정보 있음)
        withDetails.forEach(vocab => {
            const vocabItem = document.createElement('div');
            vocabItem.className = 'vocab-item';
            const phraseLabel = vocab.word.includes(' ') ? ' <span style="color: #667eea; font-size: 0.85em;">(숙어)</span>' : '';
            vocabItem.innerHTML = `
                <h3>${vocab.word}${phraseLabel}${vocab.pronunciation ? ` <span class="pronunciation">${vocab.pronunciation}</span>` : ''}</h3>
                ${vocab.meaning ? `<p><strong>뜻:</strong> ${vocab.meaning}</p>` : ''}
                ${vocab.example ? `<div class="example"><strong>예문:</strong> "${vocab.example}"</div>` : ''}
            `;
            vocabList.appendChild(vocabItem);
        });
        
        // 자동 추출된 vocabulary (상세 정보 없음)
        if (withoutDetails.length > 0) {
            const separator = document.createElement('div');
            separator.style.margin = '30px 0 15px 0';
            separator.style.paddingTop = '20px';
            separator.style.borderTop = '2px solid #e0e0e0';
            separator.innerHTML = '<h3 style="margin: 0; color: #666; font-size: 1.1em;">가사에서 추출된 추가 단어</h3>';
            vocabList.appendChild(separator);
            
            withoutDetails.forEach(vocab => {
                const vocabItem = document.createElement('div');
                vocabItem.className = 'vocab-item';
                vocabItem.style.opacity = '0.9';
                const phraseLabel = vocab.word.includes(' ') ? ' <span style="color: #667eea; font-size: 0.85em;">(숙어)</span>' : '';
                vocabItem.innerHTML = `
                    <h3>${vocab.word}${phraseLabel}</h3>
                    ${vocab.example ? `<div class="example"><strong>예문:</strong> "${vocab.example}"</div>` : ''}
                    <p style="color: #999; font-size: 0.9em;"><em>의미를 추가하려면 vocabulary 배열에 정보를 입력하세요.</em></p>
                `;
                vocabList.appendChild(vocabItem);
            });
        }
    } else {
        vocabList.innerHTML = '<p>이 노래의 단어 목록이 없습니다.</p>';
    }
}

// 가사에서 단어 하이라이트 (추가 기능)
function highlightWords(words) {
    const lyricsText = document.getElementById('lyricsText');
    let text = currentSong.lyrics;
    
    words.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        text = text.replace(regex, `<span class="highlight">${word}</span>`);
    });
    
    lyricsText.innerHTML = text;
}

// IndexedDB 초기화
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => {
            console.error('IndexedDB 오픈 실패');
            resolve(); // 실패해도 계속 진행
        };
        
        request.onsuccess = () => {
            db = request.result;
            resolve();
        };
        
        request.onupgradeneeded = (event) => {
            db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'songId' });
            }
        };
    });
}

// 오디오 파일을 IndexedDB에 저장
async function saveAudioFile(songId, file) {
    if (!db) return;
    
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const data = {
                songId: songId,
                audioData: e.target.result,
                fileName: file.name,
                fileType: file.type,
                lastModified: Date.now()
            };
            
            const request = store.put(data);
            request.onsuccess = () => {
                console.log(`오디오 파일 저장 완료: ${songId}`);
                resolve();
            };
            request.onerror = () => {
                console.error('오디오 파일 저장 실패');
                reject();
            };
        };
        reader.readAsArrayBuffer(file);
    });
}

// IndexedDB에서 오디오 파일 불러오기
async function loadAudioFile(songId) {
    if (!db) return null;
    
    return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(songId);
        
        request.onsuccess = () => {
            if (request.result) {
                const blob = new Blob([request.result.audioData], { type: request.result.fileType });
                const blobUrl = URL.createObjectURL(blob);
                resolve(blobUrl);
            } else {
                resolve(null);
            }
        };
        
        request.onerror = () => {
            resolve(null);
        };
    });
}

// 저장된 모든 오디오 파일 로드
async function loadSavedAudioFiles() {
    for (const song of songs) {
        const blobUrl = await loadAudioFile(song.id);
        if (blobUrl) {
            song.audioBlobUrl = blobUrl;
        }
    }
    // 노래 목록 업데이트 (오디오 파일이 있는 노래 표시)
    displaySongList();
}

// 저장된 모든 오디오 파일 삭제
async function deleteAllAudioFiles() {
    if (!db) {
        alert('데이터베이스에 연결할 수 없습니다.');
        return;
    }
    
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();
        
        request.onsuccess = () => {
            console.log('모든 오디오 파일 삭제 완료');
            // 메모리에서도 제거
            songs.forEach(song => {
                if (song.audioBlobUrl) {
                    URL.revokeObjectURL(song.audioBlobUrl);
                    song.audioBlobUrl = null;
                }
            });
            resolve();
        };
        
        request.onerror = () => {
            console.error('오디오 파일 삭제 실패');
            reject();
        };
    });
}

// 테스트용 샘플 오디오 생성 (Web Audio API 사용)
function generateSampleAudios() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const sampleRate = audioContext.sampleRate;
        
        songs.forEach((song, index) => {
            if (!song.audioBlobUrl) {
                // 각 노래마다 다른 주파수로 테스트 오디오 생성
                const duration = 30; // 30초
                const frequency = 220 + (index * 50); // 각 노래마다 다른 주파수
                const numSamples = duration * sampleRate;
                const audioBuffer = audioContext.createBuffer(2, numSamples, sampleRate);
                
                // 사인파 생성
                for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
                    const channelData = audioBuffer.getChannelData(channel);
                    for (let i = 0; i < numSamples; i++) {
                        // 사인파 + 약간의 변조로 더 자연스러운 소리
                        const t = i / sampleRate;
                        const wave = Math.sin(2 * Math.PI * frequency * t) * 
                                    Math.sin(2 * Math.PI * 0.5 * t) * 
                                    0.3; // 볼륨 조절
                        channelData[i] = wave;
                    }
                }
                
                // AudioBuffer를 WAV로 변환
                const wav = audioBufferToWav(audioBuffer);
                const blob = new Blob([wav], { type: 'audio/wav' });
                const blobUrl = URL.createObjectURL(blob);
                
                song.audioBlobUrl = blobUrl;
                
                // IndexedDB에 저장
                const file = new File([blob], `${song.title}.wav`, { type: 'audio/wav' });
                saveAudioFile(song.id, file).catch(err => {
                    console.error(`오디오 저장 실패: ${song.title}`, err);
                });
            }
        });
    } catch (error) {
        console.error('샘플 오디오 생성 실패:', error);
        // AudioContext 생성 실패 시 사용자에게 안내
        console.log('오디오 컨텍스트를 생성할 수 없습니다. 사용자가 직접 오디오 파일을 업로드해주세요.');
    }
}

// AudioBuffer를 WAV 형식으로 변환
function audioBufferToWav(buffer) {
    const length = buffer.length;
    const numberOfChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const arrayBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
    const view = new DataView(arrayBuffer);
    const channels = [];
    let offset = 0;
    let pos = 0;
    
    // WAV 헤더 작성
    const setUint16 = (data) => {
        view.setUint16(pos, data, true);
        pos += 2;
    };
    const setUint32 = (data) => {
        view.setUint32(pos, data, true);
        pos += 4;
    };
    
    // RIFF 헤더
    setUint32(0x46464952); // "RIFF"
    setUint32(length * numberOfChannels * 2 + 36); // 파일 크기 - 8
    setUint32(0x45564157); // "WAVE"
    
    // fmt 청크
    setUint32(0x20746d66); // "fmt "
    setUint32(16); // 청크 크기
    setUint16(1); // 오디오 포맷 (1 = PCM)
    setUint16(numberOfChannels);
    setUint32(sampleRate);
    setUint32(sampleRate * numberOfChannels * 2); // 바이트 레이트
    setUint16(numberOfChannels * 2); // 블록 정렬
    setUint16(16); // 비트 깊이
    
    // data 청크
    setUint32(0x61746164); // "data"
    setUint32(length * numberOfChannels * 2);
    
    // 채널 데이터 가져오기
    for (let i = 0; i < numberOfChannels; i++) {
        channels.push(buffer.getChannelData(i));
    }
    
    // 샘플 데이터 작성
    while (pos < arrayBuffer.byteLength) {
        for (let i = 0; i < numberOfChannels; i++) {
            let sample = Math.max(-1, Math.min(1, channels[i][offset]));
            sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
            view.setInt16(pos, sample, true);
            pos += 2;
        }
        offset++;
    }
    
    return arrayBuffer;
}

// 파일 업로드 기능 설정
function setupFileUpload() {
    const audioFileInput = document.getElementById('audioFileInput');
    const addCustomSongBtn = document.getElementById('addCustomSongBtn');
    
    // 기존 노래에 오디오 파일 업로드
    audioFileInput.addEventListener('change', async function(e) {
        const file = e.target.files[0];
        if (file && currentSong) {
            // IndexedDB에 저장
            try {
                await saveAudioFile(currentSong.id, file);
            } catch (error) {
                console.error('오디오 파일 저장 실패:', error);
            }
            
            // 현재 선택된 노래에 오디오 파일 추가
            const blobUrl = URL.createObjectURL(file);
            currentSong.audioBlobUrl = blobUrl;
            
            // 오디오 플레이어 업데이트
            selectSong(currentSong);
            
            // 파일 입력 초기화
            e.target.value = '';
            
            alert('오디오 파일이 저장되었습니다! 다음에도 자동으로 불러옵니다.');
        }
    });
    
    // 새 노래 추가
    addCustomSongBtn.addEventListener('click', async function() {
        const file = audioFileInput.files[0];
        const title = document.getElementById('customSongTitle').value.trim();
        const artist = document.getElementById('customSongArtist').value.trim();
        const lyrics = document.getElementById('customSongLyrics').value.trim();
        
        if (!file) {
            alert('오디오 파일을 선택해주세요.');
            return;
        }
        
        if (!title || !artist) {
            alert('노래 제목과 아티스트를 입력해주세요.');
            return;
        }
        
        if (!lyrics) {
            alert('가사를 입력해주세요.');
            return;
        }
        
        // 새 노래 객체 생성
        const newSongId = songs.length > 0 ? Math.max(...songs.map(s => s.id)) + 1 : 1;
        const blobUrl = URL.createObjectURL(file);
        const newSong = {
            id: newSongId,
            title: title,
            artist: artist,
            albumCover: '', // 기본값: 빈 문자열 (플레이스홀더 이미지 표시)
            audioUrl: null,
            audioBlobUrl: blobUrl,
            lyrics: lyrics,
            vocabulary: [],
            translation: []
        };
        
        // IndexedDB에 저장
        try {
            await saveAudioFile(newSongId, file);
        } catch (error) {
            console.error('오디오 파일 저장 실패:', error);
        }
        
        // 노래 목록에 추가
        songs.push(newSong);
        
        // 노래 목록 화면 업데이트
        displaySongList();
        
        // 새 노래 선택
        selectSong(newSong);
        
        // 입력 필드 초기화
        document.getElementById('customSongTitle').value = '';
        document.getElementById('customSongArtist').value = '';
        document.getElementById('customSongLyrics').value = '';
        audioFileInput.value = '';
        
        alert('노래가 추가되었습니다! 오디오 파일도 저장되어 다음에도 자동으로 불러옵니다.');
    });
}

// JSON 파일에서 타임스탬프 로드
async function loadTimingsFromJSON(songId) {
    try {
        // 노래 ID에 맞는 JSON 파일명 생성
        const song = songs.find(s => s.id === songId);
        if (!song) return false;
        
        // 가능한 파일명 목록 (다양한 형식 지원)
        const possibleFileNames = [
            `${song.title}_timings.json`, // "Shape of You_timings.json"
            `${song.title.replace(/\s+/g, ' ')}_timings.json`, // 공백 유지
            `${song.title.replace(/\s+/g, '_')}_timings.json`, // 공백을 언더스코어로
            `${song.title.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')}_timings.json`,
            `Shape of You_timings (1).json`, // 기존 파일명도 시도
            `Shape_of_You_timings.json`,
            `셰오뷰.json` // 한글 파일명도 시도
        ];
        
        // 디버깅: 시도할 파일명 목록 출력
        console.log('타임스탬프 JSON 파일 검색 중:', possibleFileNames);
        
        // 각 파일명을 시도
        for (const fileName of possibleFileNames) {
            try {
                const response = await fetch(fileName);
                if (response.ok) {
                    const jsonData = await response.json();
                    
                    // JSON 데이터 확인
                    console.log(`JSON 파일 발견: ${fileName}`, jsonData);
                    
                    // JSON 데이터가 현재 노래와 일치하는지 확인
                    if (jsonData.songId === songId) {
                        if (jsonData.timings && jsonData.timings.length > 0) {
                            // JSON 타임스탬프를 lyricsTiming 형식으로 변환
                            lyricsTiming = jsonData.timings.map(timing => ({
                                lineIndex: timing.lineIndex,
                                startTime: parseFloat(timing.T_start) || 0,
                                endTime: parseFloat(timing.T_end) || 0,
                                text: timing.text || ''
                            }));
                            
                            // 타임스탬프 유효성 검사
                            if (lyricsTiming.length > 0 && lyricsTiming[0].startTime >= 0) {
                                console.log(`✅ 타임스탬프 JSON 파일 로드 완료: ${fileName} (${lyricsTiming.length}개 줄)`);
                                console.log('첫 번째 타임스탬프:', lyricsTiming[0]);
                                return true;
                            } else {
                                console.log(`⚠️ JSON 파일의 타임스탬프가 유효하지 않습니다: ${fileName}`);
                            }
                        } else {
                            console.log(`⚠️ JSON 파일의 timings 배열이 비어있습니다: ${fileName}`);
                        }
                    } else {
                        console.log(`⚠️ JSON 파일의 songId가 일치하지 않습니다: ${fileName} (예상: ${songId}, 실제: ${jsonData.songId})`);
                    }
                }
            } catch (err) {
                // 다음 파일명 시도
                continue;
            }
        }
        
        console.log(`타임스탬프 JSON 파일을 찾을 수 없습니다: ${song.title}`);
        return false;
    } catch (error) {
        console.log('타임스탬프 JSON 파일 로드 실패:', error);
        return false;
    }
}

// 가사 시간 정보 초기화
function initializeLyricsTiming() {
    if (!currentAudioElement || !currentSong) return;
    
    const duration = currentAudioElement.duration;
    if (!duration || isNaN(duration)) return;
    
    // JSON 파일에서 로드된 타임스탬프가 있으면 사용, 없으면 자동 계산
    if (lyricsTiming.length > 0) {
        console.log('JSON 파일의 타임스탬프를 사용합니다.');
        // JSON 타임스탬프가 이미 로드되어 있으면 그대로 사용
        // 오프셋 초기화
        syncOffset = 0;
        // 가사 라인 클릭 이벤트 추가 (해당 시간으로 이동)
        setupLyricsLineClickEvents();
        return;
    }
    
    // JSON 파일이 없거나 비어있으면 자동 계산
    console.log('타임스탬프 자동 계산을 시작합니다.');
    
    // 가사를 줄 단위로 분할
    const lines = currentSong.lyrics.split('\n');
    const nonEmptyLines = lines.filter(line => line.trim() !== '');
    
    if (nonEmptyLines.length === 0) return;
    
    // 각 줄의 특성을 분석하여 더 정확한 가중치 계산
    const lineWeights = nonEmptyLines.map(line => {
        const trimmedLine = line.trim();
        const words = trimmedLine.split(/\s+/).length;
        const length = trimmedLine.length;
        
        // 짧은 반복 구문 (예: "Oh—I—oh—I") 감지
        const isShortRepetition = length < 15 && (trimmedLine.match(/[—\-]/g) || []).length > 1;
        if (isShortRepetition) {
            return words * 0.5; // 짧은 반복 구문은 짧은 시간
        }
        
        // 매우 짧은 줄 (예: "Yeah", "Hey")
        if (words <= 2 && length < 10) {
            return words * 0.8;
        }
        
        // 일반적인 가사 줄
        // 단어 수에 더 큰 가중치, 길이도 고려
        return words * 2.5 + length * 0.15;
    });
    
    // 전체 가중치 합계
    const totalWeight = lineWeights.reduce((sum, weight) => sum + weight, 0);
    
    lyricsTiming = [];
    let accumulatedTime = 0;
    let nonEmptyLineIndex = 0;
    
    // 원본 가사의 모든 줄을 순회하면서 빈 줄이 아닌 경우만 시간 정보 추가
    lines.forEach((line, originalIndex) => {
        if (line.trim() !== '') {
            // 이 줄의 가중치에 비례하여 시간 할당
            const lineWeight = lineWeights[nonEmptyLineIndex];
            const lineDuration = (lineWeight / totalWeight) * duration;
            
            // 최소 시간 보장 (너무 짧으면 0.5초)
            const minDuration = 0.5;
            const finalDuration = Math.max(minDuration, lineDuration);
            
            const startTime = accumulatedTime;
            const endTime = accumulatedTime + finalDuration;
            
            lyricsTiming.push({
                lineIndex: originalIndex, // 원본 가사의 인덱스 사용
                startTime: startTime,
                endTime: endTime,
                text: line
            });
            
            accumulatedTime = endTime;
            nonEmptyLineIndex++;
        }
    });
    
    // 마지막 줄의 endTime을 오디오 길이로 조정 (반올림 오차 보정)
    if (lyricsTiming.length > 0) {
        // 전체 시간이 duration을 초과하지 않도록 조정
        const totalTime = lyricsTiming[lyricsTiming.length - 1].endTime;
        if (totalTime > duration) {
            const scale = duration / totalTime;
            lyricsTiming.forEach(timing => {
                timing.startTime *= scale;
                timing.endTime *= scale;
            });
        }
        lyricsTiming[lyricsTiming.length - 1].endTime = duration;
    }
    
    // 오프셋 초기화
    syncOffset = 0;
    
    // 가사 라인 클릭 이벤트 추가 (해당 시간으로 이동)
    setupLyricsLineClickEvents();
}

// 가사 라인 클릭 이벤트 설정
function setupLyricsLineClickEvents() {
    const lyricsLineElements = document.querySelectorAll('.lyrics-line');
    lyricsLineElements.forEach((lineElement) => {
        // 기존 이벤트 리스너 제거 (중복 방지)
        const newElement = lineElement.cloneNode(true);
        lineElement.parentNode.replaceChild(newElement, lineElement);
        
        // 새 이벤트 리스너 추가
        const lineIndex = parseInt(newElement.getAttribute('data-line-index'));
        newElement.addEventListener('click', () => {
            // 시간 기록 모드일 때
            if (timingEditMode && !newElement.classList.contains('lyrics-line-empty')) {
                handleTimingTap(lineIndex);
            } 
            // 일반 모드일 때 (시간으로 이동)
            else if (currentAudioElement && lyricsTiming.length > 0) {
                const timing = lyricsTiming.find(t => t.lineIndex === lineIndex);
                if (timing) {
                    currentAudioElement.currentTime = timing.startTime;
                    if (currentAudioElement.paused) {
                        currentAudioElement.play();
                    }
                }
            }
        });
    });
}

// 시간 기록 모드 설정
function setupTimingEditMode() {
    const timingEditModeToggle = document.getElementById('timingEditModeToggle');
    const exportTimingsBtn = document.getElementById('exportTimingsBtn');
    const clearTimingsBtn = document.getElementById('clearTimingsBtn');
    const timingEditStatus = document.getElementById('timingEditStatus');
    
    if (!timingEditModeToggle) return;
    
    // 시간 기록 모드 토글
    timingEditModeToggle.addEventListener('change', (e) => {
        timingEditMode = e.target.checked;
        
        if (timingEditMode) {
            exportTimingsBtn.style.display = 'inline-block';
            clearTimingsBtn.style.display = 'inline-block';
            timingEditStatus.style.display = 'block';
            
            // 기록 초기화
            recordedTimings = [];
            tapCount = 0;
            
            // 첫 번째 가사 줄 찾기
            currentEditLineIndex = -1;
            for (let i = 0; i < lyricsLines.length; i++) {
                if (lyricsLines[i] && lyricsLines[i].trim() !== '') {
                    currentEditLineIndex = i;
                    break;
                }
            }
            
            updateTimingEditStatus();
            updateLyricsEditMode();
        } else {
            exportTimingsBtn.style.display = 'none';
            clearTimingsBtn.style.display = 'none';
            timingEditStatus.style.display = 'none';
            
            // 편집 모드 표시 제거
            document.querySelectorAll('.lyrics-line').forEach(line => {
                line.classList.remove('editing', 'waiting-start', 'waiting-end');
            });
        }
    });
    
    // JSON 내보내기
    exportTimingsBtn.addEventListener('click', () => {
        exportTimingsToJSON();
    });
    
    // 기록 초기화
    clearTimingsBtn.addEventListener('click', () => {
        if (confirm('기록된 모든 시간을 초기화하시겠습니까?')) {
            recordedTimings = [];
            currentEditLineIndex = -1;
            tapCount = 0;
            updateTimingEditStatus();
            updateLyricsEditMode();
        }
    });
}

// 가사 줄 탭 처리
function handleTimingTap(lineIndex) {
    if (!currentAudioElement) {
        alert('오디오 파일을 먼저 업로드해주세요.');
        return;
    }
    
    const currentTime = currentAudioElement.currentTime;
    const lineText = lyricsLines[lineIndex];
    
    // 빈 줄은 무시
    if (!lineText || lineText.trim() === '') return;
    
    // 새로운 줄을 시작하는 경우
    if (currentEditLineIndex !== lineIndex) {
        currentEditLineIndex = lineIndex;
        tapCount = 0;
    }
    
    if (tapCount === 0) {
        // 첫 번째 탭: 시작 시간 기록
        const existingIndex = recordedTimings.findIndex(t => t.lineIndex === lineIndex);
        if (existingIndex >= 0) {
            recordedTimings[existingIndex].T_start = currentTime;
        } else {
            recordedTimings.push({
                lineIndex: lineIndex,
                text: lineText.trim(),
                T_start: currentTime,
                T_end: null
            });
        }
        tapCount = 1;
        updateTimingEditStatus();
        updateLyricsEditMode();
    } else if (tapCount === 1) {
        // 두 번째 탭: 끝 시간 기록하고 다음 줄로 이동
        const existingIndex = recordedTimings.findIndex(t => t.lineIndex === lineIndex);
        if (existingIndex >= 0) {
            recordedTimings[existingIndex].T_end = currentTime;
        } else {
            recordedTimings.push({
                lineIndex: lineIndex,
                text: lineText.trim(),
                T_start: null,
                T_end: currentTime
            });
        }
        
        // 다음 줄 찾기
        let nextLineIndex = -1;
        for (let i = lineIndex + 1; i < lyricsLines.length; i++) {
            if (lyricsLines[i] && lyricsLines[i].trim() !== '') {
                nextLineIndex = i;
                break;
            }
        }
        
        if (nextLineIndex >= 0) {
            currentEditLineIndex = nextLineIndex;
            tapCount = 0; // 다음 줄의 첫 번째 탭을 위해 리셋
        } else {
            // 마지막 줄이면 완료
            currentEditLineIndex = -1;
            tapCount = 0;
        }
        
        updateTimingEditStatus();
        updateLyricsEditMode();
    }
}

// 시간 기록 상태 업데이트
function updateTimingEditStatus() {
    const timingEditStatus = document.getElementById('timingEditStatus');
    if (!timingEditStatus) return;
    
    if (currentEditLineIndex >= 0 && currentEditLineIndex < lyricsLines.length) {
        const lineText = lyricsLines[currentEditLineIndex].trim();
        const status = tapCount === 0 
            ? `현재 줄: "${lineText}" - 첫 번째 탭으로 시작 시간 기록`
            : `현재 줄: "${lineText}" - 두 번째 탭으로 끝 시간 기록`;
        timingEditStatus.textContent = status;
    } else {
        timingEditStatus.textContent = `기록 완료: ${recordedTimings.length}개 줄의 시간이 기록되었습니다.`;
    }
}

// 가사 줄 편집 모드 표시 업데이트
function updateLyricsEditMode() {
    document.querySelectorAll('.lyrics-line').forEach((line, index) => {
        line.classList.remove('editing', 'waiting-start', 'waiting-end', 'recorded');
        
        if (line.classList.contains('lyrics-line-empty')) return;
        
        const recorded = recordedTimings.find(t => t.lineIndex === index);
        
        if (index === currentEditLineIndex) {
            line.classList.add('editing');
            if (tapCount === 0) {
                line.classList.add('waiting-start');
            } else {
                line.classList.add('waiting-end');
            }
        } else if (recorded && recorded.T_start !== null && recorded.T_end !== null) {
            line.classList.add('recorded');
        }
    });
}

// JSON 내보내기
function exportTimingsToJSON() {
    // lineIndex 순서대로 정렬
    const sortedTimings = recordedTimings
        .filter(t => t.T_start !== null && t.T_end !== null)
        .sort((a, b) => a.lineIndex - b.lineIndex)
        .map(t => ({
            lineIndex: t.lineIndex,
            text: t.text,
            T_start: parseFloat(t.T_start.toFixed(3)),
            T_end: parseFloat(t.T_end.toFixed(3))
        }));
    
    const jsonData = {
        songId: currentSong.id,
        songTitle: currentSong.title,
        songArtist: currentSong.artist,
        timings: sortedTimings
    };
    
    const jsonString = JSON.stringify(jsonData, null, 2);
    
    // JSON 다운로드
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentSong.title}_timings.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // 콘솔에도 출력
    console.log('=== 시간 기록 JSON 데이터 ===');
    console.log(jsonString);
    
    // 클립보드에 복사
    navigator.clipboard.writeText(jsonString).then(() => {
        alert('JSON 데이터가 클립보드에 복사되었습니다!');
    }).catch(() => {
        alert('JSON 데이터가 생성되었습니다. 콘솔을 확인하세요.');
    });
}

// 가사 동기화 시작
function startLyricsSync() {
    if (lyricsSyncInterval) {
        clearInterval(lyricsSyncInterval);
    }
    
    // 100ms마다 현재 재생 시간 확인
    lyricsSyncInterval = setInterval(() => {
        syncLyricsWithAudio();
    }, 100);
    
    // 즉시 한 번 실행
    syncLyricsWithAudio();
}

// 가사 동기화 중지
function stopLyricsSync() {
    if (lyricsSyncInterval) {
        clearInterval(lyricsSyncInterval);
        lyricsSyncInterval = null;
    }
}

// 오디오 재생 시간에 맞춰 가사 동기화
function syncLyricsWithAudio() {
    if (!currentAudioElement || lyricsTiming.length === 0) return;
    
    const currentTime = currentAudioElement.currentTime;
    
    // syncOffset을 밀리초에서 초로 변환 (밀리초 / 1000)
    const syncOffsetInSeconds = syncOffset / 1000;
    
    // 현재 재생 시간에 맞는 가사 라인 찾기 (오프셋 적용)
    let targetLineIndex = -1;
    
    // 모든 타임스탬프에 오프셋을 일관되게 적용
    for (let i = 0; i < lyricsTiming.length; i++) {
        const timing = lyricsTiming[i];
        
        // 모든 타임스탬프에 syncOffset 적용 (밀리초를 초로 변환)
        const adjustedStartTime = timing.startTime + syncOffsetInSeconds;
        const adjustedEndTime = timing.endTime + syncOffsetInSeconds;
        
        // 음수 시간 방지 (0보다 작으면 0으로 설정)
        const safeStartTime = Math.max(0, adjustedStartTime);
        const safeEndTime = Math.max(safeStartTime, adjustedEndTime);
        
        // 현재 시간이 이 줄의 시간 범위 내에 있는지 확인
        if (currentTime >= safeStartTime && currentTime < safeEndTime) {
            targetLineIndex = timing.lineIndex;
            break;
        }
    }
    
    // 마지막 줄 처리 (오프셋 적용)
    if (targetLineIndex === -1 && lyricsTiming.length > 0) {
        const lastTiming = lyricsTiming[lyricsTiming.length - 1];
        const adjustedStartTime = Math.max(0, lastTiming.startTime + syncOffsetInSeconds);
        if (currentTime >= adjustedStartTime) {
            targetLineIndex = lastTiming.lineIndex;
        }
    }
    
    // 첫 번째 줄 처리 (오프셋이 음수일 때, 아직 첫 줄 시작 전)
    if (targetLineIndex === -1 && lyricsTiming.length > 0) {
        const firstTiming = lyricsTiming[0];
        const adjustedStartTime = firstTiming.startTime + syncOffsetInSeconds;
        if (adjustedStartTime <= 0 && currentTime >= 0) {
            // 오프셋으로 인해 첫 줄이 0초 이전에 시작하면, 0초부터 첫 줄 표시
            targetLineIndex = firstTiming.lineIndex;
        }
    }
    
    // 하이라이트 업데이트
    if (targetLineIndex !== currentLyricsLineIndex) {
        updateLyricsHighlight(targetLineIndex);
        currentLyricsLineIndex = targetLineIndex;
    }
}

// 가사 하이라이트 업데이트
function updateLyricsHighlight(lineIndex) {
    const lyricsLines = document.querySelectorAll('.lyrics-line');
    
    // 모든 하이라이트 제거
    lyricsLines.forEach(line => {
        line.classList.remove('active');
    });
    
    // data-line-index 속성을 사용해서 정확한 라인 찾기
    if (lineIndex >= 0) {
        const activeLine = Array.from(lyricsLines).find(line => {
            const dataIndex = parseInt(line.getAttribute('data-line-index'));
            return dataIndex === lineIndex;
        });
        
        // 빈 줄이 아닌 경우에만 하이라이트
        if (activeLine && !activeLine.classList.contains('lyrics-line-empty')) {
            activeLine.classList.add('active');
        }
    }
}

// 가사 하이라이트 초기화
function resetLyricsHighlight() {
    const lyricsLines = document.querySelectorAll('.lyrics-line');
    lyricsLines.forEach(line => {
        line.classList.remove('active');
    });
    currentLyricsLineIndex = -1;
}

