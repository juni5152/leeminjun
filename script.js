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

// 가사 오프셋 (초 단위) - 가사가 노래보다 미리 나오는 시간
const LYRIC_OFFSET = 1.8; // 기본값: 1.8초

// 가사 싱크 조정 관련 변수
let timeRecordListenerAdded = false;

// 가사 시간 기록 관련 변수 (제거됨)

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
    // 이전 오디오 중지 및 시간 표시 정리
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
    let audioUrl = song.audioSrc || song.audioUrl || song.audioBlobUrl;
    if (!audioUrl) {
        audioUrl = await loadAudioFile(song.id);
        if (audioUrl) {
            song.audioBlobUrl = audioUrl;
        }
    }
    
    if (audioUrl) {
        // 파일 프로토콜(file://) 사용 시 경로 조정
        const isFileProtocol = window.location.protocol === 'file:';
        let finalAudioUrl = audioUrl;
        
        // file:// 프로토콜일 때 경로 조정
        if (isFileProtocol) {
            // audio/로 시작하면 public/audio/로 변환
            if (audioUrl.startsWith('audio/')) {
                finalAudioUrl = 'public/' + audioUrl;
            }
            // public/audio/로 시작하지 않으면 추가
            else if (!audioUrl.startsWith('public/audio/') && !audioUrl.startsWith('./public/audio/')) {
                finalAudioUrl = 'public/audio/' + audioUrl;
            }
        }
        // HTTP 서버 사용 시 audio/ 경로는 그대로 사용 (서버가 자동 변환)
        
        // URL 인코딩 처리 (파일명에 공백이나 특수문자가 있을 경우)
        const encodedAudioUrl = encodeURI(finalAudioUrl);
        console.log('오디오 URL:', audioUrl);
        console.log('최종 URL:', finalAudioUrl);
        console.log('인코딩된 URL:', encodedAudioUrl);
        console.log('프로토콜:', window.location.protocol);
        
        audioContainer.innerHTML = `
            <audio id="audioPlayer" controls preload="auto" style="width: 100%; max-width: 600px; margin: 0 auto; display: block;">
                <source src="${encodedAudioUrl}" type="audio/wav">
                <source src="${encodedAudioUrl}" type="audio/mpeg">
                <source src="${encodedAudioUrl}" type="audio/ogg">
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
            </div>
        `;
        
        // DOM 업데이트 후 오디오 요소 가져오기 (약간의 지연 필요)
        setTimeout(() => {
        currentAudioElement = document.getElementById('audioPlayer');
        
            if (!currentAudioElement) {
                console.error('오디오 요소를 찾을 수 없습니다!');
                return;
            }
            
            // 오디오 로드 에러 처리
            currentAudioElement.addEventListener('error', (e) => {
                console.error('오디오 로드 오류:', e);
                console.error('오디오 요소 에러:', currentAudioElement?.error);
                if (currentAudioElement?.error) {
                    const errorCode = currentAudioElement.error.code;
                    let errorMsg = '알 수 없는 오류';
                    switch(errorCode) {
                        case 1: errorMsg = 'MEDIA_ERR_ABORTED: 사용자가 중단함'; break;
                        case 2: errorMsg = 'MEDIA_ERR_NETWORK: 네트워크 오류'; break;
                        case 3: errorMsg = 'MEDIA_ERR_DECODE: 디코딩 오류'; break;
                        case 4: errorMsg = 'MEDIA_ERR_SRC_NOT_SUPPORTED: 파일 형식 미지원 또는 파일을 찾을 수 없음'; break;
                    }
                    console.error('에러 코드:', errorCode);
                    console.error('에러 메시지:', errorMsg);
                    console.error('시도한 경로:', encodedAudioUrl);
                    alert(`오디오 파일을 로드할 수 없습니다.\n\n경로: ${encodedAudioUrl}\n에러: ${errorMsg}\n\n개발자 도구(F12) → Network 탭에서 파일이 로드되는지 확인하세요.`);
                }
            });
            
            // 오디오 로드 성공 확인
            currentAudioElement.addEventListener('loadeddata', () => {
                console.log('✅ 오디오 파일 로드 성공:', encodedAudioUrl);
                if (currentAudioElement) {
                    console.log('오디오 길이:', currentAudioElement.duration, '초');
                }
            });
            
            // 오디오 로드 시작 확인
            currentAudioElement.addEventListener('loadstart', () => {
                console.log('🔄 오디오 파일 로드 시작:', encodedAudioUrl);
            });
            
            // 오디오 로드 진행 상황
            currentAudioElement.addEventListener('progress', () => {
                if (currentAudioElement && currentAudioElement.buffered.length > 0) {
                    const bufferedEnd = currentAudioElement.buffered.end(currentAudioElement.buffered.length - 1);
                    const duration = currentAudioElement.duration;
                    if (duration > 0) {
                        const percentLoaded = (bufferedEnd / duration) * 100;
                        console.log(`오디오 로드 진행: ${percentLoaded.toFixed(1)}%`);
                    }
                }
            });
            
            
            // 오디오 종료 시 처리
            currentAudioElement.addEventListener('ended', () => {
                // 재생 종료 처리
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
            
            // timeupdate 이벤트: 재생 시간이 변경될 때마다 가사 동기화 및 스크롤
            currentAudioElement.addEventListener('timeupdate', () => {
                const lyricsSyncToggle = document.getElementById('lyricsSyncToggle');
                if (lyricsSyncToggle && lyricsSyncToggle.checked) {
                    syncLyricsWithAudio();
                }
            });
            
            // seeked 이벤트: 재생바를 움직여서 시간이 바뀌었을 때 즉시 스크롤
            currentAudioElement.addEventListener('seeked', () => {
                const lyricsSyncToggle = document.getElementById('lyricsSyncToggle');
                if (lyricsSyncToggle && lyricsSyncToggle.checked) {
                    // 즉시 동기화 및 스크롤
                    syncLyricsWithAudio();
                }
        });
        
        // 오디오 재생/일시정지 이벤트
        currentAudioElement.addEventListener('play', () => {
                const lyricsSyncToggle = document.getElementById('lyricsSyncToggle');
                if (lyricsSyncToggle && lyricsSyncToggle.checked) {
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
        }, 0);
        
        // 즉시 오디오 요소 참조 설정 (다른 코드에서 사용 가능하도록)
        currentAudioElement = document.getElementById('audioPlayer');
        
        // 전역 키보드 이벤트 리스너 추가 (한 번만)
        if (!timeRecordListenerAdded) {
            const handleTimeRecord = (e) => {
                // 입력 필드에 포커스가 있으면 무시
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                    return;
                }
                
                if ((e.code === 'Space' || e.code === 'Enter') && currentAudioElement) {
                    e.preventDefault();
                    const time = currentAudioElement.currentTime;
                    console.log(`[가사 싱크 기록] ${time.toFixed(2)}초`);
                }
            };
            
            document.addEventListener('keydown', handleTimeRecord);
            timeRecordListenerAdded = true;
        }
        
        // DOM 업데이트 후 컨트롤 요소 설정
        setTimeout(() => {
        // 재생 속도 조절
        const playbackRateControl = document.getElementById('playbackRate');
        const rateValue = document.getElementById('rateValue');
        
            if (playbackRateControl && rateValue && currentAudioElement) {
        playbackRateControl.addEventListener('input', (e) => {
            const rate = parseFloat(e.target.value);
                    if (currentAudioElement) {
            currentAudioElement.playbackRate = rate;
                    }
            rateValue.textContent = rate.toFixed(1) + 'x';
        });
            }
        
        // 기본 볼륨을 10%로 설정
        if (currentAudioElement) {
            currentAudioElement.volume = 0.1;
        }
        
        // 가사 동기화 토글
        const lyricsSyncToggle = document.getElementById('lyricsSyncToggle');
            if (lyricsSyncToggle) {
        lyricsSyncToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                startLyricsSync();
            } else {
                stopLyricsSync();
            }
        });
            }
        }, 0);
        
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
            lyricsHTML += `<div id="line-${index}" class="lyrics-line lyrics-line-empty" data-line-index="${index}">&nbsp;</div>`;
        } else {
            const translation = translations[index] || '';
            
            // 단어 단위로 분할하여 각 단어를 span으로 감싸기
            const wordsHTML = splitLineIntoWords(line);
            
            lyricsHTML += `<div id="line-${index}" class="lyrics-line" data-line-index="${index}">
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

// 사전 API 호출 함수 (CORS 문제 해결)
async function fetchDictionaryAPI(word) {
    if (!word || word.trim() === '') {
        console.log('fetchDictionaryAPI: 단어가 비어있습니다.');
        return null;
    }
    
    // 숙어(공백 포함)인 경우 첫 번째 단어만 사용
    const isPhrase = word.includes(' ');
    const searchWord = isPhrase ? word.split(' ')[0] : word;
    const cleanWord = normalizeWord(searchWord);
    
    if (!cleanWord || cleanWord.length < 2) {
        console.log('fetchDictionaryAPI: 단어가 너무 짧습니다:', cleanWord);
        return null;
    }
    
    console.log(`fetchDictionaryAPI: "${word}" 검색 중 (검색어: "${cleanWord}")`);
    
    // 로컬호스트인지 확인
    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1' || 
                        window.location.hostname === '' ||
                        window.location.protocol === 'file:';
    
    console.log('로컬호스트 여부:', isLocalhost, '호스트:', window.location.hostname, '프로토콜:', window.location.protocol);
    
    // 여러 API 엔드포인트 시도 (CORS 문제 해결)
    const apiEndpoints = [];
    
    if (isLocalhost) {
        // 로컬호스트에서는 CORS 프록시 우선 사용
        apiEndpoints.push(
            // CORS 프록시 1
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://api.dictionaryapi.dev/api/v2/entries/en/${cleanWord}`)}`,
            // CORS 프록시 2
            `https://corsproxy.io/?${encodeURIComponent(`https://api.dictionaryapi.dev/api/v2/entries/en/${cleanWord}`)}`,
            // 직접 호출 (마지막 시도)
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`
        );
    } else {
        // 배포 환경에서는 직접 호출 우선
        apiEndpoints.push(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://api.dictionaryapi.dev/api/v2/entries/en/${cleanWord}`)}`,
            `https://corsproxy.io/?${encodeURIComponent(`https://api.dictionaryapi.dev/api/v2/entries/en/${cleanWord}`)}`
        );
    }
    
    for (let i = 0; i < apiEndpoints.length; i++) {
        try {
            console.log(`API 엔드포인트 ${i + 1} 시도:`, apiEndpoints[i]);
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10초 타임아웃
            
            const response = await fetch(apiEndpoints[i], {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                mode: 'cors',
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            console.log(`API 응답 상태: ${response.status} ${response.statusText}`);
            
            if (response.ok) {
                let data;
                // CORS 프록시를 사용한 경우 응답 형식이 다를 수 있음
                if (apiEndpoints[i].includes('allorigins.win') || apiEndpoints[i].includes('corsproxy.io')) {
                    const text = await response.text();
                    try {
                        data = JSON.parse(text);
                    } catch (e) {
                        console.log('JSON 파싱 오류:', e);
                        // 이미 파싱된 경우
                        data = text;
                    }
                } else {
                    data = await response.json();
                }
                
                console.log('API 응답 데이터:', data);
                
                // 배열인 경우 첫 번째 요소 사용
                if (Array.isArray(data) && data.length > 0) {
                    const result = parseDictionaryData(data[0]);
                    console.log('파싱된 결과:', result);
                    return result;
                } else if (data && typeof data === 'object' && !Array.isArray(data)) {
                    const result = parseDictionaryData(data);
                    console.log('파싱된 결과:', result);
                    return result;
                } else {
                    console.log('예상치 못한 데이터 형식:', typeof data, data);
                }
            } else {
                console.log(`API 응답 오류 (${response.status}):`, response.statusText);
                const errorText = await response.text().catch(() => '');
                console.log('에러 응답 본문:', errorText);
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log(`API 엔드포인트 ${i + 1} 타임아웃`);
            } else {
                console.error(`API 엔드포인트 ${i + 1} 실패:`, error);
                console.error('에러 상세:', error.message, error.stack);
            }
            // 다음 엔드포인트 시도
            continue;
        }
    }
    
    console.log('모든 API 엔드포인트 실패');
    return null;
}

// 사전 API 데이터 파싱
function parseDictionaryData(data) {
    if (!data) return null;
    
    let meaning = '';
    let pronunciation = '';
    let example = '';
    
    // 발음 정보 추출
    if (data.phonetics && data.phonetics.length > 0) {
        const phonetic = data.phonetics.find(p => p.text) || data.phonetics[0];
        pronunciation = phonetic.text || '';
    }
    
    // 의미 추출
    if (data.meanings && data.meanings.length > 0) {
        const meanings = [];
        data.meanings.forEach(meaningObj => {
            if (meaningObj.definitions && meaningObj.definitions.length > 0) {
                const def = meaningObj.definitions[0];
                meanings.push(def.definition || '');
                
                // 예문 추출
                if (!example && def.example) {
                    example = def.example;
                }
            }
        });
        meaning = meanings.join('; ');
    }
    
    return {
        word: data.word || '',
        meaning: meaning,
        pronunciation: pronunciation,
        example: example
    };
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
            const vocabItem = createVocabItem(vocab, true);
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
                const vocabItem = createVocabItem(vocab, false);
                vocabList.appendChild(vocabItem);
            });
        }
    } else {
        vocabList.innerHTML = '<p>이 노래의 단어 목록이 없습니다.</p>';
    }
}

