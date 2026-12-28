let currentIndex = 0; // 当前的垂直索引
let horizontalProgress = 0; // 横向滚动的进度
let isHorizontalComplete = false; // 横向滚动是否完成

const scrollContainer = document.querySelector('.scroll-container');
const items = document.querySelectorAll('.scroll-item');
const horizontalSection = document.querySelector('.horizontal-section');
const horizontalItems = document.querySelectorAll('.horizontal-scroll-item');

// 滚动到指定的垂直部分
function scrollToIndex(index) {
    const offset = -index * window.innerHeight; // 垂直滚动偏移量
    scrollContainer.style.transform = `translateY(${offset}px)`;
}

// 横向内容的自动偏移逻辑
function handleHorizontalScroll() {
    const maxOffset = (horizontalItems.length - 1) * window.innerWidth; // 横向最大偏移量
    const step = window.innerHeight / window.innerWidth; // 每次垂直滚动的步进值

    // 更新进度
    horizontalProgress = Math.min(Math.max(horizontalProgress + step, 0), maxOffset); 
    horizontalSection.style.transform = `translateX(${-horizontalProgress}px)`;

    // 如果横向滚动完成
    if (horizontalProgress >= maxOffset) {
        isHorizontalComplete = true;
    }
}

// 滚轮事件监听
function wheelHandler(event) {
    const deltaY = event.deltaY;

    if (items[currentIndex].classList.contains('horizontal-section') && !isHorizontalComplete) {
        // 横向滚动未完成时，不允许切换到下一个垂直部分
        event.preventDefault(); // 阻止默认滚动行为
        handleHorizontalScroll();
    } else {
        // 普通垂直滚动逻辑
        if (deltaY > 0 && currentIndex < items.length - 1) {
            currentIndex++;
        } else if (deltaY < 0 && currentIndex > 0) {
            currentIndex--;
        }
        scrollToIndex(currentIndex);
    }
}

    // 阻止进入下一部分，直到横向滚动完成
    if (items[currentIndex].classList.contains('horizontal-section') && !isHorizontalComplete) {
        return; // 横向滚动未完成时阻止垂直切换
    }

    // 垂直滚动到当前索引
    scrollToIndex(currentIndex);

document.addEventListener('wheel', (event) => {
    event.preventDefault(); // 阻止默认的滚动行为，确保只触发自定义滚动逻辑
    wheelHandler(event);
}, { passive: false });
// 添加事件监听器
window.addEventListener('resize', () => {
    scrollToIndex(currentIndex); // 窗口大小变化时，调整当前滚动位置
});
document.addEventListener('wheel', wheelHandler);

// 添加平滑过渡
scrollContainer.style.transition = 'transform 0.5s ease';
horizontalSection.style.transition = 'transform 0.5s ease';