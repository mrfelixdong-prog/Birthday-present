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
const grandUnit = document.getElementById("grandUnit");
const grandCaption = document.getElementById("grandCaption");
const redEnvelopeReveal = document.getElementById("redEnvelopeReveal");
const envelope = document.getElementById("envelope");
const redEnvelopeAmount = document.getElementById("redEnvelopeAmount");
const redEnvelopeCaption = document.getElementById("redEnvelopeCaption");
const closingWish = document.getElementById("closingWish");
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
let rotation = 0;
let animationFrameId = null;
let previousFrameTime = 0;
let redRevealTimer = null;
let grandRevealTimer = null;
let finishWishTimer = null;
const spinSpeed = 720; // degrees per second

// 展开转盘但不隐藏生日蛋糕；转盘页内也有一份生日蛋糕横幅。
enterBtn.addEventListener("click", () => {
  game.classList.remove("hidden");
  game.scrollIntoView({ behavior: "smooth", block: "start" });
});

function clearResultTimers() {
  if (redRevealTimer) clearTimeout(redRevealTimer);
  if (grandRevealTimer) clearTimeout(grandRevealTimer);
  if (finishWishTimer) clearTimeout(finishWishTimer);
  redRevealTimer = null;
  grandRevealTimer = null;
  finishWishTimer = null;
}

function resetResult() {
  clearResultTimers();
  result.classList.add("hidden");
  grandReveal.classList.add("hidden");
  grandNumber.textContent = "100";
  grandNumber.classList.remove("revealed");
  grandUnit.classList.add("hidden");
  grandUnit.classList.remove("animate");

  redEnvelopeReveal.classList.add("hidden");
  redEnvelopeReveal.classList.remove("show", "open");
  redEnvelopeAmount.classList.add("hidden");
  redEnvelopeAmount.classList.remove("reveal");
  redEnvelopeAmount.textContent = "¥0";
  redEnvelopeCaption.textContent = "神秘红包正在开启……";

  closingWish.classList.add("hidden");
  closingWish.classList.remove("show");
}

function showClosingWish() {
  closingWish.classList.remove("hidden");
  requestAnimationFrame(() => closingWish.classList.add("show"));
}

function animateWheel(timestamp) {
  if (!spinning) return;

  if (!previousFrameTime) previousFrameTime = timestamp;
  const deltaSeconds = Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;

  rotation += spinSpeed * deltaSeconds;
  wheel.style.transform = `rotate(${rotation}deg)`;
  animationFrameId = requestAnimationFrame(animateWheel);
}

function startSpin() {
  resetResult();
  spinning = true;
  spinBtn.textContent = "停止抽奖";
  spinBtn.classList.add("stop");
  hint.textContent = "转盘正在持续旋转，再次点击停止。";

  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${rotation}deg)`;
  previousFrameTime = 0;

  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
  }
  animationFrameId = requestAnimationFrame(animateWheel);
}

function stopSpin() {
  if (!spinning) return;

  spinning = false;
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  // 随机选择一个奖项，并让对应扇区最终停在顶部指针下。
  const winnerIndex = Math.floor(Math.random() * prizes.length);
  const normalizedAngle = ((rotation % 360) + 360) % 360;
  const targetAngle = (360 - winnerIndex * 90) % 360;
  const extraAngle = (targetAngle - normalizedAngle + 360) % 360;
  const finalRotation = rotation + extraAngle + 5 * 360;

  spinBtn.disabled = true;
  spinBtn.textContent = "停止中…";
  spinBtn.classList.remove("stop");
  hint.textContent = "转盘正在减速停止……";

  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${rotation}deg)`;
  void wheel.offsetWidth;
  wheel.style.transition = "transform 4s cubic-bezier(.12,.72,.12,1)";
  wheel.style.transform = `rotate(${finalRotation}deg)`;

  const onEnd = (event) => {
    if (event.propertyName !== "transform") return;
    wheel.removeEventListener("transitionend", onEnd);
    rotation = finalRotation;
    showResult(winnerIndex);
  };
  wheel.addEventListener("transitionend", onEnd);
}

function showResult(index) {
  const prize = prizes[index];
  result.classList.remove("hidden");
  resultTitle.textContent = prize.title;
  resultDescription.textContent = prize.description;

  if (index === 0 || index === 1) {
    showClosingWish();
  }

  // 三等奖：红包先弹出并打开，再揭晓随机金额。
  if (index === 2) {
    const amount = Math.floor(Math.random() * 25) + 1;
    resultDescription.textContent = "神秘红包正在拆封……";
    redEnvelopeReveal.classList.remove("hidden");
    requestAnimationFrame(() => redEnvelopeReveal.classList.add("show"));

    redRevealTimer = setTimeout(() => {
      envelope.classList.add("open");
      redEnvelopeAmount.textContent = `¥${amount}`;
      redEnvelopeAmount.classList.remove("hidden");
      requestAnimationFrame(() => redEnvelopeAmount.classList.add("reveal"));
      redEnvelopeCaption.textContent = `恭喜获得人民币 ${amount} 元！`;
      resultDescription.textContent = "";
      showClosingWish();
      redRevealTimer = null;
    }, 1450);
  }

  // 终极大奖：先单独显示100，2秒后用动画揭晓“日元”两个大字。
  if (index === 3) {
    resultDescription.textContent = "终极大奖揭晓中……";
    grandReveal.classList.remove("hidden");
    grandNumber.textContent = "100";
    grandNumber.classList.remove("revealed");
    grandUnit.classList.add("hidden");
    grandUnit.classList.remove("animate");
    grandCaption.textContent = "等待 2 秒揭晓";

    grandRevealTimer = setTimeout(() => {
      grandUnit.classList.remove("hidden");
      requestAnimationFrame(() => grandUnit.classList.add("animate"));
      grandCaption.textContent = "恭喜获得 100 日元！";
      resultDescription.textContent = "";
      grandRevealTimer = null;
      finishWishTimer = setTimeout(showClosingWish, 700);
    }, 2000);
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
