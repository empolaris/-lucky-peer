const pages = document.querySelectorAll(".page");
const page8Index = Array.from(pages).findIndex(p =>
  p.classList.contains("page8")
); // ★ 现在是全局变量
let currentPage = 0;
let prevPage = 0;
let isAnimating = false;
let page8HoverEnabled = false;
let slideshowStarted = false;   // ★ 加这个
let pageNavDots = [];   // 左侧导航用的小点

document.addEventListener("wheel", function (event) {
  if (isAnimating) return;

  const delta = Math.sign(event.deltaY);
  const currentPageElement = pages[currentPage];

  const isHorizontal =
    currentPageElement.classList.contains("page--horizontal");

  if (isHorizontal) {
    // ===== 横向滚动：小步平滑移动 =====
    const horizontalContainer =
      currentPageElement.querySelector(".horizontal-scroll");
    const maxScrollLeft =
      horizontalContainer.scrollWidth - horizontalContainer.clientWidth;
    const currentScrollLeft = horizontalContainer.scrollLeft;

    // 一次滚动的步长（越小越丝滑）
    const step = 60; // 你可以试试 40 / 50 / 80 自己调手感

    if (delta > 0) {
      // 向下滚 → 往右
      if (currentScrollLeft < maxScrollLeft - 1) {
        // 还没滑到最右 → 只在当前横向容器里平滑滑动
        horizontalContainer.scrollLeft += step;
        return; // 不翻页，不触发下面的 window.scrollTo
      } else if (currentPage < pages.length - 1) {
        // 已经在最右，再往下滚 → 翻到下一纵向 page
        prevPage = currentPage;
        currentPage++;
      }
    } else {
      // 向上滚 → 往左
      if (currentScrollLeft > 1) {
        // 还没回到最左 → 只在当前横向容器里滑动
        horizontalContainer.scrollLeft -= step;
        return;
      } else if (currentPage > 0) {
        // 已经在最左，再往上滚 → 翻回上一纵向 page
        prevPage = currentPage;
        currentPage--;
      }
    }

  } else {
    // ===== 纵向滚动：保持原来「一页一页」逻辑 =====
    prevPage = currentPage;
    if (delta > 0 && currentPage < pages.length - 1) {
      currentPage++;
    } else if (delta < 0 && currentPage > 0) {
      currentPage--;
    }
  }

  // ===== 公共：翻上下 page 的动画（保持原样）=====
  isAnimating = true;
  const targetY = pages[currentPage].offsetTop;
  const distance = Math.abs(targetY - window.pageYOffset);
  const duration = Math.max(distance * 1.5, 500);

  window.scrollTo({
    top: targetY,
    left: 0,
    behavior: "smooth",
  });

  setTimeout(() => {
    resetAnimationState(prevPage);
    isAnimating = false;
  }, duration);

  if (window.updateBookNavActive) {
    window.updateBookNavActive();
  }
  playPageAnimation(currentPage);
 
});



function resetAnimationState(pageIndex) {
  console.log(`Resetting animation for page ${pageIndex}`);
  if (pageIndex === 0) {
    // Reset slideshow
    clearInterval(slideshowInterval);
    const slides = document.querySelectorAll(".slideshow-image");
    slides.forEach((slide) => {
      slide.style.opacity = 0;
      slide.classList.remove("active");
    });
    currentSlide = 0;
  }
 // 只重置「需要做动画的图片部分」就好，先别管 overlay-text 和文字
const elements =
document.querySelectorAll(`.page.page${pageIndex} .background-image, 
    .page.page${pageIndex} .left-image, 
    .page.page${pageIndex} .right-image`);

elements.forEach((el) => {
el.style.opacity = 0;
el.style.transform = "";
});

// 暂时去掉整段 custom-text-8~22 的处理
}

function updatePageNavActive() {
  if (!pageNavDots || !pageNavDots.length) return;
  pageNavDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentPage);
  });
}