// 단어 항목 생성 함수
function createVocabItem(vocab, hasDetails) {
                const vocabItem = document.createElement('div');
                vocabItem.className = 'vocab-item';
    vocabItem.dataset.word = vocab.word;
    
                const phraseLabel = vocab.word.includes(' ') ? ' <span style="color: #667eea; font-size: 0.85em;">(숙어)</span>' : '';
    const loadingId = `loading-${vocab.word.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '')}`;
    
    let html = `
        <h3 style="cursor: pointer; user-select: none;" class="vocab-word-title" data-word="${escapeHTML(vocab.word)}">
            ${escapeHTML(vocab.word)}${phraseLabel}
            ${vocab.pronunciation ? ` <span class="pronunciation">${escapeHTML(vocab.pronunciation)}</span>` : ''}
            ${!hasDetails ? '<span style="color: #999; font-size: 0.7em; margin-left: 8px;">(클릭하여 사전 검색)</span>' : '<span style="color: #999; font-size: 0.7em; margin-left: 8px;">(클릭하여 사전에서 더 찾기)</span>'}
        </h3>
        <div id="${loadingId}" style="display: none; color: #667eea; font-size: 0.9em; margin: 5px 0;">사전 검색 중...</div>
    `;
    
    if (vocab.meaning) {
        html += `<p><strong>뜻:</strong> ${escapeHTML(vocab.meaning)}</p>`;
    } else if (hasDetails) {
        html += `<p style="color: #999; font-size: 0.9em;"><em>의미 정보가 없습니다.</em></p>`;
    }
    
    if (vocab.example) {
        html += `<div class="example"><strong>예문:</strong> "${escapeHTML(vocab.example)}"</div>`;
    }
    
    if (!hasDetails) {
        html += `<p style="color: #999; font-size: 0.9em;"><em>단어를 클릭하면 사전에서 의미를 검색합니다.</em></p>`;
    }
    
    vocabItem.innerHTML = html;
    
    // 단어 클릭 이벤트 추가 (모든 단어에 클릭 가능)
    const wordTitle = vocabItem.querySelector('.vocab-word-title');
    if (wordTitle) {
        wordTitle.style.cursor = 'pointer';
        wordTitle.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('단어 클릭됨:', vocab.word);
            await loadWordFromDictionary(vocab.word, vocabItem, loadingId);
        });
        
        // 호버 효과 추가
        wordTitle.addEventListener('mouseenter', () => {
            wordTitle.style.textDecoration = 'underline';
        });
        wordTitle.addEventListener('mouseleave', () => {
            wordTitle.style.textDecoration = 'none';
        });
    } else {
        console.error('vocab-word-title 요소를 찾을 수 없습니다:', vocab.word);
    }
    
    return vocabItem;
}

