const canvas = document.getElementById("rouletteCanvas");
const ctx = canvas.getContext("2d");
const button = document.getElementById("spinButton");
const gauge = document.getElementById("powerGauge");

const tickSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'); // 딸깍 소리
const winSound = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');  // 당첨 소리
tickSound.volume = 0.5;
winSound.volume = 0.7;

let lastTickAngle = 0; // 마지막으로 소리가 난 각도 저장용

const prizes = [
    { label: "다이소 1만원", amount: 10000, angle: 41 },
    { label: "올리브영 1만원", amount: 10000, angle: 41 },
    { label: "프랭크 버거 세트", amount: 10000, angle: 41 },
    { label: "싸이버거 세트", amount: 10000, angle: 41 },
    { label: "GS25 1만원", amount: 5000, angle: 41 },
    { label: "메가커피 1만원", amount: 10000, angle: 41 },
    { label: "베라 1만원", amount: 10000, angle: 41 },
    { label: "카톡 선물하기 1만원", amount: 10000, angle: 41 },
    { label: "카톡 선물하기 2만원", amount: 10000, angle: 32 }
];

const sections = prizes.map(prize => ({
    label: prize.label,
    angle: prize.angle
}));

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
    let startAngle = 0; // 초기 각도 0부터 시작하도록 조정
    
    // 1. 외곽 테두리 및 그림자 효과
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#333"; // 테두리 색상
    ctx.fill();
    ctx.shadowBlur = 0; // 내부 요소에는 그림자 제거

    sections.forEach((section, index) => {
        const sliceAngle = (section.angle * Math.PI / 180);
        const endAngle = startAngle + sliceAngle;
        
        // 2. 부채꼴 그리기 (그라데이션 추가)
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        
        // 입체감을 위한 그라데이션
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, `hsl(${index * 139}, 80%, 85%)`);
        gradient.addColorStop(1, `hsl(${index * 139}, 70%, 65%)`);
        
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 3. 텍스트 스타일링
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.fillStyle = "#222";
        ctx.font = "bold 13px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "right"; // 오른쪽 정렬 후 밀어내기
        ctx.fillText(section.label, radius - 20, 0); 
        ctx.restore();
        
        startAngle = endAngle;
    });

    // 4. 중앙 장식(핀)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.stroke();
}
drawRoulette();

function drawArrow() {
    const centerX = canvas.width / 2;
    ctx.save();
    
    // 화살표 디자인 개선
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
    holdTime = Date.now();
    gaugeValue = 0;
    gaugeRunning = true;
    updateGauge();
});

button.addEventListener("mouseup", () => {
    let duration = Date.now() - holdTime;
    speed = duration / 20;
    if (speed > 5) {
        spinning = true;
        rotateWheel();
    }
    else {
      speed = Math.random() * 10 + 5;
      spinning = true;
      rotateWheel();
    }
    gaugeRunning = false;
});

function updateGauge() {
    if (!gaugeRunning) return;
    gaugeValue = Math.min((Date.now() - holdTime) / 10, 100);
    gauge.style.width = `${gaugeValue}%`;
    requestAnimationFrame(updateGauge);
}

// rotateWheel의 감속 로직을 조금 더 부드럽게 (옵션)
function rotateWheel() {
    if (!spinning) return;
    rotationAngle = (rotationAngle + speed) % 360;

    // [추가] 딸깍 소리 로직: 특정 각도(예: 20도)를 지날 때마다 소리 재생
    if (Math.abs(rotationAngle - lastTickAngle) > 20) {
        tickSound.currentTime = 0; // 소리 겹침 방지
        tickSound.play().catch(() => {}); // 브라우저 정책 대응
        lastTickAngle = rotationAngle;
    }
    
    // 자연스러운 감속 (0.985 정도로 조정)
    speed *= 0.985; 

    if (speed < 0.05) {
        spinning = false;
        setTimeout(determinePrize, 200); // 멈추고 살짝 뒤에 알림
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
    let winAngle = (360 - rotationAngle + 270) % 360;
    let cumulativeAngle = 0;
    
    for (let i = 0; i < sections.length; i++) {
        cumulativeAngle += sections[i].angle;
        if (winAngle <= cumulativeAngle) {
            // [추가] 당첨 소리 재생
            winSound.play().catch(() => {});
            
            // --- 고급 콘페티 효과 시작 ---
            const duration = 2 * 1000; // 2초 동안 발사
            const end = Date.now() + duration;

            (function frame() {
                // 왼쪽에서 쏘기
                confetti({
                    particleCount: 2,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0, y: 0.7 },
                    colors: ['#ff4757', '#ffa502']
                });
                // 오른쪽에서 쏘기
                confetti({
                    particleCount: 2,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1, y: 0.7 },
                    colors: ['#1e90ff', '#2ed573']
                });

                // 시간이 다 될 때까지 반복
                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            }());
            // --- 고급 콘페티 효과 끝 ---

            // 당첨 알림창 (콘페티가 시작된 후 약간 뒤에 띄움)
            setTimeout(() => {
                alert(`🎊 당첨을 축하합니다! : [${sections[i].label}] 🎊`);
            }, 700);
            
            return;
        }
    }
}

drawArrow();

