const canvas = document.getElementById("rouletteCanvas");
const ctx = canvas.getContext("2d");
const button = document.getElementById("spinButton");
const gauge = document.getElementById("powerGauge");

// --- [수정] 오디오 설정 및 잠금 해제 로직 ---
const tickSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
const winSound = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
tickSound.load();
winSound.load();
tickSound.addEventListener('canplaythrough', () => console.log("Tick sound loaded!"), false);
winSound.addEventListener('canplaythrough', () => console.log("Win sound loaded!"), false);
tickSound.volume = 0.4;
winSound.volume = 0.7;

// 브라우저 정책 해결을 위한 함수
function unlockAudio() {
    // 빈 재생을 통해 브라우저의 오디오 차단을 해제합니다.
    const promise1 = tickSound.play();
    if (promise1 !== undefined) {
        promise1.then(() => { tickSound.pause(); tickSound.currentTime = 0; }).catch(e => console.log("Unlock failed:", e));
    }
    const promise2 = winSound.play();
    if (promise2 !== undefined) {
        promise2.then(() => { winSound.pause(); winSound.currentTime = 0; }).catch(e => console.log("Unlock failed:", e));
    }
}

let lastTickAngle = 0; 

const prizes = [
    { label: "다이소 1만원", angle: 41 },
    { label: "올리브영 1만원", angle: 41 },
    { label: "프랭크 버거 세트", angle: 41 },
    { label: "싸이버거 세트", angle: 41 },
    { label: "GS25 1만원", angle: 41 },
    { label: "메가커피 1만원", angle: 41 },
    { label: "베라 1만원", angle: 41 },
    { label: "카톡 선물하기 1만원", angle: 41 },
    { label: "카톡 선물하기 2만원", angle: 32 }
];

const sections = prizes; // 굳이 다시 맵핑할 필요 없이 바로 사용 가능

let rotationAngle = 0;
let spinning = false;
let speed = 0;
let holdTime = 0;
let gaugeValue = 0;
let gaugeRunning = false;

function drawRoulette() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 20;
    let startAngle = 0; 
    
    // 외곽 테두리
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#333";
    ctx.fill();
    ctx.shadowBlur = 0;

    sections.forEach((section, index) => {
        const sliceAngle = (section.angle * Math.PI / 180);
        const endAngle = startAngle + sliceAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, `hsl(${index * 40}, 80%, 85%)`); // 색상 간격을 조정
        gradient.addColorStop(1, `hsl(${index * 40}, 70%, 65%)`);
        
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.fillStyle = "#222";
        ctx.font = "bold 13px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(section.label, radius - 20, 0); 
        ctx.restore();
        
        startAngle = endAngle;
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.stroke();
}

function drawArrow() {
    const centerX = canvas.width / 2;
    ctx.save();
    ctx.shadowBlur = 5;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.fillStyle = "#FF4500";
    ctx.beginPath();
    ctx.moveTo(centerX - 15, 0);
    ctx.lineTo(centerX + 15, 0);
    ctx.lineTo(centerX, 35);
    ctx.fill();
    ctx.restore();
}

button.addEventListener("mousedown", () => {
    unlockAudio(); // [추가] 클릭 시 오디오 잠금 해제
    holdTime = Date.now();
    gaugeValue = 0;
    gaugeRunning = true;
    updateGauge();
});

button.addEventListener("mouseup", () => {
    if (spinning) return; // 이미 돌아가고 있으면 중복 실행 방지
    let duration = Date.now() - holdTime;
    speed = Math.min(duration / 15, 50); // 너무 빠르지 않게 제한
    if (speed < 5) speed = Math.random() * 10 + 10;
    
    spinning = true;
    rotateWheel();
    gaugeRunning = false;
});

function updateGauge() {
    if (!gaugeRunning) return;
    gaugeValue = Math.min((Date.now() - holdTime) / 10, 100);
    gauge.style.width = `${gaugeValue}%`;
    requestAnimationFrame(updateGauge);
}

function rotateWheel() {
    if (!spinning) return;
    
    rotationAngle = (rotationAngle + speed) % 360;

    // --- [수정] 딸깍 소리 로직 개선 ---
    // 룰렛의 각 칸(약 40도)을 지날 때마다 소리가 나도록 조정
    let currentTickSection = Math.floor(rotationAngle / 20); 
    let lastTickSection = Math.floor(lastTickAngle / 20);

    if (currentTickSection !== lastTickSection) {
        const tick = tickSound.cloneNode(); // 소리 겹침 허용
        tick.volume = 0.2;
        tick.play().catch(() => {});
    }
    lastTickAngle = rotationAngle;
    
    speed *= 0.985; 

    if (speed < 0.1) {
        spinning = false;
        gauge.style.width = "0%"; // 게이지 초기화
        setTimeout(determinePrize, 200);
        return;
    }
    drawRotatedRoulette();
    requestAnimationFrame(rotateWheel);
}

function drawRotatedRoulette() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rotationAngle * Math.PI / 180);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
    drawRoulette();
    ctx.restore();
    drawArrow();
}

function determinePrize() {
    let winAngle = (360 - (rotationAngle % 360) + 270) % 360;
    let cumulativeAngle = 0;
    
    for (let i = 0; i < sections.length; i++) {
        cumulativeAngle += sections[i].angle;
        if (winAngle <= cumulativeAngle) {
            winSound.play().catch(() => {}); // 당첨 소리
            
            // 고급 콘페티 효과
            const duration = 2000;
            const end = Date.now() + duration;
            (function frame() {
                confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0, y: 0.7 } });
                confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1, y: 0.7 } });
                if (Date.now() < end) requestAnimationFrame(frame);
            }());

            setTimeout(() => {
                alert(`🎊 당첨을 축하합니다! : [${sections[i].label}] 🎊`);
            }, 500);
            return;
        }
    }
}

drawRoulette();
drawArrow();