function playPageAnimation(pageIndex) {
  console.log(`Playing animation for page ${pageIndex}`);
  if (pageIndex === 0) {
    if (!slideshowStarted) {
      slideshowStarted = true; // 标记为启动
    slideshowInterval = setInterval(showSlide, 1000);
    // 初始化显示第一张
    showSlide();}
  } else if (pageIndex === 1) {
    anime
      .timeline({
        targets: ".page.page1 .background-image",
        easing: "easeOutQuad",
        duration: 1000,
        autoplay: true,
      })
      .add({
        opacity: [0, 1],
        delay: 500,
      });

    anime
      .timeline({
        targets: ".page.page1 .left-image",
        easing: "easeOutQuad",
        duration: 1000,
        autoplay: true,
      })
      .add({
        translateX: ["-100%", "0%"],
        opacity: [0, 1],
        delay: 500,
      });

    anime
      .timeline({
        targets: ".page.page1 .right-image",
        easing: "easeOutQuad",
        duration: 1000,
        autoplay: true,
      })
      .add({
        translateX: ["100%", "0%"],
        opacity: [0, 1],
        delay: 1000,
      });

    anime
      .timeline({
        targets: ".page.page1 .overlay-text",
        easing: "easeOutQuad",
        duration: 1000,
        autoplay: true,
      })
      .add({
        opacity: [0, 1],
        delay: 2000,
      });
  } else if (pageIndex === page8Index) {
    // ★ 进入第8页时，强制设为「左侧状态」
    const page8 = document.querySelector(".page.page8");
    if (!page8) return;

    // 初始强制：8.2 + 右侧文字
    page8.classList.add("state-left");
    page8.classList.remove("state-right");

    // 先锁住 hover
    page8HoverEnabled = false;

    // 一段时间后再允许左右切换
    setTimeout(() => {
      page8HoverEnabled = true;
    }, 800); // 你可以调：500 / 1000 / 1500ms 都可以
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const jumpBtn = document.getElementById('jump');
  jumpBtn.addEventListener('click', () => {
    if (currentPage < pages.length - 1) {
      currentPage++;
      const targetY = pages[currentPage].offsetTop;
      window.scrollTo({
        top: targetY,
        left: 0,
        behavior: "smooth",
      });
      if (window.updateBookNavActive) {
        window.updateBookNavActive();
      }
      playPageAnimation(currentPage);
    }
  });
});


let currentSlide = 0; // 当前图片索引
const totalSlides = document.querySelectorAll('.slideshow-image').length; // 总图片数量
let slideshowInterval; // 动画定时器

// 获取元素
const textLeft = document.querySelector('.text1');
const textRight = document.querySelector('.text2');
const slides = document.querySelectorAll('.slideshow-image');

// 初始化状态
function initPage() {
  slides.forEach((slide, index) => {
    slide.style.opacity = index === 0 ? '1' : '0'; // 仅显示第一张图片
  });
  textLeft.style.opacity = '1'; // 确保 text1 初始显示
  textRight.classList.remove('show'); // 确保 text2 初始隐藏
}
// 图片切换函数
function showSlide() {
  slides.forEach((slide, index) => {
    slide.style.opacity = index === currentSlide ? '1' : '0';
  });

  if (currentSlide === totalSlides - 1) {
    clearInterval(slideshowInterval);
    textRight.classList.add('show'); // 显示 text2
    textLeft.style.opacity = '0';   // 隐藏 text1
  } else {
    currentSlide++;
  }
}



