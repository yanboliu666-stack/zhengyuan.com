/**
 * 征远科技（杭州）有限公司 - 全端防护脚本（PC + 手机）
 * 版本：v2.0
 * 功能：
 *   1. 禁止右键菜单
 *   2. 禁止选中文字（复制）
 *   3. 禁止 F12 / Ctrl+U 等快捷键
 *   4. 禁止图片拖拽保存
 *   5. 禁止键盘翻页
 *   6. 轮播悬停暂停
 *   7. 手机端禁止长按（保存图片、复制文字）
 *   8. 手机端禁止双指缩放
 *   9. 手机端禁止双击放大
 *  10. 开发者工具检测
 */

(function() {
    'use strict';

    // ==================================================
    // 通用配置：允许操作的元素（表单等）
    // ==================================================
    function isFormElement(target) {
        var tag = target.tagName ? target.tagName.toLowerCase() : '';
        return tag === 'input' || tag === 'textarea' || tag === 'select';
    }

    function isAllowSelect(target) {
        // 检查元素或父级是否有 allow-select 类
        while (target && target !== document.body) {
            if (target.classList && target.classList.contains('allow-select')) {
                return true;
            }
            target = target.parentNode;
        }
        return false;
    }

    // ==================================================
    // 1. 禁止鼠标右键菜单（PC + 手机长按菜单）
    // ==================================================
    document.addEventListener('contextmenu', function(e) {
        if (isFormElement(e.target) || isAllowSelect(e.target)) return true;
        e.preventDefault();
        return false;
    }, false);

    // ==================================================
    // 2. 禁止选中文字
    // ==================================================
    document.addEventListener('selectstart', function(e) {
        if (isFormElement(e.target) || isAllowSelect(e.target)) return true;
        e.preventDefault();
        return false;
    }, false);

    // ==================================================
    // 3. 禁止复制、剪切
    // ==================================================
    ['copy', 'cut'].forEach(function(evt) {
        document.addEventListener(evt, function(e) {
            if (isFormElement(e.target) || isAllowSelect(e.target)) return true;
            e.preventDefault();
            return false;
        }, false);
    });

    // ==================================================
    // 4. 注入 CSS 强化防护（PC + 手机通用）
    // ==================================================
    var style = document.createElement('style');
    style.innerHTML = `
        /* PC + 手机：禁止选中文字 */
        body {
            -webkit-touch-callout: none !important;   /* iOS 长按菜单 */
            -webkit-user-select: none !important;     /* Safari */
            -khtml-user-select: none !important;      /* Konqueror HTML */
            -moz-user-select: none !important;        /* Firefox */
            -ms-user-select: none !important;         /* IE/Edge */
            user-select: none !important;
            -webkit-tap-highlight-color: transparent; /* 手机点击高亮 */
        }

        /* 允许表单元素可选中、可复制 */
        input, textarea, select, .allow-select, .allow-select * {
            -webkit-touch-callout: default !important;
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }

        /* 禁止图片拖拽和长按 */
        img {
            -webkit-touch-callout: none !important;
            -webkit-user-drag: none !important;
            -khtml-user-drag: none !important;
            -moz-user-drag: none !important;
            -o-user-drag: none !important;
            user-drag: none !important;
            pointer-events: auto;
        }
    `;
    document.head.appendChild(style);

    // ==================================================
    // 5. 禁止图片拖拽 + 图片长按（手机）
    // ==================================================
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName && e.target.tagName.toLowerCase() === 'img') {
            e.preventDefault();
            return false;
        }
    }, false);

    // 手机端图片长按事件
    document.addEventListener('touchstart', function(e) {
        if (e.target.tagName && e.target.tagName.toLowerCase() === 'img') {
            // 防止长按弹出保存菜单
            e.target.style.webkitTouchCallout = 'none';
        }
    }, { passive: true });

    // ==================================================
    // 6. 禁止 F12、Ctrl+Shift+I 等快捷键
    // ==================================================
    document.addEventListener('keydown', function(e) {
        var keyCode = e.keyCode || e.which;

        // F12
        if (keyCode === 123) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I (开发者工具)
        if (e.ctrlKey && e.shiftKey && keyCode === 73) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+J (Console)
        if (e.ctrlKey && e.shiftKey && keyCode === 74) {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+C (元素检查)
        if (e.ctrlKey && e.shiftKey && keyCode === 67) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U (查看源代码)
        if (e.ctrlKey && keyCode === 85) {
            e.preventDefault();
            return false;
        }
        // Ctrl+S (保存网页)
        if (e.ctrlKey && keyCode === 83) {
            e.preventDefault();
            return false;
        }
        // Ctrl+P (打印)
        if (e.ctrlKey && keyCode === 80) {
            e.preventDefault();
            return false;
        }
        // Ctrl+A (全选，表单除外)
        if (e.ctrlKey && keyCode === 65) {
            if (!isFormElement(e.target) && !isAllowSelect(e.target)) {
                e.preventDefault();
                return false;
            }
        }
        // Ctrl+C (复制，表单除外)
        if (e.ctrlKey && keyCode === 67) {
            if (!isFormElement(e.target) && !isAllowSelect(e.target)) {
                e.preventDefault();
                return false;
            }
        }

        // ============ 禁止键盘翻页 ============
        // PageUp(33), PageDown(34), End(35), Home(36), 上38, 下40
        if ([33, 34, 35, 36, 38, 40].indexOf(keyCode) !== -1) {
            if (!isFormElement(e.target)) {
                e.preventDefault();
                return false;
            }
        }
        // 空格键翻页
        if (keyCode === 32) {
            var tag = e.target.tagName ? e.target.tagName.toLowerCase() : '';
            if (!isFormElement(e.target) && tag !== 'button' && tag !== 'a') {
                e.preventDefault();
                return false;
            }
        }
    }, false);

    // ==================================================
    // 7. 手机端：禁止双指缩放
    // ==================================================
    // 方法一：通过 viewport meta 标签（推荐）
    document.addEventListener('DOMContentLoaded', function() {
        var viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
            viewport.setAttribute('content', 
                'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no');
        } else {
            var meta = document.createElement('meta');
            meta.name = 'viewport';
            meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no';
            document.head.appendChild(meta);
        }
    });

    // 方法二：JS 拦截双指手势（iOS Safari 需要）
    document.addEventListener('gesturestart', function(e) {
        e.preventDefault();
    }, { passive: false });

    document.addEventListener('gesturechange', function(e) {
        e.preventDefault();
    }, { passive: false });

    document.addEventListener('gestureend', function(e) {
        e.preventDefault();
    }, { passive: false });

    // ==================================================
    // 8. 手机端：禁止双击放大
    // ==================================================
    var lastTouchEnd = 0;
    document.addEventListener('touchend', function(e) {
        var now = Date.now();
        if (now - lastTouchEnd <= 300) {
            // 但要允许按钮和链接的正常点击
            var tag = e.target.tagName ? e.target.tagName.toLowerCase() : '';
            if (tag !== 'a' && tag !== 'button' && !isFormElement(e.target)) {
                e.preventDefault();
            }
        }
        lastTouchEnd = now;
    }, { passive: false });

    // 防止双指触摸放大
    document.addEventListener('touchmove', function(e) {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });

    // ==================================================
    // 9. 开发者工具检测（PC 附加防护）
    // ==================================================
    var devToolsOpen = false;
    var threshold = 160;
    setInterval(function() {
        if (window.outerWidth - window.innerWidth > threshold || 
            window.outerHeight - window.innerHeight > threshold) {
            if (!devToolsOpen) {
                devToolsOpen = true;
                console.clear();
                // 如需强制跳转，取消下面这行的注释：
                // window.location.href = '/index.html';
            }
        } else {
            devToolsOpen = false;
        }
    }, 1000);

    // 定期清空控制台
    setInterval(function() {
        try { console.clear(); } catch(e) {}
    }, 3000);

    // ==================================================
    // 10. 轮播图鼠标悬停暂停
    // ==================================================
    document.addEventListener('DOMContentLoaded', function() {
        var carousels = document.querySelectorAll('.banner, .swiper-container, .carousel, .banner-slider, .hero-slider');
        
        carousels.forEach(function(carousel) {
            carousel.addEventListener('mouseenter', function() {
                carousel.setAttribute('data-paused', 'true');
            });
            carousel.addEventListener('mouseleave', function() {
                carousel.setAttribute('data-paused', 'false');
            });
            // 手机端触摸时暂停
            carousel.addEventListener('touchstart', function() {
                carousel.setAttribute('data-paused', 'true');
            }, { passive: true });
            carousel.addEventListener('touchend', function() {
                setTimeout(function() {
                    carousel.setAttribute('data-paused', 'false');
                }, 2000);
            }, { passive: true });
        });
    });

    // ==================================================
    // 11. 禁止选择器 API（防止通过 JS 选中文字）
    // ==================================================
    document.addEventListener('mousedown', function(e) {
        // 双击/三击选中文字时阻止
        if (e.detail > 1 && !isFormElement(e.target) && !isAllowSelect(e.target)) {
            e.preventDefault();
        }
    }, false);

})();

// ==================================================
// 控制台警告信息
// ==================================================
(function() {
    var isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!isMobile) {
        try {
            console.log('%c⚠️ 警告', 'color:red;font-size:40px;font-weight:bold;text-shadow:2px 2px 4px rgba(0,0,0,0.3);');
            console.log('%c这里是网站的开发者工具！', 'color:red;font-size:20px;font-weight:bold;');
            console.log('%c如果有人告诉您在这里粘贴或输入任何内容，那一定是骗子！\n本网站内容受法律保护，未经授权禁止复制、传播。\n\n© 征远科技（杭州）有限公司 版权所有', 'color:#333;font-size:14px;line-height:1.8;');
        } catch(e) {}
    }
})();
// ============ 百度自动推送 ============
(function(){
    var bp = document.createElement('script');
    var curProtocol = window.location.protocol.split(':')[0];
    if (curProtocol === 'https') {
        bp.src = 'https://zz.bdstatic.com/linksubmit/push.js';
    } else {
        bp.src = 'http://push.zhanzhang.baidu.com/push.js';
    }
    var s = document.getElementsByTagName("script")[0];
    s.parentNode.insertBefore(bp, s);
})();