const statusLine = document.getElementById("runtimeStatus");
const statusDot = document.querySelector(".status-dot");
const wheel = document.getElementById("wheel");
const spinButton = document.getElementById("spinButton");
const controlHint = document.getElementById("controlHint");
const resultBlock = document.getElementById("resultBlock");
const prizeTitle = document.getElementById("prizeTitle");
const prizeDescription = document.getElementById("prizeDescription");
const redEnvelope = document.getElementById("redEnvelope");
const envelope = document.getElementById("envelope");
const redAmount = document.getElementById("redAmount");
const redCaption = document.getElementById("redCaption");
const grandPrize = document.getElementById("grandPrize");
const grandNumber = document.getElementById("grandNumber");
const grandYen = document.getElementById("grandYen");
const grandCaption = document.getElementById("grandCaption");
const closingWish = document.getElementById("closingWish");
const againButton = document.getElementById("againButton");

let cpp = null;
let spinning = false;
let currentRotation = 0;
let spinTimer = null;
let revealTimers = [];

function schedule(fn, delay) {
  const timer = setTimeout(fn, delay);
  revealTimers.push(timer);
  return timer;
}

function clearReveals() {
  revealTimers.forEach(clearTimeout);
  revealTimers = [];
}

function readRotation() {
  const transform = getComputedStyle(wheel).transform;
  if (!transform || transform === "none") return currentRotation;
  const matrix = new DOMMatrixReadOnly(transform);
  return (Math.atan2(matrix.b, matrix.a) * 180 / Math.PI + 360) % 360;
}

function hideOldResult() {
  clearReveals();
  resultBlock.classList.add("hidden");
  redEnvelope.classList.add("hidden");
  redEnvelope.classList.remove("show", "open");
  redAmount.classList.add("hidden");
  redAmount.classList.remove("reveal");
  grandPrize.classList.add("hidden");
  grandYen.classList.add("hidden");
  grandYen.classList.remove("reveal");
  closingWish.classList.add("hidden");
  closingWish.classList.remove("show");
}

function startWheel() {
  if (!cpp || spinning) return;
  hideOldResult();
  cpp.start();
  spinning = true;
  spinButton.textContent = "停止转盘";
  spinButton.classList.add("running");
  controlHint.textContent = "转盘持续旋转中……再次点击停止。";

  const angle = readRotation();
  wheel.style.animation = "none";
  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${angle}deg)`;
  void wheel.offsetWidth;
  wheel.style.animation = "wheel-spin .62s linear infinite";
}

function stopWheel() {
  if (!cpp || !spinning) return;
  spinning = false;

  // Selection is made by the compiled C++ WebAssembly module.
  const winner = cpp.stop();
  if (winner < 0 || winner > 3) return;

  const angle = readRotation();
  wheel.style.animation = "none";
  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${angle}deg)`;
  void wheel.offsetWidth;

  const targetAngle = (360 - winner * 90) % 360;
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const extra = (targetAngle - normalizedAngle + 360) % 360;
  const finalAngle = angle + extra + 5 * 360;

  spinButton.disabled = true;
  spinButton.textContent = "停止中…";
  spinButton.classList.remove("running");
  controlHint.textContent = "正在减速停止……";
  wheel.style.transition = "transform 4s cubic-bezier(.12,.72,.12,1)";
  wheel.style.transform = `rotate(${finalAngle}deg)`;

  const onEnd = (event) => {
    if (event.propertyName !== "transform") return;
    wheel.removeEventListener("transitionend", onEnd);
    currentRotation = finalAngle;
    showPrize(winner);
  };
  wheel.addEventListener("transitionend", onEnd);
}

function showPrize(index) {
  resultBlock.classList.remove("hidden");
  prizeTitle.textContent = cpp.title(index);
  prizeDescription.textContent = cpp.description(index);

  if (index === 0 || index === 1) {
    showClosingWish();
  }

  if (index === 2) {
    const amount = cpp.redPacket();
    prizeDescription.textContent = "神秘红包正在拆封……";
    redEnvelope.classList.remove("hidden");
    requestAnimationFrame(() => redEnvelope.classList.add("show"));
    redCaption.textContent = "红包即将开启！";
    schedule(() => {
      redEnvelope.classList.add("open");
      redAmount.textContent = `¥${amount}`;
      redAmount.classList.remove("hidden");
      requestAnimationFrame(() => redAmount.classList.add("reveal"));
      redCaption.textContent = `恭喜获得人民币 ${amount} 元！`;
      prizeDescription.textContent = "";
      schedule(showClosingWish, 650);
    }, 1350);
  }

  if (index === 3) {
    prizeDescription.textContent = "终极大奖揭晓中……";
    grandPrize.classList.remove("hidden");
    grandNumber.textContent = "100";
    grandYen.classList.add("hidden");
    grandYen.classList.remove("reveal");
    grandCaption.textContent = "两秒后揭晓单位……";
    schedule(() => {
      grandYen.classList.remove("hidden");
      requestAnimationFrame(() => grandYen.classList.add("reveal"));
      grandCaption.textContent = "恭喜获得终极大奖：100日元！";
      prizeDescription.textContent = "";
      schedule(showClosingWish, 800);
    }, 2000);
  }

  spinButton.disabled = false;
  spinButton.textContent = "开始转盘";
  spinButton.classList.remove("running");
  controlHint.textContent = "本轮抽奖已结束。点击按钮可以继续抽奖。";
  againButton.classList.remove("hidden");
  resultBlock.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showClosingWish() {
  closingWish.classList.remove("hidden");
  requestAnimationFrame(() => closingWish.classList.add("show"));
}

spinButton.addEventListener("click", () => {
  if (spinButton.disabled) return;
  if (spinning) stopWheel();
  else startWheel();
});

againButton.addEventListener("click", () => {
  hideOldResult();
  againButton.classList.add("hidden");
  controlHint.textContent = "点击开始转盘，转动后再次点击停止。";
  spinButton.scrollIntoView({ behavior: "smooth", block: "center" });
});

// Load the compiled C++ -> WebAssembly module.
if (typeof createBirthdayWasm !== "function") {
  statusLine.textContent = "C++ 模块未找到，请刷新网页";
  spinButton.textContent = "暂不可用";
} else {
  createBirthdayWasm()
    .then((module) => {
      cpp = {
        initialize: module.cwrap("lottery_initialize", null, []),
        start: module.cwrap("lottery_start", null, []),
        stop: module.cwrap("lottery_stop", "number", []),
        redPacket: module.cwrap("lottery_red_packet", "number", []),
        title: module.cwrap("lottery_prize_title", "string", ["number"]),
        description: module.cwrap("lottery_prize_description", "string", ["number"])
      };
      cpp.initialize();
      statusLine.textContent = "C++ WebAssembly 已就绪";
      statusDot.classList.add("ready");
      spinButton.disabled = false;
      spinButton.textContent = "开始转盘";
      controlHint.textContent = "点击开始转盘，再次点击停止。";
    })
    .catch((error) => {
      console.error(error);
      statusLine.textContent = "C++ 模块加载失败，请刷新网页";
      controlHint.textContent = "请检查网络后刷新页面。";
    });
}