document.addEventListener("DOMContentLoaded", () => {
  const page8 = document.querySelector(".page.page8");
  if (!page8) return;
  const hoverLeft  = page8.querySelector(".hover-left");
  const hoverRight = page8.querySelector(".hover-right");

  // ❌ 这里先不要再设置 state-left 和 hoverEnabled
  // page8.classList.add("state-left");
  // let hoverEnabled = false; ...

  // 鼠标进左半边：左状态（但要等 page8HoverEnabled = true 才生效）
  hoverLeft.addEventListener("mouseenter", () => {
    if (!page8HoverEnabled) return;   // ← 关键开关
    page8.classList.add("state-left");
    page8.classList.remove("state-right");
  });

  // 鼠标进右半边：右状态
  hoverRight.addEventListener("mouseenter", () => {
    if (!page8HoverEnabled) return;
    page8.classList.add("state-right");
    page8.classList.remove("state-left");
  });

  page8.addEventListener("mouseleave", () => {
    // 看你喜好：
    // 如果想离开后恢复 8.2 + 右文字：
    // page8.classList.remove("state-right");
    // page8.classList.add("state-left");

    // 如果想离开后只有背景 8.1：
    page8.classList.remove("state-left", "state-right");
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const page12 = document.querySelector(".page.page12");
  if (!page12) return;

  const bg      = page12.querySelector(".page__content");
  const trigger = page12.querySelector(".page12-trigger");
  const text12  = page12.querySelector(".custom-text-12");
  const text13  = page12.querySelector(".custom-text-13");
  if (!bg || !trigger) return;

  const baseBg   = "url('image/12.jpg')";
  const hoverBg1 = "url('image/12.1.jpg')";
  const hoverBg2 = "url('image/12.2.jpg')";

  const seqFrames = [
    "url('image/12.5.jpg')",
    "url('image/12.6.jpg')",
    "url('image/12.7.jpg')",
    "url('image/13.jpg')"
  ];

  let hoverTimer = null;
  let clicked = false;

  // 初始状态：12 背景 + 12 的文字出现，13 的文字隐藏
  bg.style.backgroundImage = baseBg;
  if (text12) text12.style.opacity = 1;
  if (text13) text13.style.opacity = 0;

  // 🟡 鼠标移入：12.1 / 12.2 来回切
  trigger.addEventListener("mouseenter", () => {
    if (clicked) return;

    let useFirst = true;
    bg.style.backgroundImage = hoverBg1;

    hoverTimer = setInterval(() => {
      bg.style.backgroundImage = useFirst ? hoverBg2 : hoverBg1;
      useFirst = !useFirst;
    }, 500);
  });

  // 🟡 鼠标移出：停掉 hover，回到 12.jpg
  trigger.addEventListener("mouseleave", () => {
    if (clicked) return;
    if (hoverTimer) {
      clearInterval(hoverTimer);
      hoverTimer = null;
    }
    bg.style.backgroundImage = baseBg;
  });

  // 🟠 点击：播放 12.5 → 12.6 → 12.7 → 13.jpg，然后显示 13 的文字
  trigger.addEventListener("click", () => {
    if (clicked) return;
    clicked = true;

    // 停掉 hover 动画
    if (hoverTimer) {
      clearInterval(hoverTimer);
      hoverTimer = null;
    }

    // 点击后，可以让 12 页的文字慢慢淡出（可选）
    if (text12) text12.style.opacity = 0;

    let idx = 0;
    const stepDuration = 700; // 每帧 0.7 秒

    const playNextFrame = () => {
      bg.style.backgroundImage = seqFrames[idx];
      idx++;

      if (idx < seqFrames.length) {
        setTimeout(playNextFrame, stepDuration);
      } else {
        // 最后一帧已经是 13.jpg → 显示 13 的文字
        if (text13) text13.style.opacity = 1;
        // 不再滚动到 page13，一切都在 page12 完成
      }
    };

    playNextFrame();
  });
});


// 更新圆点的 active 状态
function updatePageNavActive() {
  if (!pageNavDots || !pageNavDots.length) return;
  pageNavDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentPage);
  });
}