// 사전에서 단어 정보 로드
async function loadWordFromDictionary(word, vocabItem, loadingId) {
    console.log('loadWordFromDictionary 호출:', word, loadingId);
    
    const loadingDiv = document.getElementById(loadingId);
    if (loadingDiv) {
        loadingDiv.style.display = 'block';
        loadingDiv.textContent = '사전 검색 중...';
    }
    
    try {
        const dictData = await fetchDictionaryAPI(word);
        
        if (loadingDiv) {
            loadingDiv.style.display = 'none';
        }
        
        if (dictData) {
            // 단어 정보 업데이트
            const phraseLabel = word.includes(' ') ? ' <span style="color: #667eea; font-size: 0.85em;">(숙어)</span>' : '';
            let html = `
                <h3 style="cursor: pointer; user-select: none;" class="vocab-word-title" data-word="${escapeHTML(word)}">
                    ${escapeHTML(dictData.word || word)}${phraseLabel}
                    ${dictData.pronunciation ? ` <span class="pronunciation">${escapeHTML(dictData.pronunciation)}</span>` : ''}
                    <span style="color: #999; font-size: 0.7em; margin-left: 8px;">(사전 검색 완료)</span>
                </h3>
            `;
            
            if (dictData.meaning) {
                html += `<p><strong>뜻:</strong> ${escapeHTML(dictData.meaning)}</p>`;
            }
            
            if (dictData.example) {
                html += `<div class="example"><strong>예문:</strong> "${escapeHTML(dictData.example)}"</div>`;
            }
            
            vocabItem.innerHTML = html;
            vocabItem.style.opacity = '1';
            
            // 클릭 이벤트 다시 추가
            const wordTitle = vocabItem.querySelector('.vocab-word-title');
            if (wordTitle) {
                wordTitle.style.cursor = 'pointer';
                wordTitle.addEventListener('click', async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    await loadWordFromDictionary(word, vocabItem, loadingId);
                });
                
                wordTitle.addEventListener('mouseenter', () => {
                    wordTitle.style.textDecoration = 'underline';
                });
                wordTitle.addEventListener('mouseleave', () => {
                    wordTitle.style.textDecoration = 'none';
            });
        }
    } else {
            if (loadingDiv) {
                loadingDiv.style.display = 'none';
            }
            console.warn(`"${word}"에 대한 사전 정보를 찾을 수 없습니다.`);
            // alert 대신 콘솔에만 표시 (사용자 경험 개선)
            const errorMsg = document.createElement('p');
            errorMsg.style.color = '#ff6b6b';
            errorMsg.style.fontSize = '0.9em';
            errorMsg.textContent = `"${word}"에 대한 사전 정보를 찾을 수 없습니다. (콘솔 확인)`;
            vocabItem.appendChild(errorMsg);
        }
    } catch (error) {
        console.error('사전 API 호출 오류:', error);
        if (loadingDiv) {
            loadingDiv.style.display = 'none';
        }
        const errorMsg = document.createElement('p');
        errorMsg.style.color = '#ff6b6b';
        errorMsg.style.fontSize = '0.9em';
        errorMsg.textContent = `사전 검색 중 오류: ${error.message} (콘솔 확인)`;
        vocabItem.appendChild(errorMsg);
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
    
    // 요소가 없으면 함수 종료 (HTML에서 제거된 경우)
    if (!audioFileInput || !addCustomSongBtn) {
        console.log('파일 업로드 기능이 비활성화되었습니다. (요소가 HTML에 없음)');
        return;
    }
    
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
        const title = document.getElementById('customSongTitle');
        const artist = document.getElementById('customSongArtist');
        const lyrics = document.getElementById('customSongLyrics');
        
        if (!title || !artist || !lyrics) {
            console.warn('새 노래 추가 입력 필드를 찾을 수 없습니다.');
            return;
        }
        
        const titleValue = title.value.trim();
        const artistValue = artist.value.trim();
        const lyricsValue = lyrics.value.trim();
        
        if (!file) {
            alert('오디오 파일을 선택해주세요.');
            return;
        }
        
        if (!titleValue || !artistValue) {
            alert('노래 제목과 아티스트를 입력해주세요.');
            return;
        }
        
        if (!lyricsValue) {
            alert('가사를 입력해주세요.');
            return;
        }
        
        // 새 노래 객체 생성
        const newSongId = songs.length > 0 ? Math.max(...songs.map(s => s.id)) + 1 : 1;
        const blobUrl = URL.createObjectURL(file);
        const newSong = {
            id: newSongId,
            title: titleValue,
            artist: artistValue,
            albumCover: '', // 기본값: 빈 문자열 (플레이스홀더 이미지 표시)
            audioUrl: null,
            audioBlobUrl: blobUrl,
            lyrics: lyricsValue,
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
        title.value = '';
        artist.value = '';
        lyrics.value = '';
        audioFileInput.value = '';
        
        alert('노래가 추가되었습니다! 오디오 파일도 저장되어 다음에도 자동으로 불러옵니다.');
    });
}

