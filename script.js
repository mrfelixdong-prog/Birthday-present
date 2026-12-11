const birthday = document.getElementById("birthday");
const game = document.getElementById("game");
const enterBtn = document.getElementById("enterBtn");
const wheel = document.getElementById("wheel");
const spinBtn = document.getElementById("spinBtn");
const hint = document.getElementById("hint");
const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");
const grandReveal = document.getElementById("grandReveal");
const grandNumber = document.getElementById("grandNumber");
const grandCaption = document.getElementById("grandCaption");
const againBtn = document.getElementById("againBtn");

const prizes = [
  {
    title: "一等奖：帮忙卡",
    description: "不超过15分钟帮忙，仅限持卡人醒着时使用；签署人：DMT"
  },
  {
    title: "二等奖：咨询卡",
    description: "免费找持卡人咨询问题。难度最好在我能力范围内，否则我就得借助 AI 了；回答时长不超过三分钟，研究时长不超过10分钟。签署人：DMT"
  },
  {
    title: "三等奖：神秘红包",
    description: ""
  },
  {
    title: "终极大奖",
    description: "100日元"
  }
];

let spinning = false;
let revealTimer = null;
let spinStartAngle = 0;
let spinStartedAt = 0;
const spinDegreesPerSecond = 480;

enterBtn.addEventListener("click", () => {
  birthday.classList.add("hidden");
  game.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function readAngle() {
  const transform = getComputedStyle(wheel).transform;
  if (!transform || transform === "none") return 0;
  const matrix = new DOMMatrixReadOnly(transform);
  return (Math.atan2(matrix.b, matrix.a) * 180 / Math.PI + 360) % 360;
}

function resetResult() {
  result.classList.add("hidden");
  grandReveal.classList.add("hidden");
  grandNumber.classList.remove("revealed");
  grandNumber.textContent = "100";
  grandCaption.textContent = "3 秒后揭晓";
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
}

function startSpin() {
  resetResult();
  spinning = true;
  spinBtn.textContent = "停止抽奖";
  spinBtn.classList.add("stop");
  hint.textContent = "转盘正在旋转，再次点击停止。";

  spinStartAngle = readAngle();
  spinStartedAt = performance.now();
  wheel.style.transition = "none";
  wheel.style.animation = "none";
  wheel.style.transform = `rotate(${spinStartAngle}deg)`;
  void wheel.offsetWidth;
  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${spinStartAngle + 360}deg)`;
  wheel.style.transition = `transform ${360 / spinDegreesPerSecond}s linear`;
}

function stopSpin() {
  if (!spinning) return;
  spinning = false;

  const elapsedSeconds = (performance.now() - spinStartedAt) / 1000;
  const progressedAngle = spinStartAngle + elapsedSeconds * spinDegreesPerSecond;
  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${progressedAngle}deg)`;
  void wheel.offsetWidth;

  // 每个奖项对应 90 度；最终停点由实际指针位置决定。
  const normalized = ((progressedAngle % 360) + 360) % 360;
  const winnerIndex = Math.floor((((360 - normalized + 45) % 360) / 90)) % 4;
  const stopAngle = (360 - winnerIndex * 90) % 360;
  const extra = (stopAngle - normalized + 360) % 360;
  const finalAngle = progressedAngle + extra + 4 * 360;

  spinBtn.disabled = true;
  spinBtn.textContent = "停止中…";
  spinBtn.classList.remove("stop");
  hint.textContent = "转盘正在减速停止……";
  wheel.style.transition = "transform 3.8s cubic-bezier(.12,.72,.12,1)";
  wheel.style.transform = `rotate(${finalAngle}deg)`;

  const onEnd = (event) => {
    if (event.propertyName !== "transform") return;
    wheel.removeEventListener("transitionend", onEnd);
    showResult(winnerIndex);
  };
  wheel.addEventListener("transitionend", onEnd);
}

function showResult(index) {
  const prize = prizes[index];
  result.classList.remove("hidden");
  resultTitle.textContent = prize.title;
  resultDescription.textContent = prize.description;

  if (index === 2) {
    const amount = Math.floor(Math.random() * 25) + 1;
    resultDescription.textContent = `恭喜获得人民币 ${amount} 元！`;
  }

  if (index === 3) {
    resultDescription.textContent = "终极大奖揭晓中……";
    grandReveal.classList.remove("hidden");
    grandNumber.textContent = "100";
    grandNumber.classList.remove("revealed");
    grandCaption.textContent = "等待 3 秒揭晓";
    revealTimer = setTimeout(() => {
      grandNumber.textContent = "100日元";
      grandNumber.classList.add("revealed");
      grandCaption.textContent = "恭喜获得终极大奖！";
      resultDescription.textContent = "";
      revealTimer = null;
    }, 3000);
  }

  spinBtn.disabled = false;
  spinBtn.textContent = "开始抽奖";
  spinBtn.classList.remove("stop");
  hint.textContent = "本轮抽奖已结束。点击按钮开始下一轮。";
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

spinBtn.addEventListener("click", () => {
  if (spinBtn.disabled) return;
  if (spinning) stopSpin();
  else startSpin();
});

againBtn.addEventListener("click", () => {
  resetResult();
  hint.textContent = "点击开始转动，再次点击停止。";
  spinBtn.scrollIntoView({ behavior: "smooth", block: "center" });
});