// ========== 书脊导航 ==========
document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const hotspot = document.querySelector(".booknav-hotspot");
  const booknav = document.querySelector(".booknav-container");

  if (!hotspot || !booknav || navItems.length === 0) return;

  // 1) 鼠标进左侧黑条 → 显示书脊
  hotspot.addEventListener("mouseenter", () => {
    booknav.classList.add("visible");
  });

  // 2) 鼠标离开书脊本体 → 隐藏
  booknav.addEventListener("mouseleave", () => {
    booknav.classList.remove("visible");
  });

  // 3) 根据 currentPage 高亮对应章节
  function updateBookNavActive() {
    navItems.forEach((item, index) => {
      if (index === currentPage) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  // 初始高亮 page0
  updateBookNavActive();

  // 4) 点击书脊 → 跳到对应 page
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const targetIndex = parseInt(item.dataset.page, 10);
      if (Number.isNaN(targetIndex)) return;
      if (targetIndex < 0 || targetIndex >= pages.length) return;

      currentPage = targetIndex;
      const targetY = pages[currentPage].offsetTop;
      window.scrollTo({
        top: targetY,
        left: 0,
        behavior: "smooth",
      });

      updateBookNavActive();
    });
  });

  // 把这个函数挂到全局，方便滚轮翻页时也用
  window.updateBookNavActive = updateBookNavActive;
});

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.querySelector(".page14-butterfly-btn");
  const frames = Array.from(document.querySelectorAll(".butterfly-frame"));
  if (!btn || frames.length === 0) return;

  let timers = [];

  function resetButterfly() {
    // 清除所有帧显示
    frames.forEach(f => f.style.opacity = "0");

    // 清除计时器
    timers.forEach(t => clearTimeout(t));
    timers = [];
  }

  // 初始隐藏
  resetButterfly();

  btn.addEventListener("mouseenter", () => {
    resetButterfly();

    const delay = 300; // 每一帧停留时间（毫秒）

    frames.forEach((frame, index) => {
      timers.push(
        setTimeout(() => {
          // 全部隐藏
          frames.forEach(f => (f.style.opacity = "0"));
          // 显示当前这一帧
          frame.style.opacity = "1";
        }, index * delay)
      );
    });
  });

  btn.addEventListener("mouseleave", () => {
    resetButterfly();
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const hearts = document.querySelectorAll(".heart");

  hearts.forEach(heart => {
    heart.addEventListener("click", () => {
      // 如果正在播放点击动画，就不重复触发
      if (heart.classList.contains("is-clicked")) return;

      // 加上类，开始执行：shake + fall-and-vanish
      heart.classList.add("is-clicked");
      heart.style.pointerEvents = "none";
    });

    // 监听所有动画结束事件
    heart.addEventListener("animationend", (e) => {
      // 只在 fall-and-vanish 结束时复位
      if (e.animationName !== "fall-and-vanish") return;

      // 移除点击类 → 停止动画，回到初始 transform
      heart.classList.remove("is-clicked");

      // 清掉可能遗留的内联样式，重新用 CSS 的 top/opacity
      heart.style.opacity = "";
      heart.style.top = "";
      heart.style.pointerEvents = "auto";
    });
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const page20 = document.querySelector(".page20");
  if (!page20) return;

  const hScroll = page20.querySelector(".horizontal-scroll");
  if (!hScroll) return;

  const sections = Array.from(hScroll.querySelectorAll(".section"));
  if (!sections.length) return;

  function updateTextOpacity() {
    const viewWidth = hScroll.clientWidth;
    const scrollCenter = hScroll.scrollLeft + viewWidth / 2;

    sections.forEach((sec, index) => {
      const textBox = sec.querySelector(".overlay-text");
      if (!textBox) return;

      const sectionCenter = index * viewWidth + viewWidth / 2;
      const dist = (sectionCenter - scrollCenter) / viewWidth;

      const opacity = Math.max(0, 1 - Math.abs(dist) * 1.6);
      textBox.style.opacity = opacity;
    });
  }

  hScroll.addEventListener("scroll", updateTextOpacity);
  updateTextOpacity(); // 初始执行一次
});