// JSON 파일에서 타임스탬프 로드
// 시간 값을 초 단위 숫자로 정규화하는 함수
function normalizeTimeToSeconds(timeValue) {
    // null이나 undefined 체크
    if (timeValue == null) {
        console.warn('normalizeTimeToSeconds: timeValue가 null/undefined입니다.');
        return 0;
    }
    
    // 이미 숫자인 경우
    if (typeof timeValue === 'number') {
        // 1000 이상이면 밀리초로 간주하고 초로 변환
        if (timeValue >= 1000) {
            const seconds = timeValue / 1000;
            console.log(`[시간 정규화] 밀리초 → 초: ${timeValue}ms → ${seconds}s`);
            return seconds;
        }
        // 이미 초 단위인 경우
        return timeValue;
    }
    
    // 문자열인 경우
    if (typeof timeValue === 'string') {
        // "MM:SS" 또는 "MM:SS.mm" 형식 파싱
        const timeMatch = timeValue.match(/^(\d+):(\d+)(?:\.(\d+))?$/);
        if (timeMatch) {
            const minutes = parseInt(timeMatch[1], 10);
            const seconds = parseInt(timeMatch[2], 10);
            const milliseconds = timeMatch[3] ? parseFloat('0.' + timeMatch[3]) : 0;
            const totalSeconds = minutes * 60 + seconds + milliseconds;
            console.log(`[시간 정규화] 문자열 → 초: "${timeValue}" → ${totalSeconds}s`);
            return totalSeconds;
        }
        
        // 숫자 문자열인 경우
        const numValue = parseFloat(timeValue);
        if (!isNaN(numValue)) {
            // 1000 이상이면 밀리초로 간주
            if (numValue >= 1000) {
                const seconds = numValue / 1000;
                console.log(`[시간 정규화] 문자열(밀리초) → 초: "${timeValue}" → ${seconds}s`);
                return seconds;
            }
            return numValue;
        }
        
        console.warn(`[시간 정규화] 파싱 실패: "${timeValue}"`);
        return 0;
    }
    
    console.warn(`[시간 정규화] 지원하지 않는 타입: ${typeof timeValue}`, timeValue);
    return 0;
}

async function loadTimingsFromJSON(songId) {
    try {
        // 노래 ID에 맞는 JSON 파일명 생성
        const song = songs.find(s => s.id === songId);
        if (!song) return false;
        
        // file:// 프로토콜 체크
        const isFileProtocol = window.location.protocol === 'file:';
        
        if (isFileProtocol) {
            console.warn('⚠️ file:// 프로토콜에서는 JSON 파일 로드가 제한됩니다.');
            console.warn('로컬 서버를 사용하세요: node server.js 또는 python server.py');
            console.warn('그 다음 http://localhost:8000 에서 접속하세요.');
            return false;
        }
        
        // 가능한 파일명 목록 (다양한 형식 지원)
        const possibleFileNames = [
            `${song.title}_timings.json`, // "Shape of You_timings.json"
            `${song.title.replace(/\s+/g, ' ')}_timings.json`, // 공백 유지
            `${song.title.replace(/\s+/g, '_')}_timings.json`, // 공백을 언더스코어로
            `${song.title.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')}_timings.json`,
            `Shape of You_timings (1).json`, // 기존 파일명도 시도
            `Shape_of_You_timings.json`,
            `BlindingLights_timings.json`, // Blinding Lights 공백 제거 버전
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
                            // JSON 타임스탬프를 lyricsTiming 형식으로 변환 (시간 정규화 적용)
                            lyricsTiming = jsonData.timings.map((timing, index) => {
                                const originalStart = timing.T_start;
                                const originalEnd = timing.T_end;
                                const normalizedStart = normalizeTimeToSeconds(originalStart);
                                const normalizedEnd = normalizeTimeToSeconds(originalEnd);
                                
                                // 첫 번째와 마지막 항목에 대해 상세 로그 출력
                                if (index === 0 || index === jsonData.timings.length - 1) {
                                    console.log(`[타임스탬프 변환 ${index}]`, {
                                        원본: { T_start: originalStart, T_end: originalEnd },
                                        변환: { startTime: normalizedStart, endTime: normalizedEnd }
                                    });
                                }
                                
                                return {
                                lineIndex: timing.lineIndex,
                                    startTime: normalizedStart,
                                    endTime: normalizedEnd,
                                text: timing.text || ''
                                };
                            });
                            
                            // 타임스탬프 유효성 검사
                            if (lyricsTiming.length > 0 && lyricsTiming[0].startTime >= 0) {
                                console.log(`✅ 타임스탬프 JSON 파일 로드 완료: ${fileName} (${lyricsTiming.length}개 줄)`);
                                console.log('첫 번째 타임스탬프:', lyricsTiming[0]);
                                console.log('마지막 타임스탬프:', lyricsTiming[lyricsTiming.length - 1]);
                                
                                // 오디오가 로드되어 있으면 현재 시간과 비교
                                if (currentAudioElement && currentAudioElement.duration) {
                                    console.log(`[시간 비교] 오디오 길이: ${currentAudioElement.duration.toFixed(2)}초`);
                                    console.log(`[시간 비교] 첫 가사 시작: ${lyricsTiming[0].startTime.toFixed(2)}초`);
                                    console.log(`[시간 비교] 마지막 가사 끝: ${lyricsTiming[lyricsTiming.length - 1].endTime.toFixed(2)}초`);
                                }
                                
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
                // CORS 에러인 경우 명확히 표시
                if (err.message && err.message.includes('CORS')) {
                    console.error('CORS 에러: 로컬 서버를 사용하세요.');
                }
                // 다음 파일명 시도
                continue;
            }
        }
        
        console.log(`타임스탬프 JSON 파일을 찾을 수 없습니다: ${song.title}`);
        return false;
    } catch (error) {
        console.log('타임스탬프 JSON 파일 로드 실패:', error);
        if (error.message && error.message.includes('CORS')) {
            console.error('CORS 에러 발생. 로컬 서버를 사용하세요: node server.js');
        }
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

// 가사 클릭 핸들러
const handleLyricClick = (time) => {
    // 1. 오디오가 없으면 무시
    if (!currentAudioElement) return;
    
    // 2. 오디오의 현재 시간을 클릭한 가사의 시간으로 변경
    currentAudioElement.currentTime = time; 
    
    // 3. 만약 멈춰있었다면 재생
    if (currentAudioElement.paused) {
        currentAudioElement.play().catch(err => {
            console.warn('재생 실패:', err);
        });
    }
};

// 가사 라인 클릭 이벤트 설정
function setupLyricsLineClickEvents() {
    const lyricsLineElements = document.querySelectorAll('.lyrics-line');
    lyricsLineElements.forEach((lineElement) => {
        // 기존 이벤트 리스너 제거 (중복 방지)
        const newElement = lineElement.cloneNode(true);
        lineElement.parentNode.replaceChild(newElement, lineElement);
        
        // 새 이벤트 리스너 추가
        const lineIndex = parseInt(newElement.getAttribute('data-line-index'));
        
        // 빈 줄이 아닌 경우에만 클릭 이벤트 추가
        if (newElement.classList.contains('lyrics-line-empty')) {
        return;
    }
    
        // 클릭 가능한 커서 스타일 추가
        newElement.style.cursor = 'pointer';
        newElement.title = '클릭하여 해당 부분 재생';
        
        newElement.addEventListener('click', () => {
            let targetTime = 0;
            
            // 노래별 싱크 조절 오프셋 (가사 클릭 시 offset을 빼서 실제 오디오 시간으로 이동)
            const songOffset = (currentSong && currentSong.offset) ? currentSong.offset : 0;
            
            // 타임스탬프가 있는 경우
            if (lyricsTiming.length > 0) {
                const timing = lyricsTiming.find(t => t.lineIndex === lineIndex);
                if (timing) {
                    // 타이밍에 offset이 적용되어 있으므로, 실제 오디오 시간으로 이동하려면 offset을 빼야 함
                    targetTime = Math.max(0, timing.startTime - songOffset);
        } else {
                    return; // 타임스탬프를 찾을 수 없으면 무시
                }
        } else {
                // 타임스탬프가 없는 경우, 가사 줄 인덱스를 기반으로 대략적인 시간 계산
                if (lyricsLines.length > 0 && currentAudioElement && currentAudioElement.duration) {
                    const estimatedTimePerLine = currentAudioElement.duration / lyricsLines.length;
                    targetTime = lineIndex * estimatedTimePerLine;
                    targetTime = Math.max(0, Math.min(targetTime, currentAudioElement.duration - 0.5));
        } else {
                    return; // 시간을 계산할 수 없으면 무시
                }
            }
            
            // handleLyricClick 함수 사용
            handleLyricClick(targetTime);
            
            // 클릭한 줄 하이라이트 (스크롤은 updateLyricsHighlight 내부에서 처리)
            updateLyricsHighlight(lineIndex);
        });
        
        // 호버 효과 추가
        newElement.addEventListener('mouseenter', () => {
            if (!newElement.classList.contains('lyrics-line-empty')) {
                newElement.style.backgroundColor = 'rgba(102, 126, 234, 0.1)';
            }
        });
        
        newElement.addEventListener('mouseleave', () => {
            if (!newElement.classList.contains('active')) {
                newElement.style.backgroundColor = '';
            }
        });
    });
}

// 시간 기록 모드 관련 함수 제거됨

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
    // 가사 오프셋 적용: 현재 시간보다 앞선 가사를 찾기 위해 오프셋을 더함
    const searchTime = currentTime + LYRIC_OFFSET;
    
    // 노래별 싱크 조절 오프셋 (가사가 빨리 나올 때 지연시키기 위해 타이밍에 더함)
    const songOffset = (currentSong && currentSong.offset) ? currentSong.offset : 0;
    
    // 현재 재생 시간에 맞는 가사 라인 찾기
    let targetLineIndex = -1;
    let matchedTiming = null;
    
    // 모든 타임스탬프 확인
    for (let i = 0; i < lyricsTiming.length; i++) {
        const timing = lyricsTiming[i];
        
        // 노래별 오프셋 적용: 가사가 빨리 나올 때 타이밍에 offset을 더해서 지연시킴
        const actualStartTime = timing.startTime + songOffset;
        const actualEndTime = timing.endTime + songOffset;
        
        // 검색 시간(searchTime)이 이 줄의 시간 범위 내에 있는지 확인
        if (searchTime >= actualStartTime && searchTime < actualEndTime) {
            targetLineIndex = timing.lineIndex;
            matchedTiming = timing;
            break;
        }
    }
    
    // 마지막 줄 처리
    if (targetLineIndex === -1 && lyricsTiming.length > 0) {
        const lastTiming = lyricsTiming[lyricsTiming.length - 1];
        const actualLastStartTime = lastTiming.startTime + songOffset;
        if (searchTime >= actualLastStartTime) {
            targetLineIndex = lastTiming.lineIndex;
            matchedTiming = lastTiming;
        }
    }
    
    // 디버깅: 현재 시간과 매칭된 가사 시간 비교 (매 1초마다 또는 라인이 변경될 때만)
    if (matchedTiming && (targetLineIndex !== currentLyricsLineIndex || Math.floor(currentTime) !== Math.floor((syncLyricsWithAudio.lastLoggedTime || 0)))) {
        const actualStartTime = matchedTiming.startTime + songOffset;
        const actualEndTime = matchedTiming.endTime + songOffset;
        console.log(`[가사 싱크 비교]`, {
            '현재 오디오 시간': currentTime.toFixed(2) + '초',
            '검색 시간 (오프셋 적용)': searchTime.toFixed(2) + '초',
            '전역 오프셋': LYRIC_OFFSET + '초',
            '노래별 오프셋': songOffset + '초',
            '매칭된 가사': matchedTiming.text,
            '원본 가사 시작 시간': matchedTiming.startTime.toFixed(2) + '초',
            '실제 가사 시작 시간 (오프셋 적용)': actualStartTime.toFixed(2) + '초',
            '실제 가사 끝 시간 (오프셋 적용)': actualEndTime.toFixed(2) + '초',
            '시간 차이 (검색 시간 기준)': (searchTime - actualStartTime).toFixed(2) + '초'
        });
        syncLyricsWithAudio.lastLoggedTime = currentTime;
    }
    
    // 하이라이트 업데이트 (스크롤은 updateLyricsHighlight 내부에서 처리)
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
    
    // ID로 요소 찾기: document.getElementById("line-${index}")
    if (lineIndex >= 0) {
        const activeLine = document.getElementById(`line-${lineIndex}`);
        
        // 빈 줄이 아닌 경우에만 하이라이트 및 스크롤
        if (activeLine && !activeLine.classList.contains('lyrics-line-empty')) {
            activeLine.classList.add('active');
            
            // 하이라이트된 요소를 정중앙으로 스크롤
            activeLine.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }
    }
}

// 가사 줄로 스크롤 (ID 사용)
function scrollToLyricLine(lineIndex) {
    if (lineIndex < 0) return;
    
    // ID로 요소 찾기: document.getElementById("line-${index}")
    const targetLine = document.getElementById(`line-${lineIndex}`);
    
    if (!targetLine || targetLine.classList.contains('lyrics-line-empty')) {
        return;
    }
    
    // scrollIntoView로 정중앙으로 스크롤
    targetLine.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
    });
}

// 가사 하이라이트 초기화
function resetLyricsHighlight() {
    const lyricsLines = document.querySelectorAll('.lyrics-line');
    lyricsLines.forEach(line => {
        line.classList.remove('active');
    });
    currentLyricsLineIndex = -1;
}